/// <reference types="@webgpu/types" />

import { DEFAULT_HIFI_CONFIG } from '../presets';
import { OrbitCamera } from '../render/camera';
import {
  computeMaxTrailRingLen,
  DarkMatterHalo,
  TRAIL_INITIAL_RING_LEN,
  TRAIL_MAX_BODIES,
  TRAIL_TOTAL_SLOTS,
} from '../sim/galaxySim';
import {
  createRng,
  DarkMatterHaloInit,
  generateProtogalacticCloud,
} from '../sim/initialConditions';
import { computeMassSummary, MassSummary } from '../sim/massDistribution';
import { MERGE_RAD_MIN_KPC, mergeRadiusToPhys } from '../sim/mergers';
import { P3M_GRID_SIZE } from '../sim/p3m';
import { buildTruncatedGreenKernel } from '../sim/pmSolver';
import { bhCaptureMultiplierOverRs, C_LIGHT_KMS } from '../sim/relativity';
import {
  computeScaleRegime,
  isRelativisticBHRegime,
  ScaleRegime,
} from '../sim/scaleRegime';
import { buildRotationCurves, integratePreviewArc } from '../sim/telemetry';
import {
  ColorMode,
  GalaxyPhase,
  HighFidelityConfig,
  SelectedBodyInfo,
  SimConfig,
  SimStats,
  VisualConfig,
} from '../types';
import {
  COPY_SELECTED_TRAIL_WGSL,
  DIRECT_ADAPTIVE_SMALL_WGSL,
  DIRECT_GRAVITY_WGSL,
  MERGE_APPLY_ROOTS_WGSL,
  MERGE_CLEAR_ABSORBED_WGSL,
  MERGE_FIND_PARTNER_WGSL,
  MERGE_HASH_BUILD_WGSL,
  MERGE_RESOLVE_ROOT_WGSL,
  PICK_STAR_WGSL,
  P3M_BUILD_HASH_WGSL,
  P3M_CLEAR_HEAD_WGSL,
  P3M_SHORT_RANGE_WGSL,
  PM_CLEAR_GRID_WGSL,
  PM_CONVERT_GRID_WGSL,
  PM_DEPOSIT_CIC_WGSL,
  PM_FFT_X_WGSL,
  PM_FFT_Y_WGSL,
  PM_FFT_Z_WGSL,
  PM_GATHER_FORCE_WGSL,
  PM_GRAD_FORCE_WGSL,
  PM_POISSON_MUL_WGSL,
  RECORD_TRAILS_WGSL,
  REPACK_TRAIL_WGSL,
  SAMPLE_STATS_WGSL,
  VERLET_HALF_KICK_DRIFT_WGSL,
  VERLET_SECOND_KICK_COOL_WGSL,
} from './computeShaders';
import {
  BG_STARS_RENDER_WGSL,
  BRIGHT_EXTRACT_WGSL,
  GAUSSIAN_BLUR_WGSL,
  GALAXY_PARTICLES_RENDER_WGSL,
  GRID_RENDER_WGSL,
  HDR_COMPOSITE_WGSL,
  MERGE_FLASH_RENDER_WGSL,
  TRAILS_RENDER_WGSL,
} from './renderShaders';

const GRID_NX = 64;
const GRID_NY = 64;
const GRID_NZ = 32;
const GRID_SIZE = GRID_NX * GRID_NY * GRID_NZ; // 131,072
const STATS_SAMPLE_COUNT = 1024;
const BG_STAR_COUNT = 2400;
const MAX_PICK_WORKGROUPS = 20480;
const MAX_STEP_BATCH = 64;

const COLOR_MODE_INDEX: Record<ColorMode, number> = {
  physical: 0,
  doppler: 1,
  density: 2,
  mass: 3,
  population: 4,
};

const REGIME_KIND_INDEX: Record<ScaleRegime['kind'], number> = {
  stellar: 0,
  cluster: 1,
  dwarf: 2,
  galaxy: 3,
};

const SIM_UNIFORM_BYTES = 256;

function buildGreenKernel(
  radiusPhys: number,
  gConst: number
): Float32Array<ArrayBuffer> {
  return buildTruncatedGreenKernel(
    GRID_NX,
    GRID_NY,
    GRID_NZ,
    radiusPhys,
    gConst
  );
}

function buildGridVertices(radiusPhys: number): Float32Array<ArrayBuffer> {
  const verts: number[] = [];
  const rings = [0.5, 1.0, 1.5, 2.0];
  const segs = 96;
  for (const mult of rings) {
    const rad = radiusPhys * mult;
    const alpha = mult === 1.0 ? 0.24 : 0.11;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      verts.push(
        rad * Math.cos(a0),
        rad * Math.sin(a0),
        0,
        alpha,
        rad * Math.cos(a1),
        rad * Math.sin(a1),
        0,
        alpha
      );
    }
  }
  const outer = radiusPhys * 2.0;
  for (let s = 0; s < 4; s++) {
    const a = (s * Math.PI) / 4;
    const dx = Math.cos(a) * outer;
    const dy = Math.sin(a) * outer;
    verts.push(-dx, -dy, 0, 0.09, dx, dy, 0, 0.09);
  }
  return new Float32Array(verts);
}

/**
 * Full WebGPU Compute + HDR Bloom Render Engine.
 * Runs all N-body physics (Direct O(N^2) or 3D PM 64x64x32 FFT), radiative cooling,
 * star trails, and HDR ACES bloom rendering entirely on the GPU.
 */
export class WebGPUSimulationEngine {
  private readonly device: GPUDevice;
  private context: GPUCanvasContext | null;
  private readonly canvas: HTMLCanvasElement;
  private readonly presentationFormat: GPUTextureFormat;
  private readonly hdrDisplayScreen: boolean;
  private readonly hdrSwapchainActive: boolean;

  config: SimConfig;
  regime: ScaleRegime;
  count = 0;
  timeValue = 0;
  adaptiveTimestep = true;
  shortRangeP3M = true;
  relativisticGR = true;
  highFidelity = false;
  hiFiConfig: HighFidelityConfig = { ...DEFAULT_HIFI_CONFIG };
  mergersEnabled = false;
  mergeRadiusKpc = MERGE_RAD_MIN_KPC;
  private halos: DarkMatterHalo[] = [];
  private mergedCount = 0;
  private mergeTick = 0;
  private lastAdaptiveFactor = 1;

  private totalBaryonMass = 10;
  private refRho = 1e-4;
  private initialFlatness = 0.5;
  private initialEnergy = 0;
  private massSummary: MassSummary = {
    min: 1,
    max: 1,
    median: 1,
    ratio: 1,
    histogram: new Array(16).fill(0),
  };

  private allocatedParticles = 0;
  private trailTrackedCount = 0;
  private trailRingLen = TRAIL_INITIAL_RING_LEN;
  private customTrailCursor = 0;
  private trailHead = 0;
  private trailSamples = 0;
  private trailSampleTimes = new Float64Array(TRAIL_INITIAL_RING_LEN);
  private trailDurationFrac = 0.035;
  private trailDurationPhys = 0;
  private lastGridRadius = -1;
  private gridVertexCount = 0;

  selectedBodyIdx: number | null = null;
  private selectedFollowSince = -1e9;
  private readonly localTrailIndices = new Uint32Array(TRAIL_MAX_BODIES);
  private readonly trailSpawnTimes = new Float64Array(TRAIL_MAX_BODIES);
  private cachedSelectedInfo: SelectedBodyInfo | null = null;
  private selectedReadbackPending = false;
  private pickPending = false;

  // GPU Particle Buffers
  private posMassBuf!: GPUBuffer;
  private velRhoBuf!: GPUBuffer;
  private accBuf!: GPUBuffer;
  private metaBuf!: GPUBuffer;
  private p3mNextBuf!: GPUBuffer;
  private mergeParentBuf!: GPUBuffer;

  // GPU Grid Buffers (fixed 64x64x32)
  private readonly gridMassAtomicBuf: GPUBuffer;
  private readonly fftReBuf: GPUBuffer;
  private readonly fftImBuf: GPUBuffer;
  private readonly rhoGridBuf: GPUBuffer;
  private readonly forceGridBuf: GPUBuffer;
  private readonly greenKBuf: GPUBuffer;
  private readonly p3mHeadBuf: GPUBuffer;
  private readonly mergeCountersBuf: GPUBuffer;
  private readonly mergeCounterStagingBuf: GPUBuffer;

  // GPU Trail, Background, Grid & Stats Buffers
  private readonly trailIndicesBuf: GPUBuffer;
  private trailPosBuf: GPUBuffer;
  private allocatedTrailSlots = TRAIL_TOTAL_SLOTS;
  private selectedTrailPosBuf: GPUBuffer;
  private allocatedSelectedTrailSlots = TRAIL_INITIAL_RING_LEN;
  private readonly bgStarsBuf: GPUBuffer;
  private gridVertsBuf: GPUBuffer;
  private readonly statsGpuBuf: GPUBuffer;
  private readonly statsStagingBuf: GPUBuffer;
  private readonly mergeFlashesBuf: GPUBuffer;
  private readonly pickOutBuf: GPUBuffer;
  private readonly pickStagingBuf: GPUBuffer;
  private readonly selectedReadbackStagingBuf: GPUBuffer;

  // Uniform Buffers
  private readonly simUniformFwdBuf: GPUBuffer;
  private readonly simUniformInvBuf: GPUBuffer;
  private readonly trailUniformBuf: GPUBuffer;
  private readonly trailBatchUploadBuf: GPUBuffer;
  private readonly copyTrailUniformBuf: GPUBuffer;
  private readonly repackUniformBuf: GPUBuffer;
  private readonly pickUniformBuf: GPUBuffer;
  private readonly renderUniformBuf: GPUBuffer;
  private readonly blurHorizBuf: GPUBuffer;
  private readonly blurVertBuf: GPUBuffer;

  private readonly simUniformArr = new ArrayBuffer(SIM_UNIFORM_BYTES);
  private readonly simUniformU32 = new Uint32Array(this.simUniformArr);
  private readonly simUniformF32 = new Float32Array(this.simUniformArr);
  private readonly trailBatchArr = new ArrayBuffer(MAX_STEP_BATCH * SIM_UNIFORM_BYTES);
  private readonly trailStepSlot = new Int32Array(MAX_STEP_BATCH);
  private readonly pickUniformF32 = new Float32Array(24);
  private readonly renderUniformArr = new ArrayBuffer(208);
  private readonly renderUniformF32 = new Float32Array(this.renderUniformArr);
  private readonly renderUniformU32 = new Uint32Array(this.renderUniformArr);

  // Compute Pipelines
  private readonly halfKickPipe: GPUComputePipeline;
  private readonly directGravPipe: GPUComputePipeline;
  private readonly directAdaptivePipe: GPUComputePipeline;
  private readonly pmClearPipe: GPUComputePipeline;
  private readonly pmDepositPipe: GPUComputePipeline;
  private readonly pmConvertPipe: GPUComputePipeline;
  private readonly pmFftZPipe: GPUComputePipeline;
  private readonly pmFftYPipe: GPUComputePipeline;
  private readonly pmFftXPipe: GPUComputePipeline;
  private readonly pmPoissonPipe: GPUComputePipeline;
  private readonly pmGradPipe: GPUComputePipeline;
  private readonly pmGatherPipe: GPUComputePipeline;
  private readonly p3mClearPipe: GPUComputePipeline;
  private readonly p3mBuildHashPipe: GPUComputePipeline;
  private readonly p3mShortRangePipe: GPUComputePipeline;
  private readonly mergeHashBuildPipe: GPUComputePipeline;
  private readonly mergeFindPartnerPipe: GPUComputePipeline;
  private readonly mergeResolveRootPipe: GPUComputePipeline;
  private readonly mergeApplyRootsPipe: GPUComputePipeline;
  private readonly mergeClearAbsorbedPipe: GPUComputePipeline;
  private readonly secondKickPipe: GPUComputePipeline;
  private readonly recordTrailsPipe: GPUComputePipeline;
  private readonly copySelectedTrailPipe: GPUComputePipeline;
  private readonly repackTrailPipe: GPUComputePipeline;
  private readonly pickStarPipe: GPUComputePipeline;
  private readonly sampleStatsPipe: GPUComputePipeline;

  // Render Pipelines & Sampler
  private readonly linearSampler: GPUSampler;
  private readonly bgRenderPipe: GPURenderPipeline;
  private readonly gridRenderPipe: GPURenderPipeline;
  private readonly trailRenderPipe: GPURenderPipeline;
  private readonly galaxyRenderPipe: GPURenderPipeline;
  private readonly flashRenderPipe: GPURenderPipeline;
  private readonly brightPipe: GPURenderPipeline;
  private readonly blurPipe: GPURenderPipeline;
  private readonly compositePipe: GPURenderPipeline;

  // Cached Bind Groups
  private halfKickBG!: GPUBindGroup;
  private directGravBG!: GPUBindGroup;
  private directAdaptiveBG!: GPUBindGroup;
  private pmClearBG!: GPUBindGroup;
  private pmDepositBG!: GPUBindGroup;
  private pmConvertBG!: GPUBindGroup;
  private pmFftFwdBG!: GPUBindGroup;
  private pmFftInvBG!: GPUBindGroup;
  private pmPoissonBG!: GPUBindGroup;
  private pmGradBG!: GPUBindGroup;
  private pmGatherBG!: GPUBindGroup;
  private p3mClearBG!: GPUBindGroup;
  private p3mBuildHashBG!: GPUBindGroup;
  private p3mShortRangeBG!: GPUBindGroup;
  private mergeHashBuildBG!: GPUBindGroup;
  private mergeFindPartnerBG!: GPUBindGroup;
  private mergeResolveRootBG!: GPUBindGroup;
  private mergeApplyRootsBG!: GPUBindGroup;
  private mergeClearAbsorbedBG!: GPUBindGroup;
  private secondKickBG!: GPUBindGroup;
  private recordTrailsBG!: GPUBindGroup;
  private copySelectedTrailBG!: GPUBindGroup;
  private pickStarBG!: GPUBindGroup;
  private sampleStatsBG!: GPUBindGroup;

  private bgRenderBG!: GPUBindGroup;
  private gridRenderBG!: GPUBindGroup;
  private trailRenderBG!: GPUBindGroup;
  private galaxyRenderBG!: GPUBindGroup;
  private flashRenderBG!: GPUBindGroup;
  private brightBG!: GPUBindGroup;
  private blurHFromABG!: GPUBindGroup;
  private blurVFromBBG!: GPUBindGroup;
  private compositeBG!: GPUBindGroup;

  // Offscreen HDR + Bloom Textures & Cached Views
  private sceneTex: GPUTexture | null = null;
  private bloomATex: GPUTexture | null = null;
  private bloomBTex: GPUTexture | null = null;
  private sceneView: GPUTextureView | null = null;
  private bloomAView: GPUTextureView | null = null;
  private bloomBView: GPUTextureView | null = null;
  private width = 0;
  private height = 0;
  private dpr = 1;

  private statsReadbackPending = false;
  private cachedStats: SimStats;
  private disposed = false;

  static async create(
    canvas: HTMLCanvasElement,
    config: SimConfig,
    shouldAbort?: () => boolean
  ): Promise<WebGPUSimulationEngine | null> {
    if (typeof navigator === 'undefined' || !navigator.gpu) {
      return null;
    }

    try {
      const adapter = await navigator.gpu.requestAdapter({
        powerPreference: 'high-performance',
      });
      if (!adapter || shouldAbort?.()) return null;

      const device = await adapter.requestDevice();
      if (shouldAbort?.()) {
        device.destroy();
        return null;
      }
      const isHdrScreen =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(dynamic-range: high)')?.matches === true;
      let presentationFormat = navigator.gpu.getPreferredCanvasFormat();
      let hdrSwapchainActive = false;

      if (isHdrScreen && typeof document !== 'undefined') {
        try {
          const probeCanvas = document.createElement('canvas');
          const probeCtx = probeCanvas.getContext('webgpu');
          if (probeCtx) {
            device.pushErrorScope('validation');
            probeCtx.configure({
              device,
              format: 'rgba16float',
              alphaMode: 'opaque',
              toneMapping: { mode: 'extended' },
            } as GPUCanvasConfiguration);
            const hdrErr = await device.popErrorScope();
            if (!hdrErr) {
              presentationFormat = 'rgba16float';
              hdrSwapchainActive = true;
            }
          }
        } catch {
          try {
            await device.popErrorScope();
          } catch {
            // ignore
          }
        }
      }

      device.pushErrorScope('validation');
      const engine = new WebGPUSimulationEngine(
        device,
        null,
        canvas,
        presentationFormat,
        config,
        isHdrScreen,
        hdrSwapchainActive
      );

      const validationErr = await device.popErrorScope();
      if (validationErr || shouldAbort?.()) {
        if (validationErr) {
          console.warn(
            'WebGPU validation error, falling back to WebGL2:',
            validationErr.message
          );
        }
        engine.dispose();
        return null;
      }

      // Only bind the real canvas to WebGPU after all pipelines validate cleanly,
      // otherwise fallback canvas.getContext('webgl2') would return null.
      const context = canvas.getContext('webgpu');
      if (!context) {
        engine.dispose();
        return null;
      }
      if (hdrSwapchainActive) {
        context.configure({
          device,
          format: presentationFormat,
          alphaMode: 'opaque',
          toneMapping: { mode: 'extended' },
        } as GPUCanvasConfiguration);
      } else {
        context.configure({
          device,
          format: presentationFormat,
          alphaMode: 'opaque',
        });
      }
      engine.context = context;
      return engine;
    } catch {
      return null;
    }
  }

  private constructor(
    device: GPUDevice,
    context: GPUCanvasContext | null,
    canvas: HTMLCanvasElement,
    presentationFormat: GPUTextureFormat,
    config: SimConfig,
    hdrDisplayScreen: boolean,
    hdrSwapchainActive: boolean
  ) {
    this.device = device;
    this.context = context;
    this.canvas = canvas;
    this.presentationFormat = presentationFormat;
    this.hdrDisplayScreen = hdrDisplayScreen;
    this.hdrSwapchainActive = hdrSwapchainActive;
    this.config = { ...config };
    this.regime = computeScaleRegime(this.config);

    // Fixed grid buffers
    this.gridMassAtomicBuf = device.createBuffer({
      size: GRID_SIZE * 4,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.fftReBuf = device.createBuffer({
      size: GRID_SIZE * 4,
      usage: GPUBufferUsage.STORAGE,
    });
    this.fftImBuf = device.createBuffer({
      size: GRID_SIZE * 4,
      usage: GPUBufferUsage.STORAGE,
    });
    this.rhoGridBuf = device.createBuffer({
      size: GRID_SIZE * 4,
      usage: GPUBufferUsage.STORAGE,
    });
    this.forceGridBuf = device.createBuffer({
      size: GRID_SIZE * 16,
      usage: GPUBufferUsage.STORAGE,
    });
    this.greenKBuf = device.createBuffer({
      size: GRID_SIZE * 4,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.p3mHeadBuf = device.createBuffer({
      size: GRID_SIZE * 4,
      usage: GPUBufferUsage.STORAGE,
    });
    this.mergeCountersBuf = device.createBuffer({
      size: 8,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
    });
    this.mergeCounterStagingBuf = device.createBuffer({
      size: 8,
      usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
    });

    // Trail, Selection & Stats buffers
    this.trailIndicesBuf = device.createBuffer({
      size: TRAIL_MAX_BODIES * 4,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.trailPosBuf = device.createBuffer({
      size: TRAIL_TOTAL_SLOTS * 16,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.selectedTrailPosBuf = device.createBuffer({
      size: TRAIL_INITIAL_RING_LEN * 16,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.statsGpuBuf = device.createBuffer({
      size: STATS_SAMPLE_COUNT * 32,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
    });
    this.statsStagingBuf = device.createBuffer({
      size: STATS_SAMPLE_COUNT * 32,
      usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
    });
    this.mergeFlashesBuf = device.createBuffer({
      size: 64 * 32,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.pickOutBuf = device.createBuffer({
      size: MAX_PICK_WORKGROUPS * 8,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
    });
    this.pickStagingBuf = device.createBuffer({
      size: MAX_PICK_WORKGROUPS * 8,
      usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
    });
    this.selectedReadbackStagingBuf = device.createBuffer({
      size: 32,
      usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
    });

    // Background stars buffer
    const bgData = new Float32Array(BG_STAR_COUNT * 8);
    const rng = createRng(1337);
    for (let i = 0; i < BG_STAR_COUNT; i++) {
      const o = i * 8;
      const theta = rng() * Math.PI * 2;
      const cosPhi = 2 * rng() - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const r = 760 + rng() * 140;
      bgData[o] = r * sinPhi * Math.cos(theta);
      bgData[o + 1] = r * sinPhi * Math.sin(theta);
      bgData[o + 2] = r * cosPhi;
      bgData[o + 3] = 1.0 + 1.8 * Math.pow(rng(), 3.0);

      const temp = rng();
      const bright = 0.25 + 0.65 * Math.pow(rng(), 2.2);
      bgData[o + 4] = bright * (0.78 + 0.32 * temp);
      bgData[o + 5] = bright * (0.82 + 0.12 * temp);
      bgData[o + 6] = bright * (1.05 - 0.35 * temp);
      bgData[o + 7] = 1.0;
    }
    this.bgStarsBuf = device.createBuffer({
      size: bgData.byteLength,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    device.queue.writeBuffer(this.bgStarsBuf, 0, bgData);

    // Reference grid buffer
    const initialGrid = buildGridVertices(this.regime.radiusPhys);
    this.lastGridRadius = this.regime.radiusPhys;
    this.gridVertexCount = initialGrid.length / 4;
    this.gridVertsBuf = device.createBuffer({
      size: initialGrid.byteLength,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    device.queue.writeBuffer(this.gridVertsBuf, 0, initialGrid);

    // Uniform buffers
    this.simUniformFwdBuf = device.createBuffer({
      size: SIM_UNIFORM_BYTES,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.simUniformInvBuf = device.createBuffer({
      size: SIM_UNIFORM_BYTES,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.trailUniformBuf = device.createBuffer({
      size: SIM_UNIFORM_BYTES,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.trailBatchUploadBuf = device.createBuffer({
      size: MAX_STEP_BATCH * SIM_UNIFORM_BYTES,
      usage: GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
    });
    this.copyTrailUniformBuf = device.createBuffer({
      size: SIM_UNIFORM_BYTES,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.repackUniformBuf = device.createBuffer({
      size: 32,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.pickUniformBuf = device.createBuffer({
      size: 96,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.renderUniformBuf = device.createBuffer({
      size: 208,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.blurHorizBuf = device.createBuffer({
      size: 16,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.blurVertBuf = device.createBuffer({
      size: 16,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    // Compile compute pipelines
    const makeCompute = (code: string) =>
      device.createComputePipeline({
        layout: 'auto',
        compute: {
          module: device.createShaderModule({ code }),
          entryPoint: 'main',
        },
      });

    this.halfKickPipe = makeCompute(VERLET_HALF_KICK_DRIFT_WGSL);
    this.directGravPipe = makeCompute(DIRECT_GRAVITY_WGSL);
    this.directAdaptivePipe = makeCompute(DIRECT_ADAPTIVE_SMALL_WGSL);
    this.pmClearPipe = makeCompute(PM_CLEAR_GRID_WGSL);
    this.pmDepositPipe = makeCompute(PM_DEPOSIT_CIC_WGSL);
    this.pmConvertPipe = makeCompute(PM_CONVERT_GRID_WGSL);
    this.pmFftZPipe = makeCompute(PM_FFT_Z_WGSL);
    this.pmFftYPipe = makeCompute(PM_FFT_Y_WGSL);
    this.pmFftXPipe = makeCompute(PM_FFT_X_WGSL);
    this.pmPoissonPipe = makeCompute(PM_POISSON_MUL_WGSL);
    this.pmGradPipe = makeCompute(PM_GRAD_FORCE_WGSL);
    this.pmGatherPipe = makeCompute(PM_GATHER_FORCE_WGSL);
    this.p3mClearPipe = makeCompute(P3M_CLEAR_HEAD_WGSL);
    this.p3mBuildHashPipe = makeCompute(P3M_BUILD_HASH_WGSL);
    this.p3mShortRangePipe = makeCompute(P3M_SHORT_RANGE_WGSL);
    this.mergeHashBuildPipe = makeCompute(MERGE_HASH_BUILD_WGSL);
    this.mergeFindPartnerPipe = makeCompute(MERGE_FIND_PARTNER_WGSL);
    this.mergeResolveRootPipe = makeCompute(MERGE_RESOLVE_ROOT_WGSL);
    this.mergeApplyRootsPipe = makeCompute(MERGE_APPLY_ROOTS_WGSL);
    this.mergeClearAbsorbedPipe = makeCompute(MERGE_CLEAR_ABSORBED_WGSL);
    this.secondKickPipe = makeCompute(VERLET_SECOND_KICK_COOL_WGSL);
    this.recordTrailsPipe = makeCompute(RECORD_TRAILS_WGSL);
    this.copySelectedTrailPipe = makeCompute(COPY_SELECTED_TRAIL_WGSL);
    this.repackTrailPipe = makeCompute(REPACK_TRAIL_WGSL);
    this.pickStarPipe = makeCompute(PICK_STAR_WGSL);
    this.sampleStatsPipe = makeCompute(SAMPLE_STATS_WGSL);

    this.linearSampler = device.createSampler({
      magFilter: 'linear',
      minFilter: 'linear',
    });

    const additiveBlend: GPUBlendState = {
      color: {
        srcFactor: 'src-alpha',
        dstFactor: 'one',
        operation: 'add',
      },
      alpha: {
        srcFactor: 'one',
        dstFactor: 'one',
        operation: 'add',
      },
    };

    const crispTrailBlend: GPUBlendState = {
      color: {
        srcFactor: 'src-alpha',
        dstFactor: 'one',
        operation: 'add',
      },
      alpha: {
        srcFactor: 'zero',
        dstFactor: 'one',
        operation: 'add',
      },
    };

    const makeSceneRender = (
      code: string,
      topology: GPUPrimitiveTopology = 'triangle-list',
      blend: GPUBlendState = additiveBlend
    ) => {
      const mod = device.createShaderModule({ code });
      return device.createRenderPipeline({
        layout: 'auto',
        vertex: { module: mod, entryPoint: 'vsMain' },
        fragment: {
          module: mod,
          entryPoint: 'fsMain',
          targets: [{ format: 'rgba16float', blend }],
        },
        primitive: { topology },
      });
    };

    const makePostPipe = (code: string, format: GPUTextureFormat) => {
      const mod = device.createShaderModule({ code });
      return device.createRenderPipeline({
        layout: 'auto',
        vertex: { module: mod, entryPoint: 'vsMain' },
        fragment: {
          module: mod,
          entryPoint: 'fsMain',
          targets: [{ format }],
        },
        primitive: { topology: 'triangle-list' },
      });
    };

    this.bgRenderPipe = makeSceneRender(BG_STARS_RENDER_WGSL);
    this.gridRenderPipe = makeSceneRender(
      GRID_RENDER_WGSL,
      'line-list',
      crispTrailBlend
    );
    this.trailRenderPipe = makeSceneRender(
      TRAILS_RENDER_WGSL,
      'triangle-list',
      crispTrailBlend
    );
    this.galaxyRenderPipe = makeSceneRender(GALAXY_PARTICLES_RENDER_WGSL);
    this.flashRenderPipe = makeSceneRender(MERGE_FLASH_RENDER_WGSL);
    this.brightPipe = makePostPipe(BRIGHT_EXTRACT_WGSL, 'rgba16float');
    this.blurPipe = makePostPipe(GAUSSIAN_BLUR_WGSL, 'rgba16float');
    this.compositePipe = makePostPipe(
      HDR_COMPOSITE_WGSL,
      this.presentationFormat
    );

    this.cachedStats = {
      timeValue: 0,
      timeUnit: this.regime.timeUnit,
      baseDt: this.regime.dtPhys,
      maxTrailDuration: this.regime.maxTrailDuration,
      epochDuration: this.regime.epochDuration,
      phase: 'Protogalactic Cloud',
      fps: 60,
      starCount: this.config.starCount,
      particleCount: this.regime.effectiveBodies,
      starsPerBody: this.config.starCount / this.regime.effectiveBodies,
      solverMode: this.regime.solverMode,
      backend: 'webgpu',
      highFidelity: this.highFidelity,
      adaptiveFactor: 1,
      regimeKind: this.regime.kind,
      lengthUnit: this.regime.lengthUnit,
      diskFlatness: 0.45,
      halfMassRadius: 18,
      peakRotationKmS: 120,
      angularMomentumZ: 0,
      massMin: 1,
      massMax: 12,
      massMedian: 1.5,
      massRatioActual: 12,
      massHistogram: new Array(16).fill(0),
      rotationCurve: new Array(16).fill(0),
      rotationCurveKeplerian: new Array(16).fill(0),
      virialRatio: 1,
      totalEnergy: 0,
      energyDriftPct: 0,
      mergedCount: 0,
    };

    this.allocateParticleBuffers(Math.max(this.regime.effectiveBodies, 50000));
    this.rebuildFixedBindGroups();
    this.reset(this.config);
  }

  private allocateParticleBuffers(capacity: number): void {
    if (capacity <= this.allocatedParticles) return;

    this.posMassBuf?.destroy();
    this.velRhoBuf?.destroy();
    this.accBuf?.destroy();
    this.metaBuf?.destroy();
    this.p3mNextBuf?.destroy();
    this.mergeParentBuf?.destroy();

    const byteSize = capacity * 16;
    const partUsage =
      GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;
    this.posMassBuf = this.device.createBuffer({
      size: byteSize,
      usage: partUsage,
    });
    this.velRhoBuf = this.device.createBuffer({
      size: byteSize,
      usage: partUsage,
    });
    this.accBuf = this.device.createBuffer({
      size: byteSize,
      usage: partUsage,
    });
    this.metaBuf = this.device.createBuffer({
      size: byteSize,
      usage: partUsage,
    });
    this.p3mNextBuf = this.device.createBuffer({
      size: capacity * 4,
      usage: GPUBufferUsage.STORAGE,
    });
    this.mergeParentBuf = this.device.createBuffer({
      size: capacity * 4,
      usage: GPUBufferUsage.STORAGE,
    });
    this.allocatedParticles = capacity;

    this.rebuildParticleBindGroups();
  }

  private growParticleBuffers(minCapacity: number): void {
    const newCap = Math.max(minCapacity, this.allocatedParticles + 256);
    const byteSize = newCap * 16;
    const copyBytes = this.count * 16;
    const partUsage =
      GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;

    const oldPos = this.posMassBuf;
    const oldVel = this.velRhoBuf;
    const oldAcc = this.accBuf;
    const oldMeta = this.metaBuf;
    const oldP3mNext = this.p3mNextBuf;
    const oldMergeParent = this.mergeParentBuf;

    this.posMassBuf = this.device.createBuffer({ size: byteSize, usage: partUsage });
    this.velRhoBuf = this.device.createBuffer({ size: byteSize, usage: partUsage });
    this.accBuf = this.device.createBuffer({ size: byteSize, usage: partUsage });
    this.metaBuf = this.device.createBuffer({ size: byteSize, usage: partUsage });
    this.p3mNextBuf = this.device.createBuffer({
      size: newCap * 4,
      usage: GPUBufferUsage.STORAGE,
    });
    this.mergeParentBuf = this.device.createBuffer({
      size: newCap * 4,
      usage: GPUBufferUsage.STORAGE,
    });

    if (copyBytes > 0) {
      const enc = this.device.createCommandEncoder();
      enc.copyBufferToBuffer(oldPos, 0, this.posMassBuf, 0, copyBytes);
      enc.copyBufferToBuffer(oldVel, 0, this.velRhoBuf, 0, copyBytes);
      enc.copyBufferToBuffer(oldAcc, 0, this.accBuf, 0, copyBytes);
      enc.copyBufferToBuffer(oldMeta, 0, this.metaBuf, 0, copyBytes);
      this.device.queue.submit([enc.finish()]);
    }

    oldPos.destroy();
    oldVel.destroy();
    oldAcc.destroy();
    oldMeta.destroy();
    oldP3mNext.destroy();
    oldMergeParent.destroy();
    this.allocatedParticles = newCap;
    this.rebuildParticleBindGroups();
  }

  private rebuildFixedBindGroups(): void {
    const d = this.device;

    this.pmClearBG = d.createBindGroup({
      layout: this.pmClearPipe.getBindGroupLayout(0),
      entries: [{ binding: 0, resource: { buffer: this.gridMassAtomicBuf } }],
    });

    this.pmConvertBG = d.createBindGroup({
      layout: this.pmConvertPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.gridMassAtomicBuf } },
        { binding: 2, resource: { buffer: this.fftReBuf } },
        { binding: 3, resource: { buffer: this.fftImBuf } },
        { binding: 4, resource: { buffer: this.rhoGridBuf } },
      ],
    });

    this.pmFftFwdBG = d.createBindGroup({
      layout: this.pmFftZPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.fftReBuf } },
        { binding: 2, resource: { buffer: this.fftImBuf } },
      ],
    });

    this.pmFftInvBG = d.createBindGroup({
      layout: this.pmFftZPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformInvBuf } },
        { binding: 1, resource: { buffer: this.fftReBuf } },
        { binding: 2, resource: { buffer: this.fftImBuf } },
      ],
    });

    this.pmPoissonBG = d.createBindGroup({
      layout: this.pmPoissonPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.fftReBuf } },
        { binding: 1, resource: { buffer: this.fftImBuf } },
        { binding: 2, resource: { buffer: this.greenKBuf } },
      ],
    });

    this.pmGradBG = d.createBindGroup({
      layout: this.pmGradPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.fftReBuf } },
        { binding: 2, resource: { buffer: this.rhoGridBuf } },
        { binding: 3, resource: { buffer: this.forceGridBuf } },
      ],
    });

    this.bgRenderBG = d.createBindGroup({
      layout: this.bgRenderPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.renderUniformBuf } },
        { binding: 1, resource: { buffer: this.bgStarsBuf } },
      ],
    });

    this.gridRenderBG = d.createBindGroup({
      layout: this.gridRenderPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.renderUniformBuf } },
        { binding: 1, resource: { buffer: this.gridVertsBuf } },
      ],
    });

    this.p3mClearBG = d.createBindGroup({
      layout: this.p3mClearPipe.getBindGroupLayout(0),
      entries: [{ binding: 0, resource: { buffer: this.p3mHeadBuf } }],
    });

    this.flashRenderBG = d.createBindGroup({
      layout: this.flashRenderPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.renderUniformBuf } },
        { binding: 1, resource: { buffer: this.mergeFlashesBuf } },
      ],
    });
  }

  private rebuildParticleBindGroups(): void {
    const d = this.device;

    this.halfKickBG = d.createBindGroup({
      layout: this.halfKickPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.accBuf } },
      ],
    });

    this.directGravBG = d.createBindGroup({
      layout: this.directGravPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.accBuf } },
      ],
    });

    this.directAdaptiveBG = d.createBindGroup({
      layout: this.directAdaptivePipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.accBuf } },
        { binding: 4, resource: { buffer: this.metaBuf } },
      ],
    });

    this.pmDepositBG = d.createBindGroup({
      layout: this.pmDepositPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.gridMassAtomicBuf } },
      ],
    });

    this.pmGatherBG = d.createBindGroup({
      layout: this.pmGatherPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.accBuf } },
        { binding: 4, resource: { buffer: this.forceGridBuf } },
      ],
    });

    this.p3mBuildHashBG = d.createBindGroup({
      layout: this.p3mBuildHashPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.p3mHeadBuf } },
        { binding: 3, resource: { buffer: this.p3mNextBuf } },
      ],
    });

    this.p3mShortRangeBG = d.createBindGroup({
      layout: this.p3mShortRangePipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.p3mHeadBuf } },
        { binding: 3, resource: { buffer: this.p3mNextBuf } },
        { binding: 4, resource: { buffer: this.accBuf } },
      ],
    });

    this.mergeHashBuildBG = d.createBindGroup({
      layout: this.mergeHashBuildPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.p3mHeadBuf } },
        { binding: 3, resource: { buffer: this.p3mNextBuf } },
        { binding: 4, resource: { buffer: this.mergeParentBuf } },
      ],
    });

    this.mergeFindPartnerBG = d.createBindGroup({
      layout: this.mergeFindPartnerPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.metaBuf } },
        { binding: 3, resource: { buffer: this.p3mHeadBuf } },
        { binding: 4, resource: { buffer: this.p3mNextBuf } },
        { binding: 5, resource: { buffer: this.mergeParentBuf } },
        { binding: 6, resource: { buffer: this.velRhoBuf } },
      ],
    });

    this.mergeResolveRootBG = d.createBindGroup({
      layout: this.mergeResolveRootPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.mergeParentBuf } },
      ],
    });

    this.mergeApplyRootsBG = d.createBindGroup({
      layout: this.mergeApplyRootsPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.metaBuf } },
        { binding: 4, resource: { buffer: this.p3mHeadBuf } },
        { binding: 5, resource: { buffer: this.p3mNextBuf } },
        { binding: 6, resource: { buffer: this.mergeParentBuf } },
        { binding: 7, resource: { buffer: this.mergeCountersBuf } },
        { binding: 8, resource: { buffer: this.mergeFlashesBuf } },
      ],
    });

    this.mergeClearAbsorbedBG = d.createBindGroup({
      layout: this.mergeClearAbsorbedPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.metaBuf } },
        { binding: 4, resource: { buffer: this.mergeParentBuf } },
        { binding: 5, resource: { buffer: this.mergeCountersBuf } },
      ],
    });

    this.secondKickBG = d.createBindGroup({
      layout: this.secondKickPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.accBuf } },
        { binding: 4, resource: { buffer: this.metaBuf } },
        { binding: 5, resource: { buffer: this.forceGridBuf } },
      ],
    });

    this.recordTrailsBG = d.createBindGroup({
      layout: this.recordTrailsPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.trailUniformBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.trailIndicesBuf } },
        { binding: 3, resource: { buffer: this.trailPosBuf } },
        { binding: 4, resource: { buffer: this.selectedTrailPosBuf } },
      ],
    });

    this.copySelectedTrailBG = d.createBindGroup({
      layout: this.copySelectedTrailPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.copyTrailUniformBuf } },
        { binding: 1, resource: { buffer: this.trailPosBuf } },
        { binding: 2, resource: { buffer: this.selectedTrailPosBuf } },
      ],
    });

    this.pickStarBG = d.createBindGroup({
      layout: this.pickStarPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.pickUniformBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.metaBuf } },
        { binding: 3, resource: { buffer: this.pickOutBuf } },
      ],
    });

    this.sampleStatsBG = d.createBindGroup({
      layout: this.sampleStatsPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.simUniformFwdBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.statsGpuBuf } },
      ],
    });

    this.trailRenderBG = d.createBindGroup({
      layout: this.trailRenderPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.renderUniformBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.metaBuf } },
        { binding: 3, resource: { buffer: this.trailIndicesBuf } },
        { binding: 4, resource: { buffer: this.trailPosBuf } },
        { binding: 5, resource: { buffer: this.selectedTrailPosBuf } },
      ],
    });

    this.galaxyRenderBG = d.createBindGroup({
      layout: this.galaxyRenderPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.renderUniformBuf } },
        { binding: 1, resource: { buffer: this.posMassBuf } },
        { binding: 2, resource: { buffer: this.velRhoBuf } },
        { binding: 3, resource: { buffer: this.metaBuf } },
      ],
    });
  }

  private packSimUniforms(
    outArr: ArrayBuffer,
    byteOffset: number,
    dtPhys: number,
    fftDir: number,
    trailHead: number,
    timeValue: number,
    copySlot = 0
  ): void {
    const u32 = new Uint32Array(outArr, byteOffset, SIM_UNIFORM_BYTES / 4);
    const f32 = new Float32Array(outArr, byteOffset, SIM_UNIFORM_BYTES / 4);
    const R = this.regime.radiusPhys;
    const halfX = 2.4 * R;
    const halfY = 2.4 * R;
    const halfZ = 1.6 * R;
    const dx = (2 * halfX) / GRID_NX;
    const dy = (2 * halfY) / GRID_NY;
    const dz = (2 * halfZ) / GRID_NZ;
    const fixedScale = 2e9 / Math.max(1e-12, this.totalBaryonMass);
    const epsFrac = isRelativisticBHRegime(this.config.morphology)
      ? 1e-4
      : this.count <= 10
        ? 1e-5
        : this.regime.kind === 'stellar'
          ? 0.015
          : 0.035;

    u32[0] = this.count;
    u32[1] = this.config.massDistribution === 'central-dominant' ? 1 : 0;
    u32[2] = REGIME_KIND_INDEX[this.regime.kind];
    u32[3] = trailHead;

    u32[4] = this.trailTrackedCount;
    u32[5] = STATS_SAMPLE_COUNT;
    f32[6] = fftDir;
    f32[7] = dtPhys;

    f32[8] = this.regime.G;
    f32[9] = R;
    f32[10] = this.totalBaryonMass;
    f32[11] = halfX;

    f32[12] = halfY;
    f32[13] = halfZ;
    f32[14] = 1 / dx;
    f32[15] = 1 / dy;

    f32[16] = 1 / dz;
    f32[17] = 1 / (dx * dy * dz);
    f32[18] = fixedScale;
    f32[19] = 1 / fixedScale;

    f32[20] = this.regime.dmWeight;
    f32[21] = this.config.darkMatterRatio;
    f32[22] = this.regime.coreAnchorWeight;
    f32[23] = this.regime.coolingWeight;

    f32[24] = this.config.gasCooling;
    f32[25] = 115 / Math.max(1e-6, this.regime.tDyn);
    f32[26] = 1 / Math.max(1e-12, this.refRho);
    const softScale = this.highFidelity
      ? Math.max(0.1, Math.min(5.0, this.hiFiConfig.softeningScale))
      : 1.0;
    f32[27] = (epsFrac * R * softScale) ** 2;

    const vFloor = 0.08 * (R / Math.max(1e-6, this.regime.tDyn));
    f32[28] = timeValue;
    u32[29] = this.adaptiveTimestep ? 1 : 0;
    f32[30] = vFloor * vFloor;
    u32[31] = this.regime.solverMode === 'pm' ? 1 : 0;

    u32[32] =
      this.selectedBodyIdx !== null &&
      this.selectedBodyIdx >= 0 &&
      this.selectedBodyIdx < this.count
        ? this.selectedBodyIdx
        : 0xffffffff;
    u32[33] = copySlot;
    u32[34] = this.trailRingLen;
    f32[35] = this.mergersEnabled
      ? Math.max(1e-9, mergeRadiusToPhys(this.mergeRadiusKpc, this.regime.lengthUnit))
      : 0;
    f32[36] = typeof performance !== 'undefined' ? performance.now() * 0.001 : 0;
    const cScale = this.highFidelity
      ? Math.max(0.001, Math.min(1.0, this.hiFiConfig.speedOfLightScale))
      : 1.0;
    const cPhys = (C_LIGHT_KMS * cScale) / Math.max(1e-9, this.regime.velToKmS);
    const grFlags =
      (this.relativisticGR ? 1 : 0) |
      (this.highFidelity ? 2 : 0) |
      (this.highFidelity && this.hiFiConfig.gr25PN ? 4 : 0) |
      (this.highFidelity && this.hiFiConfig.ismGasPressure ? 8 : 0);
    u32[37] = grFlags;
    f32[38] = 1 / (cPhys * cPhys);
    u32[39] = Math.min(2, this.halos.length);

    const h0 = this.halos[0];
    if (h0) {
      f32[40] = h0.x;
      f32[41] = h0.y;
      f32[42] = h0.z;
      f32[43] = h0.mass;
      f32[44] = h0.coreMass;
      f32[45] = h0.scaleRadius;
      f32[46] = h0.epsDm;
      f32[47] = h0.epsCore;
    } else {
      f32.fill(0, 40, 48);
    }

    const h1 = this.halos[1];
    if (h1) {
      f32[48] = h1.x;
      f32[49] = h1.y;
      f32[50] = h1.z;
      f32[51] = h1.mass;
      f32[52] = h1.coreMass;
      f32[53] = h1.scaleRadius;
      f32[54] = h1.epsDm;
      f32[55] = h1.epsCore;
    } else {
      f32.fill(0, 48, 56);
    }

    const vChar = R / Math.max(1e-6, this.regime.tDyn);
    const cs =
      this.highFidelity && this.hiFiConfig.ismGasPressure
        ? Math.max(0, Math.min(0.25, this.hiFiConfig.ismSoundSpeedFrac)) * vChar
        : 0;
    const bhSpin = this.highFidelity
      ? Math.max(0, Math.min(0.998, this.hiFiConfig.bhSpin))
      : 0;
    const captureMult = this.highFidelity
      ? bhCaptureMultiplierOverRs(this.hiFiConfig.bhCaptureMode, bhSpin)
      : 1.0;

    f32[56] = softScale;
    f32[57] = this.highFidelity
      ? Math.max(0.005, Math.min(0.12, this.hiFiConfig.turningTolerance))
      : 0.08;
    f32[58] = bhSpin;
    f32[59] = captureMult;

    f32[60] = this.highFidelity
      ? Math.max(16, Math.min(256, Math.round(this.hiFiConfig.p3mNeighborCap)))
      : 48;
    f32[61] = cs * cs;
    f32[62] = this.refRho;
    f32[63] = 0;
  }

  private initLiveHalos(haloInits?: DarkMatterHaloInit[]): void {
    this.halos = [];
    const dmWeight = this.regime.dmWeight;
    const coreWeight = this.regime.coreAnchorWeight;
    if (dmWeight <= 0 && coreWeight <= 0) return;

    const R = this.regime.radiusPhys;
    const totalDm = dmWeight * this.config.darkMatterRatio * this.totalBaryonMass;
    const totalCore = coreWeight * 0.025 * this.totalBaryonMass;
    if (totalDm <= 0 && totalCore <= 0) return;

    const epsDm = 0.25 * (R / 32);
    const epsCore = 1.2 * (R / 32);
    if (haloInits && haloInits.length > 0) {
      for (const h of haloInits.slice(0, 2)) {
        this.halos.push({
          x: h.x,
          y: h.y,
          z: h.z,
          vx: h.vx,
          vy: h.vy,
          vz: h.vz,
          ax: 0,
          ay: 0,
          az: 0,
          mass: totalDm * h.massFrac,
          coreMass: totalCore * h.massFrac,
          scaleRadius: h.scaleRadius,
          epsDm,
          epsCore,
        });
      }
    } else {
      this.halos.push({
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        ax: 0,
        ay: 0,
        az: 0,
        mass: totalDm,
        coreMass: totalCore,
        scaleRadius: 0.72 * R,
        epsDm,
        epsCore,
      });
    }
  }

  private stepLiveHalos(dtTotal: number): void {
    if (this.halos.length < 2 || dtTotal <= 0) return;
    const G = this.regime.G;
    const ha = this.halos[0];
    const hb = this.halos[1];
    const ma = ha.mass + ha.coreMass;
    const mb = hb.mass + hb.coreMass;
    const soft = 0.45 * (ha.scaleRadius + hb.scaleRadius);
    const soft2 = soft * soft;

    const sub = 4;
    const dt = dtTotal / sub;
    const half = 0.5 * dt;
    for (let s = 0; s < sub; s++) {
      let dx = hb.x - ha.x;
      let dy = hb.y - ha.y;
      let dz = hb.z - ha.z;
      let r2 = dx * dx + dy * dy + dz * dz + soft2;
      let invR3 = G / (r2 * Math.sqrt(r2));
      ha.vx += half * mb * dx * invR3;
      ha.vy += half * mb * dy * invR3;
      ha.vz += half * mb * dz * invR3;
      hb.vx -= half * ma * dx * invR3;
      hb.vy -= half * ma * dy * invR3;
      hb.vz -= half * ma * dz * invR3;

      ha.x += dt * ha.vx;
      ha.y += dt * ha.vy;
      ha.z += dt * ha.vz;
      hb.x += dt * hb.vx;
      hb.y += dt * hb.vy;
      hb.z += dt * hb.vz;

      dx = hb.x - ha.x;
      dy = hb.y - ha.y;
      dz = hb.z - ha.z;
      r2 = dx * dx + dy * dy + dz * dz + soft2;
      invR3 = G / (r2 * Math.sqrt(r2));
      ha.vx += half * mb * dx * invR3;
      ha.vy += half * mb * dy * invR3;
      ha.vz += half * mb * dz * invR3;
      hb.vx -= half * ma * dx * invR3;
      hb.vy -= half * ma * dy * invR3;
      hb.vz -= half * ma * dz * invR3;
    }
  }

  setTrailDurationFrac(frac: number): void {
    this.trailDurationFrac = Math.min(1.0, Math.max(0.0002, frac));
    this.trailDurationPhys =
      this.trailDurationFrac * this.regime.maxTrailDuration;
  }

  private repackTrailRing(newRingLen: number, existingTracked: number): void {
    const oldRingLen = this.trailRingLen;
    if (
      newRingLen === oldRingLen &&
      this.trailTrackedCount * newRingLen <= this.allocatedTrailSlots
    ) {
      return;
    }
    const keepSamples = Math.min(this.trailSamples, newRingLen);
    const oldestSlot =
      (this.trailHead - keepSamples + oldRingLen) % oldRingLen;

    const trackedSlots = Math.max(1, existingTracked, this.trailTrackedCount);
    const neededSlots = Math.max(
      this.allocatedTrailSlots,
      trackedSlots * newRingLen
    );
    const neededSelSlots = Math.max(
      this.allocatedSelectedTrailSlots,
      newRingLen
    );
    const nextPosBuf = this.device.createBuffer({
      size: neededSlots * 16,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    const nextSelBuf = this.device.createBuffer({
      size: neededSelSlots * 16,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });

    if (keepSamples > 0 && existingTracked > 0) {
      this.device.queue.writeBuffer(
        this.repackUniformBuf,
        0,
        new Uint32Array([
          oldRingLen,
          newRingLen,
          oldestSlot,
          keepSamples,
          existingTracked,
          0,
          0,
          0,
        ])
      );
      const repackBG = this.device.createBindGroup({
        layout: this.repackTrailPipe.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.repackUniformBuf } },
          { binding: 1, resource: { buffer: this.trailPosBuf } },
          { binding: 2, resource: { buffer: nextPosBuf } },
          { binding: 3, resource: { buffer: this.selectedTrailPosBuf } },
          { binding: 4, resource: { buffer: nextSelBuf } },
        ],
      });
      const enc = this.device.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(this.repackTrailPipe);
      pass.setBindGroup(0, repackBG);
      pass.dispatchWorkgroups(Math.ceil((existingTracked * keepSamples) / 256));
      pass.end();
      this.device.queue.submit([enc.finish()]);
    }

    const nextTimes = new Float64Array(
      Math.max(newRingLen, this.trailSampleTimes.length)
    );
    for (let s = 0; s < keepSamples; s++) {
      nextTimes[s] = this.trailSampleTimes[(oldestSlot + s) % oldRingLen];
    }
    this.trailSampleTimes = nextTimes;

    const oldPosBuf = this.trailPosBuf;
    const oldSelBuf = this.selectedTrailPosBuf;
    this.trailPosBuf = nextPosBuf;
    this.selectedTrailPosBuf = nextSelBuf;
    this.allocatedTrailSlots = neededSlots;
    this.allocatedSelectedTrailSlots = neededSelSlots;
    this.trailRingLen = newRingLen;
    this.trailSamples = keepSamples;
    this.trailHead = keepSamples % newRingLen;
    oldPosBuf.destroy();
    oldSelBuf.destroy();
    this.rebuildParticleBindGroups();
  }

  private ensureTrailCapacityForSteps(
    additionalSteps: number,
    dtPhys: number,
    activeTrailDur: number
  ): void {
    const tracked = this.trailTrackedCount;
    if (tracked === 0 || additionalSteps <= 0 || activeTrailDur <= 0) return;
    const maxRingLen = computeMaxTrailRingLen(tracked);
    if (this.trailRingLen >= maxRingLen) return;
    if (this.trailSamples + additionalSteps <= this.trailRingLen) return;

    const oldestSlot =
      this.trailSamples === 0
        ? 0
        : (this.trailHead - this.trailSamples + this.trailRingLen) %
          this.trailRingLen;
    const stepsUntilOverwrite = Math.max(
      1,
      this.trailRingLen - this.trailSamples + 1
    );
    const overwriteTime = this.timeValue + stepsUntilOverwrite * dtPhys;
    const oldestAgeAtOverwrite =
      overwriteTime - this.trailSampleTimes[oldestSlot];

    if (oldestAgeAtOverwrite < activeTrailDur) {
      let nextRingLen = this.trailRingLen;
      while (
        nextRingLen < maxRingLen &&
        nextRingLen < this.trailSamples + additionalSteps
      ) {
        nextRingLen = Math.min(maxRingLen, nextRingLen * 2);
      }
      if (nextRingLen > this.trailRingLen) {
        this.repackTrailRing(nextRingLen, tracked);
      }
    }
  }

  private writeSimUniforms(
    dtPhys: number,
    fftDir: number,
    targetBuf: GPUBuffer,
    copySlot = 0
  ): void {
    this.packSimUniforms(
      this.simUniformArr,
      0,
      dtPhys,
      fftDir,
      this.trailHead,
      this.timeValue,
      copySlot
    );
    void this.simUniformU32;
    void this.simUniformF32;
    this.device.queue.writeBuffer(targetBuf, 0, this.simUniformArr);
  }

  private encodeGravityPassesInPass(pass: GPUComputePassEncoder): void {
    if (this.regime.solverMode === 'direct') {
      pass.setPipeline(this.directGravPipe);
      pass.setBindGroup(0, this.directGravBG);
      pass.dispatchWorkgroups(Math.ceil(this.count / 128));
    } else {
      const gridWGs = Math.ceil(GRID_SIZE / 256);
      const partWGs = Math.ceil(this.count / 256);

      pass.setPipeline(this.pmClearPipe);
      pass.setBindGroup(0, this.pmClearBG);
      pass.dispatchWorkgroups(gridWGs);

      pass.setPipeline(this.pmDepositPipe);
      pass.setBindGroup(0, this.pmDepositBG);
      pass.dispatchWorkgroups(partWGs);

      pass.setPipeline(this.pmConvertPipe);
      pass.setBindGroup(0, this.pmConvertBG);
      pass.dispatchWorkgroups(gridWGs);

      // Forward 3D FFT
      pass.setPipeline(this.pmFftZPipe);
      pass.setBindGroup(0, this.pmFftFwdBG);
      pass.dispatchWorkgroups(GRID_NX, GRID_NY, 1);

      pass.setPipeline(this.pmFftYPipe);
      pass.setBindGroup(0, this.pmFftFwdBG);
      pass.dispatchWorkgroups(GRID_NX, GRID_NZ, 1);

      pass.setPipeline(this.pmFftXPipe);
      pass.setBindGroup(0, this.pmFftFwdBG);
      pass.dispatchWorkgroups(GRID_NY, GRID_NZ, 1);

      // Poisson Green's multiplication
      pass.setPipeline(this.pmPoissonPipe);
      pass.setBindGroup(0, this.pmPoissonBG);
      pass.dispatchWorkgroups(gridWGs);

      // Inverse 3D FFT
      pass.setPipeline(this.pmFftZPipe);
      pass.setBindGroup(0, this.pmFftInvBG);
      pass.dispatchWorkgroups(GRID_NX, GRID_NY, 1);

      pass.setPipeline(this.pmFftYPipe);
      pass.setBindGroup(0, this.pmFftInvBG);
      pass.dispatchWorkgroups(GRID_NX, GRID_NZ, 1);

      pass.setPipeline(this.pmFftXPipe);
      pass.setBindGroup(0, this.pmFftInvBG);
      pass.dispatchWorkgroups(GRID_NY, GRID_NZ, 1);

      // Potential gradient & CIC gather
      pass.setPipeline(this.pmGradPipe);
      pass.setBindGroup(0, this.pmGradBG);
      pass.dispatchWorkgroups(gridWGs);

      pass.setPipeline(this.pmGatherPipe);
      pass.setBindGroup(0, this.pmGatherBG);
      pass.dispatchWorkgroups(partWGs);

      const p3mMaxN = this.highFidelity ? 100000 : 25000;
      if (this.shortRangeP3M && this.count > 1000 && this.count <= p3mMaxN) {
        pass.setPipeline(this.p3mClearPipe);
        pass.setBindGroup(0, this.p3mClearBG);
        pass.dispatchWorkgroups(Math.ceil(P3M_GRID_SIZE / 256));

        pass.setPipeline(this.p3mBuildHashPipe);
        pass.setBindGroup(0, this.p3mBuildHashBG);
        pass.dispatchWorkgroups(partWGs);

        pass.setPipeline(this.p3mShortRangePipe);
        pass.setBindGroup(0, this.p3mShortRangeBG);
        pass.dispatchWorkgroups(partWGs);
      }
    }
  }

  private encodeGravityPasses(enc: GPUCommandEncoder): void {
    const pass = enc.beginComputePass();
    this.encodeGravityPassesInPass(pass);
    pass.end();
  }

  reset(nextConfig?: SimConfig): void {
    if (nextConfig) {
      this.config = { ...nextConfig };
    }
    this.regime = computeScaleRegime(this.config);
    this.count = this.regime.effectiveBodies;

    if (this.count > this.allocatedParticles) {
      this.allocateParticleBuffers(this.count);
    }

    this.timeValue = 0;
    this.mergedCount = 0;
    this.device.queue.writeBuffer(this.mergeCountersBuf, 0, new Uint32Array([0, 0]));
    const blankFlashes = new Float32Array(64 * 8);
    for (let f = 0; f < 64; f++) {
      blankFlashes[f * 8 + 3] = -10.0;
    }
    this.device.queue.writeBuffer(this.mergeFlashesBuf, 0, blankFlashes);
    this.customTrailCursor = 0;
    this.trailHead = 0;
    this.trailSamples = 0;
    this.selectedBodyIdx = null;
    this.selectedFollowSince = -1e9;
    this.cachedSelectedInfo = null;
    this.trailSpawnTimes.fill(-1e9);

    // Upload Green's kernel
    const greenK = buildGreenKernel(this.regime.radiusPhys, this.regime.G);
    this.device.queue.writeBuffer(this.greenKBuf, 0, greenK);

    // Update reference grid if physical radius changed
    if (Math.abs(this.regime.radiusPhys - this.lastGridRadius) > 0.01) {
      this.lastGridRadius = this.regime.radiusPhys;
      const gVerts = buildGridVertices(this.regime.radiusPhys);
      this.gridVertexCount = gVerts.length / 4;
      this.gridVertsBuf.destroy();
      this.gridVertsBuf = this.device.createBuffer({
        size: gVerts.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
      });
      this.device.queue.writeBuffer(this.gridVertsBuf, 0, gVerts);
      this.gridRenderBG = this.device.createBindGroup({
        layout: this.gridRenderPipe.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.renderUniformBuf } },
          { binding: 1, resource: { buffer: this.gridVertsBuf } },
        ],
      });
    }

    // Generate initial conditions on CPU once at reset, then upload to GPU
    const cloud = generateProtogalacticCloud(this.config, this.regime);
    this.totalBaryonMass = cloud.totalBaryonMass;
    this.refRho = cloud.refRho;
    this.initLiveHalos(cloud.halos);
    this.massSummary = computeMassSummary(cloud.mass);

    const n = this.count;
    const posMassData = new Float32Array(n * 4);
    const velRhoData = new Float32Array(n * 4);
    const metaData = new Float32Array(n * 4);

    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const i4 = i * 4;
      posMassData[i4] = cloud.pos[i3];
      posMassData[i4 + 1] = cloud.pos[i3 + 1];
      posMassData[i4 + 2] = cloud.pos[i3 + 2];
      posMassData[i4 + 3] = cloud.mass[i];

      velRhoData[i4] = cloud.vel[i3];
      velRhoData[i4 + 1] = cloud.vel[i3 + 1];
      velRhoData[i4 + 2] = cloud.vel[i3 + 2];
      velRhoData[i4 + 3] = cloud.refRho;

      metaData[i4] = cloud.type[i];
      metaData[i4 + 1] = cloud.ignition[i];
      metaData[i4 + 2] = cloud.starburst[i];
      metaData[i4 + 3] = cloud.sizeFactor[i];
    }

    this.device.queue.writeBuffer(this.posMassBuf, 0, posMassData);
    this.device.queue.writeBuffer(this.velRhoBuf, 0, velRhoData);
    this.device.queue.writeBuffer(this.metaBuf, 0, metaData);

    // Populate strided trail tracer indices & compact initial ring (grows dynamically on demand)
    const tracked = Math.min(n, TRAIL_MAX_BODIES);
    this.trailTrackedCount = tracked;
    const initRingLen = TRAIL_INITIAL_RING_LEN;
    const neededSlots = Math.max(TRAIL_TOTAL_SLOTS, tracked * initRingLen);
    let trailBufRebuilt = false;
    if (neededSlots > this.allocatedTrailSlots) {
      this.trailPosBuf.destroy();
      this.trailPosBuf = this.device.createBuffer({
        size: neededSlots * 16,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
      });
      this.allocatedTrailSlots = neededSlots;
      trailBufRebuilt = true;
    }
    if (initRingLen > this.allocatedSelectedTrailSlots) {
      this.selectedTrailPosBuf.destroy();
      this.selectedTrailPosBuf = this.device.createBuffer({
        size: initRingLen * 16,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
      });
      this.allocatedSelectedTrailSlots = initRingLen;
      trailBufRebuilt = true;
    }
    if (trailBufRebuilt) {
      this.rebuildParticleBindGroups();
    }
    this.trailRingLen = initRingLen;
    if (this.trailSampleTimes.length < initRingLen) {
      this.trailSampleTimes = new Float64Array(initRingLen);
    }
    this.trailDurationPhys =
      this.trailDurationFrac * this.regime.maxTrailDuration;
    const indices = new Uint32Array(TRAIL_MAX_BODIES);
    if (n <= TRAIL_MAX_BODIES) {
      for (let i = 0; i < tracked; i++) indices[i] = i;
    } else {
      for (let i = 0; i < tracked; i++) {
        indices[i] = Math.min(n - 1, Math.floor((i * n) / tracked));
      }
    }
    this.localTrailIndices.set(indices);
    this.device.queue.writeBuffer(this.trailIndicesBuf, 0, indices);
    const blankSel = new Float32Array(this.trailRingLen * 4);
    for (let t = 0; t < this.trailRingLen; t++) {
      blankSel[t * 4 + 3] = -1e9;
    }
    this.device.queue.writeBuffer(this.selectedTrailPosBuf, 0, blankSel);

    // Compute initial stats locally from generated buffers
    this.initialEnergy = 0;
    const initStats = this.computeStatsFromArrays(
      posMassData,
      velRhoData,
      n,
      60,
      true
    );
    this.initialFlatness = initStats.diskFlatness;
    this.initialEnergy = initStats.totalEnergy;
    initStats.energyDriftPct = 0;
    this.cachedStats = initStats;

    // Initial GPU gravity computation + initial trail snapshot at t=0
    this.writeSimUniforms(this.regime.dtPhys, -1.0, this.simUniformFwdBuf);
    this.writeSimUniforms(this.regime.dtPhys, 1.0, this.simUniformInvBuf);
    this.writeSimUniforms(this.regime.dtPhys, -1.0, this.trailUniformBuf);

    const enc = this.device.createCommandEncoder();
    this.encodeGravityPasses(enc);
    const tPass = enc.beginComputePass();
    tPass.setPipeline(this.recordTrailsPipe);
    tPass.setBindGroup(0, this.recordTrailsBG);
    tPass.dispatchWorkgroups(1);
    tPass.end();
    this.device.queue.submit([enc.finish()]);

    this.trailSampleTimes[this.trailHead] = this.timeValue;
    this.trailHead = (this.trailHead + 1) % this.trailRingLen;
    this.trailSamples = 1;
  }

  /**
   * Dynamically spawns a new star into the GPU simulation buffers with optional velocity.
   */
  addStar(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    massMultiplier = 1.0,
    options?: { isBlackHole?: boolean }
  ): void {
    if (this.disposed) return;

    const prevCount = Math.max(1, this.count);
    const avgBodyMass = this.totalBaryonMass / prevCount;
    const mult = Math.max(0.01, massMultiplier);
    const newMass = avgBodyMass * mult;
    const isBH = Boolean(options?.isBlackHole);

    if (this.count + 1 > this.allocatedParticles) {
      this.growParticleBuffers(this.count + 256);
    }

    const idx = this.count;
    const sizeMult = Math.pow(mult, 0.32);
    const sizeFactor = isBH
      ? 4.6
      : this.regime.kind === 'stellar'
        ? Math.min(3.6, Math.max(1.5, 2.1 * sizeMult))
        : Math.min(3.2, Math.max(1.2, 1.5 * sizeMult));

    this.device.queue.writeBuffer(
      this.posMassBuf,
      idx * 16,
      new Float32Array([x, y, z, newMass])
    );
    this.device.queue.writeBuffer(
      this.velRhoBuf,
      idx * 16,
      new Float32Array([vx, vy, vz, this.refRho])
    );
    this.device.queue.writeBuffer(
      this.accBuf,
      idx * 16,
      new Float32Array([0, 0, 0, 0])
    );
    this.device.queue.writeBuffer(
      this.metaBuf,
      idx * 16,
      new Float32Array([
        isBH ? 3 : mult >= 8 ? 1 : 0,
        1.0,
        isBH ? 0.35 : 0.85,
        sizeFactor,
      ])
    );

    this.count += 1;
    this.totalBaryonMass += newMass;
    this.regime.effectiveBodies = this.count;
    this.regime.baryonMass = this.totalBaryonMass;

    if (this.config.starCount <= prevCount) {
      this.config.starCount = this.count;
    } else {
      const starsPerBody = this.config.starCount / prevCount;
      this.config.starCount += Math.max(1, Math.round(starsPerBody * mult));
    }

    this.massSummary.min = Math.min(this.massSummary.min, newMass);
    this.massSummary.max = Math.max(this.massSummary.max, newMass);
    this.massSummary.ratio =
      this.massSummary.max / Math.max(1e-18, this.massSummary.min);

    let b: number;
    if (this.trailTrackedCount < TRAIL_MAX_BODIES) {
      const prevTracked = this.trailTrackedCount;
      b = this.trailTrackedCount++;
      const maxRingLen = computeMaxTrailRingLen(this.trailTrackedCount);
      const targetRingLen = Math.min(this.trailRingLen, maxRingLen);
      if (
        targetRingLen < this.trailRingLen ||
        this.trailTrackedCount * this.trailRingLen > this.allocatedTrailSlots
      ) {
        this.repackTrailRing(targetRingLen, prevTracked);
      }
    } else {
      b = TRAIL_MAX_BODIES - 32 + (this.customTrailCursor++ % 32);
    }
    this.localTrailIndices[b] = idx;
    this.trailSpawnTimes[b] = this.timeValue;
    this.device.queue.writeBuffer(
      this.trailIndicesBuf,
      b * 4,
      new Uint32Array([idx])
    );

    const blankBody = new Float32Array(this.trailRingLen * 4);
    for (let s = 0; s < this.trailRingLen; s++) {
      const o = s * 4;
      blankBody[o] = x;
      blankBody[o + 1] = y;
      blankBody[o + 2] = z;
      blankBody[o + 3] = -1e9;
    }
    this.device.queue.writeBuffer(
      this.trailPosBuf,
      b * this.trailRingLen * 16,
      blankBody
    );

    this.ensureTrailCapacityForSteps(1, 0, this.trailDurationPhys);
    this.writeSimUniforms(this.regime.dtPhys, -1.0, this.simUniformFwdBuf);
    this.writeSimUniforms(this.regime.dtPhys, 1.0, this.simUniformInvBuf);
    this.writeSimUniforms(this.regime.dtPhys, -1.0, this.trailUniformBuf);

    const enc = this.device.createCommandEncoder();
    this.encodeGravityPasses(enc);
    const tPass = enc.beginComputePass();
    tPass.setPipeline(this.recordTrailsPipe);
    tPass.setBindGroup(0, this.recordTrailsBG);
    tPass.dispatchWorkgroups(1);
    tPass.end();
    this.device.queue.submit([enc.finish()]);

    this.trailSampleTimes[this.trailHead] = this.timeValue;
    this.trailHead = (this.trailHead + 1) % this.trailRingLen;
    if (this.trailSamples < this.trailRingLen) {
      this.trailSamples++;
    }

    const starCount = Math.max(2, Math.round(this.config.starCount));
    this.cachedStats = {
      ...this.cachedStats,
      starCount,
      particleCount: this.count,
      starsPerBody: starCount / this.count,
      massMin: this.massSummary.min,
      massMax: this.massSummary.max,
      massRatioActual: this.massSummary.ratio,
    };
  }

  /**
   * Spawns a virialized mini star cluster directly into GPU buffers.
   */
  addStarCluster(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    clusterCount = 120,
    totalMassMultiplier = 60
  ): void {
    if (this.disposed) return;

    const k = Math.max(4, Math.round(clusterCount));
    const prevCount = Math.max(1, this.count);
    const avgBodyMass = this.totalBaryonMass / prevCount;
    const totalNewMass = avgBodyMass * Math.max(1, totalMassMultiplier);
    const starMass = totalNewMass / k;
    const rCl = 0.08 * this.regime.radiusPhys;
    const vDisp = Math.sqrt(
      (this.regime.G * totalNewMass) / Math.max(1e-6, 1.4 * rCl)
    );
    const rng = createRng((Math.round(this.timeValue * 100) + prevCount) ^ 0x9e3779b9);

    if (this.count + k > this.allocatedParticles) {
      this.growParticleBuffers(this.count + k + 256);
    }

    const posArr = new Float32Array(k * 4);
    const velArr = new Float32Array(k * 4);
    const accArr = new Float32Array(k * 4);
    const metaArr = new Float32Array(k * 4);

    for (let j = 0; j < k; j++) {
      const o = j * 4;
      const u = Math.pow(rng(), 0.7);
      const rad = rCl * (0.08 + 0.92 * u);
      const theta = rng() * Math.PI * 2;
      const cosP = 2 * rng() - 1;
      const sinP = Math.sqrt(Math.max(0, 1 - cosP * cosP));
      const lx = rad * sinP * Math.cos(theta);
      const ly = rad * sinP * Math.sin(theta);
      const lz = rad * cosP;

      posArr[o] = x + lx;
      posArr[o + 1] = y + ly;
      posArr[o + 2] = z + lz;
      posArr[o + 3] = starMass;

      const rCyl = Math.hypot(lx, ly);
      const vRot = 0.55 * vDisp * (rad / Math.max(1e-6, rCl));
      velArr[o] = vx + (rCyl > 1e-6 ? (-ly / rCyl) * vRot : 0) + (rng() - 0.5) * vDisp;
      velArr[o + 1] = vy + (rCyl > 1e-6 ? (lx / rCyl) * vRot : 0) + (rng() - 0.5) * vDisp;
      velArr[o + 2] = vz + (rng() - 0.5) * vDisp;
      velArr[o + 3] = this.refRho;

      metaArr[o] = j === 0 ? 1 : j % 4 === 0 ? 2 : 0;
      metaArr[o + 1] = 0.95;
      metaArr[o + 2] = 0.75;
      metaArr[o + 3] = j === 0 ? 2.1 : 1.15;
    }

    const baseIdx = this.count;
    this.device.queue.writeBuffer(this.posMassBuf, baseIdx * 16, posArr);
    this.device.queue.writeBuffer(this.velRhoBuf, baseIdx * 16, velArr);
    this.device.queue.writeBuffer(this.accBuf, baseIdx * 16, accArr);
    this.device.queue.writeBuffer(this.metaBuf, baseIdx * 16, metaArr);

    this.count += k;
    this.totalBaryonMass += totalNewMass;
    this.regime.effectiveBodies = this.count;
    this.regime.baryonMass = this.totalBaryonMass;
    if (this.config.starCount <= prevCount) {
      this.config.starCount = this.count;
    } else {
      const starsPerBody = this.config.starCount / prevCount;
      this.config.starCount += Math.max(k, Math.round(starsPerBody * totalMassMultiplier));
    }

    let b: number;
    if (this.trailTrackedCount < TRAIL_MAX_BODIES) {
      const prevTracked = this.trailTrackedCount;
      b = this.trailTrackedCount++;
      const maxRingLen = computeMaxTrailRingLen(this.trailTrackedCount);
      const targetRingLen = Math.min(this.trailRingLen, maxRingLen);
      if (
        targetRingLen < this.trailRingLen ||
        this.trailTrackedCount * this.trailRingLen > this.allocatedTrailSlots
      ) {
        this.repackTrailRing(targetRingLen, prevTracked);
      }
    } else {
      b = TRAIL_MAX_BODIES - 32 + (this.customTrailCursor++ % 32);
    }
    this.localTrailIndices[b] = baseIdx;
    this.trailSpawnTimes[b] = this.timeValue;
    this.device.queue.writeBuffer(
      this.trailIndicesBuf,
      b * 4,
      new Uint32Array([baseIdx])
    );

    const blankBody = new Float32Array(this.trailRingLen * 4);
    for (let s = 0; s < this.trailRingLen; s++) {
      const o = s * 4;
      blankBody[o] = x;
      blankBody[o + 1] = y;
      blankBody[o + 2] = z;
      blankBody[o + 3] = -1e9;
    }
    this.device.queue.writeBuffer(
      this.trailPosBuf,
      b * this.trailRingLen * 16,
      blankBody
    );

    this.ensureTrailCapacityForSteps(1, 0, this.trailDurationPhys);
    this.writeSimUniforms(this.regime.dtPhys, -1.0, this.simUniformFwdBuf);
    this.writeSimUniforms(this.regime.dtPhys, 1.0, this.simUniformInvBuf);
    this.writeSimUniforms(this.regime.dtPhys, -1.0, this.trailUniformBuf);

    const enc = this.device.createCommandEncoder();
    this.encodeGravityPasses(enc);
    const tPass = enc.beginComputePass();
    tPass.setPipeline(this.recordTrailsPipe);
    tPass.setBindGroup(0, this.recordTrailsBG);
    tPass.dispatchWorkgroups(1);
    tPass.end();
    this.device.queue.submit([enc.finish()]);

    this.trailSampleTimes[this.trailHead] = this.timeValue;
    this.trailHead = (this.trailHead + 1) % this.trailRingLen;
    if (this.trailSamples < this.trailRingLen) {
      this.trailSamples++;
    }

    const starCount = Math.max(2, Math.round(this.config.starCount));
    this.cachedStats = {
      ...this.cachedStats,
      starCount,
      particleCount: this.count,
      starsPerBody: starCount / this.count,
    };
  }

  /**
   * Computes a fast synchronous 32-point trajectory preview arc from the global halo/baryon potential.
   */
  predictTrajectory(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    steps = 32
  ): Float32Array {
    const G = this.regime.G;
    const R = this.regime.radiusPhys;
    const mBary = this.totalBaryonMass;
    const mHalf = Math.max(0.15 * R, this.cachedStats.halfMassRadius || 0.5 * R);
    const gmDm =
      G * this.regime.dmWeight * this.config.darkMatterRatio * mBary;
    const aDm = 0.72 * R;
    const epsDm = 0.25 * (R / 32);

    const evalAcc = (px: number, py: number, pz: number): [number, number, number] => {
      const r2 = px * px + py * py + pz * pz;
      const r = Math.sqrt(r2 + epsDm * epsDm);
      const baryDenom = r + mHalf;
      let factor = -(G * mBary) / (baryDenom * baryDenom * r);
      if (gmDm > 0) {
        const dmDenom = r + aDm;
        factor += -gmDm / (dmDenom * dmDenom * r);
      }
      return [px * factor, py * factor, pz * factor];
    };

    const stepDt = (this.regime.tDyn * 0.95) / Math.max(1, steps);
    return integratePreviewArc([x, y, z], [vx, vy, vz], evalAcc, stepDt, steps);
  }

  /**
   * Advances the simulation by `numSubsteps` of `dtPhys` directly on the GPU
   * and records strictly 1 trail vertex per simulation step, dynamically expanding
   * ring capacity on demand without skipping or resampling.
   */
  stepBatch(
    dtPhys: number,
    numSubsteps: number,
    trailDurationOverride?: number
  ): void {
    if (numSubsteps <= 0 || this.disposed) return;

    const activeTrailDur = trailDurationOverride ?? this.trailDurationPhys;

    this.stepLiveHalos(dtPhys * numSubsteps);
    this.writeSimUniforms(dtPhys, -1.0, this.simUniformFwdBuf);
    this.writeSimUniforms(dtPhys, 1.0, this.simUniformInvBuf);

    const partWGs = Math.ceil(this.count / 256);
    let remaining = numSubsteps;

    while (remaining > 0) {
      const chunk = Math.min(remaining, MAX_STEP_BATCH);
      remaining -= chunk;
      this.ensureTrailCapacityForSteps(chunk, dtPhys, activeTrailDur);
      let uploadCount = 0;

      for (let s = 0; s < chunk; s++) {
        this.timeValue += dtPhys;
        this.packSimUniforms(
          this.trailBatchArr,
          uploadCount * SIM_UNIFORM_BYTES,
          dtPhys,
          -1.0,
          this.trailHead,
          this.timeValue
        );
        this.trailStepSlot[s] = uploadCount++;
        this.trailSampleTimes[this.trailHead] = this.timeValue;
        this.trailHead = (this.trailHead + 1) % this.trailRingLen;
        if (this.trailSamples < this.trailRingLen) {
          this.trailSamples++;
        }
      }

      if (uploadCount > 0) {
        this.device.queue.writeBuffer(
          this.trailBatchUploadBuf,
          0,
          this.trailBatchArr,
          0,
          uploadCount * SIM_UNIFORM_BYTES
        );
      }

      const enc = this.device.createCommandEncoder();
      let activePass: GPUComputePassEncoder | null = null;
      for (let s = 0; s < chunk; s++) {
        if (!activePass) {
          activePass = enc.beginComputePass();
        }
        if (this.regime.solverMode === 'direct' && this.count <= 64) {
          activePass.setPipeline(this.directAdaptivePipe);
          activePass.setBindGroup(0, this.directAdaptiveBG);
          activePass.dispatchWorkgroups(1);
        } else {
          activePass.setPipeline(this.halfKickPipe);
          activePass.setBindGroup(0, this.halfKickBG);
          activePass.dispatchWorkgroups(partWGs);

          this.encodeGravityPassesInPass(activePass);

          activePass.setPipeline(this.secondKickPipe);
          activePass.setBindGroup(0, this.secondKickBG);
          activePass.dispatchWorkgroups(partWGs);
        }

        const slot = this.trailStepSlot[s];
        if (slot >= 0) {
          activePass.end();
          activePass = null;
          enc.copyBufferToBuffer(
            this.trailBatchUploadBuf,
            slot * SIM_UNIFORM_BYTES,
            this.trailUniformBuf,
            0,
            SIM_UNIFORM_BYTES
          );
          const tPass = enc.beginComputePass();
          tPass.setPipeline(this.recordTrailsPipe);
          tPass.setBindGroup(0, this.recordTrailsBG);
          tPass.dispatchWorkgroups(1);
          tPass.end();
        }
      }
      if (activePass) {
        activePass.end();
        activePass = null;
      }
      const runMergerNow =
        this.mergersEnabled &&
        remaining === 0 &&
        this.count > 1 &&
        (this.count <= 100000 || this.mergeTick++ % 2 === 0);
      if (runMergerNow) {
        const mPass = enc.beginComputePass();
        mPass.setPipeline(this.p3mClearPipe);
        mPass.setBindGroup(0, this.p3mClearBG);
        mPass.dispatchWorkgroups(Math.ceil(GRID_SIZE / 256));

        mPass.setPipeline(this.mergeHashBuildPipe);
        mPass.setBindGroup(0, this.mergeHashBuildBG);
        mPass.dispatchWorkgroups(partWGs);

        mPass.setPipeline(this.mergeFindPartnerPipe);
        mPass.setBindGroup(0, this.mergeFindPartnerBG);
        mPass.dispatchWorkgroups(partWGs);

        mPass.setPipeline(this.mergeResolveRootPipe);
        mPass.setBindGroup(0, this.mergeResolveRootBG);
        mPass.dispatchWorkgroups(partWGs);

        mPass.setPipeline(this.mergeApplyRootsPipe);
        mPass.setBindGroup(0, this.mergeApplyRootsBG);
        mPass.dispatchWorkgroups(partWGs);

        mPass.setPipeline(this.mergeClearAbsorbedPipe);
        mPass.setBindGroup(0, this.mergeClearAbsorbedBG);
        mPass.dispatchWorkgroups(partWGs);
        mPass.end();
      }
      this.device.queue.submit([enc.finish()]);
    }
  }

  resize(): { width: number; height: number; aspect: number } {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const clientW = Math.max(1, this.canvas.clientWidth);
    const clientH = Math.max(1, this.canvas.clientHeight);
    const w = Math.max(1, Math.round(clientW * dpr));
    const h = Math.max(1, Math.round(clientH * dpr));

    if (w !== this.width || h !== this.height || dpr !== this.dpr) {
      this.width = w;
      this.height = h;
      this.dpr = dpr;
      this.canvas.width = w;
      this.canvas.height = h;

      this.sceneTex?.destroy();
      this.bloomATex?.destroy();
      this.bloomBTex?.destroy();

      const usage =
        GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING;
      this.sceneTex = this.device.createTexture({
        size: [w, h],
        format: 'rgba16float',
        usage,
      });

      const bw = Math.max(1, w >> 2);
      const bh = Math.max(1, h >> 2);
      this.bloomATex = this.device.createTexture({
        size: [bw, bh],
        format: 'rgba16float',
        usage,
      });
      this.bloomBTex = this.device.createTexture({
        size: [bw, bh],
        format: 'rgba16float',
        usage,
      });

      this.device.queue.writeBuffer(
        this.blurHorizBuf,
        0,
        new Float32Array([1 / bw, 0, 0, 0])
      );
      this.device.queue.writeBuffer(
        this.blurVertBuf,
        0,
        new Float32Array([0, 1 / bh, 0, 0])
      );

      const sceneView = this.sceneTex.createView();
      const bloomAView = this.bloomATex.createView();
      const bloomBView = this.bloomBTex.createView();
      this.sceneView = sceneView;
      this.bloomAView = bloomAView;
      this.bloomBView = bloomBView;

      this.brightBG = this.device.createBindGroup({
        layout: this.brightPipe.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: this.linearSampler },
          { binding: 1, resource: sceneView },
        ],
      });

      this.blurHFromABG = this.device.createBindGroup({
        layout: this.blurPipe.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: this.linearSampler },
          { binding: 1, resource: bloomAView },
          { binding: 2, resource: { buffer: this.blurHorizBuf } },
        ],
      });

      this.blurVFromBBG = this.device.createBindGroup({
        layout: this.blurPipe.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: this.linearSampler },
          { binding: 1, resource: bloomBView },
          { binding: 2, resource: { buffer: this.blurVertBuf } },
        ],
      });

      this.compositeBG = this.device.createBindGroup({
        layout: this.compositePipe.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: this.linearSampler },
          { binding: 1, resource: sceneView },
          { binding: 2, resource: bloomAView },
          { binding: 3, resource: { buffer: this.renderUniformBuf } },
        ],
      });
    }

    return {
      width: this.width,
      height: this.height,
      aspect: this.width / this.height,
    };
  }

  render(camera: OrbitCamera, visual: VisualConfig): void {
    if (this.disposed) return;
    if (!this.sceneTex || !this.bloomATex || !this.bloomBTex) {
      this.resize();
    }

    const f32 = this.renderUniformF32;
    const u32 = this.renderUniformU32;
    const worldScale = Math.max(0.02, this.regime.radiusPhys / 32.0);
    const particleScale =
      this.count <= 25
        ? 2.2
        : this.count <= 1000
          ? 1.55
          : Math.min(1.5, Math.max(0.55, Math.sqrt(50000 / this.count)));

    f32.set(camera.viewProjWebGPU, 0);
    f32[16] = camera.forwardDir[0];
    f32[17] = camera.forwardDir[1];
    f32[18] = camera.forwardDir[2];
    f32[19] = worldScale;

    f32[20] = this.width;
    f32[21] = this.height;
    f32[22] = this.dpr;
    f32[23] = visual.starSize;

    f32[24] = particleScale;
    f32[25] = visual.exposure;
    f32[26] = visual.bloomStrength;
    f32[27] = COLOR_MODE_INDEX[visual.colorMode];

    const trailDur = visual.trailDurationFrac * this.regime.maxTrailDuration;
    const baseAlpha = this.count <= 64 ? 0.72 : 0.24;
    f32[28] = this.timeValue;
    f32[29] = trailDur;
    f32[30] = baseAlpha;
    f32[31] = this.totalBaryonMass / this.count;

    const logMin = Math.log10(Math.max(1e-18, this.massSummary.min));
    const logMax = Math.log10(Math.max(1e-18, this.massSummary.max));
    const invLogSpan = logMax - logMin > 1e-6 ? 1 / (logMax - logMin) : 0;
    f32[32] = logMin;
    f32[33] = invLogSpan;
    f32[34] = 1 / Math.max(1e-12, this.refRho);
    f32[35] = this.regime.radiusPhys;

    u32[36] = this.count;
    u32[37] = this.regime.kind === 'stellar' ? 1 : 0;
    u32[38] = this.config.massDistribution === 'central-dominant' ? 1 : 0;
    u32[39] = REGIME_KIND_INDEX[this.regime.kind];

    const samples = this.trailSamples;
    const ringLen = this.trailRingLen;
    const rawOldestSlot =
      samples === 0 ? 0 : (this.trailHead - samples + ringLen) % ringLen;
    let startS = 0;
    if (samples > 1 && trailDur > 0) {
      const cutoffTime = this.timeValue - trailDur;
      let lo = 0;
      let hi = samples - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        const idx1 = (rawOldestSlot + mid + 1) % ringLen;
        if (this.trailSampleTimes[idx1] <= cutoffTime) {
          lo = mid + 1;
        } else {
          hi = mid;
        }
      }
      startS = lo;
    }
    const activeTrailSamples = Math.max(0, samples - startS);
    const activeOldestSlot =
      ringLen > 0 ? (rawOldestSlot + startS) % ringLen : 0;
    u32[40] = activeTrailSamples;
    u32[41] = activeOldestSlot;
    u32[42] = this.trailTrackedCount;
    u32[43] = ringLen;

    const hasSelected =
      this.selectedBodyIdx !== null &&
      this.selectedBodyIdx >= 0 &&
      this.selectedBodyIdx < this.count;
    u32[44] = hasSelected ? (this.selectedBodyIdx as number) : 0xffffffff;
    u32[45] = this.hdrSwapchainActive ? (visual.hdrDisplay ? 1 : 2) : 0;
    u32[46] = visual.corotatingFrame ? 1 : 0;
    u32[47] = 0;
    f32[48] = this.selectedFollowSince;
    f32[49] =
      (this.hdrSwapchainActive || this.hdrDisplayScreen) && visual.hdrDisplay
        ? 2.4
        : 1.0;
    f32[50] = typeof performance !== 'undefined' ? performance.now() * 0.001 : 0;
    f32[51] = Math.max(0.3, visual.trailWidth);

    this.device.queue.writeBuffer(
      this.renderUniformBuf,
      0,
      this.renderUniformArr
    );

    const enc = this.device.createCommandEncoder();

    // 1. HDR Scene Pass (alpha = 0 bloom mask; stars/flashes write alpha, trails stay crisp)
    const scenePass = enc.beginRenderPass({
      colorAttachments: [
        {
          view: this.sceneView!,
          clearValue: { r: 0, g: 0, b: 0, a: 0 },
          loadOp: 'clear',
          storeOp: 'store',
        },
      ],
    });

    scenePass.setPipeline(this.bgRenderPipe);
    scenePass.setBindGroup(0, this.bgRenderBG);
    scenePass.draw(6, BG_STAR_COUNT);

    if (visual.showReferenceGrid && this.gridVertexCount > 0) {
      scenePass.setPipeline(this.gridRenderPipe);
      scenePass.setBindGroup(0, this.gridRenderBG);
      scenePass.draw(this.gridVertexCount);
    }

    if (visual.showTrails && activeTrailSamples > 0 && this.trailTrackedCount > 0) {
      scenePass.setPipeline(this.trailRenderPipe);
      scenePass.setBindGroup(0, this.trailRenderBG);
      scenePass.draw(6, this.trailTrackedCount * activeTrailSamples);
    }

    scenePass.setPipeline(this.galaxyRenderPipe);
    scenePass.setBindGroup(0, this.galaxyRenderBG);
    scenePass.draw(6, this.count);

    scenePass.setPipeline(this.flashRenderPipe);
    scenePass.setBindGroup(0, this.flashRenderBG);
    scenePass.draw(6, 64);
    scenePass.end();

    // 2. Bloom Extraction & 2-pass Separable Gaussian Blur
    if (visual.bloomStrength > 0.001) {
      const bExtract = enc.beginRenderPass({
        colorAttachments: [
          {
            view: this.bloomAView!,
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
      });
      bExtract.setPipeline(this.brightPipe);
      bExtract.setBindGroup(0, this.brightBG);
      bExtract.draw(3);
      bExtract.end();

      for (let pass = 0; pass < 2; pass++) {
        const hBlur = enc.beginRenderPass({
          colorAttachments: [
            {
              view: this.bloomBView!,
              clearValue: { r: 0, g: 0, b: 0, a: 1 },
              loadOp: 'clear',
              storeOp: 'store',
            },
          ],
        });
        hBlur.setPipeline(this.blurPipe);
        hBlur.setBindGroup(0, this.blurHFromABG);
        hBlur.draw(3);
        hBlur.end();

        const vBlur = enc.beginRenderPass({
          colorAttachments: [
            {
              view: this.bloomAView!,
              clearValue: { r: 0, g: 0, b: 0, a: 1 },
              loadOp: 'clear',
              storeOp: 'store',
            },
          ],
        });
        vBlur.setPipeline(this.blurPipe);
        vBlur.setBindGroup(0, this.blurVFromBBG);
        vBlur.draw(3);
        vBlur.end();
      }
    } else {
      const clearBloom = enc.beginRenderPass({
        colorAttachments: [
          {
            view: this.bloomAView!,
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
      });
      clearBloom.end();
    }

    // 3. Final ACES Filmic Composite to Swapchain
    if (!this.context) return;
    const swapView = this.context.getCurrentTexture().createView();
    const compPass = enc.beginRenderPass({
      colorAttachments: [
        {
          view: swapView,
          clearValue: { r: 0, g: 0, b: 0, a: 1 },
          loadOp: 'clear',
          storeOp: 'store',
        },
      ],
    });
    compPass.setPipeline(this.compositePipe);
    compPass.setBindGroup(0, this.compositeBG);
    compPass.draw(3);
    compPass.end();

    this.device.queue.submit([enc.finish()]);
  }

  isHdrActive(): boolean {
    return this.hdrSwapchainActive;
  }

  async pickBodyAtScreen(
    clientX: number,
    clientY: number,
    rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
    camera: OrbitCamera,
    hitRadiusPx = 22
  ): Promise<number | null> {
    if (this.disposed || this.pickPending || this.count === 0) return null;
    this.pickPending = true;

    try {
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const clickX = clientX - rect.left;
      const clickY = clientY - rect.top;

      this.pickUniformF32.set(camera.viewProjWebGPU, 0);
      this.pickUniformF32[16] = w;
      this.pickUniformF32[17] = h;
      this.pickUniformF32[18] = clickX;
      this.pickUniformF32[19] = clickY;
      this.pickUniformF32[20] = hitRadiusPx;
      this.pickUniformF32[21] = this.count;
      this.pickUniformF32[22] = 0;
      this.pickUniformF32[23] = 0;

      this.device.queue.writeBuffer(this.pickUniformBuf, 0, this.pickUniformF32);

      const wgs = Math.min(MAX_PICK_WORKGROUPS, Math.ceil(this.count / 256));
      const enc = this.device.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(this.pickStarPipe);
      pass.setBindGroup(0, this.pickStarBG);
      pass.dispatchWorkgroups(wgs);
      pass.end();
      enc.copyBufferToBuffer(this.pickOutBuf, 0, this.pickStagingBuf, 0, wgs * 8);
      this.device.queue.submit([enc.finish()]);

      await this.pickStagingBuf.mapAsync(GPUMapMode.READ, 0, wgs * 8);
      if (this.disposed) {
        this.pickStagingBuf.unmap();
        return null;
      }

      const view = new DataView(
        this.pickStagingBuf.getMappedRange(0, wgs * 8)
      );
      let bestScore = 1e8;
      let bestIdx = -1;
      for (let g = 0; g < wgs; g++) {
        const sc = view.getFloat32(g * 8, true);
        const idx = view.getUint32(g * 8 + 4, true);
        if (sc < bestScore && idx < this.count) {
          bestScore = sc;
          bestIdx = idx;
        }
      }
      this.pickStagingBuf.unmap();
      return bestIdx >= 0 ? bestIdx : null;
    } catch {
      return null;
    } finally {
      this.pickPending = false;
    }
  }

  selectBody(idx: number | null): void {
    if (this.disposed || idx === null || idx < 0 || idx >= this.count) {
      this.selectedBodyIdx = null;
      this.selectedFollowSince = -1e9;
      this.cachedSelectedInfo = null;
      return;
    }

    this.selectedBodyIdx = idx;
    this.cachedSelectedInfo = null;

    let trackedSlot = -1;
    for (let b = 0; b < this.trailTrackedCount; b++) {
      if (this.localTrailIndices[b] === idx) {
        trackedSlot = b;
        break;
      }
    }

    if (trackedSlot !== -1) {
      this.selectedFollowSince = this.trailSpawnTimes[trackedSlot];
      this.writeSimUniforms(
        this.regime.dtPhys,
        -1.0,
        this.copyTrailUniformBuf,
        trackedSlot
      );
      const enc = this.device.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(this.copySelectedTrailPipe);
      pass.setBindGroup(0, this.copySelectedTrailBG);
      pass.dispatchWorkgroups(Math.ceil(this.trailRingLen / 256));
      pass.end();
      this.device.queue.submit([enc.finish()]);
    } else {
      this.ensureTrailCapacityForSteps(1, 0, this.trailDurationPhys);
      this.selectedFollowSince = this.timeValue;
      const blankSel = new Float32Array(this.trailRingLen * 4);
      for (let t = 0; t < this.trailRingLen; t++) {
        blankSel[t * 4 + 3] = -1e9;
      }
      this.device.queue.writeBuffer(this.selectedTrailPosBuf, 0, blankSel);
      this.writeSimUniforms(this.regime.dtPhys, -1.0, this.trailUniformBuf);
      const enc = this.device.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(this.recordTrailsPipe);
      pass.setBindGroup(0, this.recordTrailsBG);
      pass.dispatchWorkgroups(1);
      pass.end();
      this.device.queue.submit([enc.finish()]);

      this.trailSampleTimes[this.trailHead] = this.timeValue;
      this.trailHead = (this.trailHead + 1) % this.trailRingLen;
      if (this.trailSamples < this.trailRingLen) {
        this.trailSamples++;
      }
    }
  }

  getSelectedBodyInfo(): SelectedBodyInfo | null {
    if (this.selectedBodyIdx === null || this.cachedSelectedInfo?.index !== this.selectedBodyIdx) {
      return null;
    }
    return this.cachedSelectedInfo;
  }

  pollSelectedBody(onUpdate?: (info: SelectedBodyInfo) => void): void {
    const idx = this.selectedBodyIdx;
    if (
      this.disposed ||
      this.selectedReadbackPending ||
      idx === null ||
      idx < 0 ||
      idx >= this.count
    ) {
      return;
    }

    this.selectedReadbackPending = true;
    const enc = this.device.createCommandEncoder();
    enc.copyBufferToBuffer(
      this.posMassBuf,
      idx * 16,
      this.selectedReadbackStagingBuf,
      0,
      16
    );
    enc.copyBufferToBuffer(
      this.velRhoBuf,
      idx * 16,
      this.selectedReadbackStagingBuf,
      16,
      16
    );
    this.device.queue.submit([enc.finish()]);

    this.selectedReadbackStagingBuf
      .mapAsync(GPUMapMode.READ, 0, 32)
      .then(() => {
        if (this.disposed) {
          this.selectedReadbackStagingBuf.unmap();
          return;
        }
        const f = new Float32Array(
          this.selectedReadbackStagingBuf.getMappedRange(0, 32)
        );
        const x = f[0];
        const y = f[1];
        const z = f[2];
        const mass = f[3];
        const vx = f[4];
        const vy = f[5];
        const vz = f[6];
        this.selectedReadbackStagingBuf.unmap();
        this.selectedReadbackPending = false;

        if (this.selectedBodyIdx === idx) {
          const info: SelectedBodyInfo = {
            index: idx,
            mass,
            speedKmS: Math.hypot(vx, vy, vz) * this.regime.velToKmS,
            distFromOrigin: Math.hypot(x, y, z),
            worldPos: [x, y, z],
            worldVel: [vx, vy, vz],
          };
          this.cachedSelectedInfo = info;
          onUpdate?.(info);
        }
      })
      .catch(() => {
        this.selectedReadbackPending = false;
      });
  }

  getLatestStats(fps: number): SimStats {
    return {
      ...this.cachedStats,
      fps,
      highFidelity: this.highFidelity,
      timeValue: this.timeValue,
      phase: this.classifyPhase(this.cachedStats.diskFlatness),
    };
  }

  /**
   * Triggers a non-blocking async readback of 1,024 sampled particles to update
   * physical diagnostics without stalling the GPU pipeline.
   */
  pollStats(fps: number, onUpdate: (stats: SimStats) => void): void {
    if (this.statsReadbackPending || this.disposed) return;
    this.statsReadbackPending = true;

    const sampleCount = Math.min(this.count, STATS_SAMPLE_COUNT);
    const enc = this.device.createCommandEncoder();
    const pass = enc.beginComputePass();
    pass.setPipeline(this.sampleStatsPipe);
    pass.setBindGroup(0, this.sampleStatsBG);
    pass.dispatchWorkgroups(Math.ceil(STATS_SAMPLE_COUNT / 256));
    pass.end();
    enc.copyBufferToBuffer(
      this.statsGpuBuf,
      0,
      this.statsStagingBuf,
      0,
      STATS_SAMPLE_COUNT * 32
    );
    enc.copyBufferToBuffer(
      this.mergeCountersBuf,
      0,
      this.mergeCounterStagingBuf,
      0,
      8
    );
    this.device.queue.submit([enc.finish()]);

    Promise.all([
      this.statsStagingBuf.mapAsync(GPUMapMode.READ),
      this.mergeCounterStagingBuf.mapAsync(GPUMapMode.READ),
    ])
      .then(() => {
        if (this.disposed) {
          this.statsStagingBuf.unmap();
          this.mergeCounterStagingBuf.unmap();
          return;
        }
        const mapped = new Float32Array(
          this.statsStagingBuf.getMappedRange(0, STATS_SAMPLE_COUNT * 32)
        );
        const copy = new Float32Array(mapped);
        this.statsStagingBuf.unmap();

        const mMapped = new Uint32Array(
          this.mergeCounterStagingBuf.getMappedRange(0, 8)
        );
        this.mergedCount = mMapped[0];
        this.mergeCounterStagingBuf.unmap();

        this.statsReadbackPending = false;

        this.cachedStats = this.computeStatsFromArrays(
          copy,
          null,
          sampleCount,
          fps,
          false
        );
        onUpdate(this.cachedStats);
      })
      .catch(() => {
        this.statsReadbackPending = false;
      });
  }

  private computeStatsFromArrays(
    primary: Float32Array,
    secondary: Float32Array | null,
    sampleCount: number,
    fps: number,
    isSeparateArrays: boolean
  ): SimStats {
    let sumZ2 = 0;
    let sumRCyl2 = 0;
    let totalLz = 0;
    let sumM = 0;
    let maxSpeed = 0;
    const radii: number[] = [];

    const maxR = Math.max(2, this.regime.radiusPhys * 1.4);
    const numBins = 16;
    const binVtan = new Float64Array(numBins);
    const binCount = new Int32Array(numBins);
    const binMass = new Float64Array(numBins);

    let keSample = 0;
    const samplePx: number[] = [];
    const samplePy: number[] = [];
    const samplePz: number[] = [];
    const sampleMass: number[] = [];
    const pairStride = Math.max(1, Math.floor(sampleCount / 160));

    for (let i = 0; i < sampleCount; i++) {
      const pIdx = isSeparateArrays ? i * 4 : i * 8;
      const vIdx = isSeparateArrays ? i * 4 : i * 8 + 4;
      const vArr = isSeparateArrays ? secondary! : primary;

      const x = primary[pIdx];
      const y = primary[pIdx + 1];
      const z = primary[pIdx + 2];
      const m = primary[pIdx + 3];
      if (m <= 0) continue;

      const vx = vArr[vIdx];
      const vy = vArr[vIdx + 1];
      const vz = vArr[vIdx + 2];

      const rCyl2 = x * x + y * y;
      const rCyl = Math.sqrt(rCyl2);
      const r3d = Math.sqrt(rCyl2 + z * z);
      radii.push(r3d);

      sumZ2 += z * z;
      sumRCyl2 += rCyl2;

      const lz = x * vy - y * vx;
      totalLz += m * lz;
      sumM += m;

      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
      if (speed > maxSpeed) maxSpeed = speed;
      keSample += 0.5 * m * (vx * vx + vy * vy + vz * vz);

      if (i % pairStride === 0) {
        samplePx.push(x);
        samplePy.push(y);
        samplePz.push(z);
        sampleMass.push(m);
      }

      if (rCyl < maxR) {
        const b = Math.min(numBins - 1, ((rCyl / maxR) * numBins) | 0);
        binMass[b] += m;
        if (rCyl > 1e-4) {
          binVtan[b] += Math.abs(lz / rCyl);
          binCount[b]++;
        }
      }
    }

    const scaleMassFactor = sumM > 0 ? this.totalBaryonMass / sumM : 1;
    for (let b = 0; b < numBins; b++) {
      binMass[b] *= scaleMassFactor;
    }
    const { rotationCurve, rotationCurveKeplerian } = buildRotationCurves(
      binVtan,
      binCount,
      binMass,
      maxR,
      this.regime.G,
      this.regime.velToKmS
    );

    const ke = keSample * scaleMassFactor;
    let peSample = 0;
    let pePairMass = 0;
    const mPairs = samplePx.length;
    const epsPe =
      this.count <= 25 ? 0.002 * this.regime.radiusPhys : 0.04 * this.regime.radiusPhys;
    const epsPe2 = epsPe * epsPe;
    for (let i = 0; i < mPairs; i++) pePairMass += sampleMass[i];
    for (let i = 0; i < mPairs; i++) {
      for (let j = i + 1; j < mPairs; j++) {
        const dx = samplePx[j] - samplePx[i];
        const dy = samplePy[j] - samplePy[i];
        const dz = samplePz[j] - samplePz[i];
        const r = Math.sqrt(dx * dx + dy * dy + dz * dz + epsPe2);
        peSample -= (this.regime.G * sampleMass[i] * sampleMass[j]) / r;
      }
    }
    const pairScale = pePairMass > 0 ? (this.totalBaryonMass / pePairMass) ** 2 : 1;
    let pe = peSample * pairScale;

    if (this.regime.dmWeight > 0 || this.regime.coreAnchorWeight > 0) {
      const R = this.regime.radiusPhys;
      const gmDm =
        this.regime.G * this.regime.dmWeight * this.config.darkMatterRatio * this.totalBaryonMass;
      const aDm = 0.72 * R;
      const epsDm = 0.25 * (R / 32);
      const gmCore = this.regime.G * this.regime.coreAnchorWeight * 0.025 * this.totalBaryonMass;
      const epsCore = 1.2 * (R / 32);
      let extSum = 0;
      for (let i = 0; i < sampleCount; i++) {
        const pIdx = isSeparateArrays ? i * 4 : i * 8;
        const x = primary[pIdx];
        const y = primary[pIdx + 1];
        const z = primary[pIdx + 2];
        const m = primary[pIdx + 3];
        if (m <= 0) continue;
        const r2 = x * x + y * y + z * z;
        let phi = 0;
        if (gmDm > 0) phi -= gmDm / (Math.sqrt(r2 + epsDm * epsDm) + aDm);
        if (gmCore > 0) phi -= gmCore / Math.sqrt(r2 + epsCore * epsCore);
        extSum += m * phi;
      }
      pe += extSum * scaleMassFactor;
    }

    const totalEnergy = ke + pe;
    const absPe = Math.abs(pe);
    const virialRatio = absPe > 1e-18 ? (2 * ke) / absPe : 1;
    const energyDriftPct =
      Math.abs(this.initialEnergy) > 1e-18
        ? ((totalEnergy - this.initialEnergy) / Math.abs(this.initialEnergy)) * 100
        : 0;

    const liveSamples = Math.max(1, radii.length);
    const rmsZ = Math.sqrt(sumZ2 / liveSamples);
    const rmsR = Math.sqrt(sumRCyl2 / liveSamples);
    const diskFlatness = rmsR > 1e-4 ? rmsZ / rmsR : 1.0;

    let peakVelPhys = 0;
    if (this.count <= 25) {
      peakVelPhys = maxSpeed;
    } else {
      for (let b = 0; b < numBins; b++) {
        if (binCount[b] >= 3) {
          const avg = binVtan[b] / binCount[b];
          if (avg > peakVelPhys) peakVelPhys = avg;
        }
      }
      if (peakVelPhys === 0) peakVelPhys = maxSpeed;
    }

    radii.sort((a, b) => a - b);
    const halfMassRadius = radii[radii.length >> 1] ?? 0;

    const liveParticles = Math.max(1, this.count - this.mergedCount);
    const starCount =
      this.config.starCount === this.count
        ? liveParticles
        : Math.max(2, Math.round(this.config.starCount));
    const starsPerBody = starCount / liveParticles;

    return {
      timeValue: this.timeValue,
      timeUnit: this.regime.timeUnit,
      baseDt: this.regime.dtPhys,
      maxTrailDuration: this.regime.maxTrailDuration,
      epochDuration: this.regime.epochDuration,
      phase: this.classifyPhase(diskFlatness),
      fps,
      starCount,
      particleCount: liveParticles,
      starsPerBody,
      solverMode: this.regime.solverMode,
      backend: 'webgpu',
      highFidelity: this.highFidelity,
      adaptiveFactor: this.adaptiveTimestep ? this.lastAdaptiveFactor : 1,
      regimeKind: this.regime.kind,
      lengthUnit: this.regime.lengthUnit,
      diskFlatness,
      halfMassRadius,
      peakRotationKmS: peakVelPhys * this.regime.velToKmS,
      angularMomentumZ: sumM > 0 ? totalLz : 0,
      massMin: this.massSummary.min,
      massMax: this.massSummary.max,
      massMedian: this.massSummary.median,
      massRatioActual: this.massSummary.ratio,
      massHistogram: this.massSummary.histogram,
      rotationCurve,
      rotationCurveKeplerian,
      virialRatio,
      totalEnergy,
      energyDriftPct,
      mergedCount: this.mergedCount,
    };
  }

  private classifyPhase(diskFlatness: number): GalaxyPhase {
    if (this.count === 2) return 'Binary Orbit';
    if (this.count <= 25) return 'Few-Body System';
    if (this.regime.kind === 'cluster') {
      return this.timeValue < this.regime.tDyn * 2.5
        ? 'Cluster Collapse'
        : 'Virialized Cluster';
    }

    const tFrac = this.timeValue / Math.max(1e-6, this.regime.epochDuration);
    if (tFrac < 0.025) return 'Protogalactic Cloud';
    if (tFrac < 0.12) return 'Gravitational Collapse';
    if (
      tFrac < 0.28 &&
      diskFlatness > Math.max(0.24, this.initialFlatness * 0.55)
    ) {
      return 'Disk Settling';
    }
    if (tFrac < 0.64) return 'Spiral Structure';
    return 'Mature Galaxy';
  }

  dispose(): void {
    this.disposed = true;
    this.sceneTex?.destroy();
    this.bloomATex?.destroy();
    this.bloomBTex?.destroy();
    this.posMassBuf?.destroy();
    this.velRhoBuf?.destroy();
    this.accBuf?.destroy();
    this.metaBuf?.destroy();
    this.gridMassAtomicBuf.destroy();
    this.fftReBuf.destroy();
    this.fftImBuf.destroy();
    this.rhoGridBuf.destroy();
    this.forceGridBuf.destroy();
    this.greenKBuf.destroy();
    this.p3mHeadBuf.destroy();
    this.p3mNextBuf?.destroy();
    this.mergeParentBuf?.destroy();
    this.mergeCountersBuf.destroy();
    this.mergeCounterStagingBuf.destroy();
    this.mergeFlashesBuf.destroy();
    this.trailIndicesBuf.destroy();
    this.trailPosBuf.destroy();
    this.selectedTrailPosBuf.destroy();
    this.bgStarsBuf.destroy();
    this.gridVertsBuf.destroy();
    this.statsGpuBuf.destroy();
    this.statsStagingBuf.destroy();
    this.pickOutBuf.destroy();
    this.pickStagingBuf.destroy();
    this.selectedReadbackStagingBuf.destroy();
    this.simUniformFwdBuf.destroy();
    this.simUniformInvBuf.destroy();
    this.trailUniformBuf.destroy();
    this.trailBatchUploadBuf.destroy();
    this.copyTrailUniformBuf.destroy();
    this.repackUniformBuf.destroy();
    this.pickUniformBuf.destroy();
    this.renderUniformBuf.destroy();
    this.blurHorizBuf.destroy();
    this.blurVertBuf.destroy();
    this.device.destroy();
  }
}

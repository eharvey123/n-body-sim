import { computeScaleRegime, ScaleRegime } from './scaleRegime';
import { integratePreviewArc, RollingRateCounter } from './telemetry';
import { MergerFlashEvent } from './mergers';
import {
  SelectedBodyInfo,
  SimConfig,
  SimStats,
  VisualConfig,
} from '../types';
import {
  WorkerInMessage,
  WorkerOutMessage,
  WorkerVisualState,
} from './simWorker';

function toWorkerVisual(v: VisualConfig): WorkerVisualState {
  return {
    adaptiveTimestep: v.adaptiveTimestep,
    shortRangeP3M: v.shortRangeP3M,
    relativisticGR: v.relativisticGR,
    highFidelity: v.highFidelity,
    hiFiConfig: { ...v.hiFiConfig },
    corotatingFrame: v.corotatingFrame,
    mergersEnabled: v.mergersEnabled,
    mergeRadiusKpc: v.mergeRadiusKpc,
    trailDurationFrac: v.trailDurationFrac,
    colorMode: v.colorMode,
    showTrails: v.showTrails,
  };
}

/**
 * Main-thread bridge to the dedicated Web Worker running `GalaxySimulation`.
 * Owns zero-copy transferable ping-pong render & trail buffers so physics
 * and telemetry never stall UI input, camera orbit, or WebGL2 drawing.
 */
export class SimWorkerClient {
  private readonly worker: Worker;
  private disposed = false;

  config: SimConfig;
  regime: ScaleRegime;
  count: number;
  selectedBodyIdx: number | null = null;
  latestStats: SimStats | null = null;
  latestSelectedBody: SelectedBodyInfo | null = null;

  renderBuf: Float32Array | null = null;
  trailBuf: Float32Array | null = null;
  trailVertCount = 0;
  pendingParticlesUpload = false;
  pendingTrailsUpload = false;
  pendingFlashes: MergerFlashEvent[] = [];

  private spareRenderBuf: ArrayBuffer | null = null;
  private spareTrailBuf: ArrayBuffer | null = null;
  private tickInFlight = false;
  private readonly simRateCounter = new RollingRateCounter(0);
  private nextPickId = 1;
  private readonly pickResolvers = new Map<
    number,
    (res: { pickedIdx: number | null; selectedBody: SelectedBodyInfo | null }) => void
  >();

  onStats?: (stats: SimStats) => void;
  onSelectedBody?: (info: SelectedBodyInfo | null) => void;

  constructor(
    config: SimConfig,
    visual: VisualConfig,
    cameraDir: [number, number, number]
  ) {
    this.config = { ...config };
    this.regime = computeScaleRegime(this.config);
    this.count = this.regime.effectiveBodies;

    this.worker = new Worker(new URL('./simWorker.ts', import.meta.url), {
      type: 'module',
    });
    this.worker.onmessage = (ev: MessageEvent<WorkerOutMessage>) => {
      if (this.disposed) return;
      this.handleMessage(ev.data);
    };

    const initMsg: WorkerInMessage = {
      type: 'init',
      config: this.config,
      visual: toWorkerVisual(visual),
      cameraDir,
    };
    this.tickInFlight = true;
    this.worker.postMessage(initMsg);
  }

  private handleMessage(m: WorkerOutMessage): void {
    if (m.type === 'frame') {
      this.tickInFlight = false;
      if (m.stepped) {
        this.simRateCounter.tick(performance.now(), 400);
      }
      this.count = m.count;
      this.regime = m.regime;
      this.latestSelectedBody = m.selectedBody;
      this.selectedBodyIdx = m.selectedBody ? m.selectedBody.index : null;
      this.onSelectedBody?.(m.selectedBody);

      if (m.stats) {
        this.latestStats = m.stats;
        this.onStats?.(m.stats);
      }
      if (m.flashes.length > 0) {
        for (let i = 0; i < m.flashes.length; i++) {
          if (this.pendingFlashes.length < 128) {
            this.pendingFlashes.push(m.flashes[i]);
          }
        }
      }

      if (m.particlesUpdated && m.renderBuf) {
        if (this.renderBuf && this.renderBuf.buffer !== m.renderBuf.buffer) {
          this.spareRenderBuf = this.renderBuf.buffer as ArrayBuffer;
        }
        this.renderBuf = m.renderBuf;
        this.pendingParticlesUpload = true;
      }

      if (m.trailsUpdated) {
        this.trailVertCount = m.trailVertCount;
        if (m.trailBuf) {
          if (this.trailBuf && this.trailBuf.buffer !== m.trailBuf.buffer) {
            this.spareTrailBuf = this.trailBuf.buffer as ArrayBuffer;
          }
          this.trailBuf = m.trailBuf;
          this.pendingTrailsUpload = true;
        } else {
          this.trailVertCount = 0;
        }
      }
      return;
    }

    if (m.type === 'pickResult') {
      this.count = m.count;
      this.latestSelectedBody = m.selectedBody;
      this.selectedBodyIdx = m.selectedBody ? m.selectedBody.index : null;
      this.onSelectedBody?.(m.selectedBody);
      if (m.trailsUpdated && m.trailBuf) {
        if (this.trailBuf && this.trailBuf.buffer !== m.trailBuf.buffer) {
          this.spareTrailBuf = this.trailBuf.buffer as ArrayBuffer;
        }
        this.trailBuf = m.trailBuf;
        this.trailVertCount = m.trailVertCount;
        this.pendingTrailsUpload = true;
      }
      const resolver = this.pickResolvers.get(m.requestId);
      if (resolver) {
        this.pickResolvers.delete(m.requestId);
        resolver({
          pickedIdx: m.pickedIdx,
          selectedBody: m.selectedBody,
        });
      }
    }
  }

  getSimFps(now = performance.now()): number {
    return this.simRateCounter.peek(now, 800);
  }

  resetSimRate(now = performance.now()): void {
    this.simRateCounter.reset(now, 0);
  }

  requestTick(
    playing: boolean,
    timeStepScale: number,
    fpsSmoothed: number,
    visual: VisualConfig,
    cameraDir: [number, number, number],
    wantStats: boolean
  ): boolean {
    if (this.disposed || this.tickInFlight) return false;
    this.tickInFlight = true;
    const transfers: Transferable[] = [];
    const spareR = this.spareRenderBuf ?? undefined;
    const spareT = this.spareTrailBuf ?? undefined;
    if (spareR) {
      transfers.push(spareR);
      this.spareRenderBuf = null;
    }
    if (spareT) {
      transfers.push(spareT);
      this.spareTrailBuf = null;
    }
    const msg: WorkerInMessage = {
      type: 'tick',
      playing,
      timeStepScale,
      fpsSmoothed,
      visual: toWorkerVisual(visual),
      cameraDir,
      wantStats,
      spareRenderBuf: spareR,
      spareTrailBuf: spareT,
    };
    this.worker.postMessage(msg, transfers);
    return true;
  }

  reset(
    nextConfig: SimConfig,
    visual: VisualConfig,
    cameraDir: [number, number, number]
  ): void {
    this.config = { ...nextConfig };
    this.regime = computeScaleRegime(this.config);
    this.count = this.regime.effectiveBodies;
    this.selectedBodyIdx = null;
    this.latestSelectedBody = null;
    this.simRateCounter.reset(performance.now(), 0);
    this.tickInFlight = true;
    const msg: WorkerInMessage = {
      type: 'reset',
      config: this.config,
      visual: toWorkerVisual(visual),
      cameraDir,
    };
    this.worker.postMessage(msg);
  }

  stepOnce(
    timeStepScale: number,
    fpsSmoothed: number,
    visual: VisualConfig,
    cameraDir: [number, number, number]
  ): void {
    if (this.disposed) return;
    this.tickInFlight = true;
    const transfers: Transferable[] = [];
    const spareR = this.spareRenderBuf ?? undefined;
    const spareT = this.spareTrailBuf ?? undefined;
    if (spareR) {
      transfers.push(spareR);
      this.spareRenderBuf = null;
    }
    if (spareT) {
      transfers.push(spareT);
      this.spareTrailBuf = null;
    }
    const msg: WorkerInMessage = {
      type: 'stepOnce',
      timeStepScale,
      fpsSmoothed,
      visual: toWorkerVisual(visual),
      cameraDir,
      spareRenderBuf: spareR,
      spareTrailBuf: spareT,
    };
    this.worker.postMessage(msg, transfers);
  }

  updateVisualProps(
    props: Partial<WorkerVisualState>,
    visual: VisualConfig,
    cameraDir: [number, number, number]
  ): void {
    if (this.disposed) return;
    const msg: WorkerInMessage = {
      type: 'setVisual',
      props,
      visual: toWorkerVisual(visual),
      cameraDir,
    };
    this.worker.postMessage(msg);
  }

  clearSelection(visual: VisualConfig, cameraDir: [number, number, number]): void {
    this.selectedBodyIdx = null;
    this.latestSelectedBody = null;
    if (this.disposed) return;
    const msg: WorkerInMessage = {
      type: 'clearSelection',
      visual: toWorkerVisual(visual),
      cameraDir,
    };
    this.worker.postMessage(msg);
  }

  addStar(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    massMultiplier: number,
    isBlackHole: boolean,
    fpsSmoothed: number,
    visual: VisualConfig,
    cameraDir: [number, number, number]
  ): void {
    if (this.disposed) return;
    this.tickInFlight = true;
    const msg: WorkerInMessage = {
      type: 'addStar',
      x,
      y,
      z,
      vx,
      vy,
      vz,
      massMultiplier,
      isBlackHole,
      fpsSmoothed,
      visual: toWorkerVisual(visual),
      cameraDir,
    };
    this.worker.postMessage(msg);
  }

  addStarCluster(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    clusterCount: number,
    totalMassMultiplier: number,
    fpsSmoothed: number,
    visual: VisualConfig,
    cameraDir: [number, number, number]
  ): void {
    if (this.disposed) return;
    this.tickInFlight = true;
    const msg: WorkerInMessage = {
      type: 'addStarCluster',
      x,
      y,
      z,
      vx,
      vy,
      vz,
      clusterCount,
      totalMassMultiplier,
      fpsSmoothed,
      visual: toWorkerVisual(visual),
      cameraDir,
    };
    this.worker.postMessage(msg);
  }

  pickBodyAtScreen(
    clientX: number,
    clientY: number,
    rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
    viewProj: Float32Array,
    hitRadiusPx: number,
    visual: VisualConfig,
    cameraDir: [number, number, number]
  ): Promise<{ pickedIdx: number | null; selectedBody: SelectedBodyInfo | null }> {
    const requestId = this.nextPickId++;
    return new Promise((resolve) => {
      this.pickResolvers.set(requestId, resolve);
      const msg: WorkerInMessage = {
        type: 'pickBody',
        requestId,
        clientX,
        clientY,
        rect: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        viewProj: new Float32Array(viewProj),
        hitRadiusPx,
        visual: toWorkerVisual(visual),
        cameraDir,
      };
      this.worker.postMessage(msg);
    });
  }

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
    const mBary = this.regime.baryonMass;
    const mHalf = Math.max(0.15 * R, this.latestStats?.halfMassRadius || 0.5 * R);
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

  consumeFlashes(): MergerFlashEvent[] {
    if (this.pendingFlashes.length === 0) return [];
    const out = this.pendingFlashes;
    this.pendingFlashes = [];
    return out;
  }

  dispose(): void {
    this.disposed = true;
    this.pickResolvers.clear();
    this.worker.terminate();
  }
}

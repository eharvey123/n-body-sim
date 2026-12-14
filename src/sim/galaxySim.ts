import { DEFAULT_HIFI_CONFIG } from '../presets';
import {
  ColorMode,
  GalaxyPhase,
  HighFidelityConfig,
  SelectedBodyInfo,
  SimConfig,
  SimStats,
} from '../types';
import {
  createRng,
  DarkMatterHaloInit,
  generateProtogalacticCloud,
} from './initialConditions';
import { computeMassSummary, MassSummary } from './massDistribution';
import {
  MERGE_RAD_MIN_KPC,
  MergerFlashEvent,
  MergerSolver,
  mergeRadiusToPhys,
} from './mergers';
import { ShortRangeP3M } from './p3m';
import { ParticleMeshSolver } from './pmSolver';
import {
  bhCaptureMultiplierOverRs,
  C_LIGHT_KMS,
  computePostNewtonianPairAccel,
  PostNewtonianPairOut,
} from './relativity';
import {
  computeScaleRegime,
  isRelativisticBHRegime,
  ScaleRegime,
} from './scaleRegime';
import { buildRotationCurves, integratePreviewArc } from './telemetry';

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

const CBRT2 = Math.cbrt(2);
const YOSHIDA_W1 = 1 / (2 - CBRT2);
const YOSHIDA_W0 = -CBRT2 / (2 - CBRT2);
const YOSHIDA_C1 = 0.5 * YOSHIDA_W1;
const YOSHIDA_C2 = 0.5 * (YOSHIDA_W1 + YOSHIDA_W0);
const FLOAT64_MAX_BODIES = 512;

export interface DarkMatterHalo {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  ax: number;
  ay: number;
  az: number;
  mass: number;
  coreMass: number;
  scaleRadius: number;
  epsDm: number;
  epsCore: number;
}

export const TRAIL_MAX_BODIES = 160;
export const TRAIL_INITIAL_RING_LEN = 2048;
export const TRAIL_LEN = 6144;
export const TRAIL_TOTAL_SLOTS = TRAIL_MAX_BODIES * TRAIL_INITIAL_RING_LEN;
export const TRAIL_POOL_MAX_SLOTS = 3_276_800;
export const TRAIL_MAX_RING_LEN = 327_680;
export const MAX_RENDER_TRAIL_SEGMENTS = 120_000;

/**
 * Maximum per-star ring capacity permitted by the global trail slot ceiling.
 * Rings start compact (TRAIL_INITIAL_RING_LEN) and double on demand as
 * fixed 1-vertex-per-step simulation history grows within Trail Duration.
 */
export function computeMaxTrailRingLen(trackedCount: number): number {
  const t = Math.max(1, Math.min(TRAIL_MAX_BODIES, trackedCount));
  const maxByPool = Math.max(
    TRAIL_INITIAL_RING_LEN,
    Math.floor(TRAIL_POOL_MAX_SLOTS / t)
  );
  return Math.min(TRAIL_MAX_RING_LEN, maxByPool);
}

const STELLAR_PALETTE: [number, number, number][] = [
  [0.68, 0.86, 1.38],
  [1.32, 0.96, 0.56],
  [1.26, 0.62, 0.42],
  [0.74, 1.08, 1.32],
  [1.18, 0.82, 1.24],
];

/**
 * Hybrid N-Body Simulation engine spanning 2-body Keplerian binaries,
 * few-body star systems, open clusters, dwarf galaxies, and 400B-star galaxies,
 * supporting customizable body mass distributions.
 */
export class GalaxySimulation {
  config: SimConfig;
  regime: ScaleRegime;
  count: number;
  timeValue = 0;
  adaptiveTimestep = true;
  shortRangeP3M = true;
  relativisticGR = true;
  highFidelity = false;
  hiFiConfig: HighFidelityConfig = { ...DEFAULT_HIFI_CONFIG };
  corotatingFrame = false;
  mergersEnabled = false;
  mergeRadiusKpc = MERGE_RAD_MIN_KPC;
  mergedCount = 0;
  halos: DarkMatterHalo[] = [];
  private lastAdaptiveFactor = 1;
  private stepCounter = 0;
  private lastStepDt = 0;
  private initialEnergy = 0;
  private readonly subAccScratch = new Float32Array(3);
  private readonly pnScratch: PostNewtonianPairOut = {
    axI: 0,
    ayI: 0,
    azI: 0,
    axJ: 0,
    ayJ: 0,
    azJ: 0,
  };
  private readonly p3m = new ShortRangeP3M();
  private readonly mergerSolver = new MergerSolver();
  private pendingFlashes: MergerFlashEvent[] = [];
  private massSampleScratch = new Float32Array(1024);
  private mergerStatsTick = 0;
  private readonly directMassiveIndices: number[] = [];
  private readonly savedMassiveMass: number[] = [];
  private readonly pos64 = new Float64Array(FLOAT64_MAX_BODIES * 3);
  private readonly vel64 = new Float64Array(FLOAT64_MAX_BODIES * 3);
  private readonly acc64 = new Float64Array(FLOAT64_MAX_BODIES * 3);
  private readonly accNewt64 = new Float64Array(FLOAT64_MAX_BODIES * 3);
  private readonly velMid64 = new Float64Array(FLOAT64_MAX_BODIES * 3);
  private readonly mass64 = new Float64Array(FLOAT64_MAX_BODIES);
  private float64Count = 0;

  get float64Limit(): number {
    return this.highFidelity ? FLOAT64_MAX_BODIES : 128;
  }

  pos: Float32Array;
  vel: Float32Array;
  acc: Float32Array;
  mass: Float32Array;
  rho: Float32Array;
  type: Uint8Array;
  ignition: Float32Array;
  starburst: Float32Array;
  sizeFactor: Float32Array;
  private massLumBoost: Float32Array;
  private massColorT: Float32Array;

  private totalBaryonMass = 10;
  private refRho = 1e-4;
  private massSummary: MassSummary = {
    min: 1,
    max: 1,
    median: 1,
    ratio: 1,
    histogram: new Array(16).fill(0),
  };
  private readonly pm: ParticleMeshSolver;
  private pm128: ParticleMeshSolver | null = null;
  private pm128BoxRadius = -1;
  private pm128BoxG = -1;
  private radiiScratch: Float32Array;
  private initialFlatness = 0.5;

  private trailPos = new Float32Array(TRAIL_TOTAL_SLOTS * 3);
  private trailTimes = new Float64Array(TRAIL_INITIAL_RING_LEN);
  private readonly trailIndices = new Uint32Array(TRAIL_MAX_BODIES);
  private readonly trailBodySpawnTime = new Float64Array(TRAIL_MAX_BODIES);
  private trailTrackedCount = 0;
  private trailRingLen = TRAIL_INITIAL_RING_LEN;
  private customTrailCursor = 0;
  private trailHead = 0;
  private trailSamples = 0;
  private trailDurationFrac = 0.035;
  private trailDurationPhys = 0;

  selectedBodyIdx: number | null = null;
  private selectedTrailPos = new Float32Array(TRAIL_INITIAL_RING_LEN * 3);
  private selectedFollowSince = -1e9;

  constructor(config: SimConfig) {
    this.config = { ...config };
    this.regime = computeScaleRegime(this.config);
    this.count = this.regime.effectiveBodies;
    this.pm = new ParticleMeshSolver(
      64,
      64,
      32,
      this.regime.radiusPhys,
      this.regime.G
    );

    this.pos = new Float32Array(this.count * 3);
    this.vel = new Float32Array(this.count * 3);
    this.acc = new Float32Array(this.count * 3);
    this.mass = new Float32Array(this.count);
    this.rho = new Float32Array(this.count);
    this.type = new Uint8Array(this.count);
    this.ignition = new Float32Array(this.count);
    this.starburst = new Float32Array(this.count);
    this.sizeFactor = new Float32Array(this.count);
    this.massLumBoost = new Float32Array(this.count);
    this.massColorT = new Float32Array(this.count);
    this.radiiScratch = new Float32Array(this.count);

    this.reset(this.config);
  }

  getStepCounter(): number {
    return this.stepCounter;
  }

  private rebuildMassRenderCaches(): void {
    const n = this.count;
    if (n <= 0) return;
    if (this.massLumBoost.length < n) {
      this.massLumBoost = new Float32Array(this.mass.length);
      this.massColorT = new Float32Array(this.mass.length);
    }
    const invAvgMass = 1 / Math.max(1e-18, this.totalBaryonMass / n);
    const logMin = Math.log(Math.max(1e-18, this.massSummary.min));
    const logMax = Math.log(Math.max(1e-18, this.massSummary.max));
    const invLogSpan = logMax - logMin > 1e-6 ? 1 / (logMax - logMin) : 0;
    const mass = this.mass;
    const lumOut = this.massLumBoost;
    const tOut = this.massColorT;
    for (let i = 0; i < n; i++) {
      const m = mass[i];
      lumOut[i] = clamp(Math.pow(m * invAvgMass, 0.22), 0.78, 1.65);
      tOut[i] =
        invLogSpan > 0
          ? clamp((Math.log(Math.max(1e-18, m)) - logMin) * invLogSpan, 0, 1)
          : 0.5;
    }
  }

  reset(nextConfig?: SimConfig): void {
    if (nextConfig) {
      this.config = { ...nextConfig };
    }
    this.regime = computeScaleRegime(this.config);
    const targetCount = this.regime.effectiveBodies;

    if (targetCount !== this.count) {
      this.count = targetCount;
      this.pos = new Float32Array(targetCount * 3);
      this.vel = new Float32Array(targetCount * 3);
      this.acc = new Float32Array(targetCount * 3);
      this.mass = new Float32Array(targetCount);
      this.rho = new Float32Array(targetCount);
      this.type = new Uint8Array(targetCount);
      this.ignition = new Float32Array(targetCount);
      this.starburst = new Float32Array(targetCount);
      this.sizeFactor = new Float32Array(targetCount);
      this.massLumBoost = new Float32Array(targetCount);
      this.massColorT = new Float32Array(targetCount);
      this.radiiScratch = new Float32Array(targetCount);
    }

    this.timeValue = 0;
    this.mergedCount = 0;
    this.pendingFlashes = [];
    this.lastAdaptiveFactor = 1;
    this.stepCounter = 0;
    this.lastStepDt = 0;
    this.float64Count = 0;
    this.trailHead = 0;
    this.trailSamples = 0;
    this.customTrailCursor = 0;
    this.trailBodySpawnTime.fill(-1e9);
    this.selectedBodyIdx = null;
    this.selectedFollowSince = -1e9;

    // Select up to TRAIL_MAX_BODIES evenly strided representative tracers
    const tracked = Math.min(this.count, TRAIL_MAX_BODIES);
    this.trailTrackedCount = tracked;
    const initRingLen = TRAIL_INITIAL_RING_LEN;
    this.ensureTrailStorage(tracked, initRingLen);
    this.trailRingLen = initRingLen;
    this.trailDurationPhys =
      this.trailDurationFrac * this.regime.maxTrailDuration;
    if (this.count <= TRAIL_MAX_BODIES) {
      for (let i = 0; i < tracked; i++) {
        this.trailIndices[i] = i;
      }
    } else {
      for (let i = 0; i < tracked; i++) {
        this.trailIndices[i] = Math.min(
          this.count - 1,
          Math.floor((i * this.count) / tracked)
        );
      }
    }

    this.pm.configureBox(this.regime.radiusPhys, this.regime.G);

    const cloud = generateProtogalacticCloud(this.config, this.regime);
    this.pos.set(cloud.pos);
    this.vel.set(cloud.vel);
    this.mass.set(cloud.mass);
    this.type.set(cloud.type);
    this.ignition.set(cloud.ignition);
    this.starburst.set(cloud.starburst);
    this.sizeFactor.set(cloud.sizeFactor);
    this.totalBaryonMass = cloud.totalBaryonMass;
    this.refRho = cloud.refRho;
    this.initLiveHalos(cloud.halos);
    this.massSummary = computeMassSummary(this.mass.subarray(0, this.count));
    this.rebuildMassRenderCaches();

    if (this.regime.solverMode === 'direct' && this.count <= this.float64Limit) {
      this.resetFloat64FromCurrent();
      this.computeDirectGravity64();
      this.flushFromFloat64();
    } else {
      this.computeTotalAcceleration();
    }
    const eInit = this.computeEnergyTelemetry();
    this.initialEnergy = eInit.totalEnergy;
    const initStats = this.getStats(60);
    this.initialFlatness = initStats.diskFlatness;

    this.recordTrailSample();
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
      for (const h of haloInits) {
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

  private resetFloat64FromCurrent(): void {
    const n = this.count;
    if (n > this.float64Limit) {
      this.float64Count = 0;
      return;
    }
    for (let i = 0; i < n * 3; i++) {
      this.pos64[i] = this.pos[i];
      this.vel64[i] = this.vel[i];
      this.acc64[i] = this.acc[i];
    }
    for (let i = 0; i < n; i++) {
      this.mass64[i] = this.mass[i];
    }
    this.float64Count = n;
  }

  private syncExternalEditsToFloat64(): void {
    const n = this.count;
    if (n > this.float64Limit) {
      this.float64Count = 0;
      return;
    }
    if (this.float64Count !== n) {
      this.resetFloat64FromCurrent();
      this.computeDirectGravity64();
      this.flushFromFloat64();
      return;
    }
    let dirty = false;
    for (let i = 0; i < n * 3; i++) {
      if (Math.fround(this.pos64[i]) !== this.pos[i]) {
        this.pos64[i] = this.pos[i];
        dirty = true;
      }
      if (Math.fround(this.vel64[i]) !== this.vel[i]) {
        this.vel64[i] = this.vel[i];
        dirty = true;
      }
    }
    for (let i = 0; i < n; i++) {
      if (Math.fround(this.mass64[i]) !== this.mass[i]) {
        this.mass64[i] = this.mass[i];
        dirty = true;
      }
    }
    if (dirty) {
      this.computeDirectGravity64();
      this.flushFromFloat64();
    }
  }

  private flushFromFloat64(): void {
    const n = this.count;
    for (let i = 0; i < n * 3; i++) {
      this.pos[i] = this.pos64[i];
      this.vel[i] = this.vel64[i];
      this.acc[i] = this.acc64[i];
    }
  }

  private ensureCapacity(needed: number): void {
    if (needed <= this.mass.length) return;
    const newCap = Math.max(needed, this.mass.length + 64);

    const growF32 = (old: Float32Array, stride: number) => {
      const next = new Float32Array(newCap * stride);
      next.set(old.subarray(0, this.count * stride));
      return next;
    };
    const growU8 = (old: Uint8Array) => {
      const next = new Uint8Array(newCap);
      next.set(old.subarray(0, this.count));
      return next;
    };

    this.pos = growF32(this.pos, 3);
    this.vel = growF32(this.vel, 3);
    this.acc = growF32(this.acc, 3);
    this.mass = growF32(this.mass, 1);
    this.rho = growF32(this.rho, 1);
    this.type = growU8(this.type);
    this.ignition = growF32(this.ignition, 1);
    this.starburst = growF32(this.starburst, 1);
    this.sizeFactor = growF32(this.sizeFactor, 1);
    this.massLumBoost = growF32(this.massLumBoost, 1);
    this.massColorT = growF32(this.massColorT, 1);
    this.radiiScratch = new Float32Array(newCap);
  }

  /**
   * Dynamically spawns a new star into the live simulation at (x, y, z)
   * with initial velocity (vx, vy, vz) and mass scaled by massMultiplier.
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
    const prevCount = Math.max(1, this.count);
    const avgBodyMass = this.totalBaryonMass / prevCount;
    const mult = Math.max(0.01, massMultiplier);
    const newMass = avgBodyMass * mult;
    const isBH = Boolean(options?.isBlackHole);

    this.ensureCapacity(this.count + 1);
    const idx = this.count;
    const idx3 = idx * 3;

    this.pos[idx3] = x;
    this.pos[idx3 + 1] = y;
    this.pos[idx3 + 2] = z;

    this.vel[idx3] = vx;
    this.vel[idx3 + 1] = vy;
    this.vel[idx3 + 2] = vz;

    this.acc[idx3] = 0;
    this.acc[idx3 + 1] = 0;
    this.acc[idx3 + 2] = 0;

    this.mass[idx] = newMass;
    this.rho[idx] = this.refRho;
    this.type[idx] = isBH ? 3 : mult >= 8 ? 1 : 0;
    this.ignition[idx] = 1.0;
    this.starburst[idx] = isBH ? 0.35 : 0.85;

    const sizeMult = Math.pow(mult, 0.32);
    this.sizeFactor[idx] = isBH
      ? 4.6
      : this.regime.kind === 'stellar'
        ? clamp(2.1 * sizeMult, 1.5, 3.6)
        : clamp(1.5 * sizeMult, 1.2, 3.2);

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

    // Assign a clean trail slot with spawn timestamp to avoid stray teleport lines
    this.allocateTrailSlot(idx);
    this.recordTrailSample(this.trailDurationPhys);

    this.float64Count = 0;
    if (this.regime.solverMode === 'direct' && this.count <= this.float64Limit) {
      this.resetFloat64FromCurrent();
      this.computeDirectGravity64();
      this.flushFromFloat64();
    } else {
      this.computeTotalAcceleration();
    }
    this.massSummary = computeMassSummary(this.mass.subarray(0, this.count));
    this.rebuildMassRenderCaches();
    this.initialEnergy = this.computeEnergyTelemetry().totalEnergy;
  }

  /**
   * Spawns a gravitationally bound mini star cluster at (x, y, z) moving with velocity (vx, vy, vz).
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
    const k = Math.max(4, Math.round(clusterCount));
    const prevCount = Math.max(1, this.count);
    const avgBodyMass = this.totalBaryonMass / prevCount;
    const totalNewMass = avgBodyMass * Math.max(1, totalMassMultiplier);
    const starMass = totalNewMass / k;
    const rCl = 0.08 * this.regime.radiusPhys;
    const vDisp = Math.sqrt(
      (this.regime.G * totalNewMass) / Math.max(1e-6, 1.4 * rCl)
    );
    const rng = createRng((this.stepCounter + prevCount) ^ 0x9e3779b9);

    this.ensureCapacity(this.count + k);
    for (let j = 0; j < k; j++) {
      const idx = this.count + j;
      const idx3 = idx * 3;
      const u = Math.pow(rng(), 0.7);
      const rad = rCl * (0.08 + 0.92 * u);
      const theta = rng() * Math.PI * 2;
      const cosP = 2 * rng() - 1;
      const sinP = Math.sqrt(Math.max(0, 1 - cosP * cosP));
      const lx = rad * sinP * Math.cos(theta);
      const ly = rad * sinP * Math.sin(theta);
      const lz = rad * cosP;

      this.pos[idx3] = x + lx;
      this.pos[idx3 + 1] = y + ly;
      this.pos[idx3 + 2] = z + lz;

      const rCyl = Math.hypot(lx, ly);
      const vRot = 0.55 * vDisp * (rad / Math.max(1e-6, rCl));
      this.vel[idx3] = vx + (rCyl > 1e-6 ? (-ly / rCyl) * vRot : 0) + (rng() - 0.5) * vDisp;
      this.vel[idx3 + 1] = vy + (rCyl > 1e-6 ? (lx / rCyl) * vRot : 0) + (rng() - 0.5) * vDisp;
      this.vel[idx3 + 2] = vz + (rng() - 0.5) * vDisp;

      this.acc[idx3] = 0;
      this.acc[idx3 + 1] = 0;
      this.acc[idx3 + 2] = 0;
      this.mass[idx] = starMass;
      this.rho[idx] = this.refRho;
      this.type[idx] = j === 0 ? 1 : j % 4 === 0 ? 2 : 0;
      this.ignition[idx] = 0.95;
      this.starburst[idx] = 0.75;
      this.sizeFactor[idx] = j === 0 ? 2.1 : 1.15;
    }

    const leaderIdx = this.count;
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

    // Track cluster leader in trails
    this.allocateTrailSlot(leaderIdx);
    this.recordTrailSample(this.trailDurationPhys);

    this.float64Count = 0;
    if (this.regime.solverMode === 'direct' && this.count <= this.float64Limit) {
      this.resetFloat64FromCurrent();
      this.computeDirectGravity64();
      this.flushFromFloat64();
    } else {
      this.computeTotalAcceleration();
    }
    this.massSummary = computeMassSummary(this.mass.subarray(0, this.count));
    this.rebuildMassRenderCaches();
    this.initialEnergy = this.computeEnergyTelemetry().totalEnergy;
  }

  /**
   * Computes a curved 32-point test-particle trajectory arc for interactive `+ Add Star` drag feedback.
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
    const isCentral = this.config.massDistribution === 'central-dominant';
    const scratch = this.subAccScratch;
    const totalMass = this.totalBaryonMass;

    const evalAcc = (px: number, py: number, pz: number): [number, number, number] => {
      if (this.regime.solverMode === 'direct') {
        const eps2 = this.getDirectSofteningSq();
        let ax = 0;
        let ay = 0;
        let az = 0;
        for (let i = 0; i < this.count; i++) {
          const i3 = i * 3;
          const dx = this.pos[i3] - px;
          const dy = this.pos[i3 + 1] - py;
          const dz = this.pos[i3 + 2] - pz;
          const r2 = dx * dx + dy * dy + dz * dz + eps2;
          const invR3 = (G * this.mass[i]) / (r2 * Math.sqrt(r2));
          ax += dx * invR3;
          ay += dy * invR3;
          az += dz * invR3;
        }
        return [ax, ay, az];
      }
      const pmBgMass = isCentral ? Math.max(1e-12, totalMass - this.mass[0]) : totalMass;
      this.evalLocalPMForce(px, py, pz, scratch, pmBgMass, isCentral);
      return [scratch[0], scratch[1], scratch[2]];
    };

    const stepDt = (this.regime.tDyn * 0.95) / Math.max(1, steps);
    return integratePreviewArc([x, y, z], [vx, vy, vz], evalAcc, stepDt, steps);
  }

  private getActivePM(): ParticleMeshSolver {
    if (this.highFidelity && this.hiFiConfig.pmGridResolution === 128) {
      if (!this.pm128) {
        this.pm128 = new ParticleMeshSolver(
          128,
          128,
          64,
          this.regime.radiusPhys,
          this.regime.G
        );
        this.pm128BoxRadius = this.regime.radiusPhys;
        this.pm128BoxG = this.regime.G;
      } else if (
        this.pm128BoxRadius !== this.regime.radiusPhys ||
        this.pm128BoxG !== this.regime.G
      ) {
        this.pm128.configureBox(this.regime.radiusPhys, this.regime.G);
        this.pm128BoxRadius = this.regime.radiusPhys;
        this.pm128BoxG = this.regime.G;
      }
      return this.pm128;
    }
    return this.pm;
  }

  private getSofteningScale(): number {
    return this.highFidelity
      ? clamp(this.hiFiConfig.softeningScale, 0.1, 5.0)
      : 1.0;
  }

  private getDirectSofteningSq(): number {
    const epsFrac = isRelativisticBHRegime(this.config.morphology)
      ? 1e-4
      : this.regime.effectiveBodies <= 10
        ? 1e-5
        : this.regime.kind === 'stellar'
          ? 0.015
          : 0.035;
    const eps = epsFrac * this.regime.radiusPhys * this.getSofteningScale();
    return eps * eps;
  }

  private getEffectiveCPhys(): number {
    const cScale = this.highFidelity
      ? clamp(this.hiFiConfig.speedOfLightScale, 0.001, 1.0)
      : 1.0;
    return (C_LIGHT_KMS * cScale) / Math.max(1e-9, this.regime.velToKmS);
  }

  private getInvC2(): number {
    const cPhys = this.getEffectiveCPhys();
    return 1 / (cPhys * cPhys);
  }

  private clampRelativisticVelocities(
    vel: Float32Array | Float64Array,
    n: number
  ): void {
    if (!this.highFidelity || !this.relativisticGR) return;
    const cMax = 0.995 * this.getEffectiveCPhys();
    const cMax2 = cMax * cMax;
    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const vx = vel[i3];
      const vy = vel[i3 + 1];
      const vz = vel[i3 + 2];
      const v2 = vx * vx + vy * vy + vz * vz;
      if (v2 > cMax2) {
        const sc = cMax / Math.sqrt(v2);
        vel[i3] = vx * sc;
        vel[i3 + 1] = vy * sc;
        vel[i3 + 2] = vz * sc;
      }
    }
  }

  private computeDirectNewtonian64(): void {
    const n = this.count;
    const pos = this.pos64;
    const mass = this.mass64;
    const acc = this.accNewt64;
    const rho = this.rho;
    const G = this.regime.G;
    const eps2 = this.getDirectSofteningSq();

    for (let i = 0; i < n * 3; i++) acc[i] = 0;
    for (let i = 0; i < n; i++) rho[i] = 0;

    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const xi = pos[i3];
      const yi = pos[i3 + 1];
      const zi = pos[i3 + 2];
      const mi = mass[i];

      for (let j = i + 1; j < n; j++) {
        const j3 = j * 3;
        const dx = pos[j3] - xi;
        const dy = pos[j3 + 1] - yi;
        const dz = pos[j3 + 2] - zi;

        const r2 = dx * dx + dy * dy + dz * dz + eps2;
        const r = Math.sqrt(r2);
        const invR3 = G / (r2 * r);
        const mj = mass[j];

        const fxi = dx * invR3;
        const fyi = dy * invR3;
        const fzi = dz * invR3;

        acc[i3] += mj * fxi;
        acc[i3 + 1] += mj * fyi;
        acc[i3 + 2] += mj * fzi;

        acc[j3] -= mi * fxi;
        acc[j3 + 1] -= mi * fyi;
        acc[j3 + 2] -= mi * fzi;

        const prox = 1 / r2;
        rho[i] += mj * prox;
        rho[j] += mi * prox;
      }
    }

    this.applyHaloForces(pos, mass, acc, n);
  }

  private evalPostNewtonian64(vel: Float64Array, outAcc: Float64Array): void {
    const n = this.count;
    const n3 = n * 3;
    const accNewt = this.accNewt64;
    for (let i = 0; i < n3; i++) outAcc[i] = accNewt[i];
    if (!this.relativisticGR) return;

    const pos = this.pos64;
    const mass = this.mass64;
    const type = this.type;
    const G = this.regime.G;
    const eps2 = this.getDirectSofteningSq();
    const include25PN = this.highFidelity && this.hiFiConfig.gr25PN;
    const bhSpin = this.highFidelity ? clamp(this.hiFiConfig.bhSpin, 0, 0.998) : 0;
    const grAllLimit = this.highFidelity ? 256 : 64;
    const invC2 = this.getInvC2();
    const pn = this.pnScratch;

    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const xi = pos[i3];
      const yi = pos[i3 + 1];
      const zi = pos[i3 + 2];
      const vxi = vel[i3];
      const vyi = vel[i3 + 1];
      const vzi = vel[i3 + 2];
      const mi = mass[i];
      const isBHi = type[i] === 3;

      for (let j = i + 1; j < n; j++) {
        const isBHj = type[j] === 3;
        if (!(n <= grAllLimit || isBHi || isBHj)) continue;
        const j3 = j * 3;
        const dx = pos[j3] - xi;
        const dy = pos[j3 + 1] - yi;
        const dz = pos[j3 + 2] - zi;
        const r2 = dx * dx + dy * dy + dz * dz + eps2;
        const r = Math.sqrt(r2);
        const invR3 = G / (r2 * r);
        computePostNewtonianPairAccel(
          dx,
          dy,
          dz,
          r2,
          r,
          invR3,
          vxi,
          vyi,
          vzi,
          vel[j3],
          vel[j3 + 1],
          vel[j3 + 2],
          mi,
          mass[j],
          G,
          invC2,
          include25PN,
          pn,
          bhSpin,
          isBHi,
          isBHj
        );
        outAcc[i3] += pn.axI;
        outAcc[i3 + 1] += pn.ayI;
        outAcc[i3 + 2] += pn.azI;
        outAcc[j3] += pn.axJ;
        outAcc[j3 + 1] += pn.ayJ;
        outAcc[j3 + 2] += pn.azJ;
      }
    }
  }

  private computeDirectGravity64(): void {
    this.computeDirectNewtonian64();
    this.evalPostNewtonian64(this.vel64, this.acc64);
  }

  /**
   * Time-reversible velocity kick for Yoshida-4.
   * When General Relativity (velocity-dependent 1PN/2.5PN) is active, solves the
   * implicit-midpoint kick v_new = v + kDt * a(q, 0.5*(v + v_new)) via fixed-point
   * iteration while reusing the already-computed Newtonian acceleration accNewt64.
   */
  private implicitKick64(kDt: number, n: number): void {
    const n3 = n * 3;
    const v64 = this.vel64;
    if (!this.relativisticGR) {
      const aN = this.accNewt64;
      for (let i = 0; i < n3; i++) {
        v64[i] += kDt * aN[i];
      }
      return;
    }

    const a64 = this.acc64;
    const vMid = this.velMid64;
    const halfK = 0.5 * kDt;
    const iters = this.highFidelity ? 3 : 2;

    this.evalPostNewtonian64(v64, a64);
    for (let iter = 0; iter < iters; iter++) {
      for (let i = 0; i < n3; i++) {
        vMid[i] = v64[i] + halfK * a64[i];
      }
      this.evalPostNewtonian64(vMid, a64);
    }
    for (let i = 0; i < n3; i++) {
      v64[i] += kDt * a64[i];
    }
  }

  private computeDirectGravity(): void {
    const n = this.count;
    const pos = this.pos;
    const vel = this.vel;
    const mass = this.mass;
    const acc = this.acc;
    const rho = this.rho;
    const type = this.type;
    const gConst = this.regime.G;
    const eps2 = this.getDirectSofteningSq();
    const useGR = this.relativisticGR;
    const include25PN = this.highFidelity && this.hiFiConfig.gr25PN;
    const bhSpin = this.highFidelity ? clamp(this.hiFiConfig.bhSpin, 0, 0.998) : 0;
    const invC2 = useGR ? this.getInvC2() : 0;
    const pn = this.pnScratch;

    acc.fill(0);
    rho.fill(0);

    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const xi = pos[i3];
      const yi = pos[i3 + 1];
      const zi = pos[i3 + 2];
      const mi = mass[i];
      const isBHi = type[i] === 3;

      for (let j = i + 1; j < n; j++) {
        const j3 = j * 3;
        const dx = pos[j3] - xi;
        const dy = pos[j3 + 1] - yi;
        const dz = pos[j3 + 2] - zi;

        const r2 = dx * dx + dy * dy + dz * dz + eps2;
        const r = Math.sqrt(r2);
        const invR3 = gConst / (r2 * r);
        const mj = mass[j];

        const fxi = dx * invR3;
        const fyi = dy * invR3;
        const fzi = dz * invR3;

        acc[i3] += mj * fxi;
        acc[i3 + 1] += mj * fyi;
        acc[i3 + 2] += mj * fzi;

        acc[j3] -= mi * fxi;
        acc[j3 + 1] -= mi * fyi;
        acc[j3 + 2] -= mi * fzi;

        const prox = 1 / r2;
        rho[i] += mj * prox;
        rho[j] += mi * prox;

        const isBHj = type[j] === 3;
        if (useGR && (isBHi || isBHj)) {
          computePostNewtonianPairAccel(
            dx,
            dy,
            dz,
            r2,
            r,
            invR3,
            vel[i3],
            vel[i3 + 1],
            vel[i3 + 2],
            vel[j3],
            vel[j3 + 1],
            vel[j3 + 2],
            mi,
            mj,
            gConst,
            invC2,
            include25PN,
            pn,
            bhSpin,
            isBHi,
            isBHj
          );
          acc[i3] += pn.axI;
          acc[i3 + 1] += pn.ayI;
          acc[i3 + 2] += pn.azI;
          acc[j3] += pn.axJ;
          acc[j3 + 1] += pn.ayJ;
          acc[j3 + 2] += pn.azJ;
        }
      }
    }
  }

  private applyHaloForces(
    pos: ArrayLike<number>,
    mass: ArrayLike<number>,
    acc: Float32Array | Float64Array,
    n: number
  ): void {
    const halos = this.halos;
    const hCount = halos.length;
    if (hCount === 0) return;

    const G = this.regime.G;
    for (let h = 0; h < hCount; h++) {
      halos[h].ax = 0;
      halos[h].ay = 0;
      halos[h].az = 0;
    }

    // Mutual halo-halo attraction for multi-galaxy mergers
    for (let a = 0; a < hCount; a++) {
      const ha = halos[a];
      const ma = ha.mass + ha.coreMass;
      for (let b = a + 1; b < hCount; b++) {
        const hb = halos[b];
        const mb = hb.mass + hb.coreMass;
        const dx = hb.x - ha.x;
        const dy = hb.y - ha.y;
        const dz = hb.z - ha.z;
        const soft = 0.45 * (ha.scaleRadius + hb.scaleRadius);
        const r2 = dx * dx + dy * dy + dz * dz + soft * soft;
        const invR3 = G / (r2 * Math.sqrt(r2));
        ha.ax += mb * dx * invR3;
        ha.ay += mb * dy * invR3;
        ha.az += mb * dz * invR3;
        hb.ax -= ma * dx * invR3;
        hb.ay -= ma * dy * invR3;
        hb.az -= ma * dz * invR3;
      }
    }

    // Star-halo Hernquist DM + central core anchor with Newton's 3rd-law reaction on each halo
    for (let h = 0; h < hCount; h++) {
      const halo = halos[h];
      const hx = halo.x;
      const hy = halo.y;
      const hz = halo.z;
      const gmDm = G * halo.mass;
      const gmCore = G * halo.coreMass;
      const aDm = halo.scaleRadius;
      const epsDm2 = halo.epsDm * halo.epsDm;
      const epsCore2 = halo.epsCore * halo.epsCore;
      const invHaloMass = 1 / Math.max(1e-12, halo.mass + halo.coreMass);

      let reactX = 0;
      let reactY = 0;
      let reactZ = 0;

      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const dx = pos[i3] - hx;
        const dy = pos[i3 + 1] - hy;
        const dz = pos[i3 + 2] - hz;
        const r2 = dx * dx + dy * dy + dz * dz;
        let factor = 0;

        if (gmDm > 0) {
          const r = Math.sqrt(r2 + epsDm2);
          const denomDm = r + aDm;
          factor += -gmDm / (denomDm * denomDm * r);
        }
        if (gmCore > 0) {
          const rCore2 = r2 + epsCore2;
          factor += -gmCore / (rCore2 * Math.sqrt(rCore2));
        }

        const axS = dx * factor;
        const ayS = dy * factor;
        const azS = dz * factor;
        acc[i3] += axS;
        acc[i3 + 1] += ayS;
        acc[i3 + 2] += azS;

        const m = mass[i];
        reactX -= m * axS;
        reactY -= m * ayS;
        reactZ -= m * azS;
      }

      halo.ax += reactX * invHaloMass;
      halo.ay += reactY * invHaloMass;
      halo.az += reactZ * invHaloMass;
    }
  }

  private collectDirectMassiveIndices(): void {
    const list = this.directMassiveIndices;
    list.length = 0;
    const isCentralPM =
      this.regime.solverMode === 'pm' &&
      this.config.massDistribution === 'central-dominant';
    if (isCentralPM && this.count > 0) {
      list.push(0);
    }
    const type = this.type;
    for (let i = 0; i < this.count && list.length < 16; i++) {
      if (type[i] === 3 && !(isCentralPM && i === 0)) {
        list.push(i);
      }
    }
  }

  private computeTotalAcceleration(): void {
    const n = this.count;
    if (this.regime.solverMode === 'direct') {
      this.computeDirectGravity();
      this.applyHaloForces(this.pos, this.mass, this.acc, n);
      return;
    }

    const isCentralPM = this.config.massDistribution === 'central-dominant';
    this.collectDirectMassiveIndices();
    const massiveList = this.directMassiveIndices;
    const saved = this.savedMassiveMass;
    saved.length = massiveList.length;

    let excludedMass = 0;
    for (let mIdx = 0; mIdx < massiveList.length; mIdx++) {
      const k = massiveList[mIdx];
      const mk = this.mass[k];
      saved[mIdx] = mk;
      excludedMass += mk;
      this.mass[k] = 0;
    }

    const activePm = this.getActivePM();
    const useIsolated = this.highFidelity && this.hiFiConfig.isolatedFFT;
    const softMult = this.getSofteningScale();

    activePm.computeAccelerations(
      this.pos,
      this.mass,
      n,
      this.acc,
      this.rho,
      Math.max(1e-12, this.totalBaryonMass - excludedMass),
      useIsolated
    );

    // High-Fidelity ISM hydrodynamic gas pressure (-c_s^2 * grad ln(rho)) for Jeans support
    if (
      this.highFidelity &&
      this.hiFiConfig.ismGasPressure &&
      this.hiFiConfig.ismSoundSpeedFrac > 1e-4 &&
      this.regime.coolingWeight > 0 &&
      this.config.gasCooling > 0.001
    ) {
      const vChar = this.regime.radiusPhys / Math.max(1e-6, this.regime.tDyn);
      const cs = clamp(this.hiFiConfig.ismSoundSpeedFrac, 0, 0.25) * vChar;
      activePm.applyGasPressure(
        this.pos,
        this.type,
        this.acc,
        n,
        cs * cs,
        this.refRho
      );
    }

    // Run P3M while massive/BH bodies have mass=0 so they are not double-counted
    const p3mMaxN = this.highFidelity ? 100000 : 25000;
    const p3mCap = this.highFidelity
      ? clamp(Math.round(this.hiFiConfig.p3mNeighborCap), 16, 256)
      : 48;
    if (this.shortRangeP3M && n > 1000 && n <= p3mMaxN) {
      this.p3m.applyCorrection(
        this.pos,
        this.mass,
        this.acc,
        n,
        this.regime.radiusPhys,
        this.regime.G,
        isCentralPM,
        p3mCap,
        softMult,
        activePm.nx
      );
    }

    // Restore massive/BH body masses and apply exact symmetric pairwise gravity (+ 1PN/1.5PN/2.5PN GR for BHs)
    for (let mIdx = 0; mIdx < massiveList.length; mIdx++) {
      this.mass[massiveList[mIdx]] = saved[mIdx];
    }

    if (massiveList.length > 0) {
      const G = this.regime.G;
      const R = this.regime.radiusPhys;
      const pos = this.pos;
      const vel = this.vel;
      const acc = this.acc;
      const mass = this.mass;
      const type = this.type;
      const useGR = this.relativisticGR;
      const include25PN = this.highFidelity && this.hiFiConfig.gr25PN;
      const bhSpin = this.highFidelity ? clamp(this.hiFiConfig.bhSpin, 0, 0.998) : 0;
      const invC2 = useGR ? this.getInvC2() : 0;
      const pn = this.pnScratch;

      for (let mIdx = 0; mIdx < massiveList.length; mIdx++) {
        const k = massiveList[mIdx];
        const k3 = k * 3;
        acc[k3] = 0;
        acc[k3 + 1] = 0;
        acc[k3 + 2] = 0;
      }

      for (let mIdx = 0; mIdx < massiveList.length; mIdx++) {
        const k = massiveList[mIdx];
        const k3 = k * 3;
        const xk = pos[k3];
        const yk = pos[k3 + 1];
        const zk = pos[k3 + 2];
        const vxk = vel[k3];
        const vyk = vel[k3 + 1];
        const vzk = vel[k3 + 2];
        const mk = mass[k];
        const isBH = type[k] === 3;
        const eps = (isBH ? 0.005 : 0.03) * R * softMult;
        const eps2 = eps * eps;
        let akx = 0;
        let aky = 0;
        let akz = 0;

        for (let i = 0; i < n; i++) {
          if (i === k) continue;
          // Avoid double-counting pairs between two direct massive bodies
          let earlierMassive = false;
          for (let prev = 0; prev < mIdx; prev++) {
            if (massiveList[prev] === i) {
              earlierMassive = true;
              break;
            }
          }
          if (earlierMassive) continue;

          const i3 = i * 3;
          const dx = xk - pos[i3];
          const dy = yk - pos[i3 + 1];
          const dz = zk - pos[i3 + 2];
          const r2 = dx * dx + dy * dy + dz * dz + eps2;
          const r = Math.sqrt(r2);
          const invR3 = G / (r2 * r);
          const mi = mass[i];

          acc[i3] += mk * dx * invR3;
          acc[i3 + 1] += mk * dy * invR3;
          acc[i3 + 2] += mk * dz * invR3;

          akx -= mi * dx * invR3;
          aky -= mi * dy * invR3;
          akz -= mi * dz * invR3;

          const isBHi = type[i] === 3;
          if (useGR && (isBH || isBHi)) {
            computePostNewtonianPairAccel(
              dx,
              dy,
              dz,
              r2,
              r,
              invR3,
              vel[i3],
              vel[i3 + 1],
              vel[i3 + 2],
              vxk,
              vyk,
              vzk,
              mi,
              mk,
              G,
              invC2,
              include25PN,
              pn,
              bhSpin,
              isBHi,
              isBH
            );
            acc[i3] += pn.axI;
            acc[i3 + 1] += pn.ayI;
            acc[i3 + 2] += pn.azI;
            akx += pn.axJ;
            aky += pn.ayJ;
            akz += pn.azJ;
          }
        }

        acc[k3] += akx;
        acc[k3 + 1] += aky;
        acc[k3 + 2] += akz;
      }
    }

    this.applyHaloForces(this.pos, this.mass, this.acc, n);
  }

  setTrailDurationFrac(frac: number): void {
    this.trailDurationFrac = clamp(frac, 0.0002, 1.0);
    this.trailDurationPhys =
      this.trailDurationFrac * this.regime.maxTrailDuration;
  }

  getTrailRingLen(): number {
    return this.trailRingLen;
  }

  getTrailSampleCount(): number {
    return this.trailSamples;
  }

  private allocateTrailSlot(bodyIdx: number): number {
    let b: number;
    if (this.trailTrackedCount < TRAIL_MAX_BODIES) {
      const prevTracked = this.trailTrackedCount;
      b = this.trailTrackedCount++;
      const maxRingLen = computeMaxTrailRingLen(this.trailTrackedCount);
      if (this.trailRingLen > maxRingLen) {
        this.resizeTrailRingLen(maxRingLen, prevTracked);
      } else {
        this.ensureTrailStorage(this.trailTrackedCount, this.trailRingLen);
      }
    } else {
      b = TRAIL_MAX_BODIES - 32 + (this.customTrailCursor++ % 32);
    }
    this.trailIndices[b] = bodyIdx;
    this.trailBodySpawnTime[b] = this.timeValue;
    return b;
  }

  private ensureTrailStorage(tracked: number, ringLen: number): void {
    const neededPosFloats = tracked * ringLen * 3;
    if (neededPosFloats > this.trailPos.length) {
      const nextPos = new Float32Array(neededPosFloats);
      nextPos.set(this.trailPos);
      this.trailPos = nextPos;
    }
    if (ringLen > this.trailTimes.length) {
      const nextTimes = new Float64Array(ringLen);
      nextTimes.set(this.trailTimes);
      this.trailTimes = nextTimes;

      const nextSel = new Float32Array(ringLen * 3);
      nextSel.set(this.selectedTrailPos);
      this.selectedTrailPos = nextSel;
    }
  }

  private resizeTrailRingLen(newRingLen: number, existingTracked: number): void {
    const oldRingLen = this.trailRingLen;
    if (newRingLen === oldRingLen) return;
    const keepSamples = Math.min(this.trailSamples, newRingLen);
    const oldestSlot =
      (this.trailHead - keepSamples + oldRingLen) % oldRingLen;

    const trackedSlots = Math.max(existingTracked, this.trailTrackedCount);
    this.ensureTrailStorage(trackedSlots, newRingLen);

    const nextTimes = new Float64Array(keepSamples);
    const nextSel = new Float32Array(keepSamples * 3);
    const scratchBody = new Float32Array(keepSamples * 3);

    for (let s = 0; s < keepSamples; s++) {
      const idx = (oldestSlot + s) % oldRingLen;
      nextTimes[s] = this.trailTimes[idx];
      nextSel[s * 3] = this.selectedTrailPos[idx * 3];
      nextSel[s * 3 + 1] = this.selectedTrailPos[idx * 3 + 1];
      nextSel[s * 3 + 2] = this.selectedTrailPos[idx * 3 + 2];
    }

    if (newRingLen > oldRingLen) {
      for (let b = existingTracked - 1; b >= 0; b--) {
        const oldBase = b * oldRingLen * 3;
        for (let s = 0; s < keepSamples; s++) {
          const src = oldBase + ((oldestSlot + s) % oldRingLen) * 3;
          scratchBody[s * 3] = this.trailPos[src];
          scratchBody[s * 3 + 1] = this.trailPos[src + 1];
          scratchBody[s * 3 + 2] = this.trailPos[src + 2];
        }
        this.trailPos.set(scratchBody, b * newRingLen * 3);
      }
    } else {
      for (let b = 0; b < existingTracked; b++) {
        const oldBase = b * oldRingLen * 3;
        for (let s = 0; s < keepSamples; s++) {
          const src = oldBase + ((oldestSlot + s) % oldRingLen) * 3;
          scratchBody[s * 3] = this.trailPos[src];
          scratchBody[s * 3 + 1] = this.trailPos[src + 1];
          scratchBody[s * 3 + 2] = this.trailPos[src + 2];
        }
        this.trailPos.set(scratchBody, b * newRingLen * 3);
      }
    }

    this.trailTimes.set(nextTimes, 0);
    this.selectedTrailPos.set(nextSel, 0);
    this.trailRingLen = newRingLen;
    this.trailSamples = keepSamples;
    this.trailHead = keepSamples % newRingLen;
  }

  /**
   * Records strictly 1 trail vertex per tracked body on every simulation step.
   * If the ring is full and its oldest stored vertex is still within `activeTrailDur`,
   * the ring capacity automatically doubles (up to computeMaxTrailRingLen) instead of
   * skipping steps, resampling, or dropping unexpired history.
   */
  private recordTrailSample(activeTrailDur = this.trailDurationPhys): void {
    const tracked = this.trailTrackedCount;
    if (this.trailSamples === this.trailRingLen && tracked > 0) {
      const oldestTime = this.trailTimes[this.trailHead];
      const oldestAge = this.timeValue - oldestTime;
      const maxRingLen = computeMaxTrailRingLen(tracked);
      if (
        activeTrailDur > 0 &&
        oldestAge < activeTrailDur &&
        this.trailRingLen < maxRingLen
      ) {
        const nextRingLen = Math.min(maxRingLen, this.trailRingLen * 2);
        this.resizeTrailRingLen(nextRingLen, tracked);
      }
    }

    const ringLen = this.trailRingLen;
    const head = this.trailHead;

    for (let b = 0; b < tracked; b++) {
      const i3 = this.trailIndices[b] * 3;
      const dst = (b * ringLen + head) * 3;
      this.trailPos[dst] = this.pos[i3];
      this.trailPos[dst + 1] = this.pos[i3 + 1];
      this.trailPos[dst + 2] = this.pos[i3 + 2];
    }
    if (
      this.selectedBodyIdx !== null &&
      this.selectedBodyIdx >= 0 &&
      this.selectedBodyIdx < this.count
    ) {
      const s3 = this.selectedBodyIdx * 3;
      const d3 = head * 3;
      this.selectedTrailPos[d3] = this.pos[s3];
      this.selectedTrailPos[d3 + 1] = this.pos[s3 + 1];
      this.selectedTrailPos[d3 + 2] = this.pos[s3 + 2];
    }
    this.trailTimes[head] = this.timeValue;

    this.trailHead = (head + 1) % ringLen;
    if (this.trailSamples < ringLen) {
      this.trailSamples++;
    }
  }

  /**
   * Selects a star index as the co-moving center reference frame (or clears with null).
   * Copies existing trail history if the star is already tracked so relative orbits appear immediately.
   */
  selectBody(idx: number | null): void {
    if (idx === null || idx < 0 || idx >= this.count) {
      this.selectedBodyIdx = null;
      this.selectedFollowSince = -1e9;
      return;
    }

    this.selectedBodyIdx = idx;

    let trackedSlot = -1;
    for (let b = 0; b < this.trailTrackedCount; b++) {
      if (this.trailIndices[b] === idx) {
        trackedSlot = b;
        break;
      }
    }

    if (trackedSlot !== -1) {
      const base = trackedSlot * this.trailRingLen * 3;
      this.selectedTrailPos.set(
        this.trailPos.subarray(base, base + this.trailRingLen * 3),
        0
      );
      this.selectedFollowSince = this.trailBodySpawnTime[trackedSlot];
    } else {
      this.selectedFollowSince = this.timeValue;
      this.recordTrailSample(this.trailDurationPhys);
    }
  }

  /**
   * Returns live position, velocity, speed, and mass for the currently selected body.
   */
  getSelectedBodyInfo(): SelectedBodyInfo | null {
    const idx = this.selectedBodyIdx;
    if (idx === null || idx < 0 || idx >= this.count) {
      return null;
    }
    const i3 = idx * 3;
    const x = this.pos[i3];
    const y = this.pos[i3 + 1];
    const z = this.pos[i3 + 2];
    const vx = this.vel[i3];
    const vy = this.vel[i3 + 1];
    const vz = this.vel[i3 + 2];
    return {
      index: idx,
      mass: this.mass[idx],
      speedKmS: Math.hypot(vx, vy, vz) * this.regime.velToKmS,
      distFromOrigin: Math.hypot(x, y, z),
      worldPos: [x, y, z],
      worldVel: [vx, vy, vz],
    };
  }

  /**
   * Finds the star closest in screen space to (clientX, clientY) within hitRadiusPx.
   */
  pickBodyAtScreen(
    clientX: number,
    clientY: number,
    rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
    viewProj: Float32Array,
    hitRadiusPx = 22
  ): number | null {
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const clickX = clientX - rect.left;
    const clickY = clientY - rect.top;

    let bestIdx = -1;
    let bestScore = Infinity;

    const pos = this.pos;
    const size = this.sizeFactor;
    const n = this.count;

    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const x = pos[i3];
      const y = pos[i3 + 1];
      const z = pos[i3 + 2];

      const xClip =
        viewProj[0] * x + viewProj[4] * y + viewProj[8] * z + viewProj[12];
      const yClip =
        viewProj[1] * x + viewProj[5] * y + viewProj[9] * z + viewProj[13];
      const wClip =
        viewProj[3] * x + viewProj[7] * y + viewProj[11] * z + viewProj[15];

      if (wClip <= 1e-5) continue;

      const sx = ((xClip / wClip) * 0.5 + 0.5) * w;
      const sy = (0.5 - (yClip / wClip) * 0.5) * h;
      const distPx = Math.hypot(sx - clickX, sy - clickY);
      if (distPx > hitRadiusPx) continue;

      const score = distPx - Math.min(2.5, Math.max(0, size[i] - 1) * 1.2);
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    return bestIdx >= 0 ? bestIdx : null;
  }

  private computeTurningParam(
    vx: number,
    vy: number,
    vz: number,
    ax: number,
    ay: number,
    az: number,
    dt: number,
    vFloorSq: number
  ): number {
    const v2 = vx * vx + vy * vy + vz * vz;
    const v2Floor = v2 + vFloorSq;
    const cx = vy * az - vz * ay;
    const cy = vz * ax - vx * az;
    const cz = vx * ay - vy * ax;
    const crossMag = Math.sqrt(cx * cx + cy * cy + cz * cz);
    const aMag = Math.sqrt(ax * ax + ay * ay + az * az);
    const turnRate = Math.max(
      crossMag / v2Floor,
      (0.35 * aMag) / Math.sqrt(v2Floor)
    );
    return turnRate * dt;
  }

  private evalLocalPMForce(
    x: number,
    y: number,
    z: number,
    outAcc: Float32Array,
    pmBgMass: number,
    isCentral: boolean,
    selfIdx = -1
  ): number {
    const rho = this.getActivePM().sampleForceAt(x, y, z, outAcc, pmBgMass);
    const G = this.regime.G;
    const R = this.regime.radiusPhys;
    const softMult = this.getSofteningScale();

    // Exact direct gravity from central-dominant body 0 & all Black Holes
    const massiveList = this.directMassiveIndices;
    if (massiveList.length > 0) {
      for (let mIdx = 0; mIdx < massiveList.length; mIdx++) {
        const k = massiveList[mIdx];
        if (k === selfIdx || k >= this.count) continue;
        const k3 = k * 3;
        const dx = this.pos[k3] - x;
        const dy = this.pos[k3 + 1] - y;
        const dz = this.pos[k3 + 2] - z;
        const eps = (this.type[k] === 3 ? 0.005 : 0.03) * R * softMult;
        const r2 = dx * dx + dy * dy + dz * dz + eps * eps;
        const invR3 = (G * this.mass[k]) / (r2 * Math.sqrt(r2));
        outAcc[0] += dx * invR3;
        outAcc[1] += dy * invR3;
        outAcc[2] += dz * invR3;
      }
    } else if (isCentral && selfIdx !== 0 && this.count > 0) {
      const dx = this.pos[0] - x;
      const dy = this.pos[1] - y;
      const dz = this.pos[2] - z;
      const eps = 0.03 * R * softMult;
      const r2 = dx * dx + dy * dy + dz * dz + eps * eps;
      const invR3 = (G * this.mass[0]) / (r2 * Math.sqrt(r2));
      outAcc[0] += dx * invR3;
      outAcc[1] += dy * invR3;
      outAcc[2] += dz * invR3;
    }

    // Live movable Hernquist DM halos + core anchors
    const halos = this.halos;
    for (let h = 0; h < halos.length; h++) {
      const halo = halos[h];
      const dx = x - halo.x;
      const dy = y - halo.y;
      const dz = z - halo.z;
      const r2 = dx * dx + dy * dy + dz * dz;
      let factor = 0;
      if (halo.mass > 0) {
        const r = Math.sqrt(r2 + halo.epsDm * halo.epsDm);
        const denom = r + halo.scaleRadius;
        factor += -(G * halo.mass) / (denom * denom * r);
      }
      if (halo.coreMass > 0) {
        const rCore2 = r2 + halo.epsCore * halo.epsCore;
        factor += -(G * halo.coreMass) / (rCore2 * Math.sqrt(rCore2));
      }
      outAcc[0] += dx * factor;
      outAcc[1] += dy * factor;
      outAcc[2] += dz * factor;
    }

    return rho;
  }

  private kickHalos(dt: number): void {
    const halos = this.halos;
    for (let h = 0; h < halos.length; h++) {
      const halo = halos[h];
      halo.vx += dt * halo.ax;
      halo.vy += dt * halo.ay;
      halo.vz += dt * halo.az;
    }
  }

  private driftHalos(dt: number): void {
    const halos = this.halos;
    for (let h = 0; h < halos.length; h++) {
      const halo = halos[h];
      halo.x += dt * halo.vx;
      halo.y += dt * halo.vy;
      halo.z += dt * halo.vz;
    }
  }

  private applyCoolingAndStarburst(dtPhys: number): void {
    const n = this.count;
    const coolingActive =
      this.regime.coolingWeight > 0 && this.config.gasCooling > 0.001;
    if (!coolingActive && this.regime.kind === 'stellar') return;

    const pos = this.pos;
    const vel = this.vel;
    const invRefRho = 1 / Math.max(1e-12, this.refRho);
    const rhoArr = this.rho;
    const typeArr = this.type;
    const ignArr = this.ignition;
    const burstArr = this.starburst;

    const timescaleRatio = 115 / Math.max(1e-6, this.regime.tDyn);
    const burstDecay = Math.exp(-(dtPhys * timescaleRatio) / 42);
    const isCentral = this.config.massDistribution === 'central-dominant';
    const gasCooling = this.config.gasCooling * this.regime.coolingWeight;
    const coreRad2 = (1.2 * (this.regime.radiusPhys / 32)) ** 2;

    for (let i = 0; i < n; i++) {
      if (isCentral && i === 0) continue;

      const pType = typeArr[i];
      const rhoNorm = rhoArr[i] * invRefRho;
      const rhoFactor = clamp(rhoNorm, 0.2, 3.0);

      if (coolingActive && pType < 2) {
        const i3 = i * 3;
        const x = pos[i3];
        const y = pos[i3 + 1];
        const z = pos[i3 + 2];

        const typeCoolMult = pType === 0 ? 1.0 : 0.12;
        const cool =
          gasCooling * 0.0085 * rhoFactor * typeCoolMult * timescaleRatio;

        vel[i3 + 2] *= Math.exp(-cool * 1.9 * dtPhys);

        const rCyl2 = x * x + y * y;
        if (rCyl2 > 0.04 * (this.regime.radiusPhys / 32) ** 2) {
          const invRCyl2 = 1 / rCyl2;
          const vx = vel[i3];
          const vy = vel[i3 + 1];
          const vRadDotR = x * vx + y * vy;
          const dampR = 1 - Math.exp(-cool * 0.75 * dtPhys);
          vel[i3] = vx - x * vRadDotR * invRCyl2 * dampR;
          vel[i3 + 1] = vy - y * vRadDotR * invRCyl2 * dampR;
        }

        const r3d2 = rCyl2 + z * z;
        if (r3d2 < coreRad2) {
          const dampCore = Math.exp(-0.015 * timescaleRatio * dtPhys);
          vel[i3] *= dampCore;
          vel[i3 + 1] *= dampCore;
          vel[i3 + 2] *= dampCore;
        }
      }

      if (this.regime.kind === 'galaxy' || this.regime.kind === 'dwarf') {
        if (pType === 0) {
          const densityTrigger = clamp((rhoNorm - 1.15) * 0.32, 0, 1);
          const targetBurst =
            densityTrigger * (0.4 + 0.6 * this.config.gasCooling);
          burstArr[i] = Math.max(burstArr[i] * burstDecay, targetBurst);

          const ignRate =
            (0.00055 + 0.0042 * densityTrigger) * timescaleRatio * dtPhys;
          ignArr[i] = Math.min(1, ignArr[i] + ignRate);
        } else {
          burstArr[i] *= burstDecay;
        }
      }
    }
  }

  /**
   * Advances simulation by dtPhys (in regime.timeUnit) using Velocity-Verlet
   * with direction-change adaptive substepping (direct & local PM sub-cycling)
   * plus regime-scaled radiative cooling & star formation.
   */
  step(dtPhys: number, trailDurationOverride?: number): void {
    const activeTrailDur = trailDurationOverride ?? this.trailDurationPhys;
    const n = this.count;
    const pos = this.pos;
    const vel = this.vel;
    const acc = this.acc;
    const vFloor = 0.08 * (this.regime.radiusPhys / Math.max(1e-6, this.regime.tDyn));
    const vFloorSq = vFloor * vFloor;
    this.lastStepDt = dtPhys;

    if (this.regime.solverMode === 'direct') {
      if (n <= this.float64Limit) {
        // High-precision Float64 4th-order Symplectic Yoshida-4 Integrator
        this.syncExternalEditsToFloat64();
        const p64 = this.pos64;
        const v64 = this.vel64;
        const a64 = this.acc64;
        const n3 = n * 3;

        let maxKappa = 0;
        if (this.adaptiveTimestep) {
          for (let i = 0; i < n; i++) {
            const i3 = i * 3;
            const k = this.computeTurningParam(
              v64[i3],
              v64[i3 + 1],
              v64[i3 + 2],
              a64[i3],
              a64[i3 + 1],
              a64[i3 + 2],
              dtPhys,
              vFloorSq
            );
            if (k > maxKappa) maxKappa = k;
          }
        }

        const maxSub =
          n <= 64
            ? this.highFidelity
              ? 128
              : 64
            : this.highFidelity
              ? 32
              : 24;
        const turnThresh = this.highFidelity
          ? clamp(this.hiFiConfig.turningTolerance, 0.005, 0.12)
          : 0.045;
        const subdivisions = this.adaptiveTimestep
          ? clamp(Math.ceil(maxKappa / turnThresh), 1, maxSub)
          : 1;
        this.lastAdaptiveFactor = subdivisions;
        const subDt = dtPhys / subdivisions;
        const k1 = YOSHIDA_C1 * subDt;
        const d1 = YOSHIDA_W1 * subDt;
        const k2 = YOSHIDA_C2 * subDt;
        const d2 = YOSHIDA_W0 * subDt;

        for (let s = 0; s < subdivisions; s++) {
          // Stage 1: Time-reversible Kick(c1) -> Drift(d1) -> Newtonian Force
          this.implicitKick64(k1, n);
          for (let i = 0; i < n3; i++) {
            p64[i] += d1 * v64[i];
          }
          this.kickHalos(k1);
          this.driftHalos(d1);
          this.computeDirectNewtonian64();

          // Stage 2: Time-reversible Kick(c2) -> Drift(d2) -> Newtonian Force
          this.implicitKick64(k2, n);
          for (let i = 0; i < n3; i++) {
            p64[i] += d2 * v64[i];
          }
          this.kickHalos(k2);
          this.driftHalos(d2);
          this.computeDirectNewtonian64();

          // Stage 3: Time-reversible Kick(c2) -> Drift(d1) -> Newtonian Force -> Kick(c1)
          this.implicitKick64(k2, n);
          for (let i = 0; i < n3; i++) {
            p64[i] += d1 * v64[i];
          }
          this.kickHalos(k2);
          this.driftHalos(d1);
          this.computeDirectNewtonian64();

          this.implicitKick64(k1, n);
          this.kickHalos(k1);
          this.clampRelativisticVelocities(v64, n);
          this.evalPostNewtonian64(v64, a64);

          this.flushFromFloat64();
          if (this.regime.coolingWeight > 0 && this.config.gasCooling > 0.001) {
            this.applyCoolingAndStarburst(subDt);
            for (let i = 0; i < n3; i++) v64[i] = vel[i];
          }

          this.timeValue += subDt;
          this.stepCounter++;
          this.recordTrailSample(activeTrailDur);
        }
        if (this.mergersEnabled && this.count > 1) {
          this.resolveMergers(dtPhys);
        }
        return;
      }

      let maxKappa = 0;
      if (this.adaptiveTimestep) {
        for (let i = 0; i < n; i++) {
          const i3 = i * 3;
          const k = this.computeTurningParam(
            vel[i3],
            vel[i3 + 1],
            vel[i3 + 2],
            acc[i3],
            acc[i3 + 1],
            acc[i3 + 2],
            dtPhys,
            vFloorSq
          );
          if (k > maxKappa) maxKappa = k;
        }
      }

      const maxSub = this.highFidelity ? 16 : 8;
      const turnThresh = this.highFidelity
        ? clamp(this.hiFiConfig.turningTolerance * 2.0, 0.01, 0.2)
        : 0.08;
      const subdivisions = this.adaptiveTimestep
        ? clamp(Math.ceil(maxKappa / turnThresh), 1, maxSub)
        : 1;
      this.lastAdaptiveFactor = subdivisions;
      const subDt = dtPhys / subdivisions;
      const halfSubDt = 0.5 * subDt;

      for (let s = 0; s < subdivisions; s++) {
        for (let i = 0; i < n * 3; i++) {
          vel[i] += halfSubDt * acc[i];
        }
        this.kickHalos(halfSubDt);
        for (let i = 0; i < n * 3; i++) {
          pos[i] += subDt * vel[i];
        }
        this.driftHalos(subDt);
        this.computeTotalAcceleration();
        for (let i = 0; i < n * 3; i++) {
          vel[i] += halfSubDt * acc[i];
        }
        this.kickHalos(halfSubDt);
        this.clampRelativisticVelocities(vel, n);

        this.applyCoolingAndStarburst(subDt);
        this.timeValue += subDt;
        this.stepCounter++;
        this.recordTrailSample(activeTrailDur);
      }
      return;
    }

    // PM Mode: single 3D FFT step + live moving halos + local per-particle sub-cycling
    const halfDt = 0.5 * dtPhys;
    for (let i = 0; i < n * 3; i++) {
      vel[i] += halfDt * acc[i];
    }
    this.kickHalos(halfDt);
    for (let i = 0; i < n * 3; i++) {
      pos[i] += dtPhys * vel[i];
    }
    this.driftHalos(dtPhys);
    this.computeTotalAcceleration();
    for (let i = 0; i < n * 3; i++) {
      vel[i] += halfDt * acc[i];
    }
    this.kickHalos(halfDt);

    let maxSub = 1;
    if (this.adaptiveTimestep) {
      const isCentral = this.config.massDistribution === 'central-dominant';
      let excludedMass = 0;
      for (let mIdx = 0; mIdx < this.directMassiveIndices.length; mIdx++) {
        excludedMass += this.mass[this.directMassiveIndices[mIdx]];
      }
      const pmBgMass = Math.max(1e-12, this.totalBaryonMass - excludedMass);
      const subAcc = this.subAccScratch;

      for (let i = 0; i < n; i++) {
        if (isCentral && i === 0) continue;
        if (this.type[i] === 3) continue;
        const i3 = i * 3;
        const vx1 = vel[i3];
        const vy1 = vel[i3 + 1];
        const vz1 = vel[i3 + 2];
        const ax1 = acc[i3];
        const ay1 = acc[i3 + 1];
        const az1 = acc[i3 + 2];

        const kappa = this.computeTurningParam(
          vx1,
          vy1,
          vz1,
          ax1,
          ay1,
          az1,
          dtPhys,
          vFloorSq
        );

        const pmTurnThresh = this.highFidelity
          ? clamp(this.hiFiConfig.turningTolerance * 3.2, 0.02, 0.24)
          : 0.12;
        const pmMaxSub = this.highFidelity ? 12 : 8;
        if (kappa > pmTurnThresh) {
          const k = clamp(Math.ceil(kappa / pmTurnThresh), 2, pmMaxSub);
          if (k > maxSub) maxSub = k;

          // Roll back single particle to exact start-of-step (p0, v0)
          const vxHalf = vx1 - halfDt * ax1;
          const vyHalf = vy1 - halfDt * ay1;
          const vzHalf = vz1 - halfDt * az1;

          let px = pos[i3] - dtPhys * vxHalf;
          let py = pos[i3 + 1] - dtPhys * vyHalf;
          let pz = pos[i3 + 2] - dtPhys * vzHalf;

          let rhoLocal = this.evalLocalPMForce(
            px,
            py,
            pz,
            subAcc,
            pmBgMass,
            isCentral,
            i
          );
          let vx = vxHalf - halfDt * subAcc[0];
          let vy = vyHalf - halfDt * subAcc[1];
          let vz = vzHalf - halfDt * subAcc[2];

          const subDt = dtPhys / k;
          const halfSub = 0.5 * subDt;

          for (let s = 0; s < k; s++) {
            vx += halfSub * subAcc[0];
            vy += halfSub * subAcc[1];
            vz += halfSub * subAcc[2];
            px += subDt * vx;
            py += subDt * vy;
            pz += subDt * vz;
            rhoLocal = this.evalLocalPMForce(
              px,
              py,
              pz,
              subAcc,
              pmBgMass,
              isCentral,
              i
            );
            vx += halfSub * subAcc[0];
            vy += halfSub * subAcc[1];
            vz += halfSub * subAcc[2];
          }

          pos[i3] = px;
          pos[i3 + 1] = py;
          pos[i3 + 2] = pz;
          vel[i3] = vx;
          vel[i3 + 1] = vy;
          vel[i3 + 2] = vz;
          acc[i3] = subAcc[0];
          acc[i3 + 1] = subAcc[1];
          acc[i3 + 2] = subAcc[2];
          this.rho[i] = rhoLocal;
        }
      }
    }
    this.lastAdaptiveFactor = maxSub;

    this.clampRelativisticVelocities(vel, n);
    this.applyCoolingAndStarburst(dtPhys);
    this.timeValue += dtPhys;
    this.stepCounter++;
    this.recordTrailSample(activeTrailDur);
    if (this.mergersEnabled && this.count > 1 && this.count <= this.float64Limit) {
      this.resolveMergers(dtPhys);
    }
  }

  /**
   * Combines stars & black holes within `mergeRadiusKpc` (converted to `regime.lengthUnit`)
   * using continuous swept-segment closest approach across `dtWindow`,
   * conserving mass, linear momentum, center of mass, and Black Hole identity.
   */
  resolveMergers(dtWindow?: number): number {
    if (this.count < 2) return 0;
    const prevCount = this.count;
    const rMerge = Math.max(
      1e-9,
      mergeRadiusToPhys(this.mergeRadiusKpc, this.regime.lengthUnit)
    );
    const bhHorizonFactor =
      this.highFidelity && this.relativisticGR
        ? 2 *
          this.regime.G *
          this.getInvC2() *
          bhCaptureMultiplierOverRs(
            this.hiFiConfig.bhCaptureMode,
            this.hiFiConfig.bhSpin
          )
        : 0;
    const res = this.mergerSolver.resolve(
      this.pos,
      this.vel,
      this.acc,
      this.mass,
      this.rho,
      this.type,
      this.ignition,
      this.starburst,
      this.sizeFactor,
      prevCount,
      this.regime.radiusPhys,
      rMerge,
      this.totalBaryonMass,
      dtWindow ?? this.lastStepDt,
      bhHorizonFactor
    );
    if (!res) return 0;

    this.count = res.newCount;
    this.mergedCount += res.mergedPairs;
    for (let f = 0; f < res.flashes.length; f++) {
      if (this.pendingFlashes.length < 128) {
        this.pendingFlashes.push(res.flashes[f]);
      }
    }
    this.regime.effectiveBodies = this.count;
    if (this.config.starCount === prevCount) {
      this.config.starCount = this.count;
    }

    // Remap and deduplicate tracked trail slots cleanly without leaving stale duplicate lines
    const seenTracked = new Set<number>();
    const ringLen = this.trailRingLen;
    let writeSlot = 0;
    for (let b = 0; b < this.trailTrackedCount; b++) {
      const mapped = res.oldToNew[this.trailIndices[b]];
      if (mapped < 0 || mapped >= this.count || seenTracked.has(mapped)) {
        continue;
      }
      seenTracked.add(mapped);
      this.trailIndices[writeSlot] = mapped;
      this.trailBodySpawnTime[writeSlot] = this.trailBodySpawnTime[b];
      if (writeSlot !== b) {
        const srcOff = b * ringLen * 3;
        const dstOff = writeSlot * ringLen * 3;
        this.trailPos.copyWithin(dstOff, srcOff, srcOff + ringLen * 3);
      }
      writeSlot++;
    }
    this.trailTrackedCount = writeSlot;

    if (this.selectedBodyIdx !== null) {
      const mappedSel = res.oldToNew[this.selectedBodyIdx];
      this.selectedBodyIdx =
        mappedSel >= 0 && mappedSel < this.count ? mappedSel : null;
    }

    this.float64Count = 0;
    if (this.regime.solverMode === 'direct' && this.count <= this.float64Limit) {
      this.resetFloat64FromCurrent();
      this.computeDirectGravity64();
      this.flushFromFloat64();
    } else if (this.count <= 512) {
      this.computeTotalAcceleration();
    }
    if (this.count <= 2000) {
      this.massSummary = computeMassSummary(this.mass.subarray(0, this.count));
    } else if (++this.mergerStatsTick % 12 === 1) {
      const sampleCount = Math.min(1024, this.count);
      const stride = this.count / sampleCount;
      for (let s = 0; s < sampleCount; s++) {
        this.massSampleScratch[s] = this.mass[Math.min(this.count - 1, (s * stride) | 0)];
      }
      this.massSummary = computeMassSummary(
        this.massSampleScratch.subarray(0, sampleCount)
      );
    }
    this.rebuildMassRenderCaches();
    return res.mergedPairs;
  }

  consumeMergerFlashes(): MergerFlashEvent[] {
    if (this.pendingFlashes.length === 0) return [];
    const out = this.pendingFlashes;
    this.pendingFlashes = [];
    return out;
  }

  getTotalEnergy(): number {
    return this.computeEnergyTelemetry().totalEnergy;
  }

  private computeEnergyTelemetry(): {
    ke: number;
    pe: number;
    totalEnergy: number;
    virialRatio: number;
    energyDriftPct: number;
  } {
    const n = this.count;
    const use64 =
      this.regime.solverMode === 'direct' &&
      n <= this.float64Limit &&
      this.float64Count === n;
    const pos: ArrayLike<number> = use64 ? this.pos64 : this.pos;
    const vel: ArrayLike<number> = use64 ? this.vel64 : this.vel;
    const mass: ArrayLike<number> = use64 ? this.mass64 : this.mass;
    const G = this.regime.G;
    const R = this.regime.radiusPhys;
    const eps2 = this.getDirectSofteningSq();

    let ke = 0;
    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const vx = vel[i3];
      const vy = vel[i3 + 1];
      const vz = vel[i3 + 2];
      ke += 0.5 * mass[i] * (vx * vx + vy * vy + vz * vz);
    }

    let pe = 0;
    if (n <= 1000) {
      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const xi = pos[i3];
        const yi = pos[i3 + 1];
        const zi = pos[i3 + 2];
        const mi = mass[i];
        for (let j = i + 1; j < n; j++) {
          const j3 = j * 3;
          const dx = pos[j3] - xi;
          const dy = pos[j3 + 1] - yi;
          const dz = pos[j3 + 2] - zi;
          const r = Math.sqrt(dx * dx + dy * dy + dz * dz + eps2);
          pe -= (G * mi * mass[j]) / r;
        }
      }
    } else {
      // Stratified pairwise PE sample + exact analytical dark matter / core halo potential
      const targetSample = 180;
      const stride = Math.max(1, Math.floor(n / targetSample));
      const sIdx: number[] = [];
      let sMass = 0;
      for (let i = 0; i < n; i += stride) {
        sIdx.push(i);
        sMass += mass[i];
      }
      let peSample = 0;
      const mCount = sIdx.length;
      const pmSoft = 0.05 * R;
      const pmSoft2 = pmSoft * pmSoft;
      for (let a = 0; a < mCount; a++) {
        const i = sIdx[a];
        const i3 = i * 3;
        const xi = pos[i3];
        const yi = pos[i3 + 1];
        const zi = pos[i3 + 2];
        const mi = mass[i];
        for (let b = a + 1; b < mCount; b++) {
          const j = sIdx[b];
          const j3 = j * 3;
          const dx = pos[j3] - xi;
          const dy = pos[j3 + 1] - yi;
          const dz = pos[j3 + 2] - zi;
          const r = Math.sqrt(dx * dx + dy * dy + dz * dz + pmSoft2);
          peSample -= (G * mi * mass[j]) / r;
        }
      }
      const pairScale =
        sMass > 0 && mCount > 1
          ? (this.totalBaryonMass / sMass) * (this.totalBaryonMass / sMass)
          : 1;
      pe = peSample * pairScale;
    }

    const halos = this.halos;
    if (halos.length > 0) {
      for (let h = 0; h < halos.length; h++) {
        const halo = halos[h];
        const mH = halo.mass + halo.coreMass;
        ke += 0.5 * mH * (halo.vx * halo.vx + halo.vy * halo.vy + halo.vz * halo.vz);
      }
      for (let a = 0; a < halos.length; a++) {
        const ha = halos[a];
        const ma = ha.mass + ha.coreMass;
        for (let b = a + 1; b < halos.length; b++) {
          const hb = halos[b];
          const mb = hb.mass + hb.coreMass;
          const dx = hb.x - ha.x;
          const dy = hb.y - ha.y;
          const dz = hb.z - ha.z;
          const soft = 0.45 * (ha.scaleRadius + hb.scaleRadius);
          pe -= (G * ma * mb) / Math.sqrt(dx * dx + dy * dy + dz * dz + soft * soft);
        }
      }
      const extStride = Math.max(1, Math.floor(n / 1024));
      let extSum = 0;
      let extMass = 0;
      for (let i = 0; i < n; i += extStride) {
        const i3 = i * 3;
        const px = pos[i3];
        const py = pos[i3 + 1];
        const pz = pos[i3 + 2];
        let phi = 0;
        for (let h = 0; h < halos.length; h++) {
          const halo = halos[h];
          const dx = px - halo.x;
          const dy = py - halo.y;
          const dz = pz - halo.z;
          const r2 = dx * dx + dy * dy + dz * dz;
          if (halo.mass > 0) {
            phi -= (G * halo.mass) / (Math.sqrt(r2 + halo.epsDm * halo.epsDm) + halo.scaleRadius);
          }
          if (halo.coreMass > 0) {
            phi -= (G * halo.coreMass) / Math.sqrt(r2 + halo.epsCore * halo.epsCore);
          }
        }
        extSum += mass[i] * phi;
        extMass += mass[i];
      }
      if (extMass > 0) {
        pe += extSum * (this.totalBaryonMass / extMass);
      }
    }

    const totalEnergy = ke + pe;
    const absPe = Math.abs(pe);
    const virialRatio = absPe > 1e-18 ? (2 * ke) / absPe : 1;
    const energyDriftPct =
      Math.abs(this.initialEnergy) > 1e-18
        ? ((totalEnergy - this.initialEnergy) / Math.abs(this.initialEnergy)) * 100
        : 0;
    return { ke, pe, totalEnergy, virialRatio, energyDriftPct };
  }

  private findTrailStartIndex(trailDurationPhys: number): number {
    const samples = this.trailSamples;
    if (samples <= 1) return 0;
    const ringLen = this.trailRingLen;
    const oldestSlot = (this.trailHead - samples + ringLen) % ringLen;
    const cutoffTime = this.timeValue - trailDurationPhys;
    let lo = 0;
    let hi = samples - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      const idx1 = (oldestSlot + mid + 1) % ringLen;
      if (this.trailTimes[idx1] <= cutoffTime) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }

  /**
   * Exact upper bound on Float32 elements required by `packTrailBuffer` so callers can
   * grow the output vertex buffer dynamically with zero vertex resampling or decimation.
   */
  getRequiredTrailFloats(trailDurationPhys: number, enabled: boolean): number {
    if (!enabled || trailDurationPhys <= 0 || this.trailSamples === 0) {
      return 0;
    }
    const startS = this.findTrailStartIndex(trailDurationPhys);
    const activeSegCount = Math.max(0, this.trailSamples - 1 - startS);
    const drawnBodies = this.trailTrackedCount;
    // Each segment is 2 vertices * 7 floats = 14 floats (+1 live head segment per body)
    return drawnBodies * (activeSegCount + 1) * 14;
  }

  packTrailBuffer(
    out: Float32Array,
    trailDurationPhys: number,
    enabled: boolean
  ): number {
    if (!enabled || trailDurationPhys <= 0 || this.trailSamples === 0) {
      return 0;
    }

    const tracked = this.trailTrackedCount;
    const samples = this.trailSamples;
    const ringLen = this.trailRingLen;
    const oldestSlot =
      (this.trailHead - samples + ringLen) % ringLen;
    const newestSlot = (this.trailHead - 1 + ringLen) % ringLen;
    const baseAlpha = this.count <= 64 ? 0.72 : 0.24;
    const isStellar = this.regime.kind === 'stellar';
    const invDur = 1 / Math.max(1e-9, trailDurationPhys);
    const now = this.timeValue;
    const hasSelected =
      this.selectedBodyIdx !== null &&
      this.selectedBodyIdx >= 0 &&
      this.selectedBodyIdx < this.count;
    const sIdx = hasSelected ? (this.selectedBodyIdx as number) : -1;
    const s3 = hasSelected ? sIdx * 3 : 0;
    const sxNow = hasSelected ? this.pos[s3] : 0;
    const syNow = hasSelected ? this.pos[s3 + 1] : 0;
    const szNow = hasSelected ? this.pos[s3 + 2] : 0;
    const corotate = hasSelected && this.corotatingFrame;
    const thetaNow =
      corotate && Math.hypot(sxNow, syNow) > 1e-5
        ? Math.atan2(syNow, sxNow)
        : 0;

    // Skip expired leading segments once via binary search on monotonic timestamps.
    // Emit every remaining simulation-step vertex 1:1 with zero resampling/decimation.
    let startS = this.findTrailStartIndex(trailDurationPhys);
    let drawnBodies = tracked;
    if (hasSelected) {
      for (let b = 0; b < tracked; b++) {
        if (this.trailIndices[b] === sIdx) {
          drawnBodies = Math.max(1, tracked - 1);
          break;
        }
      }
    }
    const maxSegsOut = Math.floor(out.length / 14);
    const maxSegsPerBodyOut = Math.max(0, Math.floor(maxSegsOut / drawnBodies) - 1);
    const activeSegCount = Math.max(0, samples - 1 - startS);
    if (activeSegCount > maxSegsPerBodyOut) {
      // Bounds-safety fallback only if a legacy fixed-size caller buffer wasn't grown:
      // keep the newest contiguous per-step vertices rather than resampling.
      startS = Math.max(startS, samples - 1 - maxSegsPerBodyOut);
    }

    const emitEnd = samples - 1;
    let vCount = 0;

    for (let b = 0; b < tracked; b++) {
      const bodyIdx = this.trailIndices[b];
      if (hasSelected && bodyIdx === sIdx) {
        continue;
      }
      let r: number;
      let g: number;
      let bl: number;
      if (isStellar) {
        const pal = STELLAR_PALETTE[bodyIdx % STELLAR_PALETTE.length];
        r = pal[0];
        g = pal[1];
        bl = pal[2];
      } else {
        const pType = this.type[bodyIdx];
        if (pType === 1) {
          r = 1.15;
          g = 0.85;
          bl = 0.45;
        } else if (pType === 2) {
          r = 0.62;
          g = 0.68;
          bl = 0.96;
        } else {
          r = 0.48;
          g = 0.84;
          bl = 1.24;
        }
      }

      const bodyBase = b * ringLen * 3;
      const spawnTime = hasSelected
        ? Math.max(this.trailBodySpawnTime[b], this.selectedFollowSince)
        : this.trailBodySpawnTime[b];

      for (let k = startS; k < emitEnd; k++) {
        const idx0 = (oldestSlot + k) % ringLen;
        const idx1 = (oldestSlot + k + 1) % ringLen;
        const t0 = this.trailTimes[idx0];
        const t1 = this.trailTimes[idx1];
        if (t0 < spawnTime) {
          continue;
        }

        const age0 = now - t0;
        const age1 = now - t1;
        if (age1 >= trailDurationPhys) {
          continue;
        }

        const slot0 = bodyBase + idx0 * 3;
        const slot1 = bodyBase + idx1 * 3;
        let x0 = this.trailPos[slot0];
        let y0 = this.trailPos[slot0 + 1];
        let z0 = this.trailPos[slot0 + 2];
        let x1 = this.trailPos[slot1];
        let y1 = this.trailPos[slot1 + 1];
        let z1 = this.trailPos[slot1 + 2];

        if (hasSelected) {
          const sOff0 = idx0 * 3;
          const sOff1 = idx1 * 3;
          const spx0 = this.selectedTrailPos[sOff0];
          const spy0 = this.selectedTrailPos[sOff0 + 1];
          const spz0 = this.selectedTrailPos[sOff0 + 2];
          const spx1 = this.selectedTrailPos[sOff1];
          const spy1 = this.selectedTrailPos[sOff1 + 1];
          const spz1 = this.selectedTrailPos[sOff1 + 2];
          let rx0 = x0 - spx0;
          let ry0 = y0 - spy0;
          let rx1 = x1 - spx1;
          let ry1 = y1 - spy1;
          if (corotate) {
            const t0Ang = Math.hypot(spx0, spy0) > 1e-5 ? Math.atan2(spy0, spx0) : thetaNow;
            const d0 = thetaNow - t0Ang;
            const c0 = Math.cos(d0);
            const s0Sin = Math.sin(d0);
            const nx0 = rx0 * c0 - ry0 * s0Sin;
            const ny0 = rx0 * s0Sin + ry0 * c0;
            rx0 = nx0;
            ry0 = ny0;

            const t1Ang = Math.hypot(spx1, spy1) > 1e-5 ? Math.atan2(spy1, spx1) : thetaNow;
            const d1 = thetaNow - t1Ang;
            const c1 = Math.cos(d1);
            const s1Sin = Math.sin(d1);
            const nx1 = rx1 * c1 - ry1 * s1Sin;
            const ny1 = rx1 * s1Sin + ry1 * c1;
            rx1 = nx1;
            ry1 = ny1;
          }
          x0 = sxNow + rx0;
          y0 = syNow + ry0;
          z0 = szNow + (z0 - spz0);
          x1 = sxNow + rx1;
          y1 = syNow + ry1;
          z1 = szNow + (z1 - spz1);
        }

        let alpha0: number;
        if (age0 > trailDurationPhys) {
          const denom = Math.max(1e-9, age0 - age1);
          const frac = clamp((age0 - trailDurationPhys) / denom, 0, 1);
          x0 += (x1 - x0) * frac;
          y0 += (y1 - y0) * frac;
          z0 += (z1 - z0) * frac;
          alpha0 = 0;
        } else {
          const u0 = clamp(1 - age0 * invDur, 0, 1);
          alpha0 = u0 * u0 * baseAlpha;
        }

        const u1 = clamp(1 - age1 * invDur, 0, 1);
        const alpha1 = u1 * u1 * baseAlpha;

        const o0 = vCount * 7;
        out[o0] = x0;
        out[o0 + 1] = y0;
        out[o0 + 2] = z0;
        out[o0 + 3] = r;
        out[o0 + 4] = g;
        out[o0 + 5] = bl;
        out[o0 + 6] = alpha0;

        const o1 = (vCount + 1) * 7;
        out[o1] = x1;
        out[o1 + 1] = y1;
        out[o1 + 2] = z1;
        out[o1 + 3] = r;
        out[o1 + 4] = g;
        out[o1 + 5] = bl;
        out[o1 + 6] = alpha1;

        vCount += 2;
      }

      // Live head segment from newest sample to current particle position
      const tNewest = this.trailTimes[newestSlot];
      const ageNewest = now - tNewest;
      if (tNewest >= spawnTime && ageNewest > 0 && ageNewest < trailDurationPhys) {
        const slotN = bodyBase + newestSlot * 3;
        const p3 = bodyIdx * 3;
        const uN = clamp(1 - ageNewest * invDur, 0, 1);

        let xN = this.trailPos[slotN];
        let yN = this.trailPos[slotN + 1];
        let zN = this.trailPos[slotN + 2];
        if (hasSelected) {
          const sOffN = newestSlot * 3;
          const spxN = this.selectedTrailPos[sOffN];
          const spyN = this.selectedTrailPos[sOffN + 1];
          const spzN = this.selectedTrailPos[sOffN + 2];
          let rxN = xN - spxN;
          let ryN = yN - spyN;
          if (corotate) {
            const tNAng = Math.hypot(spxN, spyN) > 1e-5 ? Math.atan2(spyN, spxN) : thetaNow;
            const dN = thetaNow - tNAng;
            const cN = Math.cos(dN);
            const sNSin = Math.sin(dN);
            const nxN = rxN * cN - ryN * sNSin;
            const nyN = rxN * sNSin + ryN * cN;
            rxN = nxN;
            ryN = nyN;
          }
          xN = sxNow + rxN;
          yN = syNow + ryN;
          zN = szNow + (zN - spzN);
        }

        const o0 = vCount * 7;
        out[o0] = xN;
        out[o0 + 1] = yN;
        out[o0 + 2] = zN;
        out[o0 + 3] = r;
        out[o0 + 4] = g;
        out[o0 + 5] = bl;
        out[o0 + 6] = uN * uN * baseAlpha;

        const o1 = (vCount + 1) * 7;
        out[o1] = this.pos[p3];
        out[o1 + 1] = this.pos[p3 + 1];
        out[o1 + 2] = this.pos[p3 + 2];
        out[o1 + 3] = r;
        out[o1 + 4] = g;
        out[o1 + 5] = bl;
        out[o1 + 6] = baseAlpha;

        vCount += 2;
      }
    }

    return vCount;
  }

  packRenderBuffer(
    out: Float32Array,
    colorMode: ColorMode,
    cameraDir: [number, number, number]
  ): void {
    const n = this.count;
    const pos = this.pos;
    const vel = this.vel;
    const rho = this.rho;
    const type = this.type;
    const ign = this.ignition;
    const burst = this.starburst;
    const sizeFactor = this.sizeFactor;
    const massLum = this.massLumBoost;
    const massT = this.massColorT;
    const dRhoScale = (2.5 / Math.max(1e-12, this.refRho));
    const logDensityScale = 0.52 * Math.LOG10E;
    const invCoreR = 1 / (0.4 * this.regime.radiusPhys);
    const isStellar = this.regime.kind === 'stellar';
    const velToKmS = this.regime.velToKmS;
    const isCentral = this.config.massDistribution === 'central-dominant';

    if (colorMode === 'physical') {
      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const o7 = i * 7;
        const x = pos[i3];
        const y = pos[i3 + 1];
        const z = pos[i3 + 2];

        out[o7] = x;
        out[o7 + 1] = y;
        out[o7 + 2] = z;

        const pType = type[i];
        let r: number;
        let g: number;
        let b: number;
        let size = sizeFactor[i];

        if (isCentral && i === 0) {
          r = 1.55;
          g = 1.28;
          b = 0.74;
        } else if (isStellar) {
          const lum = 1.25 * massLum[i];
          const pal = STELLAR_PALETTE[i % STELLAR_PALETTE.length];
          r = pal[0] * lum;
          g = pal[1] * lum;
          b = pal[2] * lum;
          size *= 1.45;
        } else if (pType === 1) {
          const lum = massLum[i];
          const coreHeat = clamp(1 - Math.sqrt(x * x + y * y + z * z) * invCoreR, 0, 1);
          r = (1.0 + 0.25 * coreHeat) * lum;
          g = (0.74 + 0.16 * coreHeat) * lum;
          b = (0.44 + 0.22 * coreHeat) * lum;
          size *= 1.05 + 0.25 * coreHeat;
        } else if (pType === 2) {
          const lum = massLum[i];
          r = 0.56 * lum;
          g = 0.65 * lum;
          b = 0.88 * lum;
          size *= 0.72;
        } else {
          const iVal = ign[i];
          const bVal = burst[i];
          const densityLog = clamp(Math.log(1 + rho[i] * dRhoScale) * logDensityScale, 0, 1.4);
          const cloudWeight = 1 - iVal;
          const armEnergy = clamp(bVal * 1.45 + densityLog * 0.42, 0, 1.3);

          const nebR = 0.32 + 0.28 * densityLog;
          const nebG = 0.34 + 0.22 * densityLog;
          const nebB = 0.76 + 0.3 * densityLog;

          const h2Knot = clamp((bVal - 0.42) * 1.9, 0, 0.75);
          const starR = 0.56 + 0.38 * iVal + 0.45 * h2Knot + 0.25 * armEnergy;
          const starG = 0.74 + 0.14 * iVal - 0.18 * h2Knot + 0.26 * armEnergy;
          const starB = 1.08 - 0.22 * iVal + 0.15 * h2Knot + 0.25 * armEnergy;

          const lum =
            (0.55 + 0.45 * iVal + 0.65 * bVal + 0.2 * densityLog) * massLum[i];
          r = (nebR * cloudWeight + starR * iVal) * lum;
          g = (nebG * cloudWeight + starG * iVal) * lum;
          b = (nebB * cloudWeight + starB * iVal) * lum;
          size *= 0.88 + 0.6 * bVal + 0.3 * cloudWeight;
        }

        out[o7 + 3] = r;
        out[o7 + 4] = g;
        out[o7 + 5] = b;
        out[o7 + 6] = pType === 3 ? -Math.max(4.4, size) : size;
      }
      return;
    }

    if (colorMode === 'doppler') {
      const cdx = cameraDir[0];
      const cdy = cameraDir[1];
      const cdz = cameraDir[2];
      const hasSelVel =
        this.selectedBodyIdx !== null &&
        this.selectedBodyIdx >= 0 &&
        this.selectedBodyIdx < n;
      const rvx = hasSelVel ? vel[this.selectedBodyIdx! * 3] : 0;
      const rvy = hasSelVel ? vel[this.selectedBodyIdx! * 3 + 1] : 0;
      const rvz = hasSelVel ? vel[this.selectedBodyIdx! * 3 + 2] : 0;
      const invVNorm = 1 / (isStellar ? 25 : this.regime.kind === 'cluster' ? 12 : 260);

      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const o7 = i * 7;
        out[o7] = pos[i3];
        out[o7 + 1] = pos[i3 + 1];
        out[o7 + 2] = pos[i3 + 2];

        const vx = vel[i3] - rvx;
        const vy = vel[i3 + 1] - rvy;
        const vz = vel[i3 + 2] - rvz;
        const vLos = (vx * cdx + vy * cdy + vz * cdz) * velToKmS;
        const norm = clamp(vLos * invVNorm, -1, 1);

        let r: number;
        let g: number;
        let b: number;
        if (norm < 0) {
          const t = -norm;
          r = 0.88 - 0.64 * t;
          g = 0.92 - 0.26 * t;
          b = 0.96 + 0.34 * t;
        } else {
          const t = norm;
          r = 0.9 + 0.45 * t;
          g = 0.88 - 0.55 * t;
          b = 0.85 - 0.68 * t;
        }
        const lum = isStellar
          ? 1.25
          : 0.72 + 0.4 * clamp(Math.log(1 + rho[i] * dRhoScale) * logDensityScale, 0, 1.4);
        out[o7 + 3] = r * lum;
        out[o7 + 4] = g * lum;
        out[o7 + 5] = b * lum;
        const sz = sizeFactor[i];
        out[o7 + 6] = type[i] === 3 ? -Math.max(4.4, sz) : sz;
      }
      return;
    }

    if (colorMode === 'mass') {
      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const o7 = i * 7;
        out[o7] = pos[i3];
        out[o7 + 1] = pos[i3 + 1];
        out[o7 + 2] = pos[i3 + 2];

        const t = massT[i];
        let r: number;
        let g: number;
        let b: number;
        if (t < 0.5) {
          const u = t * 2;
          r = 0.52 - 0.1 * u;
          g = 0.34 + 0.52 * u;
          b = 0.92 + 0.2 * u;
        } else {
          const u = (t - 0.5) * 2;
          r = 0.42 + 1.04 * u;
          g = 0.86 + 0.46 * u;
          b = 1.12 - 0.44 * u + 0.82 * u * u * u;
        }
        const lum = 0.8 + 0.7 * t;
        out[o7 + 3] = r * lum;
        out[o7 + 4] = g * lum;
        out[o7 + 5] = b * lum;
        const sz = sizeFactor[i];
        out[o7 + 6] = type[i] === 3 ? -Math.max(4.4, sz) : sz;
      }
      return;
    }

    if (colorMode === 'density') {
      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const o7 = i * 7;
        out[o7] = pos[i3];
        out[o7 + 1] = pos[i3 + 1];
        out[o7 + 2] = pos[i3 + 2];

        const densityLog = clamp(Math.log(1 + rho[i] * dRhoScale) * logDensityScale, 0, 1.4);
        const d = clamp(densityLog * 0.88, 0, 1);
        let r: number;
        let g: number;
        let b: number;
        if (d < 0.35) {
          const t = d / 0.35;
          r = 0.16 + 0.56 * t;
          g = 0.12 + 0.1 * t;
          b = 0.52 + 0.38 * t;
        } else if (d < 0.72) {
          const t = (d - 0.35) / 0.37;
          r = 0.72 + 0.45 * t;
          g = 0.22 + 0.46 * t;
          b = 0.9 - 0.55 * t;
        } else {
          const t = (d - 0.72) / 0.28;
          r = 1.17 + 0.35 * t;
          g = 0.68 + 0.65 * t;
          b = 0.35 + 0.95 * t;
        }
        out[o7 + 3] = r;
        out[o7 + 4] = g;
        out[o7 + 5] = b;
        const sz = sizeFactor[i] * (0.85 + 0.55 * d);
        out[o7 + 6] = type[i] === 3 ? -Math.max(4.4, sz) : sz;
      }
      return;
    }

    // populations mode
    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const o7 = i * 7;
      out[o7] = pos[i3];
      out[o7 + 1] = pos[i3 + 1];
      out[o7 + 2] = pos[i3 + 2];

      const pType = type[i];
      let r: number;
      let g: number;
      let b: number;
      if (pType === 0) {
        r = 0.38;
        g = 0.82;
        b = 1.18;
      } else if (pType === 1) {
        r = 1.15;
        g = 0.78;
        b = 0.32;
      } else {
        r = 0.74;
        g = 0.52;
        b = 1.05;
      }
      const lum = isStellar
        ? 1.2
        : 0.72 + 0.35 * clamp(Math.log(1 + rho[i] * dRhoScale) * logDensityScale, 0, 1.4);
      out[o7 + 3] = r * lum;
      out[o7 + 4] = g * lum;
      out[o7 + 5] = b * lum;
      const sz = sizeFactor[i];
      out[o7 + 6] = pType === 3 ? -Math.max(4.4, sz) : sz;
    }
  }

  getStats(fps: number): SimStats {
    const n = this.count;
    const pos = this.pos;
    const vel = this.vel;
    const mass = this.mass;
    const radii =
      this.radiiScratch.length >= n ? this.radiiScratch : new Float32Array(n);

    let sumZ2 = 0;
    let sumRCyl2 = 0;
    let totalLz = 0;
    let sumM = 0;
    let maxOrbitalSpeed = 0;

    const maxR = Math.max(2, this.regime.radiusPhys * 1.4);
    const numBins = 16;
    const binVtan = new Float64Array(numBins);
    const binCount = new Int32Array(numBins);
    const binMass = new Float64Array(numBins);

    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      const x = pos[i3];
      const y = pos[i3 + 1];
      const z = pos[i3 + 2];
      const vx = vel[i3];
      const vy = vel[i3 + 1];
      const vz = vel[i3 + 2];
      const m = mass[i];

      const rCyl2 = x * x + y * y;
      const rCyl = Math.sqrt(rCyl2);
      const r3d = Math.sqrt(rCyl2 + z * z);
      radii[i] = r3d;

      sumZ2 += z * z;
      sumRCyl2 += rCyl2;

      const lz = x * vy - y * vx;
      totalLz += m * lz;
      sumM += m;

      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
      if (speed > maxOrbitalSpeed) {
        maxOrbitalSpeed = speed;
      }

      if (rCyl < maxR) {
        const b = Math.min(numBins - 1, ((rCyl / maxR) * numBins) | 0);
        binMass[b] += m;
        if (rCyl > 1e-4) {
          const vTan = lz / rCyl;
          binVtan[b] += Math.abs(vTan);
          binCount[b]++;
        }
      }
    }

    const { rotationCurve, rotationCurveKeplerian } = buildRotationCurves(
      binVtan,
      binCount,
      binMass,
      maxR,
      this.regime.G,
      this.regime.velToKmS
    );
    const energy = this.computeEnergyTelemetry();

    const rmsZ = Math.sqrt(sumZ2 / n);
    const rmsR = Math.sqrt(sumRCyl2 / n);
    const diskFlatness = rmsR > 1e-4 ? rmsZ / rmsR : 1.0;

    let peakVelPhys = 0;
    if (n <= 25) {
      peakVelPhys = maxOrbitalSpeed;
    } else {
      for (let b = 0; b < numBins; b++) {
        if (binCount[b] >= 6) {
          const avg = binVtan[b] / binCount[b];
          if (avg > peakVelPhys) {
            peakVelPhys = avg;
          }
        }
      }
      if (peakVelPhys === 0) {
        peakVelPhys = maxOrbitalSpeed;
      }
    }

    const sampleStep = Math.max(1, (n / 1024) | 0);
    const sampleRadii: number[] = [];
    for (let i = 0; i < n; i += sampleStep) {
      sampleRadii.push(radii[i]);
    }
    sampleRadii.sort((a, b) => a - b);
    const halfMassRadius = sampleRadii[sampleRadii.length >> 1] ?? 0;

    const starCount = Math.max(2, Math.round(this.config.starCount));
    const starsPerBody = starCount / n;

    return {
      timeValue: this.timeValue,
      timeUnit: this.regime.timeUnit,
      baseDt: this.regime.dtPhys,
      maxTrailDuration: this.regime.maxTrailDuration,
      epochDuration: this.regime.epochDuration,
      phase: this.classifyPhase(diskFlatness),
      fps,
      starCount,
      particleCount: n,
      starsPerBody,
      solverMode: this.regime.solverMode,
      backend: 'webgl2',
      highFidelity: this.highFidelity,
      adaptiveFactor: this.lastAdaptiveFactor,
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
      virialRatio: energy.virialRatio,
      totalEnergy: energy.totalEnergy,
      energyDriftPct: energy.energyDriftPct,
      mergedCount: this.mergedCount,
    };
  }

  private classifyPhase(diskFlatness: number): GalaxyPhase {
    if (this.count === 2) {
      return 'Binary Orbit';
    }
    if (this.count <= 25) {
      return 'Few-Body System';
    }
    if (this.regime.kind === 'cluster') {
      return this.timeValue < this.regime.tDyn * 2.5
        ? 'Cluster Collapse'
        : 'Virialized Cluster';
    }

    const tFrac = this.timeValue / Math.max(1e-6, this.regime.epochDuration);
    if (tFrac < 0.025) {
      return 'Protogalactic Cloud';
    }
    if (tFrac < 0.12) {
      return 'Gravitational Collapse';
    }
    if (
      tFrac < 0.28 &&
      diskFlatness > Math.max(0.24, this.initialFlatness * 0.55)
    ) {
      return 'Disk Settling';
    }
    if (tFrac < 0.64) {
      return 'Spiral Structure';
    }
    return 'Mature Galaxy';
  }
}

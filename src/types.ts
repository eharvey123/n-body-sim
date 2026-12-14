export type ColorMode =
  | 'physical'
  | 'doppler'
  | 'density'
  | 'mass'
  | 'population';

export type CameraPreset = 'oblique' | 'top' | 'edge';

export type SolverMode = 'direct' | 'pm';

export type ComputeBackend = 'webgpu' | 'webgl2';

export type ScaleRegimeKind = 'stellar' | 'cluster' | 'dwarf' | 'galaxy';

export type LengthUnit = 'AU' | 'pc' | 'kpc';

export type TimeUnit = 'yr' | 'Myr';

export type MassDistributionType =
  | 'salpeter'
  | 'uniform'
  | 'lognormal'
  | 'bimodal'
  | 'central-dominant';

export type SystemMorphology =
  | 'cloud'
  | 'galaxy-merger'
  | 'cartwheel-ring'
  | 'polar-tidal-stream'
  | 'figure-eight'
  | 'trojan-lagrange'
  | 'smbh-slingshot'
  | 'bbh-inspiral'
  | 'sgr-a-rosette'
  | 'kerr-frame-drag'
  | 'isco-accretion'
  | 'triple-bh-kozai';

export type GalaxyPhase =
  | 'Binary Orbit'
  | 'Few-Body System'
  | 'Cluster Collapse'
  | 'Virialized Cluster'
  | 'Protogalactic Cloud'
  | 'Gravitational Collapse'
  | 'Disk Settling'
  | 'Spiral Structure'
  | 'Mature Galaxy';

export interface SimConfig {
  /** Total represented star / body count (2 to 400,000,000,000). */
  starCount: number;
  /** Maximum simulated N-body particles (10,000 to 100,000 cap). */
  particleCount: number;
  /** Initial system radius parameter (15 to 60; physical scale depends on regime). */
  cloudRadius: number;
  /** Dimensionless initial spin / tangential velocity factor (0.0 to 1.8). */
  initialSpin: number;
  /** Random 3D velocity dispersion / perturbation factor (0.05 to 1.0). */
  turbulence: number;
  /** Initial Jeans sub-clump fraction (0.0 to 1.0). */
  clumpiness: number;
  /** Dark matter halo mass as a multiple of baryonic mass (0.0 to 10.0). */
  darkMatterRatio: number;
  /** Radiative gas cooling & orbital dissipation strength (0.0 to 1.0). */
  gasCooling: number;
  /** Initial cloud oblate flattening along Z-axis (0.0 to 0.7). */
  cloudFlattening: number;
  /** Body mass distribution model. */
  massDistribution: MassDistributionType;
  /** Max:min mass spread (1 to 100), heavy:light ratio, or core dominance. */
  massRatioMax: number;
  /** Power-law IMF slope alpha for Salpeter distribution (1.1 to 3.2). */
  imfSlope: number;
  /** Initial geometry preset override or collapsing protogalactic cloud. */
  morphology?: SystemMorphology;
  /** Deterministic PRNG seed. */
  seed: number;
}

export type SpawnObjectKind = 'star' | 'heavy' | 'black-hole' | 'cluster';

export type BHCaptureMode = 'horizon' | 'isco';

export type PMGridResolution = 64 | 128;

export interface HighFidelityConfig {
  /** Use 2× zero-padded Hockney-Eastwood FFT for exact vacuum boundary conditions. */
  isolatedFFT: boolean;
  /** Include 2.5PN Peters-Mathews gravitational-wave radiation reaction & inspiral. */
  gr25PN: boolean;
  /** Apply isothermal ISM gas pressure (-c_s^2 grad ln(rho)) to disk/gas particles. */
  ismGasPressure: boolean;
  /** Black-hole merger capture threshold: Kerr event horizon r_+ or prograde ISCO. */
  bhCaptureMode: BHCaptureMode;
  /** Gravitational softening multiplier (0.1× to 5.0× default softening). */
  softeningScale: number;
  /** ISM gas sound speed as a fraction of characteristic orbital speed (0.0 to 0.25). */
  ismSoundSpeedFrac: number;
  /** Adaptive turning-angle tolerance in radians (0.005 to 0.12; lower = stricter). */
  turningTolerance: number;
  /** Effective speed-of-light multiplier (0.001× to 1.0× physical c; 1.0 = exact real c). */
  speedOfLightScale: number;
  /** Dimensionless Kerr black-hole spin parameter chi in [0, 0.998] (1.5PN frame-dragging). */
  bhSpin: number;
  /** P³M maximum neighbor visits per spatial-hash cell (48, 96, or 256). */
  p3mNeighborCap: number;
  /** Active Particle-Mesh FFT resolution (64 = 64×64×32, 128 = 128×128×64). */
  pmGridResolution: PMGridResolution;
}

export interface VisualConfig {
  exposure: number;
  starSize: number;
  bloomStrength: number;
  colorMode: ColorMode;
  showReferenceGrid: boolean;
  showTrails: boolean;
  trailDurationFrac: number;
  trailWidth: number;
  adaptiveTimestep: boolean;
  shortRangeP3M: boolean;
  relativisticGR: boolean;
  highFidelity: boolean;
  hiFiConfig: HighFidelityConfig;
  corotatingFrame: boolean;
  mergersEnabled: boolean;
  mergeRadiusKpc: number;
  autoOrbit: boolean;
  hdrDisplay: boolean;
}

export interface SimStats {
  timeValue: number;
  timeUnit: TimeUnit;
  baseDt: number;
  maxTrailDuration: number;
  epochDuration: number;
  phase: GalaxyPhase;
  fps: number;
  /** Completed simulation physics updates per second when decoupled from display FPS (Web Worker). */
  simFps?: number;
  starCount: number;
  particleCount: number;
  starsPerBody: number;
  solverMode: SolverMode;
  backend: ComputeBackend;
  /** Whether the High-Fidelity Physics Pipeline (2× isolated FFT, 1PN+2.5PN GR, extended P³M & Float64) is active. */
  highFidelity?: boolean;
  adaptiveFactor: number;
  regimeKind: ScaleRegimeKind;
  lengthUnit: LengthUnit;
  diskFlatness: number;
  halfMassRadius: number;
  peakRotationKmS: number;
  angularMomentumZ: number;
  massMin: number;
  massMax: number;
  massMedian: number;
  massRatioActual: number;
  massHistogram: number[];
  /** Observed circular/tangential velocity curve v(r) across 16 radial bins (km/s). */
  rotationCurve: number[];
  /** Baseline baryon-only Keplerian rotation curve across the same 16 bins (km/s). */
  rotationCurveKeplerian: number[];
  /** Instantaneous virial ratio 2K/|U| (~1.0 = virial equilibrium). */
  virialRatio: number;
  /** Current total mechanical energy (K + U) in physical sim units. */
  totalEnergy: number;
  /** Relative energy drift (E - E0) / |E0| as a percentage. */
  energyDriftPct: number;
  /** Cumulative number of body mergers (stars & black holes) since reset. */
  mergedCount: number;
}

export interface PresetVisualOverride
  extends Partial<Omit<VisualConfig, 'hiFiConfig'>> {
  hiFiConfig?: Partial<HighFidelityConfig>;
}

export interface GalaxyPreset {
  id: string;
  name: string;
  description: string;
  config: Partial<SimConfig>;
  recommendedVisual?: PresetVisualOverride;
}

export interface SelectedBodyInfo {
  index: number;
  mass: number;
  speedKmS: number;
  distFromOrigin: number;
  worldPos: [number, number, number];
  worldVel: [number, number, number];
}

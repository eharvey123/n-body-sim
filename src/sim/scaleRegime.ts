import {
  LengthUnit,
  ScaleRegimeKind,
  SimConfig,
  SolverMode,
  SystemMorphology,
  TimeUnit,
} from '../types';

export function isRelativisticBHRegime(
  morphology?: SystemMorphology
): boolean {
  return (
    morphology === 'bbh-inspiral' ||
    morphology === 'sgr-a-rosette' ||
    morphology === 'kerr-frame-drag' ||
    morphology === 'isco-accretion' ||
    morphology === 'triple-bh-kozai'
  );
}

export interface ScaleRegime {
  kind: ScaleRegimeKind;
  solverMode: SolverMode;
  effectiveBodies: number;
  lengthUnit: LengthUnit;
  timeUnit: TimeUnit;
  G: number;
  radiusPhys: number;
  baryonMass: number;
  dmWeight: number;
  coreAnchorWeight: number;
  coolingWeight: number;
  velToKmS: number;
  trailsEnabled: boolean;
  tDyn: number;
  dtPhys: number;
  baseRatePerSec: number;
  epochDuration: number;
  maxTrailDuration: number;
}

/**
 * Computes physical units, gravitational constant, solver selection,
 * dynamical timescale, and integration timestep across 11 orders of magnitude:
 * 2-body stars (AU/yr) -> clusters (pc/Myr) -> dwarf galaxies -> 400B galaxies (kpc/Myr).
 */
export function computeScaleRegime(config: SimConfig): ScaleRegime {
  const starCount = Math.max(2, Math.round(config.starCount));
  const maxBodies = Math.max(100, Math.round(config.particleCount));
  const effectiveBodies = Math.max(2, Math.min(starCount, maxBodies));
  const solverMode: SolverMode = effectiveBodies <= 1000 ? 'direct' : 'pm';

  let kind: ScaleRegimeKind;
  let lengthUnit: LengthUnit;
  let timeUnit: TimeUnit;
  let G: number;
  let radiusPhys: number;
  let baryonMass: number;
  let dmWeight: number;
  let coreAnchorWeight: number;
  let coolingWeight: number;
  let velToKmS: number;
  let trailsEnabled: boolean;

  const isRelBH = isRelativisticBHRegime(config.morphology);

  if (isRelBH) {
    kind = 'stellar';
    lengthUnit = 'AU';
    timeUnit = 'yr';
    G = 39.4784176; // AU^3 / (M_sun * yr^2)
    radiusPhys = config.cloudRadius;
    baryonMass =
      config.morphology === 'bbh-inspiral'
        ? 4.0e8
        : config.morphology === 'sgr-a-rosette'
          ? 4.3e7
          : config.morphology === 'kerr-frame-drag'
            ? 1.0e8
            : config.morphology === 'isco-accretion'
              ? 2.0e8
              : 2.7e8; // triple-bh-kozai (6e7 + 6e7 + 1.5e8)
    dmWeight = 0;
    coreAnchorWeight = 0;
    coolingWeight = 0;
    velToKmS = 4.74047; // 1 AU/yr in km/s
    trailsEnabled = true;
  } else if (starCount <= 25) {
    kind = 'stellar';
    lengthUnit = 'AU';
    timeUnit = 'yr';
    G = 39.4784176; // AU^3 / (M_sun * yr^2)
    radiusPhys = config.cloudRadius; // 15..60 AU
    baryonMass = starCount * 1.0; // M_sun
    dmWeight = 0;
    coreAnchorWeight = 0;
    coolingWeight = 0;
    velToKmS = 4.74047; // 1 AU/yr in km/s
    trailsEnabled = true;
  } else if (starCount <= 100_000) {
    kind = 'cluster';
    lengthUnit = 'pc';
    timeUnit = 'Myr';
    G = 0.0044985; // pc^3 / (M_sun * Myr^2)
    radiusPhys = config.cloudRadius * 0.5; // 7.5..30 pc
    baryonMass = starCount * 0.6; // M_sun
    dmWeight = 0;
    coreAnchorWeight = 0;
    coolingWeight = starCount > 1000 ? 0.15 : 0;
    velToKmS = 0.9777922; // 1 pc/Myr in km/s
    trailsEnabled = true;
  } else if (starCount <= 100_000_000) {
    kind = 'dwarf';
    lengthUnit = 'kpc';
    timeUnit = 'Myr';
    G = 0.044985; // kpc^3 / (10^10 M_sun * Myr^2)
    radiusPhys = config.cloudRadius * 0.08; // 1.2..4.8 kpc
    baryonMass = (starCount * 0.5) / 1e10; // in 10^10 M_sun
    const galacticFrac = Math.min(
      1,
      Math.max(0, (Math.log10(starCount) - 5) / 3)
    );
    dmWeight = galacticFrac;
    coreAnchorWeight = galacticFrac;
    coolingWeight = 0.25 + 0.75 * galacticFrac;
    velToKmS = 977.7922;
    trailsEnabled = true;
  } else {
    kind = 'galaxy';
    lengthUnit = 'kpc';
    timeUnit = 'Myr';
    G = 0.044985;
    radiusPhys = config.cloudRadius; // 15..60 kpc
    baryonMass = (starCount / 2e11) * 10.0; // 200B stars -> 10 * 10^10 M_sun
    dmWeight = 1;
    coreAnchorWeight = 1;
    coolingWeight = 1;
    velToKmS = 977.7922;
    trailsEnabled = true;
  }

  const totalEffectiveMass =
    baryonMass * (1 + dmWeight * config.darkMatterRatio);
  const tDyn = Math.sqrt(
    (radiusPhys * radiusPhys * radiusPhys) /
      (G * Math.max(1e-12, totalEffectiveMass))
  );

  let dtPhys: number;
  let baseRatePerSec: number;
  let epochDuration: number;

  if (isRelBH) {
    dtPhys = tDyn * 0.0045;
    baseRatePerSec = tDyn * 0.32;
    epochDuration = 16 * tDyn;
  } else if (kind === 'galaxy') {
    // Keep Milky Way baseline near 1.5 Myr/step and 25 Myr/s while scaling for other masses
    const mwScale = tDyn / 115;
    dtPhys = Math.max(0.25, Math.min(4.0, 1.5 * mwScale));
    baseRatePerSec = Math.max(4, Math.min(80, 25 * mwScale));
    epochDuration = Math.max(400, 1500 * mwScale);
  } else if (kind === 'stellar') {
    dtPhys = tDyn * 0.012;
    baseRatePerSec = tDyn * 0.42;
    epochDuration = 12 * tDyn;
  } else if (kind === 'cluster') {
    dtPhys = tDyn * 0.014;
    baseRatePerSec = tDyn * 0.42;
    epochDuration = 18 * tDyn;
  } else {
    dtPhys = tDyn * 0.014;
    baseRatePerSec = tDyn * 0.42;
    epochDuration = 22 * tDyn;
  }

  const baseTrailDuration =
    kind === 'stellar' ? epochDuration * 12.0 : epochDuration * 6.0;
  const maxTrailDuration =
    isRelBH
      ? epochDuration * 40.0
      : starCount <= 50
        ? baseTrailDuration * 10.0
        : baseTrailDuration;

  return {
    kind,
    solverMode,
    effectiveBodies,
    lengthUnit,
    timeUnit,
    G,
    radiusPhys,
    baryonMass,
    dmWeight,
    coreAnchorWeight,
    coolingWeight,
    velToKmS,
    trailsEnabled,
    tDyn,
    dtPhys,
    baseRatePerSec,
    epochDuration,
    maxTrailDuration,
  };
}

/**
 * Computes the per-frame substep cap given solver mode, body count, and `Δt` scale.
 * When `timeStepScale < 1`, raises the substep ceiling inversely so fine `Δt` steps
 * utilize idle frame budget to keep motion smooth instead of appearing stalled.
 */
export function computeFrameSubstepCeiling(
  solverMode: SolverMode,
  activeBodies: number,
  timeStepScale: number,
  isWebGPU: boolean
): number {
  const scale = Math.max(0.00005, timeStepScale);
  if (isWebGPU) {
    const baseCap = solverMode === 'direct' ? 32 : 24;
    if (scale >= 1) return baseCap;
    const hardCap =
      solverMode === 'direct' ? (activeBodies <= 64 ? 512 : 128) : 96;
    return Math.min(hardCap, Math.max(baseCap, Math.round(baseCap / scale)));
  }

  const baseCap = solverMode === 'direct' ? 16 : 6;
  if (scale >= 1) return baseCap;
  const hardCap =
    solverMode === 'direct' ? (activeBodies <= 64 ? 4096 : 128) : 32;
  return Math.min(hardCap, Math.max(baseCap, Math.round(baseCap / scale)));
}

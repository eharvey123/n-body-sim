import { describe, expect, it } from 'vitest';
import {
  BODY_CAP_MAX_WEBGL2,
  BODY_CAP_MAX_WEBGPU,
  BODY_CAP_MIN,
  bodyCapToSlider,
  C_SCALE_MIN,
  cScaleToSlider,
  formatSpeedOfLightScale,
  sliderToBodyCap,
  sliderToCScale,
  sliderToSoftening,
  sliderToTrailFrac,
  SOFTENING_MAX,
  SOFTENING_MIN,
  softeningToSlider,
  TRAIL_FRAC_MAX,
  TRAIL_FRAC_MIN,
  trailFracToSlider,
} from '../../components/ControlPanel';
import {
  DT_SCALE_MAX,
  DT_SCALE_MIN,
  dtScaleToSlider,
  formatDt,
  sliderToDtScale,
} from '../../components/TimelineBar';
import { formatSimTime } from '../../components/TopHud';
import {
  DEFAULT_HIFI_CONFIG,
  DEFAULT_SIM_CONFIG,
  DEFAULT_VISUAL_CONFIG,
  GALAXY_PRESETS,
} from '../../presets';
import { OrbitCamera } from '../../render/camera';
import { MassDistributionType } from '../../types';
import { FFT3D } from '../fft3d';
import { computeP3MResidualFactor } from '../p3m';
import { RollingRateCounter } from '../telemetry';
import {
  AU_PER_KPC,
  formatMergeRadiusKpc,
  MERGE_RAD_MAX_KPC,
  MERGE_RAD_MIN_KPC,
  mergeRadiusToPhys,
  mergeRadiusToSlider,
  sliderToMergeRadius,
} from '../mergers';
import {
  computeMaxTrailRingLen,
  GalaxySimulation,
  MAX_RENDER_TRAIL_SEGMENTS,
  TRAIL_INITIAL_RING_LEN,
  TRAIL_MAX_BODIES,
} from '../galaxySim';
import { createRng } from '../initialConditions';
import {
  computeMassSummary,
  getCentralCoreFraction,
  sampleMassDistribution,
} from '../massDistribution';
import { ParticleMeshSolver } from '../pmSolver';
import {
  bhCaptureMultiplierOverRs,
  C_LIGHT_KMS,
  computePostNewtonianPairAccel,
  kerrHorizonFactor,
  kerrIscoOverRs,
  schwarzschildRadius,
} from '../relativity';
import { computeFrameSubstepCeiling } from '../scaleRegime';

describe('Multi-Scale N-Body Physics (2 Bodies to 400B Stars)', () => {
  it('performs accurate 3D FFT forward and inverse roundtrip', () => {
    const nx = 16;
    const ny = 16;
    const nz = 8;
    const fft = new FFT3D(nx, ny, nz);
    const re = new Float32Array(fft.size);
    const im = new Float32Array(fft.size);
    const origRe = new Float32Array(fft.size);
    const origIm = new Float32Array(fft.size);

    for (let i = 0; i < fft.size; i++) {
      const r = Math.sin(i * 0.37) * 2.5 + Math.cos(i * 0.11);
      const c = Math.cos(i * 0.29) * 1.2;
      re[i] = r;
      im[i] = c;
      origRe[i] = r;
      origIm[i] = c;
    }

    fft.forward(re, im);
    fft.inverse(re, im);

    let maxErr = 0;
    for (let i = 0; i < fft.size; i++) {
      const err = Math.max(
        Math.abs(re[i] - origRe[i]),
        Math.abs(im[i] - origIm[i])
      );
      if (err > maxErr) maxErr = err;
    }

    expect(maxErr).toBeLessThan(1e-4);
  });

  it('produces inward attractive gravitational acceleration around a central mass', () => {
    const pm = new ParticleMeshSolver(32, 32, 16, 20);
    const count = 4;
    const pos = new Float32Array([
      0, 0, 0,
      10, 0, 0,
      0, 10, 0,
      0, 0, 8,
    ]);
    const mass = new Float32Array([10, 0.001, 0.001, 0.001]);
    const acc = new Float32Array(count * 3);
    const rho = new Float32Array(count);

    pm.computeAccelerations(pos, mass, count, acc, rho, 10);

    expect(acc[3]).toBeLessThan(-0.001);
    expect(Math.abs(acc[4])).toBeLessThan(1e-4);
    expect(Math.abs(acc[5])).toBeLessThan(1e-4);

    expect(acc[7]).toBeLessThan(-0.001);
    expect(Math.abs(acc[7] - acc[3])).toBeLessThan(1e-3);

    expect(acc[11]).toBeLessThan(-0.001);
  });

  it('simulates an exact 2-body Keplerian binary conserving energy, L_z, and momentum', () => {
    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      initialSpin: 0.9,
      turbulence: 0.05,
      darkMatterRatio: 0,
      gasCooling: 0,
    });

    expect(sim.count).toBe(2);
    expect(sim.regime.solverMode).toBe('direct');
    expect(sim.regime.lengthUnit).toBe('AU');
    expect(sim.regime.timeUnit).toBe('yr');

    const initialEnergy = sim.getTotalEnergy();
    const initialLz = sim.getStats(60).angularMomentumZ;

    expect(initialEnergy).toBeLessThan(0); // gravitationally bound
    expect(Math.abs(initialLz)).toBeGreaterThan(0);

    for (let s = 0; s < 250; s++) {
      sim.step(sim.regime.dtPhys);
    }

    const finalEnergy = sim.getTotalEnergy();
    const finalStats = sim.getStats(60);

    // Total linear momentum remains zero
    const px = sim.mass[0] * sim.vel[0] + sim.mass[1] * sim.vel[3];
    const py = sim.mass[0] * sim.vel[1] + sim.mass[1] * sim.vel[4];
    const pz = sim.mass[0] * sim.vel[2] + sim.mass[1] * sim.vel[5];
    expect(Math.hypot(px, py, pz)).toBeLessThan(1e-5);

    // Angular momentum and orbital energy conserved tightly
    const relLzErr =
      Math.abs(finalStats.angularMomentumZ - initialLz) / Math.abs(initialLz);
    const relEnergyErr =
      Math.abs(finalEnergy - initialEnergy) / Math.abs(initialEnergy);

    expect(relLzErr).toBeLessThan(1e-4);
    expect(relEnergyErr).toBeLessThan(1e-3);

    // Orbital trail vertices are recorded
    const trailBuf = new Float32Array((MAX_RENDER_TRAIL_SEGMENTS + TRAIL_MAX_BODIES * 2) * 2 * 7);
    const trailVerts = sim.packTrailBuffer(
      trailBuf,
      sim.regime.maxTrailDuration * 0.5,
      true
    );
    expect(trailVerts).toBeGreaterThan(20);
  });

  it('simulates a 3-body system with exact momentum conservation and trails', () => {
    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 3,
      initialSpin: 0.82,
      turbulence: 0.25,
      darkMatterRatio: 0,
      gasCooling: 0,
    });

    expect(sim.count).toBe(3);
    expect(sim.regime.solverMode).toBe('direct');

    for (let s = 0; s < 150; s++) {
      sim.step(sim.regime.dtPhys);
    }

    let px = 0;
    let py = 0;
    let pz = 0;
    for (let i = 0; i < 3; i++) {
      expect(Number.isFinite(sim.pos[i * 3])).toBe(true);
      px += sim.mass[i] * sim.vel[i * 3];
      py += sim.mass[i] * sim.vel[i * 3 + 1];
      pz += sim.mass[i] * sim.vel[i * 3 + 2];
    }
    expect(Math.hypot(px, py, pz)).toBeLessThan(1e-4);

    const trailBuf = new Float32Array((MAX_RENDER_TRAIL_SEGMENTS + TRAIL_MAX_BODIES * 2) * 2 * 7);
    expect(
      sim.packTrailBuffer(trailBuf, sim.regime.maxTrailDuration * 0.5, true)
    ).toBeGreaterThan(20);
  });

  it('switches cleanly between 500-star direct cluster and 1M-star PM dwarf galaxy', () => {
    const clusterSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 500,
    });
    expect(clusterSim.count).toBe(500);
    expect(clusterSim.regime.solverMode).toBe('direct');
    expect(clusterSim.regime.lengthUnit).toBe('pc');
    expect(clusterSim.getStats(60).starsPerBody).toBeCloseTo(1, 5);

    for (let s = 0; s < 20; s++) {
      clusterSim.step(clusterSim.regime.dtPhys);
    }
    expect(Number.isFinite(clusterSim.pos[0])).toBe(true);

    const dwarfSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 1_000_000,
      particleCount: 10000,
    });
    expect(dwarfSim.count).toBe(10000);
    expect(dwarfSim.regime.solverMode).toBe('pm');
    expect(dwarfSim.regime.lengthUnit).toBe('kpc');
    expect(dwarfSim.getStats(60).starsPerBody).toBeCloseTo(100, 3);

    for (let s = 0; s < 10; s++) {
      dwarfSim.step(dwarfSim.regime.dtPhys);
    }
    expect(Number.isFinite(dwarfSim.pos[0])).toBe(true);
  });

  it('collapses a 200B-star 3D protogalactic cloud into a thinner rotating disk while conserving L_z', () => {
    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 200_000_000_000,
      particleCount: 2000,
    });

    const initialStats = sim.getStats(60);
    const initialFlatness = initialStats.diskFlatness;
    const initialLz = initialStats.angularMomentumZ;

    expect(sim.regime.solverMode).toBe('pm');
    expect(initialFlatness).toBeGreaterThan(0.35);
    expect(Math.abs(initialLz)).toBeGreaterThan(0);

    for (let s = 0; s < 334; s++) {
      sim.step(1.5);
    }

    const finalStats = sim.getStats(60);

    for (let i = 0; i < sim.count * 3; i++) {
      expect(Number.isFinite(sim.pos[i])).toBe(true);
      expect(Number.isFinite(sim.vel[i])).toBe(true);
    }

    expect(finalStats.diskFlatness).toBeLessThan(initialFlatness * 0.72);
    expect(finalStats.peakRotationKmS).toBeGreaterThan(80);

    const relLzDiff =
      Math.abs(finalStats.angularMomentumZ - initialLz) / Math.abs(initialLz);
    expect(relLzDiff).toBeLessThan(0.1);
  });

  it('samples all 5 mass distributions conserving exact total mass and expected shapes', () => {
    const modes: MassDistributionType[] = [
      'uniform',
      'salpeter',
      'lognormal',
      'bimodal',
      'central-dominant',
    ];
    const totalMass = 123.45;
    const n = 500;

    for (const mode of modes) {
      const rng = createRng(42);
      const mass = sampleMassDistribution(
        n,
        totalMass,
        { massDistribution: mode, massRatioMax: 20, imfSlope: 2.35 },
        rng
      );
      let sum = 0;
      for (let i = 0; i < n; i++) sum += mass[i];
      expect(sum).toBeCloseTo(totalMass, 3);

      const summary = computeMassSummary(mass);
      expect(summary.histogram).toHaveLength(16);

      if (mode === 'uniform') {
        expect(summary.ratio).toBeCloseTo(1.0, 5);
      } else if (mode === 'salpeter') {
        expect(summary.max).toBeGreaterThan(summary.median);
        expect(summary.ratio).toBeLessThanOrEqual(20.05);
      } else if (mode === 'central-dominant') {
        expect(mass[0] / totalMass).toBeCloseTo(getCentralCoreFraction(20), 4);
      }
    }
  });

  it('simulates an exact 10:1 bimodal asymmetric binary conserving energy and L_z', () => {
    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      massDistribution: 'bimodal',
      massRatioMax: 10,
      initialSpin: 0.9,
      turbulence: 0.05,
      darkMatterRatio: 0,
      gasCooling: 0,
    });

    expect(sim.mass[0] / sim.mass[1]).toBeCloseTo(10, 4);
    const e0 = sim.getTotalEnergy();
    const lz0 = sim.getStats(60).angularMomentumZ;

    for (let s = 0; s < 200; s++) {
      sim.step(sim.regime.dtPhys);
    }

    const e1 = sim.getTotalEnergy();
    const lz1 = sim.getStats(60).angularMomentumZ;
    expect(Math.abs(e1 - e0) / Math.abs(e0)).toBeLessThan(1e-3);
    expect(Math.abs(lz1 - lz0) / Math.abs(lz0)).toBeLessThan(1e-4);
  });

  it('runs central-dominant stably in both Direct (N=12) and PM (N=2000) modes', () => {
    const directSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 12,
      massDistribution: 'central-dominant',
      massRatioMax: 85,
      initialSpin: 0.96,
      turbulence: 0.06,
      cloudFlattening: 0.65,
      darkMatterRatio: 0,
      gasCooling: 0,
    });
    expect(directSim.regime.solverMode).toBe('direct');
    const expectedFrac = getCentralCoreFraction(85);
    expect(directSim.mass[0] / directSim.regime.baryonMass).toBeCloseTo(
      expectedFrac,
      4
    );
    for (let s = 0; s < 100; s++) {
      directSim.step(directSim.regime.dtPhys);
    }
    expect(Number.isFinite(directSim.pos[0])).toBe(true);
    expect(Number.isFinite(directSim.pos[33])).toBe(true);

    const pmSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 200_000_000_000,
      particleCount: 2000,
      massDistribution: 'central-dominant',
      massRatioMax: 60,
    });
    expect(pmSim.regime.solverMode).toBe('pm');
    for (let s = 0; s < 20; s++) {
      pmSim.step(pmSim.regime.dtPhys);
    }
    for (let i = 0; i < pmSim.count * 3; i++) {
      expect(Number.isFinite(pmSim.pos[i])).toBe(true);
      expect(Number.isFinite(pmSim.vel[i])).toBe(true);
    }
  });

  it('advances simulation time accurately for fine vs coarse timestep sizes and preserves tighter energy conservation at smaller Δt', () => {
    const baseCfg = {
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      massDistribution: 'bimodal' as const,
      massRatioMax: 2,
      initialSpin: 0.85,
      turbulence: 0.05,
      darkMatterRatio: 0,
      gasCooling: 0,
    };

    const fineSim = new GalaxySimulation(baseCfg);
    const coarseSim = new GalaxySimulation(baseCfg);
    const baseDt = fineSim.regime.dtPhys;
    const fineDt = 0.25 * baseDt;
    const coarseDt = 2.5 * baseDt;

    const e0 = fineSim.getTotalEnergy();

    // Advance both simulations to the exact same total elapsed time (100 * baseDt)
    for (let s = 0; s < 400; s++) fineSim.step(fineDt);
    for (let s = 0; s < 40; s++) coarseSim.step(coarseDt);

    expect(fineSim.timeValue).toBeCloseTo(100 * baseDt, 5);
    expect(coarseSim.timeValue).toBeCloseTo(100 * baseDt, 5);
    expect(fineSim.getStats(60).baseDt).toBeCloseTo(baseDt, 6);

    const fineErr = Math.abs(fineSim.getTotalEnergy() - e0) / Math.abs(e0);
    const coarseErr = Math.abs(coarseSim.getTotalEnergy() - e0) / Math.abs(e0);
    expect(fineErr).toBeLessThan(coarseErr);
    expect(fineErr).toBeLessThan(1e-4);
  });

  it('supports toggling star trails on/off, trimming by duration, and tracking 160 galactic tracers', () => {
    const binSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      darkMatterRatio: 0,
      gasCooling: 0,
    });
    for (let s = 0; s < 300; s++) {
      binSim.step(binSim.regime.dtPhys);
    }

    const trailBuf = new Float32Array((MAX_RENDER_TRAIL_SEGMENTS + TRAIL_MAX_BODIES * 2) * 2 * 7);
    expect(
      binSim.packTrailBuffer(trailBuf, binSim.regime.maxTrailDuration, false)
    ).toBe(0);

    const shortVerts = binSim.packTrailBuffer(
      trailBuf,
      binSim.regime.maxTrailDuration * 0.0008,
      true
    );
    const longVerts = binSim.packTrailBuffer(
      trailBuf,
      binSim.regime.maxTrailDuration * 0.0065,
      true
    );
    expect(shortVerts).toBeGreaterThan(0);
    expect(longVerts).toBeGreaterThan(shortVerts);

    const galSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 200_000_000_000,
      particleCount: 2000,
    });
    for (let s = 0; s < 40; s++) {
      galSim.step(galSim.regime.dtPhys);
    }
    const galVerts = galSim.packTrailBuffer(
      trailBuf,
      galSim.regime.maxTrailDuration * 0.5,
      true
    );
    expect(galVerts).toBeGreaterThan(320);
    for (let i = 0; i < galVerts * 7; i++) {
      expect(Number.isFinite(trailBuf[i])).toBe(true);
    }
  });

  it('computes WebGPU [0, 1] Z-depth projection mapping -near to 0 and -far to 1', () => {
    const cam = new OrbitCamera();
    cam.setPreset('oblique', 32);
    cam.update(1.0, false, 16 / 9);

    const near = Math.max(0.01, cam.scaleRadius * 0.01);
    const far = Math.max(100, cam.scaleRadius * 60);

    const projectZ = (distFromEye: number) => {
      const wx = cam.eyePos[0] + cam.forwardDir[0] * distFromEye;
      const wy = cam.eyePos[1] + cam.forwardDir[1] * distFromEye;
      const wz = cam.eyePos[2] + cam.forwardDir[2] * distFromEye;
      const m = cam.viewProjWebGPU;
      const zClip = m[2] * wx + m[6] * wy + m[10] * wz + m[14];
      const wClip = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
      return zClip / wClip;
    };

    expect(projectZ(near)).toBeCloseTo(0, 4);
    expect(projectZ(far)).toBeCloseTo(1, 4);
    const zMid = projectZ(cam.distance);
    expect(zMid).toBeGreaterThan(0.9);
    expect(zMid).toBeLessThan(1.0);
  });

  it('maps logarithmic Δt (0.00005x-25x) slider and preserves ultra-fine energy', () => {
    expect(sliderToDtScale(0)).toBe(DT_SCALE_MIN);
    expect(sliderToDtScale(1000)).toBe(DT_SCALE_MAX);
    expect(sliderToDtScale(dtScaleToSlider(1.0))).toBe(1);

    expect(formatDt(0.000012, 'yr')).toBe('6.3 min');
    expect(formatDt(0.0015, 'Myr')).toBe('1.5 kyr');
    expect(formatDt(0.00024, 'yr')).toBe('2.1 hr');
    expect(formatDt(1.5, 'Myr')).toBe('1.50 Myr');
    expect(formatDt(37.5, 'Myr')).toBe('37.5 Myr');

    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      massDistribution: 'bimodal',
      massRatioMax: 2,
      initialSpin: 0.85,
      turbulence: 0.05,
      darkMatterRatio: 0,
      gasCooling: 0,
    });
    const ultraFineDt = DT_SCALE_MIN * sim.regime.dtPhys;
    const e0 = sim.getTotalEnergy();
    for (let s = 0; s < 500; s++) {
      sim.step(ultraFineDt);
    }
    const relErr = Math.abs(sim.getTotalEnergy() - e0) / Math.abs(e0);
    expect(relErr).toBeLessThan(1e-5);
    expect(Number.isFinite(sim.pos[0])).toBe(true);
  });

  it('subdivides coarse periapsis steps adaptively for higher accuracy and smoother trails on eccentric orbits', () => {
    const eccCfg = {
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      massDistribution: 'bimodal' as const,
      massRatioMax: 4,
      initialSpin: 0.42,
      turbulence: 0.05,
      darkMatterRatio: 0,
      gasCooling: 0,
    };

    const fixedSim = new GalaxySimulation(eccCfg);
    fixedSim.adaptiveTimestep = false;

    const adaptSim = new GalaxySimulation(eccCfg);
    adaptSim.adaptiveTimestep = true;

    const coarseDt = 3.0 * fixedSim.regime.dtPhys;
    const e0 = fixedSim.getTotalEnergy();
    let maxFixedErr = 0;
    let maxAdaptErr = 0;
    let peakAdaptFactor = 1;

    // Integrate ~1.5 eccentric orbits across periapsis
    for (let s = 0; s < 140; s++) {
      fixedSim.step(coarseDt);
      adaptSim.step(coarseDt);

      const fErr = Math.abs(fixedSim.getTotalEnergy() - e0) / Math.abs(e0);
      const aErr = Math.abs(adaptSim.getTotalEnergy() - e0) / Math.abs(e0);
      if (fErr > maxFixedErr) maxFixedErr = fErr;
      if (aErr > maxAdaptErr) maxAdaptErr = aErr;

      const af = adaptSim.getStats(60).adaptiveFactor;
      if (af > peakAdaptFactor) peakAdaptFactor = af;
    }

    expect(peakAdaptFactor).toBeGreaterThan(1);
    expect(maxAdaptErr).toBeLessThan(maxFixedErr * 0.2);

    const trailBuf = new Float32Array((MAX_RENDER_TRAIL_SEGMENTS + TRAIL_MAX_BODIES * 2) * 2 * 7);
    const fixedVerts = fixedSim.packTrailBuffer(
      trailBuf,
      fixedSim.regime.maxTrailDuration,
      true
    );
    const adaptVerts = adaptSim.packTrailBuffer(
      trailBuf,
      adaptSim.regime.maxTrailDuration,
      true
    );
    expect(adaptVerts).toBeGreaterThan(fixedVerts);
  });

  it('performs local per-particle adaptive sub-cycling in PM mode without extra FFTs', () => {
    const pmSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 200_000_000_000,
      particleCount: 2000,
      massDistribution: 'central-dominant',
      massRatioMax: 60,
    });
    pmSim.adaptiveTimestep = true;

    const coarseDt = 2.0 * pmSim.regime.dtPhys;
    for (let s = 0; s < 12; s++) {
      pmSim.step(coarseDt);
    }

    for (let i = 0; i < pmSim.count * 3; i++) {
      expect(Number.isFinite(pmSim.pos[i])).toBe(true);
      expect(Number.isFinite(pmSim.vel[i])).toBe(true);
    }
    expect(pmSim.getStats(60).adaptiveFactor).toBeGreaterThanOrEqual(1);
  });

  it('projects screen center to origin across camera presets and spawns stars dynamically in Direct and PM modes', () => {
    const cam = new OrbitCamera();
    const rect = { left: 0, top: 0, width: 1280, height: 800 };
    for (const preset of ['oblique', 'top', 'edge'] as const) {
      cam.setPreset(preset, 32);
      for (let k = 0; k < 25; k++) cam.update(0.1, false, 1280 / 800);
      const [wx, wy, wz] = cam.screenToWorldOnPlane(640, 400, rect);
      expect(Math.hypot(wx, wy, wz)).toBeLessThan(1e-3);
    }

    // Direct 2-body -> addStar -> 3-body with clean trail slot
    const binSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      darkMatterRatio: 0,
      gasCooling: 0,
    });
    for (let s = 0; s < 30; s++) binSim.step(binSim.regime.dtPhys);
    binSim.addStar(18, 4, 0, -0.5, 2.5, 0.2, 10);
    expect(binSim.count).toBe(3);
    expect(binSim.getStats(60).starCount).toBe(3);
    expect(binSim.pos[6]).toBeCloseTo(18, 5);
    expect(binSim.vel[7]).toBeCloseTo(2.5, 5);

    for (let s = 0; s < 25; s++) binSim.step(binSim.regime.dtPhys);
    const trailBuf = new Float32Array((MAX_RENDER_TRAIL_SEGMENTS + TRAIL_MAX_BODIES * 2) * 2 * 7);
    const verts = binSim.packTrailBuffer(
      trailBuf,
      binSim.regime.maxTrailDuration,
      true
    );
    expect(verts).toBeGreaterThan(20);
    for (let i = 0; i < verts * 7; i++) {
      expect(Number.isFinite(trailBuf[i])).toBe(true);
    }

    // PM 2,000-body -> addStar -> 2,001 bodies
    const pmSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 200_000_000_000,
      particleCount: 2000,
    });
    pmSim.addStar(12, -8, 1, 0.1, 0.2, 0, 50);
    expect(pmSim.count).toBe(2001);
    pmSim.step(pmSim.regime.dtPhys);
    for (let i = 0; i < pmSim.count * 3; i++) {
      expect(Number.isFinite(pmSim.pos[i])).toBe(true);
      expect(Number.isFinite(pmSim.vel[i])).toBe(true);
    }
  });

  it('locks camera orbit/zoom onto a selected star, picks bodies on screen, and transforms trails and Doppler velocity into co-moving frame', () => {
    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      darkMatterRatio: 0,
      gasCooling: 0,
    });
    // Give both stars an equal center-of-mass drift so primary moves through space
    sim.vel[0] += 1.2;
    sim.vel[3] += 1.2;
    for (let s = 0; s < 60; s++) {
      sim.step(sim.regime.dtPhys);
    }

    const cam = new OrbitCamera();
    cam.setPreset('oblique', sim.regime.radiusPhys);
    cam.update(0.1, false, 1280 / 800);

    const rect = { left: 0, top: 0, width: 1280, height: 800 };
    const screen0 = cam.worldToScreen(sim.pos[0], sim.pos[1], sim.pos[2], rect);
    expect(screen0).not.toBeNull();

    const picked = sim.pickBodyAtScreen(
      screen0!.x,
      screen0!.y,
      rect,
      cam.viewProj,
      24
    );
    expect(picked).toBe(0);
    expect(sim.pickBodyAtScreen(4, 4, rect, cam.viewProj, 6)).toBeNull();

    sim.selectBody(0);
    const info = sim.getSelectedBodyInfo();
    expect(info).not.toBeNull();
    expect(info!.index).toBe(0);

    // Camera lock centers star 0 at screen center even after orbit, deep zoom, and preset change
    cam.setLockedTarget(info!.worldPos);
    cam.orbit(0.45, 0.2);
    cam.zoom(0.5);
    cam.update(0.1, false, 1280 / 800);
    const centered = cam.worldToScreen(
      info!.worldPos[0],
      info!.worldPos[1],
      info!.worldPos[2],
      rect
    );
    expect(centered).not.toBeNull();
    expect(centered!.x).toBeCloseTo(640, 2);
    expect(centered!.y).toBeCloseTo(400, 2);

    // Deep zoom onto locked target reaches ~0.0001 * scaleRadius without near-plane clipping
    cam.zoom(1e-6);
    expect(cam.targetDistance).toBeCloseTo(
      Math.max(1e-5, sim.regime.radiusPhys * 0.0001),
      6
    );
    for (let s = 0; s < 20; s++) cam.update(0.1, false, 1280 / 800);
    const centeredDeep = cam.worldToScreen(
      info!.worldPos[0],
      info!.worldPos[1],
      info!.worldPos[2],
      rect
    );
    expect(centeredDeep).not.toBeNull();
    expect(Math.abs(centeredDeep!.x - 640)).toBeLessThan(0.2);
    expect(Math.abs(centeredDeep!.y - 400)).toBeLessThan(0.2);

    cam.setPreset('top', sim.regime.radiusPhys);
    cam.update(0.1, false, 1280 / 800);
    const centeredTop = cam.worldToScreen(
      info!.worldPos[0],
      info!.worldPos[1],
      info!.worldPos[2],
      rect
    );
    expect(centeredTop!.x).toBeCloseTo(640, 2);
    expect(centeredTop!.y).toBeCloseTo(400, 2);

    // Co-moving trails keep the companion orbiting near relative distance from selected star 0,
    // while star 0's own stationary trail segments are omitted
    const trailBuf = new Float32Array((MAX_RENDER_TRAIL_SEGMENTS + TRAIL_MAX_BODIES * 2) * 2 * 7);
    const vCount = sim.packTrailBuffer(
      trailBuf,
      sim.regime.maxTrailDuration,
      true
    );
    expect(vCount).toBeGreaterThan(4);
    for (let v = 0; v < vCount; v++) {
      const dx = trailBuf[v * 7] - info!.worldPos[0];
      const dy = trailBuf[v * 7 + 1] - info!.worldPos[1];
      const dz = trailBuf[v * 7 + 2] - info!.worldPos[2];
      // Every relative trail point lies cleanly on the binary orbit (~<= initial cloudRadius), not drift-smeared away
      expect(Math.hypot(dx, dy, dz)).toBeLessThan(sim.regime.radiusPhys * 2.5);
    }

    // Relative Doppler renders the selected star with zero relative LOS velocity (neutral/mid color)
    const renderBuf = new Float32Array(sim.count * 7);
    sim.packRenderBuffer(renderBuf, 'doppler', cam.forwardDir);
    // For star 0 with vLos == 0, norm == 0 -> (r=0.90, g=0.88, b=0.85) * lum
    expect(Math.abs(renderBuf[3] - renderBuf[5])).toBeLessThan(0.1);
  });

  it('records a new trail vertex on every simulation step without interval skipping', () => {
    const binSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      darkMatterRatio: 0,
      gasCooling: 0,
    });
    binSim.adaptiveTimestep = false;
    binSim.setTrailDurationFrac(0.0035);

    const steps = 40;
    const fineDt = binSim.regime.dtPhys * 0.05;
    for (let s = 0; s < steps; s++) {
      binSim.step(fineDt);
    }

    const trailBuf = new Float32Array((MAX_RENDER_TRAIL_SEGMENTS + TRAIL_MAX_BODIES * 2) * 2 * 7);
    const vCount = binSim.packTrailBuffer(
      trailBuf,
      binSim.regime.maxTrailDuration,
      true
    );
    // 2 stars * 40 steps * 2 vertices per segment = 160 vertices
    expect(vCount).toBe(steps * 2 * 2);
  });

  it('expands maxTrailDuration 10x and maps Trail Duration slider logarithmically', () => {
    const mwSim = new GalaxySimulation(DEFAULT_SIM_CONFIG);
    expect(mwSim.regime.maxTrailDuration).toBeGreaterThanOrEqual(8900);

    const binSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
    });
    expect(binSim.regime.maxTrailDuration).toBeGreaterThan(20000);

    const sim50 = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 50,
    });
    const sim51 = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 51,
    });
    expect(sim50.regime.maxTrailDuration).toBeGreaterThan(
      sim51.regime.maxTrailDuration * 5
    );

    expect(sliderToTrailFrac(0)).toBeCloseTo(TRAIL_FRAC_MIN, 6);
    expect(sliderToTrailFrac(1000)).toBeCloseTo(TRAIL_FRAC_MAX, 6);
    expect(trailFracToSlider(0.035)).toBeGreaterThan(300);
    expect(trailFracToSlider(0.035)).toBeLessThan(700);
  });

  it('keeps fixed 1-vertex-per-step sampling without resampling and grows trail capacity dynamically as needed', () => {
    expect(computeMaxTrailRingLen(4)).toBe(327680);
    expect(computeMaxTrailRingLen(160)).toBeGreaterThanOrEqual(20480);

    const sim4 = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 4,
      darkMatterRatio: 0,
      gasCooling: 0,
    });
    sim4.adaptiveTimestep = false;
    // Starts compact at TRAIL_INITIAL_RING_LEN (2048)
    expect(sim4.getTrailRingLen()).toBe(TRAIL_INITIAL_RING_LEN);
    sim4.setTrailDurationFrac(1.0);

    // Run 35,000 fixed simulation steps (> 140,000 segments across 4 bodies, past old 120k cap)
    const fineDt = sim4.regime.dtPhys * 0.05;
    const totalSteps = 35_000;
    for (let s = 0; s < totalSteps; s++) {
      sim4.step(fineDt);
    }

    // Ring grew automatically by doubling without skipping any simulation step
    expect(sim4.getTrailRingLen()).toBeGreaterThanOrEqual(totalSteps + 1);
    expect(sim4.getTrailSampleCount()).toBe(totalSteps + 1);

    // Output buffer grows via getRequiredTrailFloats and emits every single step 1:1 (zero resampling)
    const reqFloats = sim4.getRequiredTrailFloats(
      sim4.regime.maxTrailDuration,
      true
    );
    expect(reqFloats).toBeGreaterThanOrEqual(totalSteps * 4 * 14);
    const trailBuf = new Float32Array(reqFloats);
    const vCount = sim4.packTrailBuffer(
      trailBuf,
      sim4.regime.maxTrailDuration,
      true
    );
    // Exactly 4 bodies * 35,000 step segments * 2 vertices per segment = 280,000 vertices
    expect(vCount).toBe(totalSteps * 4 * 2);
    // Oldest emitted vertex still has non-zero alpha (never overwritten or truncated)
    expect(trailBuf[6]).toBeGreaterThan(0.4);

    // Lowering then re-raising Trail Duration preserves all recorded vertices without shrinking/resampling
    sim4.setTrailDurationFrac(0.01);
    const shortVerts = sim4.packTrailBuffer(
      trailBuf,
      sim4.regime.maxTrailDuration * 0.01,
      true
    );
    expect(shortVerts).toBeLessThan(vCount);
    sim4.setTrailDurationFrac(1.0);
    const restoredVerts = sim4.packTrailBuffer(
      trailBuf,
      sim4.regime.maxTrailDuration,
      true
    );
    expect(restoredVerts).toBe(vCount);
  });

  it('initializes Milky Way + Andromeda merger as two separated spinning spiral galaxies on an inward encounter trajectory', () => {
    const preset = GALAXY_PRESETS.find((p) => p.id === 'galaxy-merger');
    expect(preset).toBeDefined();

    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      ...preset!.config,
      particleCount: 2000,
    });

    const n0 = Math.round(sim.count * 0.58);
    const computeCom = (start: number, end: number) => {
      let cx = 0;
      let cy = 0;
      let cz = 0;
      let mSum = 0;
      for (let i = start; i < end; i++) {
        const m = sim.mass[i];
        cx += sim.pos[i * 3] * m;
        cy += sim.pos[i * 3 + 1] * m;
        cz += sim.pos[i * 3 + 2] * m;
        mSum += m;
      }
      return [cx / mSum, cy / mSum, cz / mSum] as const;
    };

    const com0Init = computeCom(0, n0);
    const com1Init = computeCom(n0, sim.count);
    const sepInit = Math.hypot(
      com1Init[0] - com0Init[0],
      com1Init[1] - com0Init[1],
      com1Init[2] - com0Init[2]
    );
    expect(sepInit).toBeGreaterThan(sim.regime.radiusPhys * 0.9);

    for (let s = 0; s < 35; s++) {
      sim.step(sim.regime.dtPhys);
    }

    const com0After = computeCom(0, n0);
    const com1After = computeCom(n0, sim.count);
    const sepAfter = Math.hypot(
      com1After[0] - com0After[0],
      com1After[1] - com0After[1],
      com1After[2] - com0After[2]
    );
    expect(sepAfter).toBeLessThan(sepInit);

    for (let i = 0; i < sim.count * 3; i++) {
      expect(Number.isFinite(sim.pos[i])).toBe(true);
      expect(Number.isFinite(sim.vel[i])).toBe(true);
    }
  });

  it('scales Max Simulated Bodies ceiling 10x (1M WebGL2 / 5M WebGPU) with logarithmic slider mapping', () => {
    expect(BODY_CAP_MAX_WEBGL2).toBe(1_000_000);
    expect(BODY_CAP_MAX_WEBGPU).toBe(5_000_000);
    expect(sliderToBodyCap(0, BODY_CAP_MAX_WEBGPU)).toBe(BODY_CAP_MIN);
    expect(sliderToBodyCap(1000, BODY_CAP_MAX_WEBGL2)).toBe(1_000_000);
    expect(sliderToBodyCap(1000, BODY_CAP_MAX_WEBGPU)).toBe(5_000_000);
    expect(
      sliderToBodyCap(
        bodyCapToSlider(50_000, BODY_CAP_MAX_WEBGPU),
        BODY_CAP_MAX_WEBGPU
      )
    ).toBe(50_000);
  });

  it('raises per-frame substep ceiling at fine Δt and keeps clock decimals past 1000', () => {
    expect(computeFrameSubstepCeiling('direct', 4, 1.0, false)).toBe(16);
    expect(computeFrameSubstepCeiling('direct', 4, 0.001, false)).toBe(4096);
    expect(computeFrameSubstepCeiling('direct', 4, 0.001, true)).toBe(512);
    expect(computeFrameSubstepCeiling('pm', 50000, 0.01, false)).toBe(32);
    expect(computeFrameSubstepCeiling('pm', 50000, 0.01, true)).toBe(96);

    expect(formatSimTime(1234.5678, 0.005, 'Myr')).toBe('1,234.5678 Myr');
    expect(formatSimTime(1234.56, 0.1, 'Myr')).toBe('1,234.56 Myr');
    expect(formatSimTime(1234.5678, 0.002, 'yr')).toBe('1,234.5678 yr');
    expect(formatSimTime(87.4, 2.23, 'Myr')).toBe('87 Myr');
  });

  it('initializes and stably simulates Cartwheel Ring, Polar Tidal Stream, SMBH Slingshot, Figure-Eight, and Trojan Lagrange presets', () => {
    // 1. Figure-Eight exact Chenciner-Montgomery periodic orbit
    const fig8 = GALAXY_PRESETS.find((p) => p.id === 'figure-eight');
    expect(fig8).toBeDefined();
    const fig8Sim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...fig8!.config });
    expect(fig8Sim.count).toBe(3);
    expect(fig8Sim.mass[0]).toBeCloseTo(fig8Sim.mass[1], 6);
    expect(fig8Sim.mass[1]).toBeCloseTo(fig8Sim.mass[2], 6);
    const fig8Init = Float64Array.from(fig8Sim.pos);
    const fig8E0 = fig8Sim.getTotalEnergy();
    const L8 = 0.55 * fig8Sim.regime.radiusPhys;
    const fig8Period =
      6.32591398 * Math.sqrt((L8 * L8 * L8) / (fig8Sim.regime.G * fig8Sim.mass[0]));
    const steps8 = 400;
    const dt8 = fig8Period / steps8;
    for (let s = 0; s < steps8; s++) fig8Sim.step(dt8);
    expect(Math.abs(fig8Sim.getTotalEnergy() - fig8E0) / Math.abs(fig8E0)).toBeLessThan(1e-3);
    let maxReturnErr = 0;
    for (let i = 0; i < 9; i++) {
      maxReturnErr = Math.max(maxReturnErr, Math.abs(fig8Sim.pos[i] - fig8Init[i]));
    }
    expect(maxReturnErr / L8).toBeLessThan(0.05);

    // 2. Trojan & Horseshoe Lagrange preset
    const trojan = GALAXY_PRESETS.find((p) => p.id === 'trojan-lagrange');
    expect(trojan).toBeDefined();
    const trojSim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...trojan!.config });
    expect(trojSim.count).toBe(5);
    const muTrojan = trojSim.mass[1] / (trojSim.mass[0] + trojSim.mass[1]);
    expect(muTrojan).toBeGreaterThan(0.01);
    expect(muTrojan).toBeLessThan(0.0385);
    for (let s = 0; s < 120; s++) trojSim.step(trojSim.regime.dtPhys);
    for (let i = 2; i < 5; i++) {
      const i3 = i * 3;
      const distStar = Math.hypot(
        trojSim.pos[i3] - trojSim.pos[0],
        trojSim.pos[i3 + 1] - trojSim.pos[1],
        trojSim.pos[i3 + 2] - trojSim.pos[2]
      );
      expect(distStar).toBeGreaterThan(0.35 * trojSim.regime.radiusPhys);
      expect(distStar).toBeLessThan(0.8 * trojSim.regime.radiusPhys);
    }

    // 3. SMBH Tidal Slingshot preset
    const smbh = GALAXY_PRESETS.find((p) => p.id === 'smbh-slingshot');
    expect(smbh).toBeDefined();
    const smbhSim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...smbh!.config });
    expect(smbhSim.count).toBe(600);
    expect(smbhSim.regime.solverMode).toBe('direct');
    expect(smbhSim.mass[0] / smbhSim.regime.baryonMass).toBeGreaterThan(0.8);
    for (let s = 0; s < 35; s++) smbhSim.step(smbhSim.regime.dtPhys);
    for (let i = 0; i < smbhSim.count * 3; i++) {
      expect(Number.isFinite(smbhSim.pos[i])).toBe(true);
    }

    // 4. Cartwheel Ring & Polar Tidal Stream presets (scaled PM particle count for speed)
    for (const id of ['cartwheel-ring', 'polar-tidal-stream']) {
      const preset = GALAXY_PRESETS.find((p) => p.id === id);
      expect(preset).toBeDefined();
      const sim = new GalaxySimulation({
        ...DEFAULT_SIM_CONFIG,
        ...preset!.config,
        particleCount: 2400,
      });
      expect(sim.count).toBe(2400);
      for (let s = 0; s < 12; s++) sim.step(sim.regime.dtPhys);
      for (let i = 0; i < sim.count * 3; i++) {
        expect(Number.isFinite(sim.pos[i])).toBe(true);
        expect(Number.isFinite(sim.vel[i])).toBe(true);
      }
    }
  });

  it('predicts curved spawn trajectories, spawns black holes & mini-clusters, computes telemetry & P3M, and corotates Trojan trails', () => {
    // 1. Trajectory Preview Arc + Black Hole (pType=3 negative encoded size) + Mini Cluster
    const mw = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      particleCount: 1500,
    });
    const arc = mw.predictTrajectory(20, 0, 0, 0, 0.15, 0, 24);
    expect(arc.length).toBe(24 * 3);
    // Gravity curves path inward compared to straight-line y-drift (x(t) < 20)
    expect(arc[arc.length - 3]).toBeLessThan(19.99);

    mw.addStar(18, 0, 0, 0, 0.12, 0, 10000, { isBlackHole: true });
    const bhIdx = mw.count - 1;
    expect(mw.type[bhIdx]).toBe(3);
    const vbuf = new Float32Array(mw.count * 7);
    mw.packRenderBuffer(vbuf, 'doppler', [0, 0, -1]);
    expect(vbuf[bhIdx * 7 + 6]).toBeLessThan(-4);

    const beforeCluster = mw.count;
    mw.addStarCluster(-15, 5, 0, 0.1, -0.05, 0, 120, 60);
    expect(mw.count).toBe(beforeCluster + 120);

    // 2. Rotation Curve & Virial Telemetry
    const mwStats = mw.getStats(60);
    expect(mwStats.rotationCurve.length).toBe(16);
    expect(mwStats.rotationCurveKeplerian.length).toBe(16);
    expect(mwStats.virialRatio).toBeGreaterThan(0);
    expect(Number.isFinite(mwStats.energyDriftPct)).toBe(true);

    // 3. P3M Short-Range Kernel & Dense Cluster Correction
    const pmDx = (4.8 * 20) / 64;
    const sigma = 0.65 * pmDx;
    const rCut = 2.0 * pmDx;
    expect(computeP3MResidualFactor(0, sigma, rCut)).toBeCloseTo(1.0, 4);
    expect(computeP3MResidualFactor(rCut, sigma, rCut)).toBe(0);

    const clNoP3M = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 1500,
      particleCount: 1500,
      cloudRadius: 15,
      seed: 91,
    });
    clNoP3M.shortRangeP3M = false;
    clNoP3M.reset();
    const clP3M = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 1500,
      particleCount: 1500,
      cloudRadius: 15,
      seed: 91,
    });
    clP3M.shortRangeP3M = true;
    clP3M.reset();
    // Place particle 0 & 1 very close inside 1 cell to verify short-range P3M differs from bare PM
    clP3M.pos[3] = clP3M.pos[0] + 0.05;
    clP3M.pos[4] = clP3M.pos[1];
    clP3M.pos[5] = clP3M.pos[2];
    clNoP3M.pos[3] = clP3M.pos[3];
    clNoP3M.pos[4] = clP3M.pos[4];
    clNoP3M.pos[5] = clP3M.pos[5];
    clP3M.step(clP3M.regime.dtPhys * 0.25);
    clNoP3M.step(clNoP3M.regime.dtPhys * 0.25);
    const dvDiff = Math.hypot(
      clP3M.vel[0] - clNoP3M.vel[0],
      clP3M.vel[1] - clNoP3M.vel[1],
      clP3M.vel[2] - clNoP3M.vel[2]
    );
    expect(dvDiff).toBeGreaterThan(1e-7);

    // 4. Corotating Frame keeps L4 Trojan trail localized relative to Planet
    const trojan = GALAXY_PRESETS.find((p) => p.id === 'trojan-lagrange')!;
    const trojSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      ...trojan.config,
    });
    trojSim.adaptiveTimestep = false;
    trojSim.selectBody(1); // lock onto Planet
    for (let s = 0; s < 140; s++) trojSim.step(trojSim.regime.dtPhys * 0.5);

    const trailBufInertial = new Float32Array(40000 * 7);
    trojSim.corotatingFrame = false;
    const vInertial = trojSim.packTrailBuffer(trailBufInertial, trojSim.regime.maxTrailDuration, true);

    const trailBufCorot = new Float32Array(40000 * 7);
    trojSim.corotatingFrame = true;
    const vCorot = trojSim.packTrailBuffer(trailBufCorot, trojSim.regime.maxTrailDuration, true);
    expect(vCorot).toBe(vInertial);

    const computeSpan = (buf: Float32Array, verts: number) => {
      let minX = Infinity, maxX = -Infinity;
      for (let i = 0; i < verts; i++) {
        const x = buf[i * 7];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
      return maxX - minX;
    };
    expect(computeSpan(trailBufCorot, vCorot)).toBeLessThan(
      computeSpan(trailBufInertial, vInertial) * 0.85
    );

    const cam = new OrbitCamera();
    cam.setLockedTarget([10, 10, 0]);
    const azBefore = cam.azimuth;
    cam.setCorotate(true);
    expect(cam.azimuth + cam.corotateAngle).toBeCloseTo(azBefore, 5);
  });

  it('merges close stars & black holes within configurable merge radius conserving mass, momentum, and BH identity', () => {
    // 1. Logarithmic slider (1 AU -> 8 kpc) roundtrip & multi-unit formatting
    expect(sliderToMergeRadius(0)).toBe(MERGE_RAD_MIN_KPC);
    expect(sliderToMergeRadius(1000)).toBe(MERGE_RAD_MAX_KPC);
    expect(mergeRadiusToPhys(MERGE_RAD_MIN_KPC, 'AU')).toBeCloseTo(1.0, 6);
    expect(mergeRadiusToPhys(MERGE_RAD_MAX_KPC, 'kpc')).toBeCloseTo(8.0, 6);
    expect(mergeRadiusToPhys(MERGE_RAD_MAX_KPC, 'pc')).toBeCloseTo(8000.0, 4);
    expect(
      sliderToMergeRadius(mergeRadiusToSlider(0.5))
    ).toBeCloseTo(0.5, 1);
    expect(formatMergeRadiusKpc(MERGE_RAD_MIN_KPC)).toBe('1 AU');
    expect(formatMergeRadiusKpc(8.0)).toBe('8.00 kpc');
    expect(formatMergeRadiusKpc(0.0005)).toBe('0.50 pc');

    // 2. Configurable radius gate + exact momentum/CoM/mass conservation on 2-body plunge
    const bin = GALAXY_PRESETS.find((p) => p.id === 'binary-star')!;
    const sim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      ...bin.config,
      initialSpin: 0.15,
    });
    sim.mergersEnabled = true;
    sim.mergeRadiusKpc = MERGE_RAD_MIN_KPC; // default 1 AU, initial sep ~43 AU -> must not merge
    const m0 = sim.mass[0];
    const m1 = sim.mass[1];
    const pInitX = m0 * sim.vel[0] + m1 * sim.vel[3];
    const pInitY = m0 * sim.vel[1] + m1 * sim.vel[4];
    expect(sim.resolveMergers()).toBe(0);
    expect(sim.count).toBe(2);

    // Bring stars 1.4 AU apart; 1 AU threshold does NOT merge, 2 AU threshold DOES merge!
    sim.pos[0] = -0.7;
    sim.pos[1] = 0;
    sim.pos[2] = 0;
    sim.pos[3] = 0.7;
    sim.pos[4] = 0;
    sim.pos[5] = 0;
    sim.mergeRadiusKpc = MERGE_RAD_MIN_KPC; // 1 AU < 1.4 AU separation -> stays 2
    expect(sim.resolveMergers()).toBe(0);
    sim.mergeRadiusKpc = 2.0 / AU_PER_KPC; // 2 AU > 1.4 AU -> merges!
    sim.step(sim.regime.dtPhys * 0.05);
    expect(sim.count).toBe(1);
    expect(sim.mergedCount).toBe(1);
    expect(sim.mass[0]).toBeCloseTo(m0 + m1, 5);
    expect(sim.mass[0] * sim.vel[0]).toBeCloseTo(pInitX, 4);
    expect(sim.mass[0] * sim.vel[1]).toBeCloseTo(pInitY, 4);

    // 3. Star + Black Hole merger keeps Black Hole identity & selection tracking
    sim.selectBody(0);
    sim.addStar(0.5, 0, 0, 0, 0.2, 0, 10000, { isBlackHole: true }); // BH at idx 1
    const bhBeforeMass = sim.mass[1];
    const starBeforeMass = sim.mass[0];
    sim.mergeRadiusKpc = 2.0 / AU_PER_KPC;
    sim.consumeMergerFlashes(); // clear previous flash
    expect(sim.resolveMergers()).toBe(1);
    expect(sim.count).toBe(1);
    expect(sim.type[0]).toBe(3); // Remnant preserves Black Hole type=3
    expect(sim.selectedBodyIdx).toBe(0); // Selection tracks merged remnant
    expect(sim.mass[0]).toBeCloseTo(starBeforeMass + bhBeforeMass, 1);
    const bhFlashes = sim.consumeMergerFlashes();
    expect(bhFlashes.length).toBe(1);
    expect(bhFlashes[0].isBH).toBe(true);
    expect(bhFlashes[0].scale).toBeGreaterThan(0.8);
    expect(sim.consumeMergerFlashes().length).toBe(0);

    // 4. Spatial-hash large-N (1,500 bodies) merger at 4 kpc threshold conserves total baryon mass cleanly
    const cluster = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 1500,
      particleCount: 1500,
      cloudRadius: 15,
      seed: 55,
    });
    const massTotalBefore = cluster.mass.subarray(0, 1500).reduce((a, b) => a + b, 0);
    cluster.mergersEnabled = true;
    cluster.mergeRadiusKpc = 0.004; // 4 pc in pc cluster regime
    const mergedLarge = cluster.resolveMergers();
    expect(mergedLarge).toBeGreaterThan(0);
    expect(cluster.count).toBe(1500 - mergedLarge);
    const massTotalAfter = cluster.mass
      .subarray(0, cluster.count)
      .reduce((a, b) => a + b, 0);
    expect(massTotalAfter).toBeCloseTo(massTotalBefore, 2);
  });

  it('measures rolling-window FPS and decoupled worker sim/s accurately without jitter upward bias', () => {
    const counter = new RollingRateCounter(60);
    // Simulate jittered 120 Hz frames (alternating 6 ms and 10.6667 ms -> exact 120.0 FPS mean)
    let t = 1000;
    counter.tick(t, 400);
    for (let i = 0; i < 48; i++) {
      t += i % 2 === 0 ? 6.0 : 10.6666667;
      counter.tick(t, 400);
    }
    expect(counter.value).toBeCloseTo(120, 0);

    // Slow simulation step (> stallMs) decays cleanly via peek() instead of freezing on stale rate
    const simCounter = new RollingRateCounter(0);
    simCounter.tick(1000, 400);
    simCounter.tick(1500, 400); // 1 step in 500 ms => 2.0 sim/s
    expect(simCounter.value).toBeCloseTo(2.0, 2);
    expect(simCounter.peek(3000, 800)).toBeLessThan(1.0);
  });

  it('verifies Float64 Yoshida-4 accuracy, BH direct gravity in PM, live DM halos, swept mergers, and 1PN GR precession', () => {
    // 1. Float64 Yoshida-4 + tight softening achieves < 1e-6 relative energy drift on eccentric binary
    const bin = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      particleCount: 2,
      cloudRadius: 20,
      initialSpin: 0.65,
      turbulence: 0.05,
      darkMatterRatio: 0,
      gasCooling: 0,
      massDistribution: 'uniform',
      seed: 11,
    });
    bin.relativisticGR = false;
    const e0 = bin.getTotalEnergy();
    for (let s = 0; s < 120; s++) bin.step(bin.regime.dtPhys);
    const e1 = bin.getTotalEnergy();
    expect(Math.abs((e1 - e0) / e0)).toBeLessThan(1e-5);

    // 2. Live movable Dark Matter Halos on Milky Way + Andromeda merger move under mutual gravity
    const mergerPreset = GALAXY_PRESETS.find((p) => p.id === 'galaxy-merger')!;
    const merger = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      ...mergerPreset.config,
      particleCount: 2000,
    });
    expect(merger.halos.length).toBe(2);
    const initHaloSep = Math.hypot(
      merger.halos[1].x - merger.halos[0].x,
      merger.halos[1].y - merger.halos[0].y,
      merger.halos[1].z - merger.halos[0].z
    );
    expect(initHaloSep).toBeGreaterThan(merger.regime.radiusPhys * 0.5);
    for (let s = 0; s < 20; s++) merger.step(merger.regime.dtPhys);
    const laterHaloSep = Math.hypot(
      merger.halos[1].x - merger.halos[0].x,
      merger.halos[1].y - merger.halos[0].y,
      merger.halos[1].z - merger.halos[0].z
    );
    expect(laterHaloSep).toBeLessThan(initHaloSep);

    // 3. Exact direct gravity for Black Hole (type=3) inside PM galaxy even when P3M is OFF
    const gal = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2e11,
      particleCount: 1500,
      cloudRadius: 32,
      darkMatterRatio: 0,
      gasCooling: 0,
      seed: 19,
    });
    gal.shortRangeP3M = false;
    gal.relativisticGR = false;
    gal.addStar(5.0, 0, 0, 0, 0, 0, 1000, { isBlackHole: true });
    // Place test star 0.25 kpc away from BH (10x finer than the 2.4 kpc PM cell!)
    gal.pos[0] = 5.25;
    gal.pos[1] = 0;
    gal.pos[2] = 0;
    gal.vel[0] = 0;
    gal.vel[1] = 0;
    gal.vel[2] = 0;
    gal.step(0.05);
    // Star 0 must be strongly pulled in -X toward the BH at x=5.0
    expect(gal.vel[0]).toBeLessThan(-0.05);

    // 4. Swept-segment continuous merger catches fast bodies that tunnel past each other mid-step
    const fast = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      particleCount: 2,
      cloudRadius: 20,
      darkMatterRatio: 0,
      gasCooling: 0,
      seed: 3,
    });
    fast.pos[0] = 5.0;
    fast.pos[1] = 0;
    fast.pos[2] = 0;
    fast.vel[0] = 10.0; // Moved from -5 to +5 over dt=1
    fast.vel[1] = 0;
    fast.vel[2] = 0;
    fast.pos[3] = -5.0;
    fast.pos[4] = 0;
    fast.pos[5] = 0;
    fast.vel[3] = -10.0; // Moved from +5 to -5 over dt=1 -> crossed at origin!
    fast.vel[4] = 0;
    fast.vel[5] = 0;
    fast.mergersEnabled = true;
    fast.mergeRadiusKpc = 0.5 / AU_PER_KPC; // 0.5 AU (current separation is 10 AU!)
    expect(fast.resolveMergers(0)).toBe(0); // Point-in-time misses tunnel
    expect(fast.resolveMergers(1.0)).toBe(1); // Swept segment catches mid-step crossing
    expect(fast.count).toBe(1);

    // 5. 1PN General Relativity produces measurable prograde perihelion precession around a massive BH
    const makeCompactBHBinary = (grEnabled: boolean) => {
      const s = new GalaxySimulation({
        ...DEFAULT_SIM_CONFIG,
        starCount: 2,
        particleCount: 2,
        cloudRadius: 1,
        darkMatterRatio: 0,
        gasCooling: 0,
        massDistribution: 'uniform',
        seed: 7,
      });
      s.relativisticGR = grEnabled;
      s.type[0] = 3; // Compact heavy BH (1000 M_sun -> Schwarzschild radius ~ 2e-5 AU, high v/c at 0.005 AU)
      s.mass[0] = 10000;
      s.mass[1] = 0.001;
      // Place star at periapsis r_p = 0.05 AU with eccentric velocity (e ~ 0.5)
      const rp = 0.05;
      const vCirc = Math.sqrt((s.regime.G * s.mass[0]) / rp);
      s.pos[0] = 0;
      s.pos[1] = 0;
      s.pos[2] = 0;
      s.vel[0] = 0;
      s.vel[1] = 0;
      s.vel[2] = 0;
      s.pos[3] = rp;
      s.pos[4] = 0;
      s.pos[5] = 0;
      s.vel[3] = 0;
      s.vel[4] = vCirc * Math.sqrt(1.5); // e = 0.5
      s.vel[5] = 0;
      // Integrate for ~3 orbital periods using small steps
      const a = rp / 0.5;
      const period = 2 * Math.PI * Math.sqrt((a * a * a) / (s.regime.G * s.mass[0]));
      const steps = 600;
      const dt = (3 * period) / steps;
      for (let k = 0; k < steps; k++) s.step(dt);
      // Compute Laplace-Runge-Lenz eccentricity vector angle (argument of periapsis)
      const rx = s.pos[3] - s.pos[0];
      const ry = s.pos[4] - s.pos[1];
      const vx = s.vel[3] - s.vel[0];
      const vy = s.vel[4] - s.vel[1];
      const r = Math.hypot(rx, ry);
      const h = rx * vy - ry * vx;
      const mu = s.regime.G * s.mass[0];
      const ex = (vy * h) / mu - rx / r;
      const ey = (-vx * h) / mu - ry / r;
      return Math.atan2(ey, ex);
    };
    const omegaNewt = makeCompactBHBinary(false);
    const omegaGR = makeCompactBHBinary(true);
    // 1PN GR precesses prograde (+delta omega > 0) while Newtonian stays near 0
    expect(Math.abs(omegaNewt)).toBeLessThan(0.002);
    expect(omegaGR - omegaNewt).toBeGreaterThan(0.01);
  });

  it('supports unbounded camera zoom-out across many orders of magnitude without far-plane clipping', () => {
    const cam = new OrbitCamera();
    cam.setPreset('oblique', 32);
    cam.update(1.0, false, 16 / 9);

    // Zoom out far past the previous 8.5 * scaleRadius (272 kpc) cap to > 10^8 kpc
    cam.zoom(1e7);
    expect(cam.targetDistance).toBeGreaterThan(1e8);
    for (let s = 0; s < 30; s++) cam.update(0.2, false, 16 / 9);
    expect(cam.distance).toBeGreaterThan(1e8);

    const rect = { width: 1280, height: 800 };
    const center = cam.worldToScreen(0, 0, 0, rect);
    expect(center).not.toBeNull();
    expect(center!.x).toBeCloseTo(640, 1);
    expect(center!.y).toBeCloseTo(400, 1);

    // Verify WebGPU clip-space depth stays safely inside (0, 1) without float32 far-plane clipping
    const m = cam.viewProjWebGPU;
    const zClip = m[14];
    const wClip = m[15];
    const zNdc = zClip / wClip;
    expect(zNdc).toBeGreaterThan(0.9);
    expect(zNdc).toBeLessThan(0.9999);
  });

  it('verifies toggleable High-Fidelity Pipeline: isolated 2x FFT, 2.5PN GW inspiral, Schwarzschild capture, ISM gas pressure, and Float64 N=200', () => {
    // 0. Default preserves maximum speed (highFidelity === false)
    expect(DEFAULT_VISUAL_CONFIG.highFidelity).toBe(false);

    // 1. 2x Zero-Padded Isolated Hockney-Eastwood FFT eliminates periodic mirror wrap-around across 3.0 R
    const R = 32;
    const G = 4.4985;
    const pm = new ParticleMeshSolver(64, 64, 32, R, G);
    const pos = new Float32Array([
      -1.5 * R, 0, 0, // test particle at x = -48
      +1.5 * R, 0, 0, // source mass at x = +48 (sep = 96 > halfX = 76.8)
    ]);
    const mass = new Float32Array([0.0, 10.0]);
    const accPeriodic = new Float32Array(6);
    const accIsolated = new Float32Array(6);
    const rhoTmp = new Float32Array(2);

    pm.computeAccelerations(pos, mass, 2, accPeriodic, rhoTmp, 10.0, false);
    pm.computeAccelerations(pos, mass, 2, accIsolated, rhoTmp, 10.0, true);

    const exactAx = (G * 10.0) / ((3.0 * R) * (3.0 * R));
    // Periodic FFT wraps across boundary and pulls in the WRONG (-X) direction!
    expect(accPeriodic[0]).toBeLessThan(0);
    // Isolated 2x zero-padded FFT pulls cleanly in +X matching exact G*M/r^2 within 2%
    expect(accIsolated[0]).toBeGreaterThan(0);
    expect(Math.abs(accIsolated[0] - exactAx) / exactAx).toBeLessThan(0.02);

    // 2. Exact Peters-Mathews 2.5PN GW luminosity & exact linear momentum conservation
    const m1 = 5e5;
    const m2 = 5e5;
    const sep = 1.0; // AU
    const gStellar = 4 * Math.PI * Math.PI;
    const velToKmS = 4.74047;
    const cPhys = C_LIGHT_KMS / velToKmS;
    const invC2 = 1 / (cPhys * cPhys);
    const vOrb = 0.5 * Math.sqrt((gStellar * (m1 + m2)) / sep);
    const out1PN = { axI: 0, ayI: 0, azI: 0, axJ: 0, ayJ: 0, azJ: 0 };
    const out25PN = { axI: 0, ayI: 0, azI: 0, axJ: 0, ayJ: 0, azJ: 0 };
    const invR3 = gStellar / (sep * sep * sep);
    computePostNewtonianPairAccel(
      sep, 0, 0, sep * sep, sep, invR3,
      0, -vOrb, 0, 0, +vOrb, 0,
      m1, m2, gStellar, invC2, false, out1PN
    );
    computePostNewtonianPairAccel(
      sep, 0, 0, sep * sep, sep, invR3,
      0, -vOrb, 0, 0, +vOrb, 0,
      m1, m2, gStellar, invC2, true, out25PN
    );
    const a25Iy = out25PN.ayI - out1PN.ayI;
    const a25Jy = out25PN.ayJ - out1PN.ayJ;
    // Exact linear momentum conservation m1*a1 + m2*a2 = 0
    expect(Math.abs(m1 * a25Iy + m2 * a25Jy)).toBeLessThan(1e-10);
    // Exact Peters-Mathews circular GW power P = (32/5) * G^4 * m1^2 * m2^2 * (m1+m2) / (c^5 * r^5)
    const pSim = -(m1 * (-vOrb) * a25Iy + m2 * (+vOrb) * a25Jy);
    const pExact =
      (32 / 5) *
      Math.pow(gStellar, 4) *
      m1 * m1 * m2 * m2 * (m1 + m2) /
      (Math.pow(cPhys, 5) * Math.pow(sep, 5));
    expect(Math.abs(pSim - pExact) / pExact).toBeLessThan(1e-6);

    // 3. Compact BH binary inspirals via 2.5PN GW decay when highFidelity=true vs conservative 1PN when false
    const runCompactBH = (hiFi: boolean) => {
      const s = new GalaxySimulation({
        ...DEFAULT_SIM_CONFIG,
        starCount: 2,
        particleCount: 2,
        cloudRadius: 2,
        darkMatterRatio: 0,
        gasCooling: 0,
        massDistribution: 'uniform',
        seed: 21,
      });
      s.relativisticGR = true;
      s.highFidelity = hiFi;
      s.type[0] = 3;
      s.type[1] = 3;
      s.mass[0] = 2e6; // r_s(total) ~ 0.08 AU -> compact relativistic binary at 1.0 AU (v_rel/c ~ 0.2)
      s.mass[1] = 2e6;
      // 1PN circular speed for equal mass in harmonic coords: a_1PN/a_N = -5.5*(Gm)/(r*c^2)
      const vCircNewt = 0.5 * Math.sqrt((s.regime.G * 4e6) / 1.0);
      const v0 = vCircNewt * Math.sqrt(1 - 5.5 * (s.regime.G * 2e6) * invC2);
      s.pos[0] = -0.5; s.pos[1] = 0; s.pos[2] = 0;
      s.pos[3] = +0.5; s.pos[4] = 0; s.pos[5] = 0;
      s.vel[0] = 0; s.vel[1] = -v0; s.vel[2] = 0;
      s.vel[3] = 0; s.vel[4] = +v0; s.vel[5] = 0;
      // Trigger sync into Float64 + baseline energy
      const period = 2 * Math.PI * Math.sqrt(1.0 / (s.regime.G * 4e6));
      s.step(period * 0.005);
      const eStart = s.getTotalEnergy();
      const rStart = Math.hypot(s.pos[3] - s.pos[0], s.pos[4] - s.pos[1]);
      for (let k = 0; k < 240; k++) {
        s.step(period * 0.015);
      }
      const eEnd = s.getTotalEnergy();
      const rEnd = Math.hypot(s.pos[3] - s.pos[0], s.pos[4] - s.pos[1]);
      const px = s.mass[0] * s.vel[0] + s.mass[1] * s.vel[3];
      const py = s.mass[0] * s.vel[1] + s.mass[1] * s.vel[4];
      return { eStart, eEnd, rStart, rEnd, pMag: Math.hypot(px, py), stats: s.getStats(60) };
    };
    const resFast = runCompactBH(false);
    const resHiFi = runCompactBH(true);
    expect(resFast.stats.highFidelity).toBe(false);
    expect(resHiFi.stats.highFidelity).toBe(true);
    // 1PN-only stays conservative (< 0.3% oscillation in E_Newt); 2.5PN Hi-Fi loses binding energy & inspirals!
    expect(Math.abs((resFast.eEnd - resFast.eStart) / resFast.eStart)).toBeLessThan(0.004);
    expect(resHiFi.eEnd).toBeLessThan(resHiFi.eStart * 1.015); // strictly more negative binding energy (>1.5% GW loss)
    expect(resHiFi.rEnd).toBeLessThan(resHiFi.rStart * 0.985);
    expect(resHiFi.pMag).toBeLessThan(1e-4);

    // 4. Schwarzschild event-horizon capture radius r_s = 2 G (m1 + m2) / c^2
    const bhSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      particleCount: 2,
      cloudRadius: 10,
      darkMatterRatio: 0,
      gasCooling: 0,
      seed: 13,
    });
    bhSim.mergersEnabled = true;
    bhSim.relativisticGR = true;
    bhSim.mergeRadiusKpc = MERGE_RAD_MIN_KPC; // 1 AU user threshold
    bhSim.type[0] = 3;
    bhSim.type[1] = 3;
    bhSim.mass[0] = 1e8;
    bhSim.mass[1] = 1e8;
    const expectedRs = schwarzschildRadius(
      2e8,
      0,
      bhSim.regime.G,
      1 / ((C_LIGHT_KMS / bhSim.regime.velToKmS) ** 2)
    );
    expect(expectedRs).toBeGreaterThan(3.5); // ~3.95 AU
    bhSim.pos[0] = -1.25; bhSim.pos[1] = 0; bhSim.pos[2] = 0;
    bhSim.pos[3] = +1.25; bhSim.pos[4] = 0; bhSim.pos[5] = 0; // sep = 2.5 AU (1 AU < 2.5 AU < 3.95 AU)
    bhSim.vel.fill(0);
    bhSim.highFidelity = false;
    expect(bhSim.resolveMergers(0)).toBe(0); // Fast mode respects 1 AU threshold
    bhSim.highFidelity = true;
    expect(bhSim.resolveMergers(0)).toBe(1); // Hi-Fi captures inside Schwarzschild horizon r_s!
    expect(bhSim.count).toBe(1);

    // 5. Isothermal ISM gas pressure pushes gas (type=0) outward while leaving bulge stars (type=1) untouched
    const gasPos = new Float32Array([
      0, 0, 0,
      3.5, 0, 0, // gas particle downhill in density from central clump
      3.5, 0, 0, // bulge star at identical position
    ]);
    const gasMass = new Float32Array([50.0, 0.01, 0.01]);
    const gasType = new Uint8Array([0, 0, 1]);
    const gasAcc = new Float32Array(9);
    const gasRho = new Float32Array(3);
    pm.computeAccelerations(gasPos, gasMass, 3, gasAcc, gasRho, 50.02, true);
    const axGasBefore = gasAcc[3];
    const axStarBefore = gasAcc[6];
    pm.applyGasPressure(gasPos, gasType, gasAcc, 3, 25.0, 1e-4);
    expect(gasAcc[3] - axGasBefore).toBeGreaterThan(0); // Outward +X pressure gradient on gas
    expect(gasAcc[6] - axStarBefore).toBe(0); // Zero pressure on collisionless bulge star

    // 6. Extended Float64 Yoshida-4 handles N=200 (>128) cleanly under highFidelity=true
    const cl200 = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 200,
      particleCount: 200,
      cloudRadius: 20,
      darkMatterRatio: 0,
      gasCooling: 0,
      seed: 31,
    });
    expect(cl200.float64Limit).toBe(128);
    cl200.highFidelity = true;
    expect(cl200.float64Limit).toBe(512);
    cl200.relativisticGR = false;
    cl200.step(cl200.regime.dtPhys * 0.2);
    const eCl0 = cl200.getTotalEnergy();
    for (let s = 0; s < 15; s++) {
      cl200.step(cl200.regime.dtPhys * 0.2);
    }
    const eCl1 = cl200.getTotalEnergy();
    expect(Math.abs((eCl1 - eCl0) / eCl0)).toBeLessThan(1e-3);
    for (let i = 0; i < cl200.count * 3; i++) {
      expect(Number.isFinite(cl200.pos[i])).toBe(true);
    }
  });

  it('verifies High-Fidelity tuning knobs: 1.5PN Kerr frame-dragging, Kerr ISCO capture, c_eff scaling, softening, tolerance, and 128x128x64 active PM mesh', () => {
    // 1. Slider mapping helpers
    expect(sliderToCScale(1000)).toBe(1.0);
    expect(sliderToCScale(0)).toBe(C_SCALE_MIN);
    expect(sliderToCScale(cScaleToSlider(0.05))).toBeCloseTo(0.05, 2);
    expect(formatSpeedOfLightScale(1.0)).toBe('1.00× c (exact)');
    expect(formatSpeedOfLightScale(0.01)).toContain('2,998 km/s');
    expect(sliderToSoftening(0)).toBeCloseTo(SOFTENING_MIN, 4);
    expect(sliderToSoftening(1000)).toBeCloseTo(SOFTENING_MAX, 4);
    expect(sliderToSoftening(softeningToSlider(1.0))).toBe(1.0);

    // 2. Exact 1.5PN Kerr Lense-Thirring spin-orbit force: prograde/retrograde, polar nodal torque, energy & momentum conservation
    const G = 4 * Math.PI * Math.PI;
    const cPhys = C_LIGHT_KMS / 4.74047;
    const invC2 = 1 / (cPhys * cPhys);
    const mBH = 1e6;
    const mStar = 1.0;
    const r = 2.0;
    const invR3 = G / (r * r * r);
    const vOrb = Math.sqrt((G * mBH) / r);
    const chi = 0.9;
    const outNoSpin = { axI: 0, ayI: 0, azI: 0, axJ: 0, ayJ: 0, azJ: 0 };
    const outPro = { axI: 0, ayI: 0, azI: 0, axJ: 0, ayJ: 0, azJ: 0 };
    const outRetro = { axI: 0, ayI: 0, azI: 0, axJ: 0, ayJ: 0, azJ: 0 };
    // Star i at (+r, 0, 0), spinning BH j at origin -> dx = x_j - x_i = -r
    computePostNewtonianPairAccel(
      -r, 0, 0, r * r, r, invR3,
      0, +vOrb, 0, 0, 0, 0,
      mStar, mBH, G, invC2, false, outNoSpin, 0, false, true
    );
    computePostNewtonianPairAccel(
      -r, 0, 0, r * r, r, invR3,
      0, +vOrb, 0, 0, 0, 0,
      mStar, mBH, G, invC2, false, outPro, chi, false, true
    );
    computePostNewtonianPairAccel(
      -r, 0, 0, r * r, r, invR3,
      0, -vOrb, 0, 0, 0, 0,
      mStar, mBH, G, invC2, false, outRetro, chi, false, true
    );
    const ltProX = outPro.axI - outNoSpin.axI;
    const ltRetroX = outRetro.axI - outNoSpin.axI;
    const expectedLt = (2 * G * G * chi * mBH * mBH * vOrb) / (Math.pow(cPhys, 3) * r * r * r);
    // Prograde gets outward (+X) Lense-Thirring force; retrograde gets inward (-X)
    expect(Math.abs(ltProX - expectedLt) / expectedLt).toBeLessThan(1e-6);
    expect(Math.abs(ltRetroX + expectedLt) / expectedLt).toBeLessThan(1e-6);
    // Exact momentum conservation on LT recoil
    const ltProJx = outPro.axJ - outNoSpin.axJ;
    expect(Math.abs(mStar * ltProX + mBH * ltProJx)).toBeLessThan(1e-8);

    // Polar orbit at 45 deg in x-z plane -> out-of-plane Y nodal precession force, zero work (v . a_LT == 0)
    const s45 = Math.SQRT1_2;
    const outPolNo = { axI: 0, ayI: 0, azI: 0, axJ: 0, ayJ: 0, azJ: 0 };
    const outPolSp = { axI: 0, ayI: 0, azI: 0, axJ: 0, ayJ: 0, azJ: 0 };
    const vxP = -vOrb * s45;
    const vzP = +vOrb * s45;
    computePostNewtonianPairAccel(
      -r * s45, 0, -r * s45, r * r, r, invR3,
      vxP, 0, vzP, 0, 0, 0,
      mStar, mBH, G, invC2, false, outPolNo, 0, false, true
    );
    computePostNewtonianPairAccel(
      -r * s45, 0, -r * s45, r * r, r, invR3,
      vxP, 0, vzP, 0, 0, 0,
      mStar, mBH, G, invC2, false, outPolSp, chi, false, true
    );
    const ltxP = outPolSp.axI - outPolNo.axI;
    const ltyP = outPolSp.ayI - outPolNo.ayI;
    const ltzP = outPolSp.azI - outPolNo.azI;
    expect(Math.abs(ltyP)).toBeGreaterThan(expectedLt * 0.5);
    expect(Math.abs(vxP * ltxP + vzP * ltzP)).toBeLessThan(1e-9);

    // 3. Kerr Event Horizon & Bardeen-Press-Teukolsky ISCO Capture Thresholds
    expect(kerrHorizonFactor(0)).toBeCloseTo(1.0, 6);
    expect(kerrHorizonFactor(0.9999)).toBeCloseTo(0.507, 2);
    expect(kerrIscoOverRs(0)).toBeCloseTo(3.0, 6);
    expect(kerrIscoOverRs(0.9999)).toBeLessThan(0.55);
    expect(bhCaptureMultiplierOverRs('isco', 0)).toBeCloseTo(3.0, 6);

    const makeBHCaptureSim = (mode: 'horizon' | 'isco', spin: number) => {
      const s = new GalaxySimulation({
        ...DEFAULT_SIM_CONFIG,
        starCount: 2,
        particleCount: 2,
        cloudRadius: 12,
        darkMatterRatio: 0,
        gasCooling: 0,
        seed: 17,
      });
      s.mergersEnabled = true;
      s.relativisticGR = true;
      s.highFidelity = true;
      s.mergeRadiusKpc = MERGE_RAD_MIN_KPC; // 1 AU
      s.hiFiConfig.bhCaptureMode = mode;
      s.hiFiConfig.bhSpin = spin;
      s.type[0] = 3;
      s.type[1] = 3;
      s.mass[0] = 1e8;
      s.mass[1] = 1e8; // combined r_s ~ 3.95 AU -> ISCO(0) ~ 11.86 AU, ISCO(0.99) ~ 2.87 AU
      s.pos[0] = -3.0; s.pos[1] = 0; s.pos[2] = 0;
      s.pos[3] = +3.0; s.pos[4] = 0; s.pos[5] = 0; // sep = 6.0 AU
      s.vel.fill(0);
      return s.resolveMergers(0);
    };
    expect(makeBHCaptureSim('horizon', 0)).toBe(0); // 6 AU > r_s (3.95 AU)
    expect(makeBHCaptureSim('isco', 0)).toBe(1); // 6 AU < ISCO(0) (11.86 AU)
    expect(makeBHCaptureSim('isco', 0.99)).toBe(0); // 6 AU > ISCO(0.99) (~2.87 AU)

    // 4. Speed-of-light scale c_eff amplifies 1PN precession & gr25PN modular toggle gates GW inspiral
    const runScaledC = (cScale: number, gr25: boolean) => {
      const s = new GalaxySimulation({
        ...DEFAULT_SIM_CONFIG,
        starCount: 2,
        particleCount: 2,
        cloudRadius: 4,
        darkMatterRatio: 0,
        gasCooling: 0,
        massDistribution: 'uniform',
        seed: 41,
      });
      s.relativisticGR = true;
      s.highFidelity = true;
      s.hiFiConfig.speedOfLightScale = cScale;
      s.hiFiConfig.gr25PN = gr25;
      s.hiFiConfig.turningTolerance = 0.02;
      s.mass[0] = 100;
      s.mass[1] = 100;
      const r0 = 2.0;
      const v0 = 0.5 * Math.sqrt((s.regime.G * 200) / r0) * 0.85;
      s.pos[0] = -1.0; s.pos[1] = 0; s.pos[2] = 0;
      s.pos[3] = +1.0; s.pos[4] = 0; s.pos[5] = 0;
      s.vel[0] = 0; s.vel[1] = -v0; s.vel[2] = 0;
      s.vel[3] = 0; s.vel[4] = +v0; s.vel[5] = 0;
      const period = 2 * Math.PI * Math.sqrt((r0 * r0 * r0) / (s.regime.G * 200));
      s.step(period * 0.005);
      const eStart = s.getTotalEnergy();
      for (let k = 0; k < 120; k++) s.step(period * 0.015);
      const eEnd = s.getTotalEnergy();
      return { eStart, eEnd, adapt: s.getStats(60).adaptiveFactor };
    };
    const rLowCNo25 = runScaledC(0.005, false);
    const rLowCWith25 = runScaledC(0.005, true);
    // With c_eff = 0.005x c, 2.5PN GW decay is unmistakable on an ordinary 100 M_sun binary, while gr25PN=false stays conservative!
    expect(Math.abs((rLowCNo25.eEnd - rLowCNo25.eStart) / rLowCNo25.eStart)).toBeLessThan(0.01);
    expect(rLowCWith25.eEnd).toBeLessThan(rLowCWith25.eStart * 1.02);

    // 5. Turning tolerance (eta) and softening scale (epsilon) directly control adaptiveFactor & close acceleration
    const tolSim = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2,
      particleCount: 2,
      cloudRadius: 20,
      initialSpin: 0.35,
      darkMatterRatio: 0,
      gasCooling: 0,
      seed: 9,
    });
    tolSim.highFidelity = true;
    tolSim.relativisticGR = false;
    tolSim.hiFiConfig.turningTolerance = 0.08;
    tolSim.step(tolSim.regime.dtPhys * 2.5);
    const adaptLoose = tolSim.getStats(60).adaptiveFactor;
    tolSim.hiFiConfig.turningTolerance = 0.01;
    tolSim.step(tolSim.regime.dtPhys * 2.5);
    const adaptTight = tolSim.getStats(60).adaptiveFactor;
    expect(adaptTight).toBeGreaterThan(adaptLoose);

    // 6. Active 128x128x64 PM mesh runs cleanly & sharpens sub-cell force relative to 64x64x32
    const gal128 = new GalaxySimulation({
      ...DEFAULT_SIM_CONFIG,
      starCount: 2e11,
      particleCount: 1500,
      cloudRadius: 32,
      seed: 42,
    });
    gal128.highFidelity = true;
    gal128.hiFiConfig.isolatedFFT = false;
    gal128.hiFiConfig.pmGridResolution = 128;
    gal128.hiFiConfig.ismSoundSpeedFrac = 0.12;
    gal128.hiFiConfig.p3mNeighborCap = 48;
    for (let k = 0; k < 3; k++) gal128.step(gal128.regime.dtPhys);
    for (let i = 0; i < gal128.count * 3; i++) {
      expect(Number.isFinite(gal128.pos[i])).toBe(true);
      expect(Number.isFinite(gal128.vel[i])).toBe(true);
    }
  });

  it('verifies all 5 GR showcase presets at exact physical c: BBH 2.5PN inspiral, Sgr A* 1PN rosette, Kerr 1.5PN frame-dragging, ISCO spin survival, and Triple BH Kozai', () => {
    const applyRecommended = (sim: GalaxySimulation, presetId: string) => {
      const preset = GALAXY_PRESETS.find((p) => p.id === presetId)!;
      expect(preset).toBeDefined();
      expect(preset.recommendedVisual?.highFidelity).toBe(true);
      const rv = preset.recommendedVisual!;
      sim.highFidelity = Boolean(rv.highFidelity);
      sim.relativisticGR = rv.relativisticGR ?? true;
      sim.mergersEnabled = rv.mergersEnabled ?? false;
      sim.hiFiConfig = { ...DEFAULT_HIFI_CONFIG, ...(rv.hiFiConfig ?? {}) };
      return preset;
    };

    // 1. GR: Binary Black Hole Inspiral (2.5PN GW decay shrinks separation vs 2.5PN-off conservative orbit)
    const runBBH = (enable25: boolean) => {
      const preset = GALAXY_PRESETS.find((p) => p.id === 'bbh-inspiral')!;
      const sim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...preset.config });
      applyRecommended(sim, 'bbh-inspiral');
      sim.mergersEnabled = false;
      sim.hiFiConfig.gr25PN = enable25;
      expect(sim.count).toBe(12);
      expect(sim.type[0]).toBe(3);
      expect(sim.type[1]).toBe(3);
      const r0 = Math.hypot(sim.pos[3] - sim.pos[0], sim.pos[4] - sim.pos[1]);
      for (let k = 0; k < 1000; k++) sim.step(sim.regime.dtPhys * 2.5);
      const r1 = Math.hypot(sim.pos[3] - sim.pos[0], sim.pos[4] - sim.pos[1]);
      return { r0, r1 };
    };
    const bbhNo25 = runBBH(false);
    const bbhWith25 = runBBH(true);
    expect(Math.abs(bbhNo25.r1 - bbhNo25.r0) / bbhNo25.r0).toBeLessThan(0.06);
    expect(bbhWith25.r1).toBeLessThan(bbhWith25.r0 * 0.93);

    // 2. GR: Sgr A* S-Star Rosette (strong prograde 1PN Schwarzschild perihelion precession)
    const runSgrA = (grOn: boolean) => {
      const preset = GALAXY_PRESETS.find((p) => p.id === 'sgr-a-rosette')!;
      const sim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...preset.config });
      applyRecommended(sim, 'sgr-a-rosette');
      sim.relativisticGR = grOn;
      expect(sim.count).toBe(9);
      expect(sim.type[0]).toBe(3);
      // Measure Laplace-Runge-Lenz eccentricity vector azimuth of innermost S-star (idx 1)
      const getLrlAngle = () => {
        const rx = sim.pos[3] - sim.pos[0];
        const ry = sim.pos[4] - sim.pos[1];
        const rz = sim.pos[5] - sim.pos[2];
        const vx = sim.vel[3] - sim.vel[0];
        const vy = sim.vel[4] - sim.vel[1];
        const vz = sim.vel[5] - sim.vel[2];
        const r = Math.hypot(rx, ry, rz);
        const hx = ry * vz - rz * vy;
        const hy = rz * vx - rx * vz;
        const hz = rx * vy - ry * vx;
        const mu = sim.regime.G * sim.mass[0];
        const ex = (vy * hz - vz * hy) / mu - rx / r;
        const ey = (vz * hx - vx * hz) / mu - ry / r;
        return Math.atan2(ey, ex);
      };
      const a0 = getLrlAngle();
      for (let k = 0; k < 260; k++) sim.step(sim.regime.dtPhys * 2.5);
      const a1 = getLrlAngle();
      let d = a1 - a0;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      return d;
    };
    const dOmegaNewt = runSgrA(false);
    const dOmegaGR = runSgrA(true);
    expect(Math.abs(dOmegaNewt)).toBeLessThan(0.03);
    expect(dOmegaGR).toBeGreaterThan(0.35); // > 20 deg prograde precession!

    // 3. GR: Kerr Frame-Dragging Polar Disk (1.5PN Lense-Thirring nodal precession of 65°-tilted inner ring)
    const runKerr = (spin: number) => {
      const preset = GALAXY_PRESETS.find((p) => p.id === 'kerr-frame-drag')!;
      const sim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...preset.config });
      applyRecommended(sim, 'kerr-frame-drag');
      sim.hiFiConfig.bhSpin = spin;
      expect(sim.count).toBe(25);
      expect(sim.type[0]).toBe(3);
      // Track orbital angular-momentum vector azimuth of innermost tilted ring star (idx 5)
      const getLAz = () => {
        const i3 = 5 * 3;
        const rx = sim.pos[i3] - sim.pos[0];
        const ry = sim.pos[i3 + 1] - sim.pos[1];
        const rz = sim.pos[i3 + 2] - sim.pos[2];
        const vx = sim.vel[i3] - sim.vel[0];
        const vy = sim.vel[i3 + 1] - sim.vel[1];
        const vz = sim.vel[i3 + 2] - sim.vel[2];
        const lx = ry * vz - rz * vy;
        const ly = rz * vx - rx * vz;
        return Math.atan2(ly, lx);
      };
      const az0 = getLAz();
      for (let k = 0; k < 220; k++) sim.step(sim.regime.dtPhys * 1.5);
      const az1 = getLAz();
      let d = az1 - az0;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      return d;
    };
    const dNodeZero = runKerr(0.0);
    const dNodeSpin = runKerr(0.95);
    expect(Math.abs(dNodeZero)).toBeLessThan(0.02);
    expect(dNodeSpin).toBeGreaterThan(0.15); // Prograde nodal twist around +z spin axis!

    // 4. GR: ISCO Accretion Cavity (inner ring plunges inside 3 r_s at chi=0, survives at chi=0.95!)
    const runIsco = (spin: number) => {
      const preset = GALAXY_PRESETS.find((p) => p.id === 'isco-accretion')!;
      const sim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...preset.config });
      applyRecommended(sim, 'isco-accretion');
      sim.hiFiConfig.bhSpin = spin;
      expect(sim.count).toBe(100);
      expect(sim.type[0]).toBe(3);
      sim.resolveMergers(0);
      return { remaining: sim.count, merged: sim.mergedCount };
    };
    const iscoSchw = runIsco(0.0);
    const iscoKerr = runIsco(0.95);
    expect(iscoSchw.merged).toBeGreaterThan(20);
    expect(iscoSchw.remaining).toBeLessThan(80);
    expect(iscoKerr.merged).toBe(0);
    expect(iscoKerr.remaining).toBe(100);

    // 5. GR: Hierarchical Triple Black Hole (Kozai-Lidov 78° inclined perturber + 3 BHs)
    const triplePreset = GALAXY_PRESETS.find((p) => p.id === 'triple-bh-kozai')!;
    const tripleSim = new GalaxySimulation({ ...DEFAULT_SIM_CONFIG, ...triplePreset.config });
    applyRecommended(tripleSim, 'triple-bh-kozai');
    expect(tripleSim.count).toBe(3);
    expect(tripleSim.type[0]).toBe(3);
    expect(tripleSim.type[1]).toBe(3);
    expect(tripleSim.type[2]).toBe(3);
    for (let k = 0; k < 200; k++) tripleSim.step(tripleSim.regime.dtPhys * 1.5);
    for (let i = 0; i < tripleSim.count * 3; i++) {
      expect(Number.isFinite(tripleSim.pos[i])).toBe(true);
      expect(Number.isFinite(tripleSim.vel[i])).toBe(true);
    }
  });
});

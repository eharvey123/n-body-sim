import { SimConfig } from '../types';
import { sampleMassDistribution } from './massDistribution';
import { ScaleRegime } from './scaleRegime';

/**
 * Deterministic 32-bit PRNG (Mulberry32).
 */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleGaussian(rng: () => number): number {
  let u1 = rng();
  if (u1 < 1e-7) u1 = 1e-7;
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export interface DarkMatterHaloInit {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  massFrac: number;
  scaleRadius: number;
}

export interface InitialCloudBuffers {
  pos: Float32Array;
  vel: Float32Array;
  mass: Float32Array;
  type: Uint8Array;
  ignition: Float32Array;
  starburst: Float32Array;
  sizeFactor: Float32Array;
  totalBaryonMass: number;
  refRho: number;
  halos?: DarkMatterHaloInit[];
}

function zeroCenterOfMass(
  pos: Float32Array,
  vel: Float32Array,
  mass: Float32Array,
  n: number
): void {
  let comX = 0;
  let comY = 0;
  let comZ = 0;
  let pX = 0;
  let pY = 0;
  let pZ = 0;
  let sumM = 0;

  for (let i = 0; i < n; i++) {
    const m = mass[i];
    const i3 = i * 3;
    comX += pos[i3] * m;
    comY += pos[i3 + 1] * m;
    comZ += pos[i3 + 2] * m;
    pX += vel[i3] * m;
    pY += vel[i3 + 1] * m;
    pZ += vel[i3 + 2] * m;
    sumM += m;
  }

  comX /= sumM;
  comY /= sumM;
  comZ /= sumM;
  pX /= sumM;
  pY /= sumM;
  pZ /= sumM;

  for (let i = 0; i < n; i++) {
    const i3 = i * 3;
    pos[i3] -= comX;
    pos[i3 + 1] -= comY;
    pos[i3 + 2] -= comZ;
    vel[i3] -= pX;
    vel[i3 + 1] -= pY;
    vel[i3 + 2] -= pZ;
  }
}

function applyMassSizeCoupling(
  sizeFactor: Float32Array,
  mass: Float32Array,
  avgMass: number,
  isCentralDominant: boolean,
  isSmallSystem: boolean
): void {
  const n = mass.length;
  for (let i = 0; i < n; i++) {
    if (isCentralDominant && i === 0) {
      sizeFactor[0] = isSmallSystem ? 3.2 : 2.8;
    } else {
      const relMass = mass[i] / Math.max(1e-18, avgMass);
      const mult = clamp(Math.pow(relMass, 0.32), 0.68, 2.8);
      sizeFactor[i] *= mult;
    }
  }
}

function rotateTilt(
  lx: number,
  ly: number,
  lz: number,
  tiltX: number,
  tiltY: number
): [number, number, number] {
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  const cy = Math.cos(tiltY);
  const sy = Math.sin(tiltY);

  // Rotate around X, then Y
  const y1 = ly * cx - lz * sx;
  const z1 = ly * sx + lz * cx;
  const x2 = lx * cy + z1 * sy;
  const z2 = -lx * sy + z1 * cy;
  return [x2, y1, z2];
}

interface MatureGalaxySpec {
  start: number;
  end: number;
  galMass: number;
  galRad: number;
  center: [number, number, number];
  velCenter: [number, number, number];
  tiltX: number;
  tiltY: number;
  spinSign: number;
}

function populateMatureGalaxies(
  galaxies: MatureGalaxySpec[],
  config: SimConfig,
  regime: ScaleRegime,
  mass: Float32Array,
  rng: () => number
): InitialCloudBuffers {
  const n = regime.effectiveBodies;
  const pos = new Float32Array(n * 3);
  const vel = new Float32Array(n * 3);
  const type = new Uint8Array(n);
  const ignition = new Float32Array(n);
  const starburst = new Float32Array(n);
  const sizeFactor = new Float32Array(n);

  const R = regime.radiusPhys;
  const G = regime.G;
  const totalBaryonMass = regime.baryonMass;
  const avgMass = totalBaryonMass / n;
  const zScale = 1 - Math.min(0.85, Math.max(0, config.cloudFlattening));
  const isCentral = config.massDistribution === 'central-dominant';

  for (const gal of galaxies) {
    const rGal = gal.galRad;
    const scaleDisk = 0.32 * rGal;
    const scaleBulge = 0.14 * rGal;
    const dmLocalSupport =
      1 + regime.dmWeight * config.darkMatterRatio * 0.25;

    for (let i = gal.start; i < gal.end; i++) {
      const i3 = i * 3;
      const uType = rng();
      let pType = 0;
      if (uType > 0.88) {
        pType = 2;
      } else if (uType > 0.62) {
        pType = 1;
      }
      type[i] = pType;
      sizeFactor[i] = 0.72 + 0.9 * Math.pow(rng(), 1.3);

      let lx = 0;
      let ly = 0;
      let lz = 0;
      let lvx = 0;
      let lvy = 0;
      let lvz = 0;

      if (pType === 1) {
        // Luminous mature golden bulge
        const u = Math.min(0.94, rng());
        const r = Math.min(0.45 * rGal, scaleBulge * Math.sqrt(u / (1 - u)));
        const theta = rng() * Math.PI * 2;
        const cosPhi = 2 * rng() - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        lx = r * sinPhi * Math.cos(theta);
        ly = r * sinPhi * Math.sin(theta);
        lz = r * cosPhi * 0.72;

        ignition[i] = 0.88 + 0.12 * rng();
        starburst[i] = 0.05;
        sizeFactor[i] *= 1.1;

        const mEnc =
          gal.galMass *
          dmLocalSupport *
          (0.28 * Math.pow(r / (r + scaleBulge), 2) +
            0.72 * Math.pow(Math.min(1, r / rGal), 1.5));
        const vc = Math.sqrt((G * mEnc) / (r + 0.08 * rGal));
        const rCyl = Math.hypot(lx, ly);
        if (rCyl > 1e-4) {
          const vRot = gal.spinSign * 0.45 * config.initialSpin * vc;
          lvx += (-ly / rCyl) * vRot;
          lvy += (lx / rCyl) * vRot;
        }
        const disp = (0.35 + config.turbulence * 0.8) * vc;
        lvx += sampleGaussian(rng) * disp;
        lvy += sampleGaussian(rng) * disp;
        lvz += sampleGaussian(rng) * disp;
      } else if (pType === 0) {
        // Mature exponential spiral disk with 2 logarithmic arms
        const uR = Math.pow(rng(), 0.72);
        const r = rGal * (0.04 + 0.96 * uR);
        let theta = rng() * Math.PI * 2;
        const spiralPhase = 2 * (theta - 2.4 * Math.log(Math.max(0.15, r / scaleDisk)));
        theta -= 0.28 * Math.sin(spiralPhase);

        const armContrast = 0.5 + 0.5 * Math.cos(spiralPhase);
        lx = r * Math.cos(theta);
        ly = r * Math.sin(theta);
        lz =
          sampleGaussian(rng) *
          rGal *
          (0.032 + 0.045 * zScale) *
          (0.6 + 0.4 * (r / rGal));

        ignition[i] = 0.68 + 0.32 * armContrast;
        starburst[i] =
          (0.12 + 0.42 * armContrast) * (0.4 + 0.6 * config.clumpiness);

        const fracR = Math.min(1, r / rGal);
        const mEnc =
          gal.galMass *
          dmLocalSupport *
          (0.26 * Math.pow(r / (r + scaleBulge), 2) +
            0.74 *
              (1 - (1 + r / scaleDisk) * Math.exp(-r / scaleDisk)) *
              (0.75 + 0.25 * fracR));
        const vc = Math.sqrt((G * mEnc) / (r + 0.07 * rGal));
        const vRot = gal.spinSign * (0.85 + 0.2 * config.initialSpin) * vc;
        lvx = -Math.sin(theta) * vRot;
        lvy = Math.cos(theta) * vRot;

        const disp = (0.06 + config.turbulence * 0.42) * vc;
        lvx += sampleGaussian(rng) * disp;
        lvy += sampleGaussian(rng) * disp;
        lvz += sampleGaussian(rng) * disp * 0.55;
      } else {
        // Outer stellar halo
        const r = rGal * (0.28 + 0.88 * Math.pow(rng(), 0.7));
        const theta = rng() * Math.PI * 2;
        const cosPhi = 2 * rng() - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        lx = r * sinPhi * Math.cos(theta);
        ly = r * sinPhi * Math.sin(theta);
        lz = r * cosPhi;

        ignition[i] = 0.62 + 0.28 * rng();
        starburst[i] = 0;

        const mEnc = gal.galMass * dmLocalSupport * Math.min(1, r / rGal);
        const vc = Math.sqrt((G * mEnc) / (r + 0.1 * rGal));
        const rCyl = Math.hypot(lx, ly);
        if (rCyl > 1e-4) {
          const vRot = gal.spinSign * 0.25 * config.initialSpin * vc;
          lvx += (-ly / rCyl) * vRot;
          lvy += (lx / rCyl) * vRot;
        }
        const disp = (0.45 + config.turbulence * 0.7) * vc;
        lvx += sampleGaussian(rng) * disp;
        lvy += sampleGaussian(rng) * disp;
        lvz += sampleGaussian(rng) * disp;
      }

      const [wx, wy, wz] = rotateTilt(lx, ly, lz, gal.tiltX, gal.tiltY);
      const [wvx, wvy, wvz] = rotateTilt(lvx, lvy, lvz, gal.tiltX, gal.tiltY);

      pos[i3] = gal.center[0] + wx;
      pos[i3 + 1] = gal.center[1] + wy;
      pos[i3 + 2] = gal.center[2] + wz;

      vel[i3] = gal.velCenter[0] + wvx;
      vel[i3 + 1] = gal.velCenter[1] + wvy;
      vel[i3 + 2] = gal.velCenter[2] + wvz;
    }
  }

  applyMassSizeCoupling(sizeFactor, mass, avgMass, isCentral, false);
  zeroCenterOfMass(pos, vel, mass, n);

  const halos: DarkMatterHaloInit[] = [];
  if (regime.dmWeight > 0 || regime.coreAnchorWeight > 0) {
    let sumMass = 0;
    for (const gal of galaxies) sumMass += gal.galMass;
    const invTot = 1 / Math.max(1e-12, sumMass);
    for (const gal of galaxies) {
      let mx = 0;
      let my = 0;
      let mz = 0;
      let mvx = 0;
      let mvy = 0;
      let mvz = 0;
      let mSum = 0;
      for (let i = gal.start; i < gal.end; i++) {
        const m = mass[i];
        const i3 = i * 3;
        mx += pos[i3] * m;
        my += pos[i3 + 1] * m;
        mz += pos[i3 + 2] * m;
        mvx += vel[i3] * m;
        mvy += vel[i3 + 1] * m;
        mvz += vel[i3 + 2] * m;
        mSum += m;
      }
      const invM = 1 / Math.max(1e-12, mSum);
      halos.push({
        x: mx * invM,
        y: my * invM,
        z: mz * invM,
        vx: mvx * invM,
        vy: mvy * invM,
        vz: mvz * invM,
        massFrac: gal.galMass * invTot,
        scaleRadius: 0.72 * Math.max(gal.galRad * 1.35, 0.45 * R),
      });
    }
  }

  const volume = (4 / 3) * Math.PI * R * R * R * 0.4;
  const refRho = totalBaryonMass / Math.max(1, volume);

  return {
    pos,
    vel,
    mass,
    type,
    ignition,
    starburst,
    sizeFactor,
    totalBaryonMass,
    refRho,
    halos: halos.length > 0 ? halos : undefined,
  };
}

function splitMassGroup(mass: Float32Array, splitIdx: number): [number, number] {
  let mass0 = 0;
  let mass1 = 0;
  for (let i = 0; i < mass.length; i++) {
    if (i < splitIdx) mass0 += mass[i];
    else mass1 += mass[i];
  }
  return [mass0, mass1];
}

function generateGalaxyMerger(
  config: SimConfig,
  regime: ScaleRegime,
  mass: Float32Array,
  rng: () => number
): InitialCloudBuffers {
  const n = regime.effectiveBodies;
  const R = regime.radiusPhys;
  const G = regime.G;
  const n0 = Math.max(1, Math.round(n * 0.58)); // Andromeda (more massive)
  const [mass0, mass1] = splitMassGroup(mass, n0);
  const mTot = Math.max(1e-12, mass0 + mass1);

  const sep = 1.08 * R;
  const rawDir = [1.0, 0.22, 0.14];
  const dirLen = Math.hypot(rawDir[0], rawDir[1], rawDir[2]);
  const sx = rawDir[0] / dirLen;
  const sy = rawDir[1] / dirLen;
  const sz = rawDir[2] / dirLen;

  const rawTan = [-sy, sx, 0.24];
  const tanLen = Math.hypot(rawTan[0], rawTan[1], rawTan[2]) || 1;
  const tx = rawTan[0] / tanLen;
  const ty = rawTan[1] / tanLen;
  const tz = rawTan[2] / tanLen;

  const c0: [number, number, number] = [
    -(mass1 / mTot) * sep * sx,
    -(mass1 / mTot) * sep * sy,
    -(mass1 / mTot) * sep * sz,
  ];
  const c1: [number, number, number] = [
    (mass0 / mTot) * sep * sx,
    (mass0 / mTot) * sep * sy,
    (mass0 / mTot) * sep * sz,
  ];

  // Mutual gravitational encounter speed around the system barycenter
  const dmBinding = regime.dmWeight * config.darkMatterRatio * 0.35 * mTot;
  const vOrb = Math.sqrt((G * (mTot + dmBinding)) / Math.max(1, sep));
  const vIn = 0.56 * vOrb;
  const vImp = 0.42 * vOrb * (0.4 + 0.6 * config.initialSpin);

  const cv0: [number, number, number] = [
    (mass1 / mTot) * (vIn * sx - vImp * tx),
    (mass1 / mTot) * (vIn * sy - vImp * ty),
    (mass1 / mTot) * (vIn * sz - vImp * tz),
  ];
  const cv1: [number, number, number] = [
    -(mass0 / mTot) * (vIn * sx - vImp * tx),
    -(mass0 / mTot) * (vIn * sy - vImp * ty),
    -(mass0 / mTot) * (vIn * sz - vImp * tz),
  ];

  return populateMatureGalaxies(
    [
      {
        start: 0,
        end: n0,
        galMass: mass0,
        galRad: 0.44 * R,
        center: c0,
        velCenter: cv0,
        tiltX: 0.55,
        tiltY: -0.32,
        spinSign: 1,
      },
      {
        start: n0,
        end: n,
        galMass: mass1,
        galRad: 0.36 * R,
        center: c1,
        velCenter: cv1,
        tiltX: -0.44,
        tiltY: 0.42,
        spinSign: 1,
      },
    ],
    config,
    regime,
    mass,
    rng
  );
}

function generateCartwheelRing(
  config: SimConfig,
  regime: ScaleRegime,
  mass: Float32Array,
  rng: () => number
): InitialCloudBuffers {
  const n = regime.effectiveBodies;
  const R = regime.radiusPhys;
  const G = regime.G;
  const n0 = Math.max(1, Math.round(n * 0.8)); // Target spiral disk
  const [mass0, mass1] = splitMassGroup(mass, n0);
  const mTot = Math.max(1e-12, mass0 + mass1);

  const sepVec = [0.05 * R, -0.03 * R, 0.72 * R];
  const sep = Math.hypot(sepVec[0], sepVec[1], sepVec[2]);
  const sx = sepVec[0] / sep;
  const sy = sepVec[1] / sep;
  const sz = sepVec[2] / sep;

  const dmBinding = regime.dmWeight * config.darkMatterRatio * 0.35 * mTot;
  const vPlunge =
    1.36 *
    Math.sqrt((G * (mTot + dmBinding)) / Math.max(1, sep)) *
    (0.5 + 0.5 * config.initialSpin);

  const pDir = [-0.07, 0.04, -1.0];
  const pLen = Math.hypot(pDir[0], pDir[1], pDir[2]);
  const vxRel = (pDir[0] / pLen) * vPlunge;
  const vyRel = (pDir[1] / pLen) * vPlunge;
  const vzRel = (pDir[2] / pLen) * vPlunge;

  return populateMatureGalaxies(
    [
      {
        start: 0,
        end: n0,
        galMass: mass0,
        galRad: 0.6 * R,
        center: [
          -(mass1 / mTot) * sep * sx,
          -(mass1 / mTot) * sep * sy,
          -(mass1 / mTot) * sep * sz,
        ],
        velCenter: [
          -(mass1 / mTot) * vxRel,
          -(mass1 / mTot) * vyRel,
          -(mass1 / mTot) * vzRel,
        ],
        tiltX: 0.14,
        tiltY: -0.08,
        spinSign: 1,
      },
      {
        start: n0,
        end: n,
        galMass: mass1,
        galRad: 0.17 * R,
        center: [
          (mass0 / mTot) * sep * sx,
          (mass0 / mTot) * sep * sy,
          (mass0 / mTot) * sep * sz,
        ],
        velCenter: [
          (mass0 / mTot) * vxRel,
          (mass0 / mTot) * vyRel,
          (mass0 / mTot) * vzRel,
        ],
        tiltX: 0.55,
        tiltY: 0.28,
        spinSign: -1,
      },
    ],
    config,
    regime,
    mass,
    rng
  );
}

function generatePolarTidalStream(
  config: SimConfig,
  regime: ScaleRegime,
  mass: Float32Array,
  rng: () => number
): InitialCloudBuffers {
  const n = regime.effectiveBodies;
  const R = regime.radiusPhys;
  const G = regime.G;
  const n0 = Math.max(1, Math.round(n * 0.84)); // Host spiral
  const [mass0, mass1] = splitMassGroup(mass, n0);
  const mTot = Math.max(1e-12, mass0 + mass1);

  const sep = 0.66 * R;
  const rawDir = [0.16, 0.0, 0.987];
  const dLen = Math.hypot(rawDir[0], rawDir[1], rawDir[2]);
  const sx = rawDir[0] / dLen;
  const sy = rawDir[1] / dLen;
  const sz = rawDir[2] / dLen;

  const dmBinding = regime.dmWeight * config.darkMatterRatio * 0.35 * mTot;
  const vCirc = Math.sqrt((G * (mTot + dmBinding)) / Math.max(1, sep));
  const vPolar = 0.76 * vCirc * (0.45 + 0.55 * config.initialSpin);

  const rawTan = [-0.987, 0.18, 0.16];
  const tLen = Math.hypot(rawTan[0], rawTan[1], rawTan[2]);
  const vxRel = (rawTan[0] / tLen) * vPolar;
  const vyRel = (rawTan[1] / tLen) * vPolar;
  const vzRel = (rawTan[2] / tLen) * vPolar;

  return populateMatureGalaxies(
    [
      {
        start: 0,
        end: n0,
        galMass: mass0,
        galRad: 0.5 * R,
        center: [
          -(mass1 / mTot) * sep * sx,
          -(mass1 / mTot) * sep * sy,
          -(mass1 / mTot) * sep * sz,
        ],
        velCenter: [
          -(mass1 / mTot) * vxRel,
          -(mass1 / mTot) * vyRel,
          -(mass1 / mTot) * vzRel,
        ],
        tiltX: 0.22,
        tiltY: -0.15,
        spinSign: 1,
      },
      {
        start: n0,
        end: n,
        galMass: mass1,
        galRad: 0.14 * R,
        center: [
          (mass0 / mTot) * sep * sx,
          (mass0 / mTot) * sep * sy,
          (mass0 / mTot) * sep * sz,
        ],
        velCenter: [
          (mass0 / mTot) * vxRel,
          (mass0 / mTot) * vyRel,
          (mass0 / mTot) * vzRel,
        ],
        tiltX: 1.05,
        tiltY: 0.35,
        spinSign: 1,
      },
    ],
    config,
    regime,
    mass,
    rng
  );
}

function generateSmbhSlingshot(
  config: SimConfig,
  regime: ScaleRegime,
  mass: Float32Array,
  rng: () => number
): InitialCloudBuffers {
  const n = regime.effectiveBodies;
  const pos = new Float32Array(n * 3);
  const vel = new Float32Array(n * 3);
  const type = new Uint8Array(n);
  const ignition = new Float32Array(n);
  const starburst = new Float32Array(n);
  const sizeFactor = new Float32Array(n);

  const R = regime.radiusPhys;
  const G = regime.G;
  const totalBaryonMass = regime.baryonMass;

  // Assign 86% of total mass to SMBH at index 0, remaining 14% across cluster stars
  const smbhMass = totalBaryonMass * 0.86;
  const remTarget = totalBaryonMass - smbhMass;
  let remRaw = 0;
  for (let i = 1; i < n; i++) remRaw += mass[i];
  const scaleRem = remRaw > 0 ? remTarget / remRaw : 0;
  mass[0] = smbhMass;
  for (let i = 1; i < n; i++) {
    mass[i] = remRaw > 0 ? mass[i] * scaleRem : remTarget / Math.max(1, n - 1);
  }

  pos[0] = 0;
  pos[1] = 0;
  pos[2] = 0;
  vel[0] = 0;
  vel[1] = 0;
  vel[2] = 0;
  type[0] = 3;
  ignition[0] = 1.0;
  starburst[0] = 0.3;
  sizeFactor[0] = 4.6;

  const cx = -0.6 * R;
  const cy = 0.24 * R;
  const cz = 0.05 * R;
  const dist = Math.hypot(cx, cy, cz);
  const rCl = 0.16 * R;

  // Grazing parabolic plunge past SMBH (periapsis ~0.10*R)
  const rawAim = [0.64, -0.36, -0.04];
  const aLen = Math.hypot(rawAim[0], rawAim[1], rawAim[2]);
  const vEncounter =
    0.94 *
    Math.sqrt((G * totalBaryonMass) / Math.max(1e-6, dist)) *
    (0.4 + 0.6 * config.initialSpin);
  const cvx = (rawAim[0] / aLen) * vEncounter;
  const cvy = (rawAim[1] / aLen) * vEncounter;
  const cvz = (rawAim[2] / aLen) * vEncounter;

  const clusterDisp =
    Math.sqrt((G * remTarget) / Math.max(1e-6, 0.55 * rCl)) *
    (0.65 + 0.7 * config.turbulence);
  const zScale = 1 - Math.min(0.85, Math.max(0, config.cloudFlattening));
  const avgStarMass = remTarget / Math.max(1, n - 1);

  for (let i = 1; i < n; i++) {
    const i3 = i * 3;
    const uR = Math.pow(rng(), 0.65);
    const r = rCl * (0.08 + 0.92 * uR);
    const theta = rng() * Math.PI * 2;
    const cosPhi = 2 * rng() - 1;
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));

    const lx = r * sinPhi * Math.cos(theta);
    const ly = r * sinPhi * Math.sin(theta);
    const lz = r * cosPhi * (0.7 + 0.3 * zScale);

    pos[i3] = cx + lx;
    pos[i3 + 1] = cy + ly;
    pos[i3 + 2] = cz + lz;

    const massRel = Math.pow(Math.max(0.2, mass[i] / Math.max(1e-12, avgStarMass)), 0.25);
    type[i] = i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0;
    ignition[i] = 0.85 + 0.15 * rng();
    starburst[i] = 0.35;
    sizeFactor[i] = clamp(1.15 * massRel, 0.7, 2.2);

    const spinLocal = 0.45 * clusterDisp * (r / Math.max(1e-6, rCl));
    const rCyl = Math.hypot(lx, ly);
    const vrx = rCyl > 1e-6 ? (-ly / rCyl) * spinLocal : 0;
    const vry = rCyl > 1e-6 ? (lx / rCyl) * spinLocal : 0;

    vel[i3] = cvx + vrx + sampleGaussian(rng) * clusterDisp;
    vel[i3 + 1] = cvy + vry + sampleGaussian(rng) * clusterDisp;
    vel[i3 + 2] = cvz + sampleGaussian(rng) * clusterDisp;
  }

  zeroCenterOfMass(pos, vel, mass, n);
  const volume = (4 / 3) * Math.PI * R * R * R * 0.25;
  const refRho = totalBaryonMass / Math.max(1, volume);

  return {
    pos,
    vel,
    mass,
    type,
    ignition,
    starburst,
    sizeFactor,
    totalBaryonMass,
    refRho,
  };
}

/**
 * Generates initial conditions tailored to the physical regime and user-defined mass distribution:
 * - N === 2: Exact Keplerian binary around shared barycenter
 * - N === 3: Chaotic 3-body choreography
 * - 4 <= N <= 25: Few-body rotating group (or central-dominant orbital system)
 * - N > 25: Clumpy 3D protogalactic / star-cluster cloud, or twin-galaxy merger
 */
export function generateProtogalacticCloud(
  config: SimConfig,
  regime: ScaleRegime
): InitialCloudBuffers {
  const n = regime.effectiveBodies;
  const pos = new Float32Array(n * 3);
  const vel = new Float32Array(n * 3);
  const type = new Uint8Array(n);
  const ignition = new Float32Array(n);
  const starburst = new Float32Array(n);
  const sizeFactor = new Float32Array(n);

  const rng = createRng(config.seed);
  const R = regime.radiusPhys;
  const G = regime.G;
  const totalBaryonMass = regime.baryonMass;
  const avgMass = totalBaryonMass / n;
  const zScale = 1 - Math.min(0.85, Math.max(0, config.cloudFlattening));
  const isCentral = config.massDistribution === 'central-dominant';

  const mass = sampleMassDistribution(n, totalBaryonMass, config, rng);

  if (n > 25) {
    if (config.morphology === 'galaxy-merger') {
      return generateGalaxyMerger(config, regime, mass, rng);
    }
    if (config.morphology === 'cartwheel-ring') {
      return generateCartwheelRing(config, regime, mass, rng);
    }
    if (config.morphology === 'polar-tidal-stream') {
      return generatePolarTidalStream(config, regime, mass, rng);
    }
    if (config.morphology === 'smbh-slingshot') {
      return generateSmbhSlingshot(
        config,
        regime,
        mass,
        rng
      );
    }
  }

  if (n === 2) {
    // Exact 2-Body Binary Star System with arbitrary sampled m1, m2
    const m1 = mass[0];
    const m2 = mass[1];
    const M = m1 + m2;
    const sep = 0.9 * R;

    type[0] = 0;
    type[1] = 1;
    ignition[0] = 1.0;
    ignition[1] = 1.0;
    sizeFactor[0] = 2.4;
    sizeFactor[1] = 2.4;
    applyMassSizeCoupling(sizeFactor, mass, avgMass, isCentral, true);

    pos[0] = -(m2 / M) * sep;
    pos[1] = 0;
    pos[2] = 0;

    pos[3] = (m1 / M) * sep;
    pos[4] = 0;
    pos[5] = 0;

    const vCirc = Math.sqrt((G * M) / sep);
    const vRelY = config.initialSpin * vCirc;
    const vRelZ = (config.turbulence - 0.05) * 0.25 * vCirc;

    vel[0] = 0;
    vel[1] = -(m2 / M) * vRelY;
    vel[2] = -(m2 / M) * vRelZ;

    vel[3] = 0;
    vel[4] = (m1 / M) * vRelY;
    vel[5] = (m1 / M) * vRelZ;

    const refRho = totalBaryonMass / Math.max(1, (4 / 3) * Math.PI * R * R * R);
    return {
      pos,
      vel,
      mass,
      type,
      ignition,
      starburst,
      sizeFactor,
      totalBaryonMass,
      refRho,
    };
  }

  if (n === 3) {
    if (config.morphology === 'figure-eight') {
      // Exact Chenciner-Montgomery periodic 3-body solution (equal masses)
      const eqMass = totalBaryonMass / 3;
      mass[0] = eqMass;
      mass[1] = eqMass;
      mass[2] = eqMass;

      const L = 0.55 * R;
      const x1 = 0.97000436 * L;
      const y1 = 0.24308753 * L;
      const vScale = Math.sqrt((G * eqMass) / Math.max(1e-6, L)) * config.initialSpin;
      const vx3 = -0.93240737 * vScale;
      const vy3 = -0.86473146 * vScale;

      pos[0] = -x1;
      pos[1] = y1;
      pos[2] = 0;
      vel[0] = -0.5 * vx3;
      vel[1] = -0.5 * vy3;
      vel[2] = 0;

      pos[3] = x1;
      pos[4] = -y1;
      pos[5] = 0;
      vel[3] = -0.5 * vx3;
      vel[4] = -0.5 * vy3;
      vel[5] = 0;

      pos[6] = 0;
      pos[7] = 0;
      pos[8] = 0;
      vel[6] = vx3;
      vel[7] = vy3;
      vel[8] = 0;

      for (let i = 0; i < 3; i++) {
        type[i] = i;
        ignition[i] = 1.0;
        sizeFactor[i] = 2.4;
      }
      zeroCenterOfMass(pos, vel, mass, 3);
      const refRho = totalBaryonMass / Math.max(1, (4 / 3) * Math.PI * R * R * R);
      return {
        pos,
        vel,
        mass,
        type,
        ignition,
        starburst,
        sizeFactor,
        totalBaryonMass,
        refRho,
      };
    }

    if (isCentral) {
      // Dominant central star at origin + 2 orbiting companions
      pos[0] = 0;
      pos[1] = 0;
      pos[2] = 0;
      vel[0] = 0;
      vel[1] = 0;
      vel[2] = 0;
      type[0] = 1;
      ignition[0] = 1.0;
      sizeFactor[0] = 2.6;

      for (let i = 1; i < 3; i++) {
        const i3 = i * 3;
        const rad = R * (0.38 + 0.38 * (i - 1));
        const angle = (i - 1) * Math.PI + (rng() - 0.5) * 0.4;
        pos[i3] = rad * Math.cos(angle);
        pos[i3 + 1] = rad * Math.sin(angle);
        pos[i3 + 2] = (rng() - 0.5) * 0.1 * R * zScale;

        type[i] = 0;
        ignition[i] = 1.0;
        sizeFactor[i] = 2.1;

        const vCirc = Math.sqrt((G * (mass[0] + mass[i])) / rad);
        const vTan = config.initialSpin * vCirc;
        vel[i3] = -Math.sin(angle) * vTan + sampleGaussian(rng) * config.turbulence * 0.15 * vCirc;
        vel[i3 + 1] = Math.cos(angle) * vTan + sampleGaussian(rng) * config.turbulence * 0.15 * vCirc;
        vel[i3 + 2] = sampleGaussian(rng) * config.turbulence * 0.12 * vCirc;
      }
    } else {
      const triRadius = 0.55 * R;
      const vCirc = Math.sqrt((G * totalBaryonMass) / (0.9 * R));

      for (let i = 0; i < 3; i++) {
        const i3 = i * 3;
        const angle = (i * 2 * Math.PI) / 3 + (rng() - 0.5) * 0.35;
        const rad = triRadius * (0.85 + 0.3 * rng());
        pos[i3] = rad * Math.cos(angle);
        pos[i3 + 1] = rad * Math.sin(angle);
        pos[i3 + 2] = (rng() - 0.5) * 0.22 * R * zScale;

        type[i] = i % 3;
        ignition[i] = 1.0;
        sizeFactor[i] = 2.3;

        const vTan = config.initialSpin * 0.85 * vCirc;
        vel[i3] = -Math.sin(angle) * vTan + sampleGaussian(rng) * config.turbulence * 0.32 * vCirc;
        vel[i3 + 1] = Math.cos(angle) * vTan + sampleGaussian(rng) * config.turbulence * 0.32 * vCirc;
        vel[i3 + 2] = sampleGaussian(rng) * config.turbulence * 0.28 * vCirc;
      }
    }

    applyMassSizeCoupling(sizeFactor, mass, avgMass, isCentral, true);
    zeroCenterOfMass(pos, vel, mass, 3);
    const refRho = totalBaryonMass / Math.max(1, (4 / 3) * Math.PI * R * R * R);
    return {
      pos,
      vel,
      mass,
      type,
      ignition,
      starburst,
      sizeFactor,
      totalBaryonMass,
      refRho,
    };
  }

  if (n <= 25) {
    if (config.morphology === 'trojan-lagrange' && n >= 3) {
      // Restricted star + massive planet + L4/L5 Trojan & horseshoe co-orbitals
      const mStar = totalBaryonMass * 0.975;
      const mPlanet = totalBaryonMass * 0.0245; // mu = 0.0245 < 0.0385 (L4/L5 linearly stable)
      const mTrojan = (totalBaryonMass - mStar - mPlanet) / (n - 2);
      mass[0] = mStar;
      mass[1] = mPlanet;
      for (let i = 2; i < n; i++) mass[i] = mTrojan;

      const mSys = mStar + mPlanet;
      const mu = mPlanet / mSys;
      const a = 0.56 * R;
      const omega =
        Math.sqrt((G * mSys) / Math.max(1e-6, a * a * a)) * config.initialSpin;

      pos[0] = -mu * a;
      pos[1] = 0;
      pos[2] = 0;
      vel[0] = 0;
      vel[1] = -mu * a * omega;
      vel[2] = 0;
      type[0] = 1;
      ignition[0] = 1.0;
      sizeFactor[0] = 3.0;

      pos[3] = (1 - mu) * a;
      pos[4] = 0;
      pos[5] = 0;
      vel[3] = 0;
      vel[4] = (1 - mu) * a * omega;
      vel[5] = 0;
      type[1] = 2;
      ignition[1] = 1.0;
      sizeFactor[1] = 2.2;

      for (let i = 2; i < n; i++) {
        const i3 = i * 3;
        type[i] = 0;
        ignition[i] = 1.0;
        sizeFactor[i] = 1.55;

        if (i === 2) {
          // L4 leading tadpole (+60 deg + slight libration offset)
          const ang = Math.PI / 3 + 0.11;
          const xB = (-mu + Math.cos(ang)) * a;
          const yB = Math.sin(ang) * a;
          pos[i3] = xB;
          pos[i3 + 1] = yB;
          pos[i3 + 2] = 0;
          vel[i3] = -omega * yB;
          vel[i3 + 1] = omega * xB;
          vel[i3 + 2] = 0;
        } else if (i === 3) {
          // L5 trailing tadpole (-60 deg + small radial/angular libration offset)
          const ang = -Math.PI / 3 - 0.12;
          const rOff = 0.985 * a;
          const xB = -mu * a + rOff * Math.cos(ang);
          const yB = rOff * Math.sin(ang);
          pos[i3] = xB;
          pos[i3 + 1] = yB;
          pos[i3 + 2] = 0;
          vel[i3] = -omega * yB;
          vel[i3 + 1] = omega * xB;
          vel[i3 + 2] = 0;
        } else {
          // Horseshoe co-orbital librating across L3 -> L4 -> L5
          const ang = Math.PI - 0.18 + (i - 4) * 0.45;
          const rH = 0.955 * a;
          const xB = -mu * a + rH * Math.cos(ang);
          const yB = rH * Math.sin(ang);
          const rBary = Math.hypot(xB, yB);
          const vH =
            Math.sqrt((G * mSys) / Math.max(1e-6, rBary)) * config.initialSpin;
          pos[i3] = xB;
          pos[i3 + 1] = yB;
          pos[i3 + 2] = 0;
          vel[i3] = (-yB / Math.max(1e-6, rBary)) * vH;
          vel[i3 + 1] = (xB / Math.max(1e-6, rBary)) * vH;
          vel[i3 + 2] = 0;
        }
      }

      zeroCenterOfMass(pos, vel, mass, n);
      const refRho = totalBaryonMass / Math.max(1, (4 / 3) * Math.PI * R * R * R);
      return {
        pos,
        vel,
        mass,
        type,
        ignition,
        starburst,
        sizeFactor,
        totalBaryonMass,
        refRho,
      };
    }

    if (isCentral) {
      // Particle 0 at origin; bodies 1..n-1 on near-coplanar or 3D Keplerian orbits
      pos[0] = 0;
      pos[1] = 0;
      pos[2] = 0;
      vel[0] = 0;
      vel[1] = 0;
      vel[2] = 0;
      type[0] = 1;
      ignition[0] = 1.0;
      sizeFactor[0] = 2.8;

      const remMass = totalBaryonMass - mass[0];
      for (let i = 1; i < n; i++) {
        const i3 = i * 3;
        const frac = (i - 0.5) / (n - 1);
        const rad = R * (0.18 + 0.77 * frac);
        const theta = rng() * Math.PI * 2;
        const zOff = sampleGaussian(rng) * 0.08 * rad * zScale;

        pos[i3] = rad * Math.cos(theta);
        pos[i3 + 1] = rad * Math.sin(theta);
        pos[i3 + 2] = zOff;

        type[i] = 0;
        ignition[i] = 1.0;
        sizeFactor[i] = 1.85;

        const mEnc = mass[0] + remMass * Math.pow(frac, 1.4);
        const vCirc = Math.sqrt((G * mEnc) / Math.max(0.05 * R, rad));
        const vTan = config.initialSpin * vCirc;
        vel[i3] = -Math.sin(theta) * vTan + sampleGaussian(rng) * config.turbulence * 0.14 * vCirc;
        vel[i3 + 1] = Math.cos(theta) * vTan + sampleGaussian(rng) * config.turbulence * 0.14 * vCirc;
        vel[i3 + 2] = sampleGaussian(rng) * config.turbulence * 0.12 * vCirc * zScale;
      }
    } else {
      const vScale = Math.sqrt((G * totalBaryonMass) / (0.75 * R));

      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const r = R * (0.2 + 0.75 * Math.pow(rng(), 0.6));
        const theta = rng() * Math.PI * 2;
        const cosPhi = 2 * rng() - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));

        const x = r * sinPhi * Math.cos(theta);
        const y = r * sinPhi * Math.sin(theta);
        const z = r * cosPhi * zScale;
        pos[i3] = x;
        pos[i3 + 1] = y;
        pos[i3 + 2] = z;

        type[i] = i % 3;
        ignition[i] = 1.0;
        sizeFactor[i] = 1.85;

        const rCyl = Math.hypot(x, y);
        const vTheta = config.initialSpin * 0.72 * vScale * (rCyl / (rCyl + 0.15 * R));
        const invR = rCyl > 1e-4 ? 1 / rCyl : 0;
        vel[i3] = -y * invR * vTheta + sampleGaussian(rng) * config.turbulence * 0.35 * vScale;
        vel[i3 + 1] = x * invR * vTheta + sampleGaussian(rng) * config.turbulence * 0.35 * vScale;
        vel[i3 + 2] = sampleGaussian(rng) * config.turbulence * 0.3 * vScale;
      }
    }

    applyMassSizeCoupling(sizeFactor, mass, avgMass, isCentral, true);
    zeroCenterOfMass(pos, vel, mass, n);
    const refRho = totalBaryonMass / Math.max(1, (4 / 3) * Math.PI * R * R * R);
    return {
      pos,
      vel,
      mass,
      type,
      ignition,
      starburst,
      sizeFactor,
      totalBaryonMass,
      refRho,
    };
  }

  // Clusters & Galaxies (N > 25)
  const darkMatterMass =
    regime.dmWeight * config.darkMatterRatio * totalBaryonMass;
  const aDm = 0.72 * R;

  const numClumps = 12;
  const clumpPos = new Float32Array(numClumps * 3);
  const clumpSwirl = new Float32Array(numClumps * 3);
  const clumpSpread = new Float32Array(numClumps);

  for (let c = 0; c < numClumps; c++) {
    const cr = R * (0.22 + 0.65 * Math.pow(rng(), 0.65));
    // Bias Jeans clumps gently into a bisymmetric tidal quadrupole rather than isotropic scatter
    const cThetaBase = (c % 2) * Math.PI + (rng() - 0.5) * 1.4;
    const cCosPhi = 2 * rng() - 1;
    const cSinPhi = Math.sqrt(Math.max(0, 1 - cCosPhi * cCosPhi));

    clumpPos[c * 3] = cr * cSinPhi * Math.cos(cThetaBase);
    clumpPos[c * 3 + 1] = cr * cSinPhi * Math.sin(cThetaBase);
    clumpPos[c * 3 + 2] = cr * cCosPhi * zScale;

    clumpSpread[c] = R * (0.08 + 0.08 * rng());

    clumpSwirl[c * 3] = sampleGaussian(rng) * 0.025;
    clumpSwirl[c * 3 + 1] = sampleGaussian(rng) * 0.025;
    clumpSwirl[c * 3 + 2] = sampleGaussian(rng) * 0.015;
  }

  const clumpFraction = Math.min(0.65, Math.max(0, config.clumpiness * 0.55));
  const m2SeedAmp =
    regime.kind === 'galaxy' || regime.kind === 'dwarf' ? 0.22 : 0.06;

  for (let i = 0; i < n; i++) {
    if (isCentral && i === 0) {
      type[0] = 1;
      ignition[0] = 1.0;
      sizeFactor[0] = 2.8;
      pos[0] = 0;
      pos[1] = 0;
      pos[2] = 0;
      continue;
    }

    const uType = rng();
    let pType = 0;
    if (uType > 0.95) {
      pType = 2;
    } else if (uType > 0.83) {
      pType = 1;
    }
    type[i] = pType;
    sizeFactor[i] = 0.7 + 0.9 * Math.pow(rng(), 1.3);

    const i3 = i * 3;
    let x = 0;
    let y = 0;
    let z = 0;

    if (pType === 0) {
      ignition[i] = regime.kind === 'cluster' ? 0.85 : 0.02 * rng();
      if (rng() < clumpFraction) {
        const c = (rng() * numClumps) | 0;
        const spread = clumpSpread[c];
        x = clumpPos[c * 3] + sampleGaussian(rng) * spread;
        y = clumpPos[c * 3 + 1] + sampleGaussian(rng) * spread;
        z = clumpPos[c * 3 + 2] + sampleGaussian(rng) * spread * zScale;
      } else {
        const rMin = isCentral ? 0.08 * R : 0;
        const r = rMin + (R - rMin) * Math.pow(rng(), 0.58);
        let theta = rng() * Math.PI * 2;
        if (!isCentral) {
          // Gentle m=2 triaxial protogalactic seed so differential rotation winds into clean spiral arms
          theta -= m2SeedAmp * Math.sin(2 * theta);
        }
        const cosPhi = 2 * rng() - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        const ovalStretch = !isCentral
          ? 1 + 0.14 * Math.cos(2 * theta)
          : 1;
        x = r * sinPhi * Math.cos(theta) * ovalStretch;
        y = r * sinPhi * Math.sin(theta) * ovalStretch;
        z = r * cosPhi * zScale;
      }
    } else if (pType === 1) {
      ignition[i] = 0.8 + 0.2 * rng();
      const rMin = isCentral ? 0.06 * R : 0;
      const r = rMin + 0.36 * R * Math.pow(rng(), 0.78);
      const theta = rng() * Math.PI * 2;
      const cosPhi = 2 * rng() - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      x = r * sinPhi * Math.cos(theta);
      y = r * sinPhi * Math.sin(theta);
      z = r * cosPhi * (0.65 + 0.35 * zScale);
    } else {
      ignition[i] = 0.55 + 0.3 * rng();
      const r = R * (0.25 + 0.9 * Math.pow(rng(), 0.65));
      const theta = rng() * Math.PI * 2;
      const cosPhi = 2 * rng() - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      x = r * sinPhi * Math.cos(theta);
      y = r * sinPhi * Math.sin(theta);
      z = r * cosPhi;
    }

    pos[i3] = x;
    pos[i3 + 1] = y;
    pos[i3 + 2] = z;
  }

  applyMassSizeCoupling(sizeFactor, mass, avgMass, isCentral, false);
  zeroCenterOfMass(pos, vel, mass, n);

  const coreAnchorMass = regime.coreAnchorWeight * 0.025 * totalBaryonMass;
  const centralMass0 = isCentral ? mass[0] : 0;
  const remBaryonMass = totalBaryonMass - centralMass0;

  for (let i = 0; i < n; i++) {
    if (isCentral && i === 0) {
      vel[0] = 0;
      vel[1] = 0;
      vel[2] = 0;
      continue;
    }

    const i3 = i * 3;
    const x = pos[i3];
    const y = pos[i3 + 1];
    const z = pos[i3 + 2];

    const rCyl = Math.sqrt(x * x + y * y);
    const r3d = Math.sqrt(x * x + y * y + z * z);

    const uFrac = Math.min(1.0, r3d / R);
    const mEncBaryon = centralMass0 + remBaryonMass * Math.pow(uFrac, 1.65);
    const mEncDm = darkMatterMass * Math.pow(r3d / (r3d + aDm), 2);
    const mEnc = coreAnchorMass + mEncBaryon + mEncDm;

    const rSoft = (isCentral ? 0.08 : 0.09) * R;
    const vc = Math.sqrt((G * mEnc) / Math.sqrt(r3d * r3d + rSoft * rSoft));

    const spinCurve =
      rCyl > 1e-4
        ? Math.sqrt(rCyl / (rCyl + (isCentral ? 0.06 : 0.06) * R))
        : 0;
    const pType = type[i];
    const typeSpinScale = pType === 0 ? 1.0 : pType === 1 ? 0.58 : 0.40;
    const spinMult = isCentral ? 0.92 : 0.86;
    const vTheta = config.initialSpin * spinMult * vc * spinCurve * typeSpinScale;

    let vx = 0;
    let vy = 0;
    let vz = 0;
    if (rCyl > 1e-4) {
      const invR = 1 / rCyl;
      vx += -y * invR * vTheta;
      vy += x * invR * vTheta;
    }

    if (r3d > 1e-4 && !isCentral) {
      const vInfall = -0.025 * vc;
      const invR3 = 1 / r3d;
      vx += x * invR3 * vInfall;
      vy += y * invR3 * vInfall;
      vz += z * invR3 * vInfall;
    }

    const typeDispMult = pType === 2 ? 0.65 : pType === 1 ? 0.45 : 0.22;
    const dispScale = config.turbulence * typeDispMult * vc;
    vx += sampleGaussian(rng) * dispScale;
    vy += sampleGaussian(rng) * dispScale;
    vz += sampleGaussian(rng) * dispScale;

    if (pType === 0 && config.clumpiness > 0.05) {
      const c = i % numClumps;
      vx += clumpSwirl[c * 3] * vc * 0.7;
      vy += clumpSwirl[c * 3 + 1] * vc * 0.7;
      vz += clumpSwirl[c * 3 + 2] * vc * 0.7;
    }

    vel[i3] = vx;
    vel[i3 + 1] = vy;
    vel[i3 + 2] = vz;
  }

  zeroCenterOfMass(pos, vel, mass, n);

  const volume = (4 / 3) * Math.PI * R * R * R * zScale;
  const refRho = totalBaryonMass / Math.max(1, volume);

  return {
    pos,
    vel,
    mass,
    type,
    ignition,
    starburst,
    sizeFactor,
    totalBaryonMass,
    refRho,
  };
}

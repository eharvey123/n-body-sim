import { SimConfig } from '../types';

export interface MassSummary {
  min: number;
  max: number;
  median: number;
  ratio: number;
  histogram: number[];
}

function sampleGaussian(rng: () => number): number {
  let u1 = rng();
  if (u1 < 1e-7) u1 = 1e-7;
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function getCentralCoreFraction(massRatioMax: number): number {
  const f = massRatioMax / (massRatioMax + 10);
  return Math.min(0.96, Math.max(0.15, f));
}

/**
 * Generates normalized particle masses summing strictly to `totalMass`
 * according to the selected astrophysical mass distribution.
 */
export function sampleMassDistribution(
  n: number,
  totalMass: number,
  config: Pick<SimConfig, 'massDistribution' | 'massRatioMax' | 'imfSlope'>,
  rng: () => number
): Float32Array {
  const mass = new Float32Array(n);
  if (n <= 0) return mass;

  const R = Math.max(1.0, config.massRatioMax);
  const mode = config.massDistribution;

  if (mode === 'uniform') {
    mass.fill(totalMass / n);
    return mass;
  }

  if (mode === 'central-dominant') {
    if (n === 1) {
      mass[0] = totalMass;
      return mass;
    }
    const coreFrac = getCentralCoreFraction(R);
    mass[0] = totalMass * coreFrac;
    const remMass = totalMass * (1 - coreFrac);

    let wSum = 0;
    for (let i = 1; i < n; i++) {
      const w = 0.65 + 0.7 * rng();
      mass[i] = w;
      wSum += w;
    }
    const scale = remMass / wSum;
    for (let i = 1; i < n; i++) {
      mass[i] *= scale;
    }
    return mass;
  }

  if (mode === 'bimodal') {
    if (n === 2) {
      const sum = R + 1;
      mass[0] = (totalMass * R) / sum;
      mass[1] = totalMass / sum;
      return mass;
    }
    if (n === 3) {
      const w0 = R;
      const w1 = 1.0;
      const w2 = 0.85;
      const sum = w0 + w1 + w2;
      mass[0] = (totalMass * w0) / sum;
      mass[1] = (totalMass * w1) / sum;
      mass[2] = (totalMass * w2) / sum;
      return mass;
    }

    let wSum = 0;
    for (let i = 0; i < n; i++) {
      const isHeavy = i === 0 || rng() < 0.15;
      const w = isHeavy
        ? R * (0.9 + 0.2 * rng())
        : 1.0 * (0.85 + 0.3 * rng());
      mass[i] = w;
      wSum += w;
    }
    const scale = totalMass / wSum;
    for (let i = 0; i < n; i++) {
      mass[i] *= scale;
    }
    return mass;
  }

  if (mode === 'lognormal') {
    const rSafe = Math.max(1.01, R);
    if (n === 2) {
      const w0 = Math.pow(rSafe, 0.35);
      const sum = w0 + 1;
      mass[0] = (totalMass * w0) / sum;
      mass[1] = totalMass / sum;
      return mass;
    }
    const sigma = Math.log(rSafe) / 3.2;
    const minW = 1 / Math.sqrt(rSafe);
    const maxW = Math.sqrt(rSafe);
    let wSum = 0;
    for (let i = 0; i < n; i++) {
      const z = sampleGaussian(rng);
      const raw = Math.exp(sigma * z);
      const w = raw < minW ? minW : raw > maxW ? maxW : raw;
      mass[i] = w;
      wSum += w;
    }
    const scale = totalMass / wSum;
    for (let i = 0; i < n; i++) {
      mass[i] *= scale;
    }
    return mass;
  }

  // 'salpeter' truncated power-law IMF p(m) ~ m^(-alpha) on [1, R]
  const rSafe = Math.max(1.01, R);
  if (n === 2) {
    const w0 = Math.sqrt(rSafe);
    const sum = w0 + 1;
    mass[0] = (totalMass * w0) / sum;
    mass[1] = totalMass / sum;
    return mass;
  }

  const alpha = config.imfSlope;
  const p = 1 - alpha;
  const rpMinus1 = Math.pow(rSafe, p) - 1;
  let wSum = 0;

  for (let i = 0; i < n; i++) {
    const u = rng();
    const w =
      Math.abs(p) < 1e-4
        ? Math.pow(rSafe, u)
        : Math.pow(1 + u * rpMinus1, 1 / p);
    mass[i] = w;
    wSum += w;
  }

  const scale = totalMass / wSum;
  for (let i = 0; i < n; i++) {
    mass[i] *= scale;
  }
  return mass;
}

/**
 * Computes summary statistics and a 16-bin log-spaced normalized histogram.
 */
export function computeMassSummary(mass: Float32Array): MassSummary {
  const n = mass.length;
  const bins = 16;
  const histogram = new Array<number>(bins).fill(0);

  if (n === 0) {
    return { min: 0, max: 0, median: 0, ratio: 1, histogram };
  }

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < n; i++) {
    const m = mass[i];
    if (m < min) min = m;
    if (m > max) max = m;
  }

  const ratio = max / Math.max(1e-18, min);

  const step = Math.max(1, (n / 1024) | 0);
  const sample: number[] = [];
  for (let i = 0; i < n; i += step) {
    sample.push(mass[i]);
  }
  sample.sort((a, b) => a - b);
  const median = sample[sample.length >> 1] ?? min;

  if (ratio < 1.05) {
    histogram[8] = 1;
    return { min, max, median, ratio, histogram };
  }

  const logMin = Math.log10(Math.max(1e-18, min));
  const logMax = Math.log10(Math.max(1e-18, max));
  const invSpan = 1 / Math.max(1e-9, logMax - logMin);

  for (let i = 0; i < n; i++) {
    const lm = Math.log10(Math.max(1e-18, mass[i]));
    const idx = Math.min(
      bins - 1,
      Math.max(0, Math.floor((lm - logMin) * invSpan * bins))
    );
    histogram[idx]++;
  }

  let maxBin = 0;
  for (let b = 0; b < bins; b++) {
    if (histogram[b] > maxBin) maxBin = histogram[b];
  }
  if (maxBin > 0) {
    for (let b = 0; b < bins; b++) {
      histogram[b] /= maxBin;
    }
  }

  return { min, max, median, ratio, histogram };
}

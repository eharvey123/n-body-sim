/**
 * Shared telemetry helpers for Galaxy Rotation Curves v(r), Keplerian baryon baselines,
 * Virial ratio (2K/|U|), and energy drift diagnostics across CPU/WebGL2 and WebGPU engines.
 */

export interface RotationTelemetry {
  rotationCurve: number[];
  rotationCurveKeplerian: number[];
}

export function buildRotationCurves(
  binVtan: Float64Array,
  binCount: Int32Array,
  binMass: Float64Array,
  maxR: number,
  gConst: number,
  velToKmS: number,
  centralMassBonus = 0
): RotationTelemetry {
  const numBins = binVtan.length;
  const rotationCurve = new Array<number>(numBins);
  const rotationCurveKeplerian = new Array<number>(numBins);

  let cumBaryMass = centralMassBonus;
  for (let b = 0; b < numBins; b++) {
    cumBaryMass += binMass[b];
    const rMid = ((b + 0.5) / numBins) * maxR;
    rotationCurve[b] =
      binCount[b] >= 1 ? (binVtan[b] / binCount[b]) * velToKmS : 0;
    rotationCurveKeplerian[b] =
      cumBaryMass > 0
        ? Math.sqrt((gConst * cumBaryMass) / Math.max(1e-6, rMid)) * velToKmS
        : 0;
  }

  return { rotationCurve, rotationCurveKeplerian };
}

/**
 * Computes analytical Keplerian forward orbit/trajectory preview points in world space
 * using a fast 2nd-order integrator for instant interactive `+ Add Star` drag feedback.
 */
export function integratePreviewArc(
  startPos: [number, number, number],
  startVel: [number, number, number],
  evalAcc: (x: number, y: number, z: number) => [number, number, number],
  stepDt: number,
  steps: number
): Float32Array {
  const out = new Float32Array(steps * 3);
  let x = startPos[0];
  let y = startPos[1];
  let z = startPos[2];
  let vx = startVel[0];
  let vy = startVel[1];
  let vz = startVel[2];
  const halfDt = 0.5 * stepDt;
  let [ax, ay, az] = evalAcc(x, y, z);

  for (let s = 0; s < steps; s++) {
    vx += halfDt * ax;
    vy += halfDt * ay;
    vz += halfDt * az;
    x += stepDt * vx;
    y += stepDt * vy;
    z += stepDt * vz;
    [ax, ay, az] = evalAcc(x, y, z);
    vx += halfDt * ax;
    vy += halfDt * ay;
    vz += halfDt * az;

    const o = s * 3;
    out[o] = x;
    out[o + 1] = y;
    out[o + 2] = z;
  }

  return out;
}

/**
 * Exact rolling-window event rate counter (events/sec) avoiding the upward
 * bias of exponentially averaging 1/dt over noisy frame intervals.
 */
export class RollingRateCounter {
  private count = 0;
  private windowStart = 0;
  private rate: number;

  constructor(initialRate = 60) {
    this.rate = initialRate;
  }

  tick(now: number, windowMs = 400): number {
    if (this.windowStart === 0) {
      this.windowStart = now;
      this.count = 0;
      return this.rate;
    }
    this.count++;
    const elapsed = now - this.windowStart;
    if (elapsed >= windowMs) {
      this.rate = (this.count * 1000) / elapsed;
      this.count = 0;
      this.windowStart = now;
    }
    return this.rate;
  }

  /**
   * Returns current rate, decaying gracefully if an ongoing slow step
   * exceeds `stallMs` without completing yet.
   */
  peek(now: number, stallMs = 800): number {
    if (this.windowStart === 0) return this.rate;
    const elapsed = now - this.windowStart;
    if (elapsed > stallMs) {
      return Math.min(this.rate, ((this.count + 1) * 1000) / elapsed);
    }
    return this.rate;
  }

  reset(now = 0, initialRate = 0): void {
    this.windowStart = now;
    this.count = 0;
    this.rate = initialRate;
  }

  get value(): number {
    return this.rate;
  }
}

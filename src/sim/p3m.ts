/**
 * CPU Spatial-Hash Short-Range Gravity Correction (P³M).
 * Resolves sub-grid binary encounters and cluster core collapse below the 64×64×32
 * Particle-Mesh grid smoothing scale while subtracting the PM Gaussian kernel cleanly.
 */

export const P3M_GRID_NX = 32;
export const P3M_GRID_NY = 32;
export const P3M_GRID_NZ = 16;
export const P3M_GRID_SIZE = P3M_GRID_NX * P3M_GRID_NY * P3M_GRID_NZ;

/**
 * Computes the dimensionless Gaussian-PM subtraction factor for distance r:
 * erfc(u) + (2/sqrt(pi)) * u * exp(-u^2), tapered smoothly to 0 at rCut.
 */
export function computeP3MResidualFactor(
  r: number,
  sigmaSoft: number,
  rCut: number
): number {
  if (r >= rCut) return 0;
  const u = r / Math.max(1e-9, Math.SQRT2 * sigmaSoft);
  const t = 1 / (1 + 0.3275911 * u);
  const poly =
    t *
    (0.254829592 +
      t *
        (-0.284496736 +
          t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const expNegU2 = Math.exp(-u * u);
  const residual = (poly + 1.128379167 * u) * expNegU2;
  const s = r / rCut;
  const taper = (1 - s * s) * (1 - s * s);
  return Math.max(0, residual * taper);
}

const P3M_LUT_SIZE = 512;
const P3M_RESID_LUT = (() => {
  const lut = new Float32Array(P3M_LUT_SIZE + 1);
  // Universal dimensionless ratio sigmaSoft / rCut = 0.65 / 2.0 = 0.325, indexed by q = (r / rCut)^2
  for (let k = 0; k <= P3M_LUT_SIZE; k++) {
    const s = Math.sqrt(k / P3M_LUT_SIZE);
    lut[k] = computeP3MResidualFactor(s, 0.325, 1.0);
  }
  return lut;
})();

export class ShortRangeP3M {
  private readonly head = new Int32Array(P3M_GRID_SIZE);
  private next = new Int32Array(0);
  private cellX = new Int8Array(0);
  private cellY = new Int8Array(0);
  private cellZ = new Int8Array(0);

  /**
   * Adds sub-grid short-range gravitational acceleration into `acc` for particles `0..n-1`
   * using a symmetric Newton's 3rd-law half-stencil (cellJ >= cellI) and precomputed residual LUT.
   */
  applyCorrection(
    pos: Float32Array,
    mass: Float32Array,
    acc: Float32Array,
    n: number,
    radiusPhys: number,
    gConst: number,
    skipZero = false,
    maxVisitPerCell = 48,
    softeningScale = 1.0,
    pmNx = 64
  ): void {
    if (this.next.length < n) {
      this.next = new Int32Array(n);
      this.cellX = new Int8Array(n);
      this.cellY = new Int8Array(n);
      this.cellZ = new Int8Array(n);
    }

    const halfX = 2.4 * radiusPhys;
    const halfY = 2.4 * radiusPhys;
    const halfZ = 1.6 * radiusPhys;
    const pmDx = (2 * halfX) / Math.max(16, pmNx);
    const rCut = 2.0 * pmDx;
    const rCutSq = rCut * rCut;
    const invRCutSqLut = P3M_LUT_SIZE / rCutSq;
    const epsSr = 0.08 * pmDx * Math.max(0.1, softeningScale);
    const epsSrSq = epsSr * epsSr;

    const invCellX = P3M_GRID_NX / (2 * halfX);
    const invCellY = P3M_GRID_NY / (2 * halfY);
    const invCellZ = P3M_GRID_NZ / (2 * halfZ);

    this.head.fill(-1);
    const head = this.head;
    const next = this.next;
    const cXArr = this.cellX;
    const cYArr = this.cellY;
    const cZArr = this.cellZ;

    for (let i = skipZero ? 1 : 0; i < n; i++) {
      const i3 = i * 3;
      const cx = Math.floor((pos[i3] + halfX) * invCellX);
      const cy = Math.floor((pos[i3 + 1] + halfY) * invCellY);
      const cz = Math.floor((pos[i3 + 2] + halfZ) * invCellZ);
      if (
        cx < 0 ||
        cx >= P3M_GRID_NX ||
        cy < 0 ||
        cy >= P3M_GRID_NY ||
        cz < 0 ||
        cz >= P3M_GRID_NZ
      ) {
        next[i] = -1;
        cXArr[i] = -1;
        continue;
      }
      cXArr[i] = cx;
      cYArr[i] = cy;
      cZArr[i] = cz;
      const cell = (cx * P3M_GRID_NY + cy) * P3M_GRID_NZ + cz;
      next[i] = head[cell];
      head[cell] = i;
    }

    const strideX = P3M_GRID_NY * P3M_GRID_NZ;
    const lut = P3M_RESID_LUT;

    for (let i = skipZero ? 1 : 0; i < n; i++) {
      const cx = cXArr[i];
      if (cx < 0) continue;
      const cy = cYArr[i];
      const cz = cZArr[i];
      const cellI = (cx * P3M_GRID_NY + cy) * P3M_GRID_NZ + cz;

      const i3 = i * 3;
      const px = pos[i3];
      const py = pos[i3 + 1];
      const pz = pos[i3 + 2];
      const mi = mass[i];

      const xLo = cx > 0 ? cx - 1 : 0;
      const xHi = cx < P3M_GRID_NX - 1 ? cx + 1 : P3M_GRID_NX - 1;
      const yLo = cy > 0 ? cy - 1 : 0;
      const yHi = cy < P3M_GRID_NY - 1 ? cy + 1 : P3M_GRID_NY - 1;
      const zLo = cz > 0 ? cz - 1 : 0;
      const zHi = cz < P3M_GRID_NZ - 1 ? cz + 1 : P3M_GRID_NZ - 1;

      let ax = 0;
      let ay = 0;
      let az = 0;

      for (let nxCell = xLo; nxCell <= xHi; nxCell++) {
        const xOff = nxCell * strideX;
        for (let nyCell = yLo; nyCell <= yHi; nyCell++) {
          const xyOff = xOff + nyCell * P3M_GRID_NZ;
          for (let nzCell = zLo; nzCell <= zHi; nzCell++) {
            const cellJ = xyOff + nzCell;
            if (cellJ < cellI) continue;
            let j = head[cellJ];
            if (j < 0) continue;
            let visited = 0;
            const minJ = cellJ === cellI ? i : -1;
            while (j > minJ && visited < maxVisitPerCell) {
              const j3 = j * 3;
              const dx = pos[j3] - px;
              const dy = pos[j3 + 1] - py;
              const dz = pos[j3 + 2] - pz;
              const r2 = dx * dx + dy * dy + dz * dz;
              if (r2 < rCutSq && r2 > 1e-18) {
                const resid = lut[(r2 * invRCutSqLut) | 0];
                if (resid > 0) {
                  const rSoft2 = r2 + epsSrSq;
                  const invR3 = (gConst * resid) / (rSoft2 * Math.sqrt(rSoft2));
                  const mj = mass[j];
                  const fx = dx * invR3;
                  const fy = dy * invR3;
                  const fz = dz * invR3;
                  ax += mj * fx;
                  ay += mj * fy;
                  az += mj * fz;
                  acc[j3] -= mi * fx;
                  acc[j3 + 1] -= mi * fy;
                  acc[j3 + 2] -= mi * fz;
                }
              }
              j = next[j];
              visited++;
            }
          }
        }
      }

      acc[i3] += ax;
      acc[i3 + 1] += ay;
      acc[i3 + 2] += az;
    }
  }
}

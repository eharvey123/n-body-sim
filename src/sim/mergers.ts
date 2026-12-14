import { LengthUnit } from '../types';

export const AU_PER_PC = 648000 / Math.PI; // ~206,264.806 AU per parsec
export const AU_PER_KPC = AU_PER_PC * 1000; // ~206,264,806.25 AU per kiloparsec
export const MERGE_RAD_MIN_KPC = 1 / AU_PER_KPC; // 1 AU in kpc
export const MERGE_RAD_MAX_KPC = 8.0; // 8 kpc
const LOG_MERGE_MIN = Math.log10(MERGE_RAD_MIN_KPC);
const LOG_MERGE_MAX = Math.log10(MERGE_RAD_MAX_KPC);

export function mergeRadiusToPhys(kpc: number, unit: LengthUnit): number {
  const clamped = Math.max(MERGE_RAD_MIN_KPC, Math.min(MERGE_RAD_MAX_KPC, kpc));
  if (unit === 'AU') return clamped * AU_PER_KPC;
  if (unit === 'pc') return clamped * 1000;
  return clamped;
}

export function mergeRadiusToSlider(kpc: number): number {
  const clamped = Math.max(MERGE_RAD_MIN_KPC, Math.min(MERGE_RAD_MAX_KPC, kpc));
  return Math.round(
    ((Math.log10(clamped) - LOG_MERGE_MIN) / (LOG_MERGE_MAX - LOG_MERGE_MIN)) *
      1000
  );
}

export function sliderToMergeRadius(val: number): number {
  const t = Math.max(0, Math.min(1, val / 1000));
  if (t <= 0) return MERGE_RAD_MIN_KPC;
  if (t >= 1) return MERGE_RAD_MAX_KPC;
  const raw = Math.pow(10, LOG_MERGE_MIN + t * (LOG_MERGE_MAX - LOG_MERGE_MIN));
  return Math.max(MERGE_RAD_MIN_KPC, Math.min(MERGE_RAD_MAX_KPC, raw));
}

export function formatMergeRadiusKpc(kpc: number): string {
  const clamped = Math.max(MERGE_RAD_MIN_KPC, Math.min(MERGE_RAD_MAX_KPC, kpc));
  if (clamped >= 0.1) {
    return `${clamped.toFixed(2)} kpc`;
  }
  const pc = clamped * 1000;
  if (pc >= 0.01) {
    if (pc < 1) return `${pc.toFixed(2)} pc`;
    return `${pc.toFixed(1)} pc`;
  }
  const au = clamped * AU_PER_KPC;
  if (au < 10) return `${au.toFixed(au < 1.05 ? 0 : 2)} AU`;
  if (au < 100) return `${au.toFixed(1)} AU`;
  return `${Math.round(au).toLocaleString()} AU`;
}

export interface MergerFlashEvent {
  x: number;
  y: number;
  z: number;
  isBH: boolean;
  scale: number;
}

export interface MergerResult {
  newCount: number;
  mergedPairs: number;
  /** oldToNew[oldIdx] -> new compacted survivor index (for all 0..oldCount-1). */
  oldToNew: Int32Array;
  flashes: MergerFlashEvent[];
}

/**
 * Resolves inelastic mergers between any bodies (stars and black holes) within `rMerge`.
 * Preserves total mass, linear momentum, center of mass, and Black Hole (`type === 3`) identity.
 * Uses direct pairwise detection for N <= 512 and an adaptive O(N) 3D spatial hash for larger N.
 */
export class MergerSolver {
  private parent = new Int32Array(0);
  private rootBH = new Uint8Array(0);
  private rootAbsorbed = new Uint8Array(0);
  private rootMass = new Float64Array(0);
  private rootPx = new Float64Array(0);
  private rootPy = new Float64Array(0);
  private rootPz = new Float64Array(0);
  private rootVx = new Float64Array(0);
  private rootVy = new Float64Array(0);
  private rootVz = new Float64Array(0);
  private oldToNew = new Int32Array(0);

  private readonly head = new Int32Array(64 * 64 * 32);
  private next = new Int32Array(0);
  private cellX = new Int16Array(0);
  private cellY = new Int16Array(0);
  private cellZ = new Int16Array(0);

  private ensureScratch(n: number): void {
    if (this.parent.length >= n) return;
    this.parent = new Int32Array(n);
    this.rootBH = new Uint8Array(n);
    this.rootAbsorbed = new Uint8Array(n);
    this.rootMass = new Float64Array(n);
    this.rootPx = new Float64Array(n);
    this.rootPy = new Float64Array(n);
    this.rootPz = new Float64Array(n);
    this.rootVx = new Float64Array(n);
    this.rootVy = new Float64Array(n);
    this.rootVz = new Float64Array(n);
    this.oldToNew = new Int32Array(n);
    this.next = new Int32Array(n);
    this.cellX = new Int16Array(n);
    this.cellY = new Int16Array(n);
    this.cellZ = new Int16Array(n);
  }

  private find(i: number): number {
    let p = i;
    while (this.parent[p] !== p) {
      p = this.parent[p];
    }
    let cur = i;
    while (cur !== p) {
      const nxt = this.parent[cur];
      this.parent[cur] = p;
      cur = nxt;
    }
    return p;
  }

  private union(
    i: number,
    j: number,
    mass: Float32Array,
    type: Uint8Array
  ): boolean {
    const ri = this.find(i);
    const rj = this.find(j);
    if (ri === rj) return false;

    const bhI = type[ri] === 3;
    const bhJ = type[rj] === 3;
    let keep = ri;
    let absorb = rj;
    if (bhJ && !bhI) {
      keep = rj;
      absorb = ri;
    } else if (bhI === bhJ) {
      if (mass[rj] > mass[ri] || (mass[rj] === mass[ri] && rj < ri)) {
        keep = rj;
        absorb = ri;
      }
    }
    this.parent[absorb] = keep;
    return true;
  }

  resolve(
    pos: Float32Array,
    vel: Float32Array,
    acc: Float32Array,
    mass: Float32Array,
    rho: Float32Array,
    type: Uint8Array,
    ignition: Float32Array,
    starburst: Float32Array,
    sizeFactor: Float32Array,
    count: number,
    radiusPhys: number,
    rMerge: number,
    totalBaryonMass: number,
    dtWindow = 0,
    bhHorizonFactor = 0
  ): MergerResult | null {
    if (count < 2 || (rMerge <= 0 && bhHorizonFactor <= 0)) return null;
    this.ensureScratch(count);

    for (let i = 0; i < count; i++) {
      this.parent[i] = i;
    }

    const rMergeSq = rMerge * rMerge;
    let unionCount = 0;

    if (count <= 1024) {
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const xi = pos[i3];
        const yi = pos[i3 + 1];
        const zi = pos[i3 + 2];
        const vxi = vel[i3];
        const vyi = vel[i3 + 1];
        const vzi = vel[i3 + 2];
        const mi = mass[i];
        const isBHi = type[i] === 3;
        for (let j = i + 1; j < count; j++) {
          const j3 = j * 3;
          const dx = pos[j3] - xi;
          const dy = pos[j3 + 1] - yi;
          const dz = pos[j3 + 2] - zi;
          let pairRSq = rMergeSq;
          if (bhHorizonFactor > 0 && (isBHi || type[j] === 3)) {
            const rs = bhHorizonFactor * (mi + mass[j]);
            if (rs > rMerge) pairRSq = rs * rs;
          }
          let hit = dx * dx + dy * dy + dz * dz <= pairRSq;
          if (!hit && dtWindow > 0) {
            const dvx = vel[j3] - vxi;
            const dvy = vel[j3 + 1] - vyi;
            const dvz = vel[j3 + 2] - vzi;
            const rv = dx * dvx + dy * dvy + dz * dvz;
            if (rv > 0) {
              const v2 = dvx * dvx + dvy * dvy + dvz * dvz;
              if (v2 > 1e-24) {
                const tau = Math.min(dtWindow, rv / v2);
                const r2 = dx * dx + dy * dy + dz * dz;
                hit = r2 - 2 * tau * rv + tau * tau * v2 <= pairRSq;
              }
            }
          }
          if (hit) {
            if (this.union(i, j, mass, type)) {
              unionCount++;
            }
          }
        }
      }
    } else {
      const halfX = 2.4 * radiusPhys;
      const halfY = 2.4 * radiusPhys;
      const halfZ = 1.6 * radiusPhys;
      const nx = Math.min(64, Math.max(4, Math.floor((2 * halfX) / rMerge)));
      const ny = Math.min(64, Math.max(4, Math.floor((2 * halfY) / rMerge)));
      const nz = Math.min(32, Math.max(4, Math.floor((2 * halfZ) / rMerge)));
      const totalCells = nx * ny * nz;
      const invCellX = nx / (2 * halfX);
      const invCellY = ny / (2 * halfY);
      const invCellZ = nz / (2 * halfZ);
      const strideX = ny * nz;

      this.head.fill(-1, 0, totalCells);
      const head = this.head;
      const next = this.next;
      const cXArr = this.cellX;
      const cYArr = this.cellY;
      const cZArr = this.cellZ;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const cx = ((pos[i3] + halfX) * invCellX) | 0;
        const cy = ((pos[i3 + 1] + halfY) * invCellY) | 0;
        const cz = ((pos[i3 + 2] + halfZ) * invCellZ) | 0;
        if (
          cx < 0 ||
          cx >= nx ||
          cy < 0 ||
          cy >= ny ||
          cz < 0 ||
          cz >= nz
        ) {
          next[i] = -1;
          cXArr[i] = -1;
          continue;
        }
        cXArr[i] = cx;
        cYArr[i] = cy;
        cZArr[i] = cz;
        const cell = (cx * ny + cy) * nz + cz;
        next[i] = head[cell];
        head[cell] = i;
      }

      for (let i = 0; i < count; i++) {
        const cx = cXArr[i];
        if (cx < 0) continue;
        const cy = cYArr[i];
        const cz = cZArr[i];
        const cellI = (cx * ny + cy) * nz + cz;

        const i3 = i * 3;
        const px = pos[i3];
        const py = pos[i3 + 1];
        const pz = pos[i3 + 2];
        const vxi = vel[i3];
        const vyi = vel[i3 + 1];
        const vzi = vel[i3 + 2];
        const mi = mass[i];
        const isBHi = type[i] === 3;

        const xLo = cx > 0 ? cx - 1 : 0;
        const xHi = cx < nx - 1 ? cx + 1 : nx - 1;
        const yLo = cy > 0 ? cy - 1 : 0;
        const yHi = cy < ny - 1 ? cy + 1 : ny - 1;
        const zLo = cz > 0 ? cz - 1 : 0;
        const zHi = cz < nz - 1 ? cz + 1 : nz - 1;

        for (let nxCell = xLo; nxCell <= xHi; nxCell++) {
          const xOff = nxCell * strideX;
          for (let nyCell = yLo; nyCell <= yHi; nyCell++) {
            const xyOff = xOff + nyCell * nz;
            for (let nzCell = zLo; nzCell <= zHi; nzCell++) {
              const cellJ = xyOff + nzCell;
              if (cellJ < cellI) continue;
              let j = head[cellJ];
              if (j < 0) continue;
              let guard = 0;
              if (cellJ === cellI) {
                while (j > i && guard < 16) {
                  const j3 = j * 3;
                  const dx = pos[j3] - px;
                  const dy = pos[j3 + 1] - py;
                  const dz = pos[j3 + 2] - pz;
                  const r2 = dx * dx + dy * dy + dz * dz;
                  let pairRSq = rMergeSq;
                  if (bhHorizonFactor > 0 && (isBHi || type[j] === 3)) {
                    const rs = bhHorizonFactor * (mi + mass[j]);
                    if (rs > rMerge) pairRSq = rs * rs;
                  }
                  let hit = r2 <= pairRSq;
                  if (!hit && dtWindow > 0) {
                    const dvx = vel[j3] - vxi;
                    const dvy = vel[j3 + 1] - vyi;
                    const dvz = vel[j3 + 2] - vzi;
                    const rv = dx * dvx + dy * dvy + dz * dvz;
                    if (rv > 0) {
                      const v2 = dvx * dvx + dvy * dvy + dvz * dvz;
                      if (v2 > 1e-24) {
                        const tau = Math.min(dtWindow, rv / v2);
                        hit = r2 - 2 * tau * rv + tau * tau * v2 <= pairRSq;
                      }
                    }
                  }
                  if (hit) {
                    if (this.union(i, j, mass, type)) {
                      unionCount++;
                    }
                  }
                  j = next[j];
                  guard++;
                }
              } else {
                while (j >= 0 && guard < 16) {
                  const j3 = j * 3;
                  const dx = pos[j3] - px;
                  const dy = pos[j3 + 1] - py;
                  const dz = pos[j3 + 2] - pz;
                  const r2 = dx * dx + dy * dy + dz * dz;
                  let pairRSq = rMergeSq;
                  if (bhHorizonFactor > 0 && (isBHi || type[j] === 3)) {
                    const rs = bhHorizonFactor * (mi + mass[j]);
                    if (rs > rMerge) pairRSq = rs * rs;
                  }
                  let hit = r2 <= pairRSq;
                  if (!hit && dtWindow > 0) {
                    const dvx = vel[j3] - vxi;
                    const dvy = vel[j3 + 1] - vyi;
                    const dvz = vel[j3 + 2] - vzi;
                    const rv = dx * dvx + dy * dvy + dz * dvz;
                    if (rv > 0) {
                      const v2 = dvx * dvx + dvy * dvy + dvz * dvz;
                      if (v2 > 1e-24) {
                        const tau = Math.min(dtWindow, rv / v2);
                        hit = r2 - 2 * tau * rv + tau * tau * v2 <= pairRSq;
                      }
                    }
                  }
                  if (hit) {
                    if (this.union(i, j, mass, type)) {
                      unionCount++;
                    }
                  }
                  j = next[j];
                  guard++;
                }
              }
            }
          }
        }
      }
    }

    if (unionCount === 0) return null;

    // Accumulate exact mass, CoM position, and linear momentum for each merger root
    for (let i = 0; i < count; i++) {
      this.rootMass[i] = 0;
      this.rootPx[i] = 0;
      this.rootPy[i] = 0;
      this.rootPz[i] = 0;
      this.rootVx[i] = 0;
      this.rootVy[i] = 0;
      this.rootVz[i] = 0;
      this.rootBH[i] = 0;
      this.rootAbsorbed[i] = 0;
    }

    for (let i = 0; i < count; i++) {
      const r = this.find(i);
      const i3 = i * 3;
      const m = mass[i];
      this.rootMass[r] += m;
      this.rootPx[r] += m * pos[i3];
      this.rootPy[r] += m * pos[i3 + 1];
      this.rootPz[r] += m * pos[i3 + 2];
      this.rootVx[r] += m * vel[i3];
      this.rootVy[r] += m * vel[i3 + 1];
      this.rootVz[r] += m * vel[i3 + 2];
      if (r !== i) {
        this.rootAbsorbed[r] = 1;
      }
      if (type[i] === 3) {
        this.rootBH[r] = 1;
      }
    }

    const avgMass = totalBaryonMass / Math.max(1, count - unionCount);
    const flashes: MergerFlashEvent[] = [];
    let write = 0;

    for (let i = 0; i < count; i++) {
      const r = this.find(i);
      if (r !== i) continue;

      const totM = Math.max(1e-18, this.rootMass[i]);
      const absorbedSomething = this.rootAbsorbed[i] === 1;
      const i3 = i * 3;
      const w3 = write * 3;

      pos[w3] = this.rootPx[i] / totM;
      pos[w3 + 1] = this.rootPy[i] / totM;
      pos[w3 + 2] = this.rootPz[i] / totM;
      vel[w3] = this.rootVx[i] / totM;
      vel[w3 + 1] = this.rootVy[i] / totM;
      vel[w3 + 2] = this.rootVz[i] / totM;
      acc[w3] = acc[i3];
      acc[w3 + 1] = acc[i3 + 1];
      acc[w3 + 2] = acc[i3 + 2];

      mass[write] = totM;
      rho[write] = rho[i];
      const isBH = this.rootBH[i] === 1 || type[i] === 3;
      type[write] = isBH ? 3 : absorbedSomething && totM > avgMass * 4 ? 1 : type[i];
      ignition[write] = absorbedSomething ? 1.0 : ignition[i];
      starburst[write] = absorbedSomething ? 1.0 : starburst[i];

      if (absorbedSomething) {
        const sizeScale = Math.pow(totM / Math.max(1e-18, avgMass), 0.32);
        sizeFactor[write] = isBH
          ? Math.min(6.4, Math.max(4.6, 2.4 * sizeScale))
          : Math.min(4.2, Math.max(sizeFactor[i], 1.45 * sizeScale));
        if (flashes.length < 48) {
          flashes.push({
            x: pos[w3],
            y: pos[w3 + 1],
            z: pos[w3 + 2],
            isBH,
            scale: Math.min(2.8, Math.max(0.9, Math.pow(totM / Math.max(1e-18, avgMass), 0.25))),
          });
        }
      } else {
        sizeFactor[write] = sizeFactor[i];
      }

      this.oldToNew[i] = write;
      write++;
    }

    for (let i = 0; i < count; i++) {
      const r = this.find(i);
      this.oldToNew[i] = this.oldToNew[r];
    }

    return {
      newCount: write,
      mergedPairs: count - write,
      oldToNew: this.oldToNew,
      flashes,
    };
  }
}

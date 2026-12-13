interface AxisPlan {
  n: number;
  swapPairs: Uint32Array;
  cosFwd: Float32Array;
  sinFwd: Float32Array;
  cosInv: Float32Array;
  sinInv: Float32Array;
}

function isPowerOfTwo(v: number): boolean {
  return v > 0 && (v & (v - 1)) === 0;
}

function createAxisPlan(n: number): AxisPlan {
  if (!isPowerOfTwo(n)) {
    throw new Error(`FFT3D dimension must be power of 2, got ${n}`);
  }
  const bits = Math.round(Math.log2(n));
  const pairs: number[] = [];
  for (let i = 0; i < n; i++) {
    let x = i;
    let r = 0;
    for (let b = 0; b < bits; b++) {
      r = (r << 1) | (x & 1);
      x >>= 1;
    }
    if (i < r) {
      pairs.push(i, r);
    }
  }
  const swapPairs = new Uint32Array(pairs);

  const half = n >> 1;
  const cosFwd = new Float32Array(half);
  const sinFwd = new Float32Array(half);
  const cosInv = new Float32Array(half);
  const sinInv = new Float32Array(half);

  for (let k = 0; k < half; k++) {
    const angle = (-2 * Math.PI * k) / n;
    cosFwd[k] = Math.cos(angle);
    sinFwd[k] = Math.sin(angle);
    cosInv[k] = cosFwd[k];
    sinInv[k] = -sinFwd[k];
  }

  return { n, swapPairs, cosFwd, sinFwd, cosInv, sinInv };
}

/**
 * Zero-allocation in-place 3D radix-2 Cooley-Tukey FFT on Float32Array buffers
 * using cache-contiguous slice sweeps along all three axes.
 * Layout: idx(x, y, z) = (x * ny + y) * nz + z
 */
export class FFT3D {
  readonly nx: number;
  readonly ny: number;
  readonly nz: number;
  readonly size: number;

  private readonly planX: AxisPlan;
  private readonly planY: AxisPlan;
  private readonly planZ: AxisPlan;

  constructor(nx: number, ny: number, nz: number) {
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.size = nx * ny * nz;

    this.planX = createAxisPlan(nx);
    this.planY = createAxisPlan(ny);
    this.planZ = createAxisPlan(nz);
  }

  private transformZAll(
    re: Float32Array,
    im: Float32Array,
    inverse: boolean
  ): void {
    const { n, swapPairs } = this.planZ;
    const cosTab = inverse ? this.planZ.cosInv : this.planZ.cosFwd;
    const sinTab = inverse ? this.planZ.sinInv : this.planZ.sinFwd;
    const numRows = this.nx * this.ny;
    const swapLen = swapPairs.length;

    for (let row = 0; row < numRows; row++) {
      const base = row * n;

      for (let p = 0; p < swapLen; p += 2) {
        const ai = base + swapPairs[p];
        const aj = base + swapPairs[p + 1];
        const tr = re[ai];
        const ti = im[ai];
        re[ai] = re[aj];
        im[ai] = im[aj];
        re[aj] = tr;
        im[aj] = ti;
      }

      // Stage size = 2 (wr = 1, wi = 0)
      if (n >= 2) {
        const end = base + n;
        for (let i0 = base; i0 < end; i0 += 2) {
          const i1 = i0 + 1;
          const r1 = re[i1];
          const im1 = im[i1];
          const r0 = re[i0];
          const im0 = im[i0];
          re[i0] = r0 + r1;
          im[i0] = im0 + im1;
          re[i1] = r0 - r1;
          im[i1] = im0 - im1;
        }
      }

      for (let size = 4; size <= n; size <<= 1) {
        const half = size >> 1;
        const step = (n / size) | 0;
        for (let start = 0; start < n; start += size) {
          let twIdx = 0;
          const sBase = base + start;
          for (let k = 0; k < half; k++) {
            const wr = cosTab[twIdx];
            const wi = sinTab[twIdx];
            twIdx += step;

            const i0 = sBase + k;
            const i1 = i0 + half;

            const r1 = re[i1];
            const im1 = im[i1];
            const tr = wr * r1 - wi * im1;
            const ti = wr * im1 + wi * r1;

            const r0 = re[i0];
            const im0 = im[i0];
            re[i0] = r0 + tr;
            im[i0] = im0 + ti;
            re[i1] = r0 - tr;
            im[i1] = im0 - ti;
          }
        }
      }
    }
  }

  private transformYAll(
    re: Float32Array,
    im: Float32Array,
    inverse: boolean
  ): void {
    const { nx, ny, nz } = this;
    const { swapPairs } = this.planY;
    const cosTab = inverse ? this.planY.cosInv : this.planY.cosFwd;
    const sinTab = inverse ? this.planY.sinInv : this.planY.sinFwd;
    const strideX = ny * nz;
    const swapLen = swapPairs.length;

    for (let x = 0; x < nx; x++) {
      const xBase = x * strideX;

      for (let p = 0; p < swapLen; p += 2) {
        const bi = xBase + swapPairs[p] * nz;
        const bj = xBase + swapPairs[p + 1] * nz;
        for (let z = 0; z < nz; z++) {
          const ai = bi + z;
          const aj = bj + z;
          const tr = re[ai];
          const ti = im[ai];
          re[ai] = re[aj];
          im[ai] = im[aj];
          re[aj] = tr;
          im[aj] = ti;
        }
      }

      if (ny >= 2) {
        for (let start = 0; start < ny; start += 2) {
          const b0 = xBase + start * nz;
          const b1 = b0 + nz;
          for (let z = 0; z < nz; z++) {
            const i0 = b0 + z;
            const i1 = b1 + z;
            const r1 = re[i1];
            const im1 = im[i1];
            const r0 = re[i0];
            const im0 = im[i0];
            re[i0] = r0 + r1;
            im[i0] = im0 + im1;
            re[i1] = r0 - r1;
            im[i1] = im0 - im1;
          }
        }
      }

      for (let size = 4; size <= ny; size <<= 1) {
        const half = size >> 1;
        const step = (ny / size) | 0;
        const halfNz = half * nz;
        for (let start = 0; start < ny; start += size) {
          let twIdx = 0;
          const sBase = xBase + start * nz;
          for (let k = 0; k < half; k++) {
            const wr = cosTab[twIdx];
            const wi = sinTab[twIdx];
            twIdx += step;

            const b0 = sBase + k * nz;
            const b1 = b0 + halfNz;
            for (let z = 0; z < nz; z++) {
              const i0 = b0 + z;
              const i1 = b1 + z;
              const r1 = re[i1];
              const im1 = im[i1];
              const tr = wr * r1 - wi * im1;
              const ti = wr * im1 + wi * r1;

              const r0 = re[i0];
              const im0 = im[i0];
              re[i0] = r0 + tr;
              im[i0] = im0 + ti;
              re[i1] = r0 - tr;
              im[i1] = im0 - ti;
            }
          }
        }
      }
    }
  }

  private transformXAll(
    re: Float32Array,
    im: Float32Array,
    inverse: boolean
  ): void {
    const { nx, ny, nz } = this;
    const { swapPairs } = this.planX;
    const cosTab = inverse ? this.planX.cosInv : this.planX.cosFwd;
    const sinTab = inverse ? this.planX.sinInv : this.planX.sinFwd;
    const strideX = ny * nz;
    const swapLen = swapPairs.length;

    for (let p = 0; p < swapLen; p += 2) {
      const bi = swapPairs[p] * strideX;
      const bj = swapPairs[p + 1] * strideX;
      for (let yz = 0; yz < strideX; yz++) {
        const ai = bi + yz;
        const aj = bj + yz;
        const tr = re[ai];
        const ti = im[ai];
        re[ai] = re[aj];
        im[ai] = im[aj];
        re[aj] = tr;
        im[aj] = ti;
      }
    }

    if (nx >= 2) {
      for (let start = 0; start < nx; start += 2) {
        const b0 = start * strideX;
        const b1 = b0 + strideX;
        for (let yz = 0; yz < strideX; yz++) {
          const i0 = b0 + yz;
          const i1 = b1 + yz;
          const r1 = re[i1];
          const im1 = im[i1];
          const r0 = re[i0];
          const im0 = im[i0];
          re[i0] = r0 + r1;
          im[i0] = im0 + im1;
          re[i1] = r0 - r1;
          im[i1] = im0 - im1;
        }
      }
    }

    for (let size = 4; size <= nx; size <<= 1) {
      const half = size >> 1;
      const step = (nx / size) | 0;
      const halfStride = half * strideX;
      for (let start = 0; start < nx; start += size) {
        let twIdx = 0;
        const sBase = start * strideX;
        for (let k = 0; k < half; k++) {
          const wr = cosTab[twIdx];
          const wi = sinTab[twIdx];
          twIdx += step;

          const b0 = sBase + k * strideX;
          const b1 = b0 + halfStride;
          for (let yz = 0; yz < strideX; yz++) {
            const i0 = b0 + yz;
            const i1 = b1 + yz;
            const r1 = re[i1];
            const im1 = im[i1];
            const tr = wr * r1 - wi * im1;
            const ti = wr * im1 + wi * r1;

            const r0 = re[i0];
            const im0 = im[i0];
            re[i0] = r0 + tr;
            im[i0] = im0 + ti;
            re[i1] = r0 - tr;
            im[i1] = im0 - ti;
          }
        }
      }
    }
  }

  private run(re: Float32Array, im: Float32Array, inverse: boolean): void {
    this.transformZAll(re, im, inverse);
    this.transformYAll(re, im, inverse);
    this.transformXAll(re, im, inverse);
  }

  forward(re: Float32Array, im: Float32Array): void {
    this.run(re, im, false);
  }

  inverse(re: Float32Array, im: Float32Array): void {
    this.run(re, im, true);
    const invN = 1 / this.size;
    for (let i = 0; i < this.size; i++) {
      re[i] *= invN;
      im[i] *= invN;
    }
  }
}

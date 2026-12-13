interface AxisPlan {
  n: number;
  bitRev: Uint32Array;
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
  const bitRev = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    let x = i;
    let r = 0;
    for (let b = 0; b < bits; b++) {
      r = (r << 1) | (x & 1);
      x >>= 1;
    }
    bitRev[i] = r;
  }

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

  return { n, bitRev, cosFwd, sinFwd, cosInv, sinInv };
}

/**
 * Zero-allocation in-place 3D radix-2 Cooley-Tukey FFT on Float32Array buffers.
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

  private transform1D(
    re: Float32Array,
    im: Float32Array,
    offset: number,
    stride: number,
    plan: AxisPlan,
    inverse: boolean
  ): void {
    const { n, bitRev } = plan;
    const cosTab = inverse ? plan.cosInv : plan.cosFwd;
    const sinTab = inverse ? plan.sinInv : plan.sinFwd;

    // Bit-reversal permutation
    for (let i = 0; i < n; i++) {
      const j = bitRev[i];
      if (i < j) {
        const ai = offset + i * stride;
        const aj = offset + j * stride;
        const tr = re[ai];
        const ti = im[ai];
        re[ai] = re[aj];
        im[ai] = im[aj];
        re[aj] = tr;
        im[aj] = ti;
      }
    }

    // Cooley-Tukey butterfly stages
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1;
      const step = n / size;
      for (let start = 0; start < n; start += size) {
        let twIdx = 0;
        for (let k = 0; k < half; k++) {
          const wr = cosTab[twIdx];
          const wi = sinTab[twIdx];
          twIdx += step;

          const i0 = offset + (start + k) * stride;
          const i1 = offset + (start + k + half) * stride;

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

  private run(re: Float32Array, im: Float32Array, inverse: boolean): void {
    const { nx, ny, nz } = this;

    // Z-axis transforms (stride = 1)
    for (let x = 0; x < nx; x++) {
      const xBase = x * ny * nz;
      for (let y = 0; y < ny; y++) {
        this.transform1D(re, im, xBase + y * nz, 1, this.planZ, inverse);
      }
    }

    // Y-axis transforms (stride = nz)
    for (let x = 0; x < nx; x++) {
      const xBase = x * ny * nz;
      for (let z = 0; z < nz; z++) {
        this.transform1D(re, im, xBase + z, nz, this.planY, inverse);
      }
    }

    // X-axis transforms (stride = ny * nz)
    const strideX = ny * nz;
    for (let y = 0; y < ny; y++) {
      const yBase = y * nz;
      for (let z = 0; z < nz; z++) {
        this.transform1D(re, im, yBase + z, strideX, this.planX, inverse);
      }
    }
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

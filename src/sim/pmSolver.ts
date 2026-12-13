import { FFT3D } from './fft3d';

/** Gravitational constant in kpc^3 / (10^10 M_sun * Myr^2) */
export const G_ASTRO = 0.044985;

/** Conversion factor: 1 kpc / Myr in km / s */
export const KPC_MYR_TO_KMS = 977.7922;

/**
 * 3D Particle-Mesh (PM) Poisson self-gravity solver using Cloud-in-Cell (CIC)
 * trilinear mass assignment and a softened Fourier-space Green's function.
 */
export class ParticleMeshSolver {
  readonly nx: number;
  readonly ny: number;
  readonly nz: number;
  readonly size: number;

  private readonly fft: FFT3D;
  private readonly re: Float32Array;
  private readonly im: Float32Array;
  private readonly rhoGrid: Float32Array;
  private readonly gxGrid: Float32Array;
  private readonly gyGrid: Float32Array;
  private readonly gzGrid: Float32Array;
  private readonly greenK: Float32Array;

  private halfX = 1;
  private halfY = 1;
  private halfZ = 1;
  private dx = 1;
  private dy = 1;
  private dz = 1;
  private gConst = G_ASTRO;

  constructor(nx = 64, ny = 64, nz = 32, cloudRadius = 32, gConst = G_ASTRO) {
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.size = nx * ny * nz;

    this.fft = new FFT3D(nx, ny, nz);
    this.re = new Float32Array(this.size);
    this.im = new Float32Array(this.size);
    this.rhoGrid = new Float32Array(this.size);
    this.gxGrid = new Float32Array(this.size);
    this.gyGrid = new Float32Array(this.size);
    this.gzGrid = new Float32Array(this.size);
    this.greenK = new Float32Array(this.size);

    this.configureBox(cloudRadius, gConst);
  }

  configureBox(cloudRadius: number, gConst = G_ASTRO): void {
    this.gConst = gConst;
    this.halfX = 2.4 * cloudRadius;
    this.halfY = 2.4 * cloudRadius;
    this.halfZ = 1.6 * cloudRadius;

    const lx = 2 * this.halfX;
    const ly = 2 * this.halfY;
    const lz = 2 * this.halfZ;

    this.dx = lx / this.nx;
    this.dy = ly / this.ny;
    this.dz = lz / this.nz;

    const cellVol = this.dx * this.dy * this.dz;
    const sigmaSoft = 0.65 * this.dx;
    const kSoft2 = (0.35 / this.halfX) ** 2;

    const { nx, ny, nz } = this;
    const dkx = (2 * Math.PI) / lx;
    const dky = (2 * Math.PI) / ly;
    const dkz = (2 * Math.PI) / lz;

    for (let i = 0; i < nx; i++) {
      const ix = i <= nx >> 1 ? i : i - nx;
      const kx = ix * dkx;
      const kx2 = kx * kx;
      for (let j = 0; j < ny; j++) {
        const iy = j <= ny >> 1 ? j : j - ny;
        const ky = iy * dky;
        const kxy2 = kx2 + ky * ky;
        const rowBase = (i * ny + j) * nz;
        for (let k = 0; k < nz; k++) {
          const iz = k <= nz >> 1 ? k : k - nz;
          const kz = iz * dkz;
          const k2 = kxy2 + kz * kz;
          const idx = rowBase + k;
          if (k2 === 0) {
            this.greenK[idx] = 0;
          } else {
            this.greenK[idx] =
              ((-4 * Math.PI * this.gConst) / cellVol) *
              Math.exp(-0.5 * k2 * sigmaSoft * sigmaSoft) /
              (k2 + kSoft2);
          }
        }
      }
    }
  }

  /**
   * Computes self-gravity accelerations and local gridded densities for all particles.
   * Writes into accOut (3*count) and rhoOut (count).
   */
  computeAccelerations(
    pos: Float32Array,
    mass: Float32Array,
    count: number,
    accOut: Float32Array,
    rhoOut: Float32Array,
    totalBaryonMass: number
  ): void {
    const {
      nx,
      ny,
      nz,
      re,
      im,
      rhoGrid,
      gxGrid,
      gyGrid,
      gzGrid,
      greenK,
      halfX,
      halfY,
      halfZ,
      dx,
      dy,
      dz,
    } = this;

    re.fill(0);
    im.fill(0);

    const invDx = 1 / dx;
    const invDy = 1 / dy;
    const invDz = 1 / dz;
    const strideX = ny * nz;

    // 1. Cloud-In-Cell (CIC) mass deposit onto grid
    for (let p = 0; p < count; p++) {
      const p3 = p * 3;
      const x = pos[p3];
      const y = pos[p3 + 1];
      const z = pos[p3 + 2];

      const gx = (x + halfX) * invDx;
      const gy = (y + halfY) * invDy;
      const gz = (z + halfZ) * invDz;

      if (
        gx < 0 ||
        gx >= nx - 1 ||
        gy < 0 ||
        gy >= ny - 1 ||
        gz < 0 ||
        gz >= nz - 1
      ) {
        continue;
      }

      const ix = gx | 0;
      const iy = gy | 0;
      const iz = gz | 0;
      const fx = gx - ix;
      const fy = gy - iy;
      const fz = gz - iz;
      const tx = 1 - fx;
      const ty = 1 - fy;
      const tz = 1 - fz;

      const m = mass[p];
      const base = (ix * ny + iy) * nz + iz;

      re[base] += m * tx * ty * tz;
      re[base + 1] += m * tx * ty * fz;
      re[base + nz] += m * tx * fy * tz;
      re[base + nz + 1] += m * tx * fy * fz;
      re[base + strideX] += m * fx * ty * tz;
      re[base + strideX + 1] += m * fx * ty * fz;
      re[base + strideX + nz] += m * fx * fy * tz;
      re[base + strideX + nz + 1] += m * fx * fy * fz;
    }

    // Save raw mass per cell for density lookup
    const invCellVol = invDx * invDy * invDz;
    for (let i = 0; i < this.size; i++) {
      rhoGrid[i] = re[i] * invCellVol;
    }

    // 2. Forward 3D FFT
    this.fft.forward(re, im);

    // 3. Poisson multiplication in k-space
    for (let i = 0; i < this.size; i++) {
      const g = greenK[i];
      re[i] *= g;
      im[i] *= g;
    }

    // 4. Inverse 3D FFT -> re now holds gravitational potential Phi
    this.fft.inverse(re, im);

    // 5. Centered finite-difference gravitational force field (-grad Phi)
    const inv2Dx = -0.5 * invDx;
    const inv2Dy = -0.5 * invDy;
    const inv2Dz = -0.5 * invDz;
    const nxMask = nx - 1;
    const nyMask = ny - 1;
    const nzMask = nz - 1;

    for (let i = 0; i < nx; i++) {
      const im1 = ((i - 1) & nxMask) * strideX;
      const ip1 = ((i + 1) & nxMask) * strideX;
      const i0 = i * strideX;
      for (let j = 0; j < ny; j++) {
        const jm1 = ((j - 1) & nyMask) * nz;
        const jp1 = ((j + 1) & nyMask) * nz;
        const j0 = j * nz;
        const row = i0 + j0;
        for (let k = 0; k < nz; k++) {
          const km1 = (k - 1) & nzMask;
          const kp1 = (k + 1) & nzMask;
          const idx = row + k;

          gxGrid[idx] = (re[ip1 + j0 + k] - re[im1 + j0 + k]) * inv2Dx;
          gyGrid[idx] = (re[i0 + jp1 + k] - re[i0 + jm1 + k]) * inv2Dy;
          gzGrid[idx] = (re[row + kp1] - re[row + km1]) * inv2Dz;
        }
      }
    }

    // 6. CIC gather of force & local density onto particles
    const epsOut2 = (0.15 * halfX) ** 2;
    const gmBaryon = this.gConst * totalBaryonMass;

    for (let p = 0; p < count; p++) {
      const p3 = p * 3;
      const x = pos[p3];
      const y = pos[p3 + 1];
      const z = pos[p3 + 2];

      const gx = (x + halfX) * invDx;
      const gy = (y + halfY) * invDy;
      const gz = (z + halfZ) * invDz;

      if (
        gx < 0 ||
        gx >= nx - 1 ||
        gy < 0 ||
        gy >= ny - 1 ||
        gz < 0 ||
        gz >= nz - 1
      ) {
        // Out-of-bounds monopole fallback
        const r2 = x * x + y * y + z * z + epsOut2;
        const invR3 = -gmBaryon / (r2 * Math.sqrt(r2));
        accOut[p3] = x * invR3;
        accOut[p3 + 1] = y * invR3;
        accOut[p3 + 2] = z * invR3;
        rhoOut[p] = 0;
        continue;
      }

      const ix = gx | 0;
      const iy = gy | 0;
      const iz = gz | 0;
      const fx = gx - ix;
      const fy = gy - iy;
      const fz = gz - iz;
      const tx = 1 - fx;
      const ty = 1 - fy;
      const tz = 1 - fz;

      const w000 = tx * ty * tz;
      const w001 = tx * ty * fz;
      const w010 = tx * fy * tz;
      const w011 = tx * fy * fz;
      const w100 = fx * ty * tz;
      const w101 = fx * ty * fz;
      const w110 = fx * fy * tz;
      const w111 = fx * fy * fz;

      const b = (ix * ny + iy) * nz + iz;
      const i000 = b;
      const i001 = b + 1;
      const i010 = b + nz;
      const i011 = b + nz + 1;
      const i100 = b + strideX;
      const i101 = b + strideX + 1;
      const i110 = b + strideX + nz;
      const i111 = b + strideX + nz + 1;

      accOut[p3] =
        gxGrid[i000] * w000 +
        gxGrid[i001] * w001 +
        gxGrid[i010] * w010 +
        gxGrid[i011] * w011 +
        gxGrid[i100] * w100 +
        gxGrid[i101] * w101 +
        gxGrid[i110] * w110 +
        gxGrid[i111] * w111;

      accOut[p3 + 1] =
        gyGrid[i000] * w000 +
        gyGrid[i001] * w001 +
        gyGrid[i010] * w010 +
        gyGrid[i011] * w011 +
        gyGrid[i100] * w100 +
        gyGrid[i101] * w101 +
        gyGrid[i110] * w110 +
        gyGrid[i111] * w111;

      accOut[p3 + 2] =
        gzGrid[i000] * w000 +
        gzGrid[i001] * w001 +
        gzGrid[i010] * w010 +
        gzGrid[i011] * w011 +
        gzGrid[i100] * w100 +
        gzGrid[i101] * w101 +
        gzGrid[i110] * w110 +
        gzGrid[i111] * w111;

      rhoOut[p] =
        rhoGrid[i000] * w000 +
        rhoGrid[i001] * w001 +
        rhoGrid[i010] * w010 +
        rhoGrid[i011] * w011 +
        rhoGrid[i100] * w100 +
        rhoGrid[i101] * w101 +
        rhoGrid[i110] * w110 +
        rhoGrid[i111] * w111;
    }
  }

  /**
   * Samples the most recently solved PM force grid and density at (x, y, z)
   * without re-running the 3D FFT, enabling fast local sub-cycling.
   */
  sampleForceAt(
    x: number,
    y: number,
    z: number,
    outAcc: Float32Array,
    totalBaryonMass: number
  ): number {
    const {
      nx,
      ny,
      nz,
      rhoGrid,
      gxGrid,
      gyGrid,
      gzGrid,
      halfX,
      halfY,
      halfZ,
      dx,
      dy,
      dz,
    } = this;

    const invDx = 1 / dx;
    const invDy = 1 / dy;
    const invDz = 1 / dz;
    const gx = (x + halfX) * invDx;
    const gy = (y + halfY) * invDy;
    const gz = (z + halfZ) * invDz;

    if (
      gx < 0 ||
      gx >= nx - 1 ||
      gy < 0 ||
      gy >= ny - 1 ||
      gz < 0 ||
      gz >= nz - 1
    ) {
      const epsOut2 = (0.15 * halfX) ** 2;
      const r2 = x * x + y * y + z * z + epsOut2;
      const invR3 = (-this.gConst * totalBaryonMass) / (r2 * Math.sqrt(r2));
      outAcc[0] = x * invR3;
      outAcc[1] = y * invR3;
      outAcc[2] = z * invR3;
      return 0;
    }

    const ix = gx | 0;
    const iy = gy | 0;
    const iz = gz | 0;
    const fx = gx - ix;
    const fy = gy - iy;
    const fz = gz - iz;
    const tx = 1 - fx;
    const ty = 1 - fy;
    const tz = 1 - fz;

    const w000 = tx * ty * tz;
    const w001 = tx * ty * fz;
    const w010 = tx * fy * tz;
    const w011 = tx * fy * fz;
    const w100 = fx * ty * tz;
    const w101 = fx * ty * fz;
    const w110 = fx * fy * tz;
    const w111 = fx * fy * fz;

    const strideX = ny * nz;
    const b = (ix * ny + iy) * nz + iz;
    const i000 = b;
    const i001 = b + 1;
    const i010 = b + nz;
    const i011 = b + nz + 1;
    const i100 = b + strideX;
    const i101 = b + strideX + 1;
    const i110 = b + strideX + nz;
    const i111 = b + strideX + nz + 1;

    outAcc[0] =
      gxGrid[i000] * w000 +
      gxGrid[i001] * w001 +
      gxGrid[i010] * w010 +
      gxGrid[i011] * w011 +
      gxGrid[i100] * w100 +
      gxGrid[i101] * w101 +
      gxGrid[i110] * w110 +
      gxGrid[i111] * w111;

    outAcc[1] =
      gyGrid[i000] * w000 +
      gyGrid[i001] * w001 +
      gyGrid[i010] * w010 +
      gyGrid[i011] * w011 +
      gyGrid[i100] * w100 +
      gyGrid[i101] * w101 +
      gyGrid[i110] * w110 +
      gyGrid[i111] * w111;

    outAcc[2] =
      gzGrid[i000] * w000 +
      gzGrid[i001] * w001 +
      gzGrid[i010] * w010 +
      gzGrid[i011] * w011 +
      gzGrid[i100] * w100 +
      gzGrid[i101] * w101 +
      gzGrid[i110] * w110 +
      gzGrid[i111] * w111;

    return (
      rhoGrid[i000] * w000 +
      rhoGrid[i001] * w001 +
      rhoGrid[i010] * w010 +
      rhoGrid[i011] * w011 +
      rhoGrid[i100] * w100 +
      rhoGrid[i101] * w101 +
      rhoGrid[i110] * w110 +
      rhoGrid[i111] * w111
    );
  }
}

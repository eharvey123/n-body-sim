import { FFT3D } from './fft3d';

/** Gravitational constant in kpc^3 / (10^10 M_sun * Myr^2) */
export const G_ASTRO = 0.044985;

/** Conversion factor: 1 kpc / Myr in km / s */
export const KPC_MYR_TO_KMS = 977.7922;

function erfApprox(x: number): number {
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    t *
    (0.254829592 +
      t *
        (-0.284496736 +
          t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const res = 1 - poly * Math.exp(-ax * ax);
  return x < 0 ? -res : res;
}

/**
 * Builds the FFT-domain real-space minimum-image Gaussian-softened Coulomb Green's
 * function -(G/r) * erf(r / (sqrt(2) * sigma)) on an (nx x ny x nz) mesh.
 * Eliminates infinite periodic image sums inside the galaxy region at zero per-step cost
 * and matches the P3M complementary erfc(u) short-range split cleanly.
 */
export function buildTruncatedGreenKernel(
  nx: number,
  ny: number,
  nz: number,
  cloudRadius: number,
  gConst = G_ASTRO,
  fft?: FFT3D,
  out?: Float32Array<ArrayBuffer>
): Float32Array<ArrayBuffer> {
  const halfX = 2.4 * cloudRadius;
  const halfY = 2.4 * cloudRadius;
  const halfZ = 1.6 * cloudRadius;
  const dx = (2 * halfX) / nx;
  const dy = (2 * halfY) / ny;
  const dz = (2 * halfZ) / nz;
  const sigmaSoft = 0.65 * dx;
  const invSqrt2Sigma = 1 / Math.max(1e-9, Math.SQRT2 * sigmaSoft);
  const phiZero = -gConst * Math.sqrt(2 / Math.PI) / Math.max(1e-9, sigmaSoft);

  const size = nx * ny * nz;
  const gRe = out ?? new Float32Array(size);
  const gIm = new Float32Array(size);

  for (let i = 0; i < nx; i++) {
    const ix = i <= nx >> 1 ? i : i - nx;
    const rx = ix * dx;
    const rx2 = rx * rx;
    for (let j = 0; j < ny; j++) {
      const iy = j <= ny >> 1 ? j : j - ny;
      const ry = iy * dy;
      const rxy2 = rx2 + ry * ry;
      const rowBase = (i * ny + j) * nz;
      for (let k = 0; k < nz; k++) {
        const iz = k <= nz >> 1 ? k : k - nz;
        const rz = iz * dz;
        const r2 = rxy2 + rz * rz;
        if (r2 === 0) {
          gRe[rowBase + k] = phiZero;
        } else {
          const r = Math.sqrt(r2);
          gRe[rowBase + k] = -(gConst / r) * erfApprox(r * invSqrt2Sigma);
        }
      }
    }
  }

  const transform = fft ?? new FFT3D(nx, ny, nz);
  transform.forward(gRe, gIm);
  gRe[0] = 0;
  return gRe;
}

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
  /** Interleaved [gx, gy, gz, rho] grid for single-cache-line CIC gather */
  private readonly fieldGrid: Float32Array;
  private readonly greenK: Float32Array;

  // Lazily allocated 2x zero-padded Hockney-Eastwood isolated FFT buffers (High-Fidelity Pipeline)
  private padFft: FFT3D | null = null;
  private padRe: Float32Array | null = null;
  private padIm: Float32Array | null = null;
  private padGreenK: Float32Array | null = null;
  private padKernelDirty = true;
  private logRhoGrid: Float32Array | null = null;
  private pressGrid: Float32Array | null = null;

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
    this.fieldGrid = new Float32Array(this.size * 4);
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
    this.padKernelDirty = true;

    buildTruncatedGreenKernel(
      this.nx,
      this.ny,
      this.nz,
      cloudRadius,
      this.gConst,
      this.fft,
      this.greenK as Float32Array<ArrayBuffer>
    );
  }

  private ensureIsolatedBuffers(): void {
    const px = this.nx * 2;
    const py = this.ny * 2;
    const pz = this.nz * 2;
    if (!this.padFft || !this.padRe || !this.padIm || !this.padGreenK) {
      const pSize = px * py * pz;
      this.padFft = new FFT3D(px, py, pz);
      this.padRe = new Float32Array(pSize);
      this.padIm = new Float32Array(pSize);
      this.padGreenK = new Float32Array(pSize);
      this.padKernelDirty = true;
    }

    if (this.padKernelDirty) {
      const dx = this.dx;
      const dy = this.dy;
      const dz = this.dz;
      const sigmaSoft = 0.65 * dx;
      const invSqrt2Sigma = 1 / Math.max(1e-9, Math.SQRT2 * sigmaSoft);
      const phiZero =
        (-this.gConst * Math.sqrt(2 / Math.PI)) / Math.max(1e-9, sigmaSoft);
      const gRe = this.padGreenK;
      const gIm = this.padIm;
      gIm.fill(0);

      for (let i = 0; i < px; i++) {
        const ix = i <= this.nx ? i : i - px;
        const rx = ix * dx;
        const rx2 = rx * rx;
        for (let j = 0; j < py; j++) {
          const iy = j <= this.ny ? j : j - py;
          const ry = iy * dy;
          const rxy2 = rx2 + ry * ry;
          const rowBase = (i * py + j) * pz;
          for (let k = 0; k < pz; k++) {
            const iz = k <= this.nz ? k : k - pz;
            const rz = iz * dz;
            const r2 = rxy2 + rz * rz;
            if (r2 === 0) {
              gRe[rowBase + k] = phiZero;
            } else {
              const r = Math.sqrt(r2);
              gRe[rowBase + k] = -(this.gConst / r) * erfApprox(r * invSqrt2Sigma);
            }
          }
        }
      }

      this.padFft.forward(gRe, gIm);
      this.padKernelDirty = false;
    }
  }

  /**
   * Computes self-gravity accelerations and local gridded densities for all particles.
   * When `isolatedZeroPadded` is true (High-Fidelity Pipeline), solves exact vacuum
   * boundary conditions via a 2x zero-padded Hockney-Eastwood 3D FFT (128x128x64).
   */
  computeAccelerations(
    pos: Float32Array,
    mass: Float32Array,
    count: number,
    accOut: Float32Array,
    rhoOut: Float32Array,
    totalBaryonMass: number,
    isolatedZeroPadded = false
  ): void {
    if (isolatedZeroPadded) {
      this.computeAccelerationsIsolated(
        pos,
        mass,
        count,
        accOut,
        rhoOut,
        totalBaryonMass
      );
      return;
    }
    const {
      nx,
      ny,
      nz,
      re,
      im,
      fieldGrid,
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
      fieldGrid[i * 4 + 3] = re[i] * invCellVol;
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

    // 5. 4th-order centered finite-difference gravitational force field (-grad Phi)
    const inv12Dx = -invDx / 12;
    const inv12Dy = -invDy / 12;
    const inv12Dz = -invDz / 12;
    const nxMask = nx - 1;
    const nyMask = ny - 1;
    const nzMask = nz - 1;

    for (let i = 0; i < nx; i++) {
      const im2 = ((i - 2) & nxMask) * strideX;
      const im1 = ((i - 1) & nxMask) * strideX;
      const ip1 = ((i + 1) & nxMask) * strideX;
      const ip2 = ((i + 2) & nxMask) * strideX;
      const i0 = i * strideX;
      for (let j = 0; j < ny; j++) {
        const jm2 = ((j - 2) & nyMask) * nz;
        const jm1 = ((j - 1) & nyMask) * nz;
        const jp1 = ((j + 1) & nyMask) * nz;
        const jp2 = ((j + 2) & nyMask) * nz;
        const j0 = j * nz;
        const row = i0 + j0;
        for (let k = 0; k < nz; k++) {
          const km2 = (k - 2) & nzMask;
          const km1 = (k - 1) & nzMask;
          const kp1 = (k + 1) & nzMask;
          const kp2 = (k + 2) & nzMask;
          const f4 = (row + k) << 2;

          fieldGrid[f4] =
            (-re[ip2 + j0 + k] +
              8 * re[ip1 + j0 + k] -
              8 * re[im1 + j0 + k] +
              re[im2 + j0 + k]) *
            inv12Dx;
          fieldGrid[f4 + 1] =
            (-re[i0 + jp2 + k] +
              8 * re[i0 + jp1 + k] -
              8 * re[i0 + jm1 + k] +
              re[i0 + jm2 + k]) *
            inv12Dy;
          fieldGrid[f4 + 2] =
            (-re[row + kp2] +
              8 * re[row + kp1] -
              8 * re[row + km1] +
              re[row + km2]) *
            inv12Dz;
        }
      }
    }

    // 6. CIC gather of force & local density onto particles
    const epsOut2 = (0.15 * halfX) ** 2;
    const gmBaryon = this.gConst * totalBaryonMass;
    const strideX4 = strideX << 2;
    const nz4 = nz << 2;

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

      const i000 = ((ix * ny + iy) * nz + iz) << 2;
      const i001 = i000 + 4;
      const i010 = i000 + nz4;
      const i011 = i010 + 4;
      const i100 = i000 + strideX4;
      const i101 = i100 + 4;
      const i110 = i100 + nz4;
      const i111 = i110 + 4;

      accOut[p3] =
        fieldGrid[i000] * w000 +
        fieldGrid[i001] * w001 +
        fieldGrid[i010] * w010 +
        fieldGrid[i011] * w011 +
        fieldGrid[i100] * w100 +
        fieldGrid[i101] * w101 +
        fieldGrid[i110] * w110 +
        fieldGrid[i111] * w111;

      accOut[p3 + 1] =
        fieldGrid[i000 + 1] * w000 +
        fieldGrid[i001 + 1] * w001 +
        fieldGrid[i010 + 1] * w010 +
        fieldGrid[i011 + 1] * w011 +
        fieldGrid[i100 + 1] * w100 +
        fieldGrid[i101 + 1] * w101 +
        fieldGrid[i110 + 1] * w110 +
        fieldGrid[i111 + 1] * w111;

      accOut[p3 + 2] =
        fieldGrid[i000 + 2] * w000 +
        fieldGrid[i001 + 2] * w001 +
        fieldGrid[i010 + 2] * w010 +
        fieldGrid[i011 + 2] * w011 +
        fieldGrid[i100 + 2] * w100 +
        fieldGrid[i101 + 2] * w101 +
        fieldGrid[i110 + 2] * w110 +
        fieldGrid[i111 + 2] * w111;

      rhoOut[p] =
        fieldGrid[i000 + 3] * w000 +
        fieldGrid[i001 + 3] * w001 +
        fieldGrid[i010 + 3] * w010 +
        fieldGrid[i011 + 3] * w011 +
        fieldGrid[i100 + 3] * w100 +
        fieldGrid[i101 + 3] * w101 +
        fieldGrid[i110 + 3] * w110 +
        fieldGrid[i111 + 3] * w111;
    }
  }

  /**
   * Exact vacuum boundary Hockney-Eastwood 2x zero-padded FFT Poisson solver.
   * Zero periodic mirror-image forces across the entire active (nx x ny x nz) box.
   */
  private computeAccelerationsIsolated(
    pos: Float32Array,
    mass: Float32Array,
    count: number,
    accOut: Float32Array,
    rhoOut: Float32Array,
    totalBaryonMass: number
  ): void {
    this.ensureIsolatedBuffers();
    const { nx, ny, nz, fieldGrid, halfX, halfY, halfZ, dx, dy, dz } = this;
    const px = nx * 2;
    const py = ny * 2;
    const pz = nz * 2;
    const pStrideX = py * pz;
    const pSize = px * py * pz;

    const padRe = this.padRe!;
    const padIm = this.padIm!;
    const padGreenK = this.padGreenK!;
    padRe.fill(0);
    padIm.fill(0);

    const invDx = 1 / dx;
    const invDy = 1 / dy;
    const invDz = 1 / dz;

    // 1. CIC deposit into active octant [0..nx-1] x [0..ny-1] x [0..nz-1]
    for (let p = 0; p < count; p++) {
      const p3 = p * 3;
      const gx = (pos[p3] + halfX) * invDx;
      const gy = (pos[p3 + 1] + halfY) * invDy;
      const gz = (pos[p3 + 2] + halfZ) * invDz;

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
      const base = (ix * py + iy) * pz + iz;
      padRe[base] += m * tx * ty * tz;
      padRe[base + 1] += m * tx * ty * fz;
      padRe[base + pz] += m * tx * fy * tz;
      padRe[base + pz + 1] += m * tx * fy * fz;
      padRe[base + pStrideX] += m * fx * ty * tz;
      padRe[base + pStrideX + 1] += m * fx * ty * fz;
      padRe[base + pStrideX + pz] += m * fx * fy * tz;
      padRe[base + pStrideX + pz + 1] += m * fx * fy * fz;
    }

    // Save cell density into active fieldGrid
    const invCellVol = invDx * invDy * invDz;
    const strideX = ny * nz;
    for (let i = 0; i < nx; i++) {
      const pX = i * pStrideX;
      const aX = i * strideX;
      for (let j = 0; j < ny; j++) {
        const pXY = pX + j * pz;
        const aXY = aX + j * nz;
        for (let k = 0; k < nz; k++) {
          fieldGrid[((aXY + k) << 2) + 3] = padRe[pXY + k] * invCellVol;
        }
      }
    }

    // 2. Forward 2x padded 3D FFT
    this.padFft!.forward(padRe, padIm);

    // 3. Exact isolated Green's function convolution in k-space
    for (let i = 0; i < pSize; i++) {
      const g = padGreenK[i];
      padRe[i] *= g;
      padIm[i] *= g;
    }

    // 4. Inverse 2x padded 3D FFT -> padRe holds exact isolated potential Phi
    this.padFft!.inverse(padRe, padIm);

    // 5. Non-wrapping 4th-order interior / 2nd-order boundary gradient (-grad Phi)
    const inv12Dx = -invDx / 12;
    const inv12Dy = -invDy / 12;
    const inv12Dz = -invDz / 12;
    const inv2Dx = -0.5 * invDx;
    const inv2Dy = -0.5 * invDy;
    const inv2Dz = -0.5 * invDz;

    for (let i = 0; i < nx; i++) {
      const pX = i * pStrideX;
      const aX = i * strideX;
      const interiorX = i >= 2 && i < nx - 2;
      const im1X = Math.max(0, i - 1) * pStrideX;
      const ip1X = Math.min(nx - 1, i + 1) * pStrideX;
      const xScaleEdge = i === 0 || i === nx - 1 ? -invDx : inv2Dx;
      for (let j = 0; j < ny; j++) {
        const pXY = pX + j * pz;
        const aXY = aX + j * nz;
        const interiorY = j >= 2 && j < ny - 2;
        const jm1Y = Math.max(0, j - 1) * pz;
        const jp1Y = Math.min(ny - 1, j + 1) * pz;
        const yScaleEdge = j === 0 || j === ny - 1 ? -invDy : inv2Dy;
        for (let k = 0; k < nz; k++) {
          const f4 = (aXY + k) << 2;
          const pk = pXY + k;

          if (interiorX) {
            fieldGrid[f4] =
              (-padRe[pk + 2 * pStrideX] +
                8 * padRe[pk + pStrideX] -
                8 * padRe[pk - pStrideX] +
                padRe[pk - 2 * pStrideX]) *
              inv12Dx;
          } else {
            fieldGrid[f4] =
              (padRe[ip1X + j * pz + k] - padRe[im1X + j * pz + k]) *
              xScaleEdge;
          }

          if (interiorY) {
            fieldGrid[f4 + 1] =
              (-padRe[pk + 2 * pz] +
                8 * padRe[pk + pz] -
                8 * padRe[pk - pz] +
                padRe[pk - 2 * pz]) *
              inv12Dy;
          } else {
            fieldGrid[f4 + 1] =
              (padRe[pX + jp1Y + k] - padRe[pX + jm1Y + k]) * yScaleEdge;
          }

          if (k >= 2 && k < nz - 2) {
            fieldGrid[f4 + 2] =
              (-padRe[pk + 2] +
                8 * padRe[pk + 1] -
                8 * padRe[pk - 1] +
                padRe[pk - 2]) *
              inv12Dz;
          } else {
            const km1 = Math.max(0, k - 1);
            const kp1 = Math.min(nz - 1, k + 1);
            const zScaleEdge = k === 0 || k === nz - 1 ? -invDz : inv2Dz;
            fieldGrid[f4 + 2] = (padRe[pXY + kp1] - padRe[pXY + km1]) * zScaleEdge;
          }
        }
      }
    }

    // 6. CIC gather onto particles (identical cache-local gather)
    const epsOut2 = (0.15 * halfX) ** 2;
    const gmBaryon = this.gConst * totalBaryonMass;
    const strideX4 = strideX << 2;
    const nz4 = nz << 2;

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

      const i000 = ((ix * ny + iy) * nz + iz) << 2;
      const i001 = i000 + 4;
      const i010 = i000 + nz4;
      const i011 = i010 + 4;
      const i100 = i000 + strideX4;
      const i101 = i100 + 4;
      const i110 = i100 + nz4;
      const i111 = i110 + 4;

      accOut[p3] =
        fieldGrid[i000] * w000 +
        fieldGrid[i001] * w001 +
        fieldGrid[i010] * w010 +
        fieldGrid[i011] * w011 +
        fieldGrid[i100] * w100 +
        fieldGrid[i101] * w101 +
        fieldGrid[i110] * w110 +
        fieldGrid[i111] * w111;

      accOut[p3 + 1] =
        fieldGrid[i000 + 1] * w000 +
        fieldGrid[i001 + 1] * w001 +
        fieldGrid[i010 + 1] * w010 +
        fieldGrid[i011 + 1] * w011 +
        fieldGrid[i100 + 1] * w100 +
        fieldGrid[i101 + 1] * w101 +
        fieldGrid[i110 + 1] * w110 +
        fieldGrid[i111 + 1] * w111;

      accOut[p3 + 2] =
        fieldGrid[i000 + 2] * w000 +
        fieldGrid[i001 + 2] * w001 +
        fieldGrid[i010 + 2] * w010 +
        fieldGrid[i011 + 2] * w011 +
        fieldGrid[i100 + 2] * w100 +
        fieldGrid[i101 + 2] * w101 +
        fieldGrid[i110 + 2] * w110 +
        fieldGrid[i111 + 2] * w111;

      rhoOut[p] =
        fieldGrid[i000 + 3] * w000 +
        fieldGrid[i001 + 3] * w001 +
        fieldGrid[i010 + 3] * w010 +
        fieldGrid[i011 + 3] * w011 +
        fieldGrid[i100 + 3] * w100 +
        fieldGrid[i101 + 3] * w101 +
        fieldGrid[i110 + 3] * w110 +
        fieldGrid[i111 + 3] * w111;
    }
  }

  /**
   * Adds an isothermal ISM hydrodynamic pressure-gradient acceleration
   * a_press = -c_s^2 * grad(ln(rho + rho_floor)) onto gas/disk particles (type === 0)
   * using the already-computed PM density field for Jeans pressure support.
   */
  applyGasPressure(
    pos: Float32Array,
    type: Uint8Array,
    accOut: Float32Array,
    count: number,
    soundSpeedSq: number,
    refRho: number
  ): void {
    if (soundSpeedSq <= 0 || count <= 0) return;
    const { nx, ny, nz, fieldGrid, halfX, halfY, halfZ, dx, dy, dz } = this;
    if (!this.logRhoGrid || !this.pressGrid) {
      this.logRhoGrid = new Float32Array(this.size);
      this.pressGrid = new Float32Array(this.size * 3);
    }
    const logRho = this.logRhoGrid;
    const pressGrid = this.pressGrid;
    const rhoFloor = Math.max(1e-12, 0.08 * refRho);

    for (let i = 0; i < this.size; i++) {
      logRho[i] = Math.log(fieldGrid[(i << 2) + 3] + rhoFloor);
    }

    const invDx = 1 / dx;
    const invDy = 1 / dy;
    const invDz = 1 / dz;
    const sx = -0.5 * soundSpeedSq * invDx;
    const sy = -0.5 * soundSpeedSq * invDy;
    const sz = -0.5 * soundSpeedSq * invDz;
    const strideX = ny * nz;

    for (let i = 0; i < nx; i++) {
      const im1 = Math.max(0, i - 1) * strideX;
      const ip1 = Math.min(nx - 1, i + 1) * strideX;
      const i0 = i * strideX;
      for (let j = 0; j < ny; j++) {
        const jm1 = Math.max(0, j - 1) * nz;
        const jp1 = Math.min(ny - 1, j + 1) * nz;
        const j0 = j * nz;
        const row = i0 + j0;
        for (let k = 0; k < nz; k++) {
          const km1 = Math.max(0, k - 1);
          const kp1 = Math.min(nz - 1, k + 1);
          const o3 = (row + k) * 3;
          pressGrid[o3] = (logRho[ip1 + j0 + k] - logRho[im1 + j0 + k]) * sx;
          pressGrid[o3 + 1] = (logRho[i0 + jp1 + k] - logRho[i0 + jm1 + k]) * sy;
          pressGrid[o3 + 2] = (logRho[row + kp1] - logRho[row + km1]) * sz;
        }
      }
    }

    const strideX3 = strideX * 3;
    const nz3 = nz * 3;
    for (let p = 0; p < count; p++) {
      if (type[p] !== 0) continue;
      const p3 = p * 3;
      const gx = (pos[p3] + halfX) * invDx;
      const gy = (pos[p3 + 1] + halfY) * invDy;
      const gz = (pos[p3 + 2] + halfZ) * invDz;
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

      const w000 = tx * ty * tz;
      const w001 = tx * ty * fz;
      const w010 = tx * fy * tz;
      const w011 = tx * fy * fz;
      const w100 = fx * ty * tz;
      const w101 = fx * ty * fz;
      const w110 = fx * fy * tz;
      const w111 = fx * fy * fz;

      const i000 = ((ix * ny + iy) * nz + iz) * 3;
      const i001 = i000 + 3;
      const i010 = i000 + nz3;
      const i011 = i010 + 3;
      const i100 = i000 + strideX3;
      const i101 = i100 + 3;
      const i110 = i100 + nz3;
      const i111 = i110 + 3;

      accOut[p3] +=
        pressGrid[i000] * w000 +
        pressGrid[i001] * w001 +
        pressGrid[i010] * w010 +
        pressGrid[i011] * w011 +
        pressGrid[i100] * w100 +
        pressGrid[i101] * w101 +
        pressGrid[i110] * w110 +
        pressGrid[i111] * w111;
      accOut[p3 + 1] +=
        pressGrid[i000 + 1] * w000 +
        pressGrid[i001 + 1] * w001 +
        pressGrid[i010 + 1] * w010 +
        pressGrid[i011 + 1] * w011 +
        pressGrid[i100 + 1] * w100 +
        pressGrid[i101 + 1] * w101 +
        pressGrid[i110 + 1] * w110 +
        pressGrid[i111 + 1] * w111;
      accOut[p3 + 2] +=
        pressGrid[i000 + 2] * w000 +
        pressGrid[i001 + 2] * w001 +
        pressGrid[i010 + 2] * w010 +
        pressGrid[i011 + 2] * w011 +
        pressGrid[i100 + 2] * w100 +
        pressGrid[i101 + 2] * w101 +
        pressGrid[i110 + 2] * w110 +
        pressGrid[i111 + 2] * w111;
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
      fieldGrid,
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

    const strideX4 = (ny * nz) << 2;
    const nz4 = nz << 2;
    const i000 = ((ix * ny + iy) * nz + iz) << 2;
    const i001 = i000 + 4;
    const i010 = i000 + nz4;
    const i011 = i010 + 4;
    const i100 = i000 + strideX4;
    const i101 = i100 + 4;
    const i110 = i100 + nz4;
    const i111 = i110 + 4;

    outAcc[0] =
      fieldGrid[i000] * w000 +
      fieldGrid[i001] * w001 +
      fieldGrid[i010] * w010 +
      fieldGrid[i011] * w011 +
      fieldGrid[i100] * w100 +
      fieldGrid[i101] * w101 +
      fieldGrid[i110] * w110 +
      fieldGrid[i111] * w111;

    outAcc[1] =
      fieldGrid[i000 + 1] * w000 +
      fieldGrid[i001 + 1] * w001 +
      fieldGrid[i010 + 1] * w010 +
      fieldGrid[i011 + 1] * w011 +
      fieldGrid[i100 + 1] * w100 +
      fieldGrid[i101 + 1] * w101 +
      fieldGrid[i110 + 1] * w110 +
      fieldGrid[i111 + 1] * w111;

    outAcc[2] =
      fieldGrid[i000 + 2] * w000 +
      fieldGrid[i001 + 2] * w001 +
      fieldGrid[i010 + 2] * w010 +
      fieldGrid[i011 + 2] * w011 +
      fieldGrid[i100 + 2] * w100 +
      fieldGrid[i101 + 2] * w101 +
      fieldGrid[i110 + 2] * w110 +
      fieldGrid[i111 + 2] * w111;

    return (
      fieldGrid[i000 + 3] * w000 +
      fieldGrid[i001 + 3] * w001 +
      fieldGrid[i010 + 3] * w010 +
      fieldGrid[i011 + 3] * w011 +
      fieldGrid[i100 + 3] * w100 +
      fieldGrid[i101 + 3] * w101 +
      fieldGrid[i110 + 3] * w110 +
      fieldGrid[i111 + 3] * w111
    );
  }
}

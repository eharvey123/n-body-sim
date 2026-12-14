/**
 * Post-Newtonian General Relativity (1PN + 1.5PN Kerr Spin + 2.5PN GW) pairwise dynamics.
 *
 * - 1PN (Einstein-Infeld-Hoffmann): conservative relativistic perihelion advance
 *   and velocity-dependent gravitomagnetic coupling.
 * - 1.5PN (Kerr Lense-Thirring frame-dragging): gravitomagnetic spin-orbit force
 *   a_LT = (2 G / (c^2 r^3)) * [ v_rel x S - 3 (S . n) (v_rel x n) ] with S = chi (G m_BH^2 / c) z_hat.
 *   Strictly energy-conserving (v_rel . a_LT = 0) and momentum-conserving (m1 a1 + m2 a2 = 0).
 * - 2.5PN (Damour-Deruelle / Blanchet harmonic gauge): dissipative gravitational-wave
 *   radiation reaction matching the Peters-Mathews (1963) orbital decay luminosity
 *   dE/dt = -(32/5) * G^4 * m1^2 * m2^2 * (m1 + m2) / (c^5 * r^5).
 *
 * All terms conserve total linear momentum (m1 * a1 + m2 * a2 = 0) and apply
 * perturbative strong-field clamping near the event horizon so integrators
 * stay numerically stable right down to horizon / ISCO capture.
 */

export const C_LIGHT_KMS = 299792.458;

export interface PostNewtonianPairOut {
  axI: number;
  ayI: number;
  azI: number;
  axJ: number;
  ayJ: number;
  azJ: number;
}

/**
 * Combined Schwarzschild event-horizon capture radius r_s = 2 G (m1 + m2) / c^2.
 */
export function schwarzschildRadius(
  m1: number,
  m2: number,
  G: number,
  invC2: number
): number {
  return 2 * G * (m1 + m2) * invC2;
}

/**
 * Kerr event-horizon outer radius r_+(chi) = (G M / c^2) * (1 + sqrt(1 - chi^2)).
 * Reduces to r_s = 2 G M / c^2 at chi = 0 and 0.5 r_s at extremal spin chi = 1.
 */
export function kerrHorizonFactor(chi: number): number {
  const a = Math.max(0, Math.min(0.9999, Math.abs(chi)));
  return 0.5 * (1 + Math.sqrt(Math.max(0, 1 - a * a)));
}

/**
 * Bardeen-Press-Teukolsky (1972) prograde Kerr ISCO radius divided by Schwarzschild r_s:
 * 3.0 * r_s (= 6 G M / c^2) at chi = 0 down to 0.5 * r_s (= G M / c^2) at chi = 1.
 */
export function kerrIscoOverRs(chi: number): number {
  const a = Math.max(0, Math.min(0.9999, Math.abs(chi)));
  const oneMinusA2 = Math.max(0, 1 - a * a);
  const z1 =
    1 +
    Math.cbrt(oneMinusA2) * (Math.cbrt(1 + a) + Math.cbrt(1 - a));
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  const rOverRg =
    3 + z2 - Math.sqrt(Math.max(0, (3 - z1) * (3 + z1 + 2 * z2)));
  return 0.5 * rOverRg;
}

/**
 * Returns the black-hole capture radius multiplier (CaptureRadius / r_s) for the chosen
 * mode ('horizon' vs 'isco') and dimensionless Kerr spin chi.
 */
export function bhCaptureMultiplierOverRs(
  mode: 'horizon' | 'isco',
  chi: number
): number {
  return mode === 'isco' ? kerrIscoOverRs(chi) : kerrHorizonFactor(chi);
}

/**
 * Evaluates symmetric 1PN, optional 1.5PN Kerr Lense-Thirring frame-dragging, and
 * optional 2.5PN GW radiation-reaction accelerations on bodies `i` and `j`,
 * writing results into `out` (zero allocation).
 *
 * @param dx x_j - x_i (vector from i to j)
 * @param dy y_j - y_i
 * @param dz z_j - z_i
 */
export function computePostNewtonianPairAccel(
  dx: number,
  dy: number,
  dz: number,
  r2: number,
  r: number,
  invR3: number,
  vxi: number,
  vyi: number,
  vzi: number,
  vxj: number,
  vyj: number,
  vzj: number,
  mi: number,
  mj: number,
  G: number,
  invC2: number,
  include25PN: boolean,
  out: PostNewtonianPairOut,
  bhSpin = 0,
  isBHi = false,
  isBHj = false
): void {
  const vi2 = vxi * vxi + vyi * vyi + vzi * vzi;
  const vj2 = vxj * vxj + vyj * vyj + vzj * vzj;
  const vivj = vxi * vxj + vyi * vyj + vzi * vzj;
  const dvx = vxi - vxj;
  const dvy = vyi - vyj;
  const dvz = vzi - vzj;

  // rx = x_i - x_j = -dx
  const rx = -dx;
  const ry = -dy;
  const rz = -dz;

  // --- 1PN EIH acceleration on i from j ---
  const rDotVj = (rx * vxj + ry * vyj + rz * vzj) / r;
  const radI =
    (4 * G * mj + 5 * G * mi) / r -
    vi2 -
    2 * vj2 +
    4 * vivj +
    1.5 * rDotVj * rDotVj;
  const velI =
    rx * (4 * vxi - 3 * vxj) +
    ry * (4 * vyi - 3 * vyj) +
    rz * (4 * vzi - 3 * vzj);
  const facI = mj * invR3 * invC2;
  let axI = facI * (radI * rx + velI * dvx);
  let ayI = facI * (radI * ry + velI * dvy);
  let azI = facI * (radI * rz + velI * dvz);

  // --- Symmetric 1PN EIH acceleration on j from i ---
  const rDotVi = (dx * vxi + dy * vyi + dz * vzi) / r;
  const radJ =
    (4 * G * mi + 5 * G * mj) / r -
    vj2 -
    2 * vi2 +
    4 * vivj +
    1.5 * rDotVi * rDotVi;
  const velJ =
    dx * (4 * vxj - 3 * vxi) +
    dy * (4 * vyj - 3 * vyi) +
    dz * (4 * vzj - 3 * vzi);
  const facJ = mi * invR3 * invC2;
  let axJ = facJ * (radJ * dx - velJ * dvx);
  let ayJ = facJ * (radJ * dy - velJ * dvy);
  let azJ = facJ * (radJ * dz - velJ * dvz);

  // --- 1.5PN Kerr Frame-Dragging (Lense-Thirring spin-orbit force along +z spin axis) ---
  // For a spinning black hole of mass m_BH with spin S = chi * (G * m_BH^2 / c) * z_hat:
  // a_LT = (2 G / (c^2 r^3)) * [ v_rel x S - 3 (S . n) (v_rel x n) ]
  // Applied with Newton's 3rd-law recoil on the spinning BH for exact linear momentum conservation.
  if (bhSpin > 1e-6 && (isBHi || isBHj) && mi > 0 && mj > 0) {
    const invC = Math.sqrt(invC2);
    const invC3 = invC2 * invC;
    const invR = 1 / r;
    const invR3Pure = invR / r2;
    const nx = rx * invR; // unit vector from j to i
    const ny = ry * invR;
    const nz = rz * invR;

    // Cross products for v_rel = v_i - v_j and z_hat = (0, 0, 1):
    // v_rel x z_hat = (dvy, -dvx, 0)
    // v_rel x n = (dvy*nz - dvz*ny, dvz*nx - dvx*nz, dvx*ny - dvy*nx)
    const vxnX = dvy * nz - dvz * ny;
    const vxnY = dvz * nx - dvx * nz;
    const vxnZ = dvx * ny - dvy * nx;
    const threeNz = 3 * nz;

    const ltDirX = dvy - threeNz * vxnX;
    const ltDirY = -dvx - threeNz * vxnY;
    const ltDirZ = -threeNz * vxnZ;

    // Note: swapping (i <-> j) flips BOTH n and v_rel, so (v_rel x n) is unchanged
    // and (n . z) * (v_rel x n) flips sign, while (v_rel x z) flips sign -> exact odd symmetry!
    if (isBHj) {
      // Spin S_j = chi * G * mj^2 / c -> prefactor on i is 2 * G^2 * chi * mj^2 / (c^3 * r^3)
      const facJSpin = 2 * G * G * bhSpin * mj * mj * invC3 * invR3Pure;
      const ltx = facJSpin * ltDirX;
      const lty = facJSpin * ltDirY;
      const ltz = facJSpin * ltDirZ;
      axI += ltx;
      ayI += lty;
      azI += ltz;
      const recoil = mi / mj;
      axJ -= recoil * ltx;
      ayJ -= recoil * lty;
      azJ -= recoil * ltz;
    }

    if (isBHi) {
      // Acceleration on j due to spinning BH i has (-ltDir), with recoil on i
      const facISpin = 2 * G * G * bhSpin * mi * mi * invC3 * invR3Pure;
      const ltx = -facISpin * ltDirX;
      const lty = -facISpin * ltDirY;
      const ltz = -facISpin * ltDirZ;
      axJ += ltx;
      ayJ += lty;
      azJ += ltz;
      const recoil = mj / mi;
      axI -= recoil * ltx;
      ayI -= recoil * lty;
      azI -= recoil * ltz;
    }
  }

  // --- 2.5PN Gravitational-Wave Radiation Reaction (harmonic gauge) ---
  // a_rel = (8/5) * (G^2 * M^2 * eta) / (c^5 * r^3) * [ rdot*(3*v^2 + 17/3*GM/r)*n - (v^2 + 3*GM/r)*v ]
  // Split as a_i = (mj / M) * a_rel, a_j = -(mi / M) * a_rel for exact linear momentum conservation.
  if (include25PN && mi > 0 && mj > 0) {
    const M = mi + mj;
    const vRel2 = dvx * dvx + dvy * dvy + dvz * dvz;
    const invR = 1 / r;
    const nx = rx * invR;
    const ny = ry * invR;
    const nz = rz * invR;
    const rDot = nx * dvx + ny * dvy + nz * dvz;
    const gmOverR = (G * M) * invR;
    const invC = Math.sqrt(invC2);
    const invC5 = invC2 * invC2 * invC;

    // Prefactor for a_rel: (8/5) * G^2 * mi * mj / (c^5 * r^3)
    const preRel = 1.6 * G * G * mi * mj * invC5 / (r2 * r);
    const cRad = rDot * (3 * vRel2 + (17 / 3) * gmOverR);
    const cVel = -(vRel2 + 3 * gmOverR);

    let arx = preRel * (cRad * nx + cVel * dvx);
    let ary = preRel * (cRad * ny + cVel * dvy);
    let arz = preRel * (cRad * nz + cVel * dvz);

    // Keep 2.5PN radiation reaction bounded in strong-field regime (< 25% of Newtonian relative accel)
    const arMag2 = arx * arx + ary * ary + arz * arz;
    const maxAr = 0.25 * ((G * M) / r2);
    if (arMag2 > maxAr * maxAr) {
      const sc = maxAr / Math.sqrt(arMag2);
      arx *= sc;
      ary *= sc;
      arz *= sc;
    }

    const invM = 1 / M;
    const wI = mj * invM;
    const wJ = mi * invM;
    axI += wI * arx;
    ayI += wI * ary;
    azI += wI * arz;
    axJ -= wJ * arx;
    ayJ -= wJ * ary;
    azJ -= wJ * arz;
  }

  // Perturbative strong-field clamp (< 40% of Newtonian pull) near Schwarzschild radius
  const aIMag2 = axI * axI + ayI * ayI + azI * azI;
  const maxAI = 0.4 * ((G * mj) / r2);
  if (aIMag2 > maxAI * maxAI) {
    const sc = maxAI / Math.sqrt(aIMag2);
    axI *= sc;
    ayI *= sc;
    azI *= sc;
  }

  const aJMag2 = axJ * axJ + ayJ * ayJ + azJ * azJ;
  const maxAJ = 0.4 * ((G * mi) / r2);
  if (aJMag2 > maxAJ * maxAJ) {
    const sc = maxAJ / Math.sqrt(aJMag2);
    axJ *= sc;
    ayJ *= sc;
    azJ *= sc;
  }

  out.axI = axI;
  out.ayI = ayI;
  out.azI = azI;
  out.axJ = axJ;
  out.ayJ = ayJ;
  out.azJ = azJ;
}

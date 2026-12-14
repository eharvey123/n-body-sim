/// <reference types="@webgpu/types" />

export const SIM_UNIFORMS_WGSL = /* wgsl */ `
struct SimUniforms {
  count: u32,
  isCentralDominant: u32,
  regimeKind: u32,
  trailHead: u32,

  trailTrackedCount: u32,
  sampleCount: u32,
  fftDir: f32,
  dt: f32,

  gConst: f32,
  radiusPhys: f32,
  totalBaryonMass: f32,
  halfX: f32,

  halfY: f32,
  halfZ: f32,
  invDx: f32,
  invDy: f32,

  invDz: f32,
  invCellVol: f32,
  fixedScale: f32,
  invFixedScale: f32,

  dmWeight: f32,
  darkMatterRatio: f32,
  coreAnchorWeight: f32,
  coolingWeight: f32,

  gasCooling: f32,
  timescaleRatio: f32,
  invRefRho: f32,
  epsDirectSq: f32,

  timeValue: f32,
  adaptiveEnabled: u32,
  vFloorSq: f32,
  solverIsPM: u32,

  selectedBodyIdx: u32,
  selectedCopySlot: u32,
  trailRingLen: u32,
  mergeRadius: f32,

  realTimeSec: f32,
  relativisticGR: u32,
  invC2: f32,
  haloCount: u32,

  halo0PosMass: vec4<f32>,
  halo0Params: vec4<f32>,
  halo1PosMass: vec4<f32>,
  halo1Params: vec4<f32>,

  hiFiParams0: vec4<f32>,
  hiFiParams1: vec4<f32>,
};

fn evalHalosForce(u: SimUniforms, p: vec3<f32>) -> vec3<f32> {
  var a = vec3<f32>(0.0);
  if (u.haloCount >= 1u) {
    let d0 = p - u.halo0PosMass.xyz;
    let r2 = dot(d0, d0);
    var f0 = 0.0;
    if (u.halo0PosMass.w > 0.0) {
      let r = sqrt(r2 + u.halo0Params.z * u.halo0Params.z);
      let den = r + u.halo0Params.y;
      f0 += -(u.gConst * u.halo0PosMass.w) / (den * den * r);
    }
    if (u.halo0Params.x > 0.0) {
      let rc2 = r2 + u.halo0Params.w * u.halo0Params.w;
      f0 += -(u.gConst * u.halo0Params.x) / (rc2 * sqrt(rc2));
    }
    a += d0 * f0;
  }
  if (u.haloCount >= 2u) {
    let d1 = p - u.halo1PosMass.xyz;
    let r2 = dot(d1, d1);
    var f1 = 0.0;
    if (u.halo1PosMass.w > 0.0) {
      let r = sqrt(r2 + u.halo1Params.z * u.halo1Params.z);
      let den = r + u.halo1Params.y;
      f1 += -(u.gConst * u.halo1PosMass.w) / (den * den * r);
    }
    if (u.halo1Params.x > 0.0) {
      let rc2 = r2 + u.halo1Params.w * u.halo1Params.w;
      f1 += -(u.gConst * u.halo1Params.x) / (rc2 * sqrt(rc2));
    }
    a += d1 * f1;
  }
  return a;
}
`;

export const VERLET_HALF_KICK_DRIFT_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> acc: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  let a = acc[i].xyz;
  var vr = velRho[i];
  var pm = posMass[i];
  if (pm.w <= 0.0) { return; }

  let vNew = vr.xyz + 0.5 * u.dt * a;
  let pNew = pm.xyz + u.dt * vNew;

  velRho[i] = vec4<f32>(vNew, vr.w);
  posMass[i] = vec4<f32>(pNew, pm.w);
}
`;

export const DIRECT_GRAVITY_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;

var<workgroup> tile: array<vec4<f32>, 128>;

@compute @workgroup_size(128)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lidVec: vec3<u32>
) {
  let i = gid.x;
  let lid = lidVec.x;
  let active = i < u.count;
  let myPos = select(vec3<f32>(0.0), posMass[i].xyz, active);

  var aSum = vec3<f32>(0.0);
  var rhoSum = 0.0;

  for (var base = 0u; base < u.count; base = base + 128u) {
    let jIdx = base + lid;
    tile[lid] = select(vec4<f32>(0.0), posMass[jIdx], jIdx < u.count);
    workgroupBarrier();

    if (active) {
      let tileLen = min(128u, u.count - base);
      for (var k = 0u; k < tileLen; k = k + 1u) {
        let other = tile[k];
        let d = other.xyz - myPos;
        let r2 = dot(d, d) + u.epsDirectSq;
        let invR = inverseSqrt(r2);
        let invR3 = u.gConst * invR * invR * invR;
        aSum += d * (other.w * invR3);
        if (base + k != i) {
          rhoSum += other.w / r2;
        }
      }
    }
    workgroupBarrier();
  }

  if (active) {
    if (u.haloCount > 0u) {
      aSum += evalHalosForce(u, myPos);
    }

    acc[i] = vec4<f32>(aSum, 0.0);
    let v = velRho[i].xyz;
    velRho[i] = vec4<f32>(v, rhoSum);
  }
}
`;

export const PM_CLEAR_GRID_WGSL = /* wgsl */ `
@group(0) @binding(0) var<storage, read_write> gridMassAtomic: array<atomic<u32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }
  atomicStore(&gridMassAtomic[idx], 0u);
}
`;

export const PM_DEPOSIT_CIC_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> gridMassAtomic: array<atomic<u32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  if (u.isCentralDominant != 0u && i == 0u) { return; }

  let pm = posMass[i];
  if (pm.w <= 0.0) { return; }
  let gx = (pm.x + u.halfX) * u.invDx;
  let gy = (pm.y + u.halfY) * u.invDy;
  let gz = (pm.z + u.halfZ) * u.invDz;

  if (gx < 0.0 || gx >= 63.0 || gy < 0.0 || gy >= 63.0 || gz < 0.0 || gz >= 31.0) {
    return;
  }

  let ix = u32(gx);
  let iy = u32(gy);
  let iz = u32(gz);
  let fx = gx - f32(ix);
  let fy = gy - f32(iy);
  let fz = gz - f32(iz);
  let tx = 1.0 - fx;
  let ty = 1.0 - fy;
  let tz = 1.0 - fz;

  let mFixed = pm.w * u.fixedScale;
  let base = (ix * 64u + iy) * 32u + iz;
  let strideX = 64u * 32u;

  let w000 = u32(round(mFixed * tx * ty * tz));
  let w001 = u32(round(mFixed * tx * ty * fz));
  let w010 = u32(round(mFixed * tx * fy * tz));
  let w011 = u32(round(mFixed * tx * fy * fz));
  let w100 = u32(round(mFixed * fx * ty * tz));
  let w101 = u32(round(mFixed * fx * ty * fz));
  let w110 = u32(round(mFixed * fx * fy * tz));
  let w111 = u32(round(mFixed * fx * fy * fz));

  if (w000 > 0u) { atomicAdd(&gridMassAtomic[base], w000); }
  if (w001 > 0u) { atomicAdd(&gridMassAtomic[base + 1u], w001); }
  if (w010 > 0u) { atomicAdd(&gridMassAtomic[base + 32u], w010); }
  if (w011 > 0u) { atomicAdd(&gridMassAtomic[base + 33u], w011); }
  if (w100 > 0u) { atomicAdd(&gridMassAtomic[base + strideX], w100); }
  if (w101 > 0u) { atomicAdd(&gridMassAtomic[base + strideX + 1u], w101); }
  if (w110 > 0u) { atomicAdd(&gridMassAtomic[base + strideX + 32u], w110); }
  if (w111 > 0u) { atomicAdd(&gridMassAtomic[base + strideX + 33u], w111); }
}
`;

export const PM_CONVERT_GRID_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> gridMassAtomic: array<u32>;
@group(0) @binding(2) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(3) var<storage, read_write> fftIm: array<f32>;
@group(0) @binding(4) var<storage, read_write> rhoGrid: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }

  let m = f32(gridMassAtomic[idx]) * u.invFixedScale;
  fftRe[idx] = m;
  fftIm[idx] = 0.0;
  rhoGrid[idx] = m * u.invCellVol;
}
`;

export const PM_FFT_Z_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(2) var<storage, read_write> fftIm: array<f32>;

var<workgroup> sRe: array<f32, 32>;
var<workgroup> sIm: array<f32, 32>;

@compute @workgroup_size(32)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let x = wid.x;
  let y = wid.y;
  let z = lid.x;
  let gIdx = (x * 64u + y) * 32u + z;

  let rev = reverseBits(z) >> 27u;
  sRe[rev] = fftRe[gIdx];
  sIm[rev] = fftIm[gIdx];
  workgroupBarrier();

  for (var stage = 0u; stage < 5u; stage = stage + 1u) {
    let half = 1u << stage;
    let size = half << 1u;
    let posInBlock = z & (size - 1u);
    let blockStart = z - posInBlock;
    let isUpper = posInBlock >= half;
    let k = select(posInBlock, posInBlock - half, isUpper);
    let i0 = blockStart + k;
    let i1 = i0 + half;

    let angle = u.fftDir * 6.28318530718 * f32(k) / f32(size);
    let wr = cos(angle);
    let wi = sin(angle);

    let r0 = sRe[i0];
    let im0 = sIm[i0];
    let r1 = sRe[i1];
    let im1 = sIm[i1];

    let tr = wr * r1 - wi * im1;
    let ti = wr * im1 + wi * r1;

    let newRe = select(r0 + tr, r0 - tr, isUpper);
    let newIm = select(im0 + ti, im0 - ti, isUpper);
    workgroupBarrier();

    sRe[z] = newRe;
    sIm[z] = newIm;
    workgroupBarrier();
  }

  let scale = select(1.0, 1.0 / 32.0, u.fftDir > 0.0);
  fftRe[gIdx] = sRe[z] * scale;
  fftIm[gIdx] = sIm[z] * scale;
}
`;

export const PM_FFT_Y_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(2) var<storage, read_write> fftIm: array<f32>;

var<workgroup> sRe: array<f32, 64>;
var<workgroup> sIm: array<f32, 64>;

@compute @workgroup_size(64)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let x = wid.x;
  let z = wid.y;
  let y = lid.x;
  let gIdx = (x * 64u + y) * 32u + z;

  let rev = reverseBits(y) >> 26u;
  sRe[rev] = fftRe[gIdx];
  sIm[rev] = fftIm[gIdx];
  workgroupBarrier();

  for (var stage = 0u; stage < 6u; stage = stage + 1u) {
    let half = 1u << stage;
    let size = half << 1u;
    let posInBlock = y & (size - 1u);
    let blockStart = y - posInBlock;
    let isUpper = posInBlock >= half;
    let k = select(posInBlock, posInBlock - half, isUpper);
    let i0 = blockStart + k;
    let i1 = i0 + half;

    let angle = u.fftDir * 6.28318530718 * f32(k) / f32(size);
    let wr = cos(angle);
    let wi = sin(angle);

    let r0 = sRe[i0];
    let im0 = sIm[i0];
    let r1 = sRe[i1];
    let im1 = sIm[i1];

    let tr = wr * r1 - wi * im1;
    let ti = wr * im1 + wi * r1;

    let newRe = select(r0 + tr, r0 - tr, isUpper);
    let newIm = select(im0 + ti, im0 - ti, isUpper);
    workgroupBarrier();

    sRe[y] = newRe;
    sIm[y] = newIm;
    workgroupBarrier();
  }

  let scale = select(1.0, 1.0 / 64.0, u.fftDir > 0.0);
  fftRe[gIdx] = sRe[y] * scale;
  fftIm[gIdx] = sIm[y] * scale;
}
`;

export const PM_FFT_X_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(2) var<storage, read_write> fftIm: array<f32>;

var<workgroup> sRe: array<f32, 64>;
var<workgroup> sIm: array<f32, 64>;

@compute @workgroup_size(64)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let y = wid.x;
  let z = wid.y;
  let x = lid.x;
  let gIdx = (x * 64u + y) * 32u + z;

  let rev = reverseBits(x) >> 26u;
  sRe[rev] = fftRe[gIdx];
  sIm[rev] = fftIm[gIdx];
  workgroupBarrier();

  for (var stage = 0u; stage < 6u; stage = stage + 1u) {
    let half = 1u << stage;
    let size = half << 1u;
    let posInBlock = x & (size - 1u);
    let blockStart = x - posInBlock;
    let isUpper = posInBlock >= half;
    let k = select(posInBlock, posInBlock - half, isUpper);
    let i0 = blockStart + k;
    let i1 = i0 + half;

    let angle = u.fftDir * 6.28318530718 * f32(k) / f32(size);
    let wr = cos(angle);
    let wi = sin(angle);

    let r0 = sRe[i0];
    let im0 = sIm[i0];
    let r1 = sRe[i1];
    let im1 = sIm[i1];

    let tr = wr * r1 - wi * im1;
    let ti = wr * im1 + wi * r1;

    let newRe = select(r0 + tr, r0 - tr, isUpper);
    let newIm = select(im0 + ti, im0 - ti, isUpper);
    workgroupBarrier();

    sRe[x] = newRe;
    sIm[x] = newIm;
    workgroupBarrier();
  }

  let scale = select(1.0, 1.0 / 64.0, u.fftDir > 0.0);
  fftRe[gIdx] = sRe[x] * scale;
  fftIm[gIdx] = sIm[x] * scale;
}
`;

export const PM_POISSON_MUL_WGSL = /* wgsl */ `
@group(0) @binding(0) var<storage, read_write> fftRe: array<f32>;
@group(0) @binding(1) var<storage, read_write> fftIm: array<f32>;
@group(0) @binding(2) var<storage, read> greenK: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }
  let g = greenK[idx];
  fftRe[idx] *= g;
  fftIm[idx] *= g;
}
`;

export const PM_GRAD_FORCE_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> phi: array<f32>;
@group(0) @binding(2) var<storage, read> rhoGrid: array<f32>;
@group(0) @binding(3) var<storage, read_write> forceGrid: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }

  let iz = idx & 31u;
  let iy = (idx >> 5u) & 63u;
  let ix = idx >> 11u;

  let xm2 = (ix - 2u) & 63u;
  let xm1 = (ix - 1u) & 63u;
  let xp1 = (ix + 1u) & 63u;
  let xp2 = (ix + 2u) & 63u;
  let ym2 = (iy - 2u) & 63u;
  let ym1 = (iy - 1u) & 63u;
  let yp1 = (iy + 1u) & 63u;
  let yp2 = (iy + 2u) & 63u;
  let zm2 = (iz - 2u) & 31u;
  let zm1 = (iz - 1u) & 31u;
  let zp1 = (iz + 1u) & 31u;
  let zp2 = (iz + 2u) & 31u;

  let rowX0 = ix * 2048u;
  let rowY0 = iy * 32u;

  let fx =
    (-phi[xp2 * 2048u + rowY0 + iz] +
      8.0 * phi[xp1 * 2048u + rowY0 + iz] -
      8.0 * phi[xm1 * 2048u + rowY0 + iz] +
      phi[xm2 * 2048u + rowY0 + iz]) *
    (-u.invDx / 12.0);
  let fy =
    (-phi[rowX0 + yp2 * 32u + iz] +
      8.0 * phi[rowX0 + yp1 * 32u + iz] -
      8.0 * phi[rowX0 + ym1 * 32u + iz] +
      phi[rowX0 + ym2 * 32u + iz]) *
    (-u.invDy / 12.0);
  let fz =
    (-phi[rowX0 + rowY0 + zp2] +
      8.0 * phi[rowX0 + rowY0 + zp1] -
      8.0 * phi[rowX0 + rowY0 + zm1] +
      phi[rowX0 + rowY0 + zm2]) *
    (-u.invDz / 12.0);

  forceGrid[idx] = vec4<f32>(fx, fy, fz, rhoGrid[idx]);
}
`;

export const PM_GATHER_FORCE_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> forceGrid: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  if (u.isCentralDominant != 0u && i == 0u) {
    acc[0] = vec4<f32>(0.0);
    return;
  }

  let pm = posMass[i];
  let p = pm.xyz;
  let gx = (p.x + u.halfX) * u.invDx;
  let gy = (p.y + u.halfY) * u.invDy;
  let gz = (p.z + u.halfZ) * u.invDz;

  var aOut = vec3<f32>(0.0);
  var rhoOut = 0.0;

  if (gx < 0.0 || gx >= 63.0 || gy < 0.0 || gy >= 63.0 || gz < 0.0 || gz >= 31.0) {
    let epsOut = 0.15 * u.halfX;
    let r2 = dot(p, p) + epsOut * epsOut;
    let mBg = select(u.totalBaryonMass, max(1e-12, u.totalBaryonMass - posMass[0].w), u.isCentralDominant != 0u);
    let invR3 = -u.gConst * mBg / (r2 * sqrt(r2));
    aOut = p * invR3;
  } else {
    let ix = u32(gx);
    let iy = u32(gy);
    let iz = u32(gz);
    let fx = gx - f32(ix);
    let fy = gy - f32(iy);
    let fz = gz - f32(iz);
    let tx = 1.0 - fx;
    let ty = 1.0 - fy;
    let tz = 1.0 - fz;

    let b = (ix * 64u + iy) * 32u + iz;
    let sx = 2048u;

    let g000 = forceGrid[b];
    let g001 = forceGrid[b + 1u];
    let g010 = forceGrid[b + 32u];
    let g011 = forceGrid[b + 33u];
    let g100 = forceGrid[b + sx];
    let g101 = forceGrid[b + sx + 1u];
    let g110 = forceGrid[b + sx + 32u];
    let g111 = forceGrid[b + sx + 33u];

    let gathered =
      g000 * (tx * ty * tz) +
      g001 * (tx * ty * fz) +
      g010 * (tx * fy * tz) +
      g011 * (tx * fy * fz) +
      g100 * (fx * ty * tz) +
      g101 * (fx * ty * fz) +
      g110 * (fx * fy * tz) +
      g111 * (fx * fy * fz);

    aOut = gathered.xyz;
    rhoOut = gathered.w;
  }

  // Exact central-dominant body 0 attraction
  if (u.isCentralDominant != 0u) {
    let c0 = posMass[0];
    let d = c0.xyz - p;
    let epsC = 0.03 * u.radiusPhys * max(0.1, u.hiFiParams0.x);
    let r2 = dot(d, d) + epsC * epsC;
    let invR3 = u.gConst * c0.w / (r2 * sqrt(r2));
    aOut += d * invR3;
  }

  // Live movable Hernquist DM halos + core anchors
  if (u.haloCount > 0u) {
    aOut += evalHalosForce(u, p);
  }

  acc[i] = vec4<f32>(aOut, 0.0);
  let v = velRho[i].xyz;
  velRho[i] = vec4<f32>(v, rhoOut);
}
`;

export const VERLET_SECOND_KICK_COOL_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> meta: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> forceGrid: array<vec4<f32>>;

fn computeTurningKappa(v: vec3<f32>, a: vec3<f32>, dt: f32, vFloorSq: f32) -> f32 {
  let v2 = dot(v, v) + vFloorSq;
  let c = cross(v, a);
  let turnRate = max(length(c) / v2, 0.35 * length(a) / sqrt(v2));
  return turnRate * dt;
}

fn evalLocalPM(p: vec3<f32>, c0PosMass: vec4<f32>) -> vec4<f32> {
  let gx = (p.x + u.halfX) * u.invDx;
  let gy = (p.y + u.halfY) * u.invDy;
  let gz = (p.z + u.halfZ) * u.invDz;

  var aOut = vec3<f32>(0.0);
  var rhoOut = 0.0;

  if (gx < 0.0 || gx >= 63.0 || gy < 0.0 || gy >= 63.0 || gz < 0.0 || gz >= 31.0) {
    let epsOut = 0.15 * u.halfX;
    let r2 = dot(p, p) + epsOut * epsOut;
    let mBg = select(u.totalBaryonMass, max(1e-12, u.totalBaryonMass - c0PosMass.w), u.isCentralDominant != 0u);
    let invR3 = -u.gConst * mBg / (r2 * sqrt(r2));
    aOut = p * invR3;
  } else {
    let ix = u32(gx);
    let iy = u32(gy);
    let iz = u32(gz);
    let fx = gx - f32(ix);
    let fy = gy - f32(iy);
    let fz = gz - f32(iz);
    let tx = 1.0 - fx;
    let ty = 1.0 - fy;
    let tz = 1.0 - fz;

    let b = (ix * 64u + iy) * 32u + iz;
    let sx = 2048u;

    let gathered =
      forceGrid[b] * (tx * ty * tz) +
      forceGrid[b + 1u] * (tx * ty * fz) +
      forceGrid[b + 32u] * (tx * fy * tz) +
      forceGrid[b + 33u] * (tx * fy * fz) +
      forceGrid[b + sx] * (fx * ty * tz) +
      forceGrid[b + sx + 1u] * (fx * ty * fz) +
      forceGrid[b + sx + 32u] * (fx * fy * tz) +
      forceGrid[b + sx + 33u] * (fx * fy * fz);

    aOut = gathered.xyz;
    rhoOut = gathered.w;
  }

  if (u.isCentralDominant != 0u) {
    let d = c0PosMass.xyz - p;
    let epsC = 0.03 * u.radiusPhys * max(0.1, u.hiFiParams0.x);
    let r2 = dot(d, d) + epsC * epsC;
    let invR3 = u.gConst * c0PosMass.w / (r2 * sqrt(r2));
    aOut += d * invR3;
  }

  if (u.haloCount > 0u) {
    aOut += evalHalosForce(u, p);
  }

  return vec4<f32>(aOut, rhoOut);
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  var pm = posMass[i];
  if (pm.w <= 0.0) { return; }
  var a = acc[i].xyz;
  var vr = velRho[i];
  var v = vr.xyz + 0.5 * u.dt * a;
  var rho = vr.w;
  var m = meta[i];

  if (u.isCentralDominant != 0u && i == 0u) {
    velRho[0] = vec4<f32>(v, rho);
    return;
  }

  let hiFi = (u.relativisticGR & 2u) != 0u;
  let grOn = (u.relativisticGR & 1u) != 0u;
  let ismPressOn = (u.relativisticGR & 8u) != 0u;

  if (u.adaptiveEnabled != 0u && u.solverIsPM != 0u) {
    let kappa = computeTurningKappa(v, a, u.dt, u.vFloorSq);
    let pmThresh = select(0.12, clamp(u.hiFiParams0.y * 3.2, 0.02, 0.24), hiFi);
    let pmMaxSub = select(8u, 12u, hiFi);
    if (kappa > pmThresh) {
      let k = clamp(u32(ceil(kappa / pmThresh)), 2u, pmMaxSub);
      let c0PosMass = posMass[0];
      let vHalf = v - 0.5 * u.dt * a;
      var pSub = pm.xyz - u.dt * vHalf;
      var fRes = evalLocalPM(pSub, c0PosMass);
      var aSub = fRes.xyz;
      var vSub = vHalf - 0.5 * u.dt * aSub;
      let subDt = u.dt / f32(k);
      let halfSub = 0.5 * subDt;

      for (var s = 0u; s < k; s = s + 1u) {
        vSub += halfSub * aSub;
        pSub += subDt * vSub;
        fRes = evalLocalPM(pSub, c0PosMass);
        aSub = fRes.xyz;
        vSub += halfSub * aSub;
      }

      pm = vec4<f32>(pSub, pm.w);
      posMass[i] = pm;
      acc[i] = vec4<f32>(aSub, 0.0);
      v = vSub;
      rho = fRes.w;
    }
  }

  let coolingActive = u.coolingWeight > 0.0 && u.gasCooling > 0.001;
  if (coolingActive || u.regimeKind != 0u) {
    let p = pm.xyz;
    let pType = u32(round(m.x));
    let rhoNorm = rho * u.invRefRho;
    let rhoFactor = clamp(rhoNorm, 0.2, 3.0);

    if (coolingActive && pType < 2u) {
      let gasCoolingEff = u.gasCooling * u.coolingWeight;
      let typeCoolMult = select(0.12, 1.0, pType == 0u);
      let cool = gasCoolingEff * 0.0085 * rhoFactor * typeCoolMult * u.timescaleRatio;

      v.z *= exp(-cool * 1.9 * u.dt);

      let rScale = u.radiusPhys / 32.0;
      let rCyl2 = p.x * p.x + p.y * p.y;
      if (rCyl2 > 0.04 * rScale * rScale) {
        let vRadDotR = p.x * v.x + p.y * v.y;
        let dampR = 1.0 - exp(-cool * 0.75 * u.dt);
        let factor = (vRadDotR / rCyl2) * dampR;
        v.x -= p.x * factor;
        v.y -= p.y * factor;
      }

      let coreRad = 1.2 * rScale;
      if (rCyl2 + p.z * p.z < coreRad * coreRad) {
        let dampCore = exp(-0.015 * u.timescaleRatio * u.dt);
        v *= dampCore;
      }

      // High-Fidelity isothermal ISM hydrodynamic gas pressure (-c_s^2 * grad ln(rho))
      if (ismPressOn && u.solverIsPM != 0u && pType == 0u && u.hiFiParams1.y > 0.0) {
        let gx = (p.x + u.halfX) * u.invDx;
        let gy = (p.y + u.halfY) * u.invDy;
        let gz = (p.z + u.halfZ) * u.invDz;
        if (gx >= 1.0 && gx < 62.0 && gy >= 1.0 && gy < 62.0 && gz >= 1.0 && gz < 30.0) {
          let ix = u32(gx);
          let iy = u32(gy);
          let iz = u32(gz);
          let b = (ix * 64u + iy) * 32u + iz;
          let rFloor = max(1e-12, 0.08 * u.hiFiParams1.z);
          let dLogX = log(forceGrid[b + 2048u].w + rFloor) - log(forceGrid[b - 2048u].w + rFloor);
          let dLogY = log(forceGrid[b + 32u].w + rFloor) - log(forceGrid[b - 32u].w + rFloor);
          let dLogZ = log(forceGrid[b + 1u].w + rFloor) - log(forceGrid[b - 1u].w + rFloor);
          let aPress = vec3<f32>(
            -0.5 * u.hiFiParams1.y * u.invDx * dLogX,
            -0.5 * u.hiFiParams1.y * u.invDy * dLogY,
            -0.5 * u.hiFiParams1.y * u.invDz * dLogZ
          );
          v += u.dt * aPress;
        }
      }
    }

    if (u.regimeKind >= 2u) {
      let burstDecay = exp(-(u.dt * u.timescaleRatio) / 42.0);
      if (pType == 0u) {
        let densityTrigger = clamp((rhoNorm - 1.15) * 0.32, 0.0, 1.0);
        let targetBurst = densityTrigger * (0.4 + 0.6 * u.gasCooling);
        m.z = max(m.z * burstDecay, targetBurst);
        let ignRate = (0.00055 + 0.0042 * densityTrigger) * u.timescaleRatio * u.dt;
        m.y = min(1.0, m.y + ignRate);
      } else {
        m.z *= burstDecay;
      }
    }
  }

  if (hiFi && grOn && u.invC2 > 0.0) {
    let cMax = 0.995 * inverseSqrt(u.invC2);
    let vMag2 = dot(v, v);
    if (vMag2 > cMax * cMax) {
      v *= cMax * inverseSqrt(vMag2);
    }
  }

  velRho[i] = vec4<f32>(v, rho);
  meta[i] = m;
}
`;

export const DIRECT_ADAPTIVE_SMALL_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> acc: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> meta: array<vec4<f32>>;

var<workgroup> sPosMass: array<vec4<f32>, 64>;
var<workgroup> sVel: array<vec3<f32>, 64>;
var<workgroup> sAcc: array<vec3<f32>, 64>;
var<workgroup> sMaxK: array<f32, 64>;
var<workgroup> sIsBH: array<u32, 64>;

@compute @workgroup_size(64)
fn main(@builtin(local_invocation_id) lidVec: vec3<u32>) {
  let lid = lidVec.x;
  let active = lid < u.count;

  if (active) {
    sPosMass[lid] = posMass[lid];
    sVel[lid] = velRho[lid].xyz;
    sAcc[lid] = acc[lid].xyz;
    sIsBH[lid] = select(0u, 1u, u32(round(meta[lid].x)) == 3u);
  } else {
    sPosMass[lid] = vec4<f32>(0.0);
    sVel[lid] = vec3<f32>(0.0);
    sAcc[lid] = vec3<f32>(0.0);
    sIsBH[lid] = 0u;
  }
  workgroupBarrier();

  var myK = 0.0;
  if (active && u.adaptiveEnabled != 0u) {
    let v = sVel[lid];
    let a = sAcc[lid];
    let v2 = dot(v, v) + u.vFloorSq;
    let turnRate = max(length(cross(v, a)) / v2, 0.35 * length(a) / sqrt(v2));
    myK = turnRate * u.dt;
  }
  sMaxK[lid] = myK;
  workgroupBarrier();

  for (var stride = 32u; stride > 0u; stride = stride >> 1u) {
    if (lid < stride) {
      sMaxK[lid] = max(sMaxK[lid], sMaxK[lid + stride]);
    }
    workgroupBarrier();
  }

  let hiFi = (u.relativisticGR & 2u) != 0u;
  let grOn = (u.relativisticGR & 1u) != 0u;
  let use25PN = (u.relativisticGR & 4u) != 0u;
  let bhSpin = select(0.0, clamp(u.hiFiParams0.z, 0.0, 0.998), hiFi);
  let turnThresh = select(0.08, clamp(u.hiFiParams0.y, 0.005, 0.12), hiFi);
  let maxSub = select(64u, 128u, hiFi);
  let subDiv = select(1u, clamp(u32(ceil(sMaxK[0] / turnThresh)), 1u, maxSub), u.adaptiveEnabled != 0u);
  let subDt = u.dt / f32(subDiv);
  let halfSub = 0.5 * subDt;
  let invC = select(0.0, sqrt(u.invC2), u.invC2 > 0.0);
  let invC3 = u.invC2 * invC;
  let invC5 = u.invC2 * u.invC2 * invC;
  var rhoOut = select(0.0, velRho[lid].w, active);

  for (var s = 0u; s < subDiv; s = s + 1u) {
    if (active) {
      let vHalf = sVel[lid] + halfSub * sAcc[lid];
      let pm = sPosMass[lid];
      sVel[lid] = vHalf;
      sPosMass[lid] = vec4<f32>(pm.xyz + subDt * vHalf, pm.w);
    }
    workgroupBarrier();

    var aSum = vec3<f32>(0.0);
    var rhoSum = 0.0;
    if (active) {
      let myPos = sPosMass[lid].xyz;
      let myMass = sPosMass[lid].w;
      let myVel = sVel[lid];
      let myIsBH = sIsBH[lid] != 0u;
      let vi2 = dot(myVel, myVel);
      for (var j = 0u; j < u.count; j = j + 1u) {
        let other = sPosMass[j];
        let d = other.xyz - myPos;
        let r2 = dot(d, d) + u.epsDirectSq;
        let invR = inverseSqrt(r2);
        let invR3 = u.gConst * invR * invR * invR;
        aSum += d * (other.w * invR3);
        if (j != lid) {
          rhoSum += other.w / r2;
          if (grOn && other.w > 0.0) {
            let vj = sVel[j];
            let vj2 = dot(vj, vj);
            let vivj = dot(myVel, vj);
            let dv = myVel - vj;
            let rx = -d;
            let rDotVj = dot(rx, vj) * invR;
            let radI =
              (4.0 * u.gConst * other.w + 5.0 * u.gConst * myMass) * invR -
              vi2 -
              2.0 * vj2 +
              4.0 * vivj +
              1.5 * rDotVj * rDotVj;
            let velI = dot(rx, 4.0 * myVel - 3.0 * vj);
            let facI = other.w * invR3 * u.invC2;
            var gr = facI * (radI * rx + velI * dv);

            let otherIsBH = sIsBH[j] != 0u;
            if (bhSpin > 1e-6 && (myIsBH || otherIsBH) && myMass > 0.0) {
              let nVec = rx * invR;
              let vxn = cross(dv, nVec);
              let ltDir = vec3<f32>(dv.y, -dv.x, 0.0) - (3.0 * nVec.z) * vxn;
              let baseSpin = 2.0 * u.gConst * u.gConst * bhSpin * invC3 * invR * invR * invR;
              if (otherIsBH) {
                gr += (baseSpin * other.w * other.w) * ltDir;
              }
              if (myIsBH) {
                gr += (baseSpin * myMass * other.w) * ltDir;
              }
            }

            if (use25PN && myMass > 0.0) {
              let mTot = myMass + other.w;
              let vRel2 = dot(dv, dv);
              let nVec = rx * invR;
              let rDot = dot(nVec, dv);
              let gmOverR = u.gConst * mTot * invR;
              let preRel = 1.6 * u.gConst * u.gConst * myMass * other.w * invC5 * invR * invR * invR;
              let cRad = rDot * (3.0 * vRel2 + (17.0 / 3.0) * gmOverR);
              let cVel = -(vRel2 + 3.0 * gmOverR);
              var aRel = preRel * (cRad * nVec + cVel * dv);
              let arMag = length(aRel);
              let maxAr = 0.25 * ((u.gConst * mTot) / r2);
              if (arMag > maxAr && arMag > 0.0) {
                aRel *= maxAr / arMag;
              }
              gr += (other.w / mTot) * aRel;
            }

            let grMag = length(gr);
            let maxGr = 0.40 * ((u.gConst * other.w) / r2);
            if (grMag > maxGr && grMag > 0.0) {
              gr *= maxGr / grMag;
            }
            aSum += gr;
          }
        }
      }
      if (u.haloCount > 0u) {
        aSum += evalHalosForce(u, myPos);
      }
      sAcc[lid] = aSum;
      var vNext = sVel[lid] + halfSub * aSum;
      if (hiFi && grOn && u.invC2 > 0.0) {
        let cMax = 0.995 * inverseSqrt(u.invC2);
        let vMag2 = dot(vNext, vNext);
        if (vMag2 > cMax * cMax) {
          vNext *= cMax * inverseSqrt(vMag2);
        }
      }
      sVel[lid] = vNext;
      rhoOut = rhoSum;
    }
    workgroupBarrier();
  }

  if (active) {
    posMass[lid] = sPosMass[lid];
    velRho[lid] = vec4<f32>(sVel[lid], rhoOut);
    acc[lid] = vec4<f32>(sAcc[lid], 0.0);
  }
}
`;

export const RECORD_TRAILS_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> trailIndices: array<u32>;
@group(0) @binding(3) var<storage, read_write> trailPos: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> selectedTrailPos: array<vec4<f32>>;

@compute @workgroup_size(160)
fn main(@builtin(local_invocation_id) lid: vec3<u32>) {
  let b = lid.x;
  if (b == 0u && u.selectedBodyIdx < u.count) {
    let sp = posMass[u.selectedBodyIdx].xyz;
    selectedTrailPos[u.trailHead] = vec4<f32>(sp, u.timeValue);
  }
  if (b >= u.trailTrackedCount) { return; }

  let bodyIdx = trailIndices[b];
  let p = posMass[bodyIdx].xyz;
  let dst = b * u.trailRingLen + u.trailHead;
  trailPos[dst] = vec4<f32>(p, u.timeValue);
}
`;

export const COPY_SELECTED_TRAIL_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> trailPos: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> selectedTrailPos: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let t = gid.x;
  let trailLen = u.trailRingLen;
  if (t >= trailLen) { return; }
  selectedTrailPos[t] = trailPos[u.selectedCopySlot * trailLen + t];
}
`;

export const REPACK_TRAIL_WGSL = /* wgsl */ `
struct RepackUniforms {
  oldRingLen: u32,
  newRingLen: u32,
  oldestSlot: u32,
  keepSamples: u32,
  trackedCount: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
};

@group(0) @binding(0) var<uniform> ru: RepackUniforms;
@group(0) @binding(1) var<storage, read> srcPos: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> dstPos: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> srcSel: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> dstSel: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  let total = ru.trackedCount * ru.keepSamples;
  if (idx >= total) { return; }
  let b = idx / ru.keepSamples;
  let s = idx % ru.keepSamples;
  let oldSlot = (ru.oldestSlot + s) % ru.oldRingLen;
  dstPos[b * ru.newRingLen + s] = srcPos[b * ru.oldRingLen + oldSlot];
  if (b == 0u) {
    dstSel[s] = srcSel[oldSlot];
  }
}
`;

export const PICK_STAR_WGSL = /* wgsl */ `
struct PickUniforms {
  viewProj: mat4x4<f32>,
  screen: vec4<f32>,
  params: vec4<f32>,
};

@group(0) @binding(0) var<uniform> pu: PickUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> meta: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> pickOut: array<vec2<f32>>;

var<workgroup> wgScores: array<f32, 256>;
var<workgroup> wgIndices: array<u32, 256>;

@compute @workgroup_size(256)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lidVec: vec3<u32>,
  @builtin(workgroup_id) wid: vec3<u32>
) {
  let i = gid.x;
  let lid = lidVec.x;
  let count = u32(pu.params.y + 0.5);
  var bestScore = 1e9;
  var bestIdx = 0xffffffffu;

  if (i < count) {
    let pm = posMass[i];
    if (pm.w > 0.0) {
      let p = pm.xyz;
      let clip = pu.viewProj * vec4<f32>(p, 1.0);
      if (clip.w > 1e-5) {
        let ndc = clip.xyz / clip.w;
        if (ndc.z >= 0.0 && ndc.z <= 1.0) {
          let sx = (ndc.x * 0.5 + 0.5) * pu.screen.x;
          let sy = (0.5 - ndc.y * 0.5) * pu.screen.y;
          let distPx = length(vec2<f32>(sx, sy) - pu.screen.zw);
          if (distPx <= pu.params.x) {
            let size = meta[i].w;
            bestScore = distPx - min(2.5, max(0.0, size - 1.0) * 1.2);
            bestIdx = i;
          }
        }
      }
    }
  }

  wgScores[lid] = bestScore;
  wgIndices[lid] = bestIdx;
  workgroupBarrier();

  for (var stride = 128u; stride > 0u; stride = stride >> 1u) {
    if (lid < stride) {
      let sOther = wgScores[lid + stride];
      if (sOther < wgScores[lid]) {
        wgScores[lid] = sOther;
        wgIndices[lid] = wgIndices[lid + stride];
      }
    }
    workgroupBarrier();
  }

  if (lid == 0u) {
    pickOut[wid.x] = vec2<f32>(wgScores[0], bitcast<f32>(wgIndices[0]));
  }
}
`;

export const SAMPLE_STATS_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> statsOut: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let s = gid.x;
  if (s >= u.sampleCount) { return; }

  let idx = min(
    u.count - 1u,
    u32((f32(s) * f32(u.count)) / f32(u.sampleCount))
  );
  statsOut[s * 2u] = posMass[idx];
  statsOut[s * 2u + 1u] = velRho[idx];
}
`;

export const P3M_CLEAR_HEAD_WGSL = /* wgsl */ `
@group(0) @binding(0) var<storage, read_write> p3mHead: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= 131072u) { return; }
  p3mHead[idx] = 0xffffffffu;
}
`;

export const P3M_BUILD_HASH_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> p3mHead: array<atomic<u32>>;
@group(0) @binding(3) var<storage, read_write> p3mNext: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  if (u.isCentralDominant != 0u && i == 0u) {
    p3mNext[i] = 0xffffffffu;
    return;
  }

  let p = posMass[i].xyz;
  let gx = (p.x + u.halfX) * (u.invDx * 0.5);
  let gy = (p.y + u.halfY) * (u.invDy * 0.5);
  let gz = (p.z + u.halfZ) * (u.invDz * 0.5);

  if (gx < 0.0 || gx >= 32.0 || gy < 0.0 || gy >= 32.0 || gz < 0.0 || gz >= 16.0) {
    p3mNext[i] = 0xffffffffu;
    return;
  }

  let cell = (u32(gx) * 32u + u32(gy)) * 16u + u32(gz);
  let old = atomicExchange(&p3mHead[cell], i);
  p3mNext[i] = old;
}
`;

export const P3M_SHORT_RANGE_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> p3mHead: array<u32>;
@group(0) @binding(3) var<storage, read> p3mNext: array<u32>;
@group(0) @binding(4) var<storage, read_write> acc: array<vec4<f32>>;

fn p3mResidual(r: f32, sigmaSoft: f32, rCut: f32) -> f32 {
  let uVal = r / max(1e-9, 1.41421356 * sigmaSoft);
  let t = 1.0 / (1.0 + 0.3275911 * uVal);
  let poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  let expU2 = exp(-uVal * uVal);
  let resid = (poly + 1.128379167 * uVal) * expU2;
  let s = r / rCut;
  let taper = (1.0 - s * s) * (1.0 - s * s);
  return max(0.0, resid * taper);
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  if (u.isCentralDominant != 0u && i == 0u) { return; }

  let p = posMass[i].xyz;
  let gx = (p.x + u.halfX) * (u.invDx * 0.5);
  let gy = (p.y + u.halfY) * (u.invDy * 0.5);
  let gz = (p.z + u.halfZ) * (u.invDz * 0.5);
  if (gx < 0.0 || gx >= 32.0 || gy < 0.0 || gy >= 32.0 || gz < 0.0 || gz >= 16.0) {
    return;
  }

  let pmDx = 1.0 / max(1e-9, u.invDx);
  let sigmaSoft = 0.65 * pmDx;
  let rCut = 2.0 * pmDx;
  let rCutSq = rCut * rCut;
  let epsSr = 0.08 * pmDx * max(0.1, u.hiFiParams0.x);
  let epsSrSq = epsSr * epsSr;

  let cx = i32(gx);
  let cy = i32(gy);
  let cz = i32(gz);
  let xLo = max(0, cx - 1);
  let xHi = min(31, cx + 1);
  let yLo = max(0, cy - 1);
  let yHi = min(31, cy + 1);
  let zLo = max(0, cz - 1);
  let zHi = min(15, cz + 1);

  var aSum = vec3<f32>(0.0);
  let maxVisit = clamp(u32(round(u.hiFiParams1.x)), 16u, 256u);

  for (var nxCell = xLo; nxCell <= xHi; nxCell = nxCell + 1) {
    let xOff = u32(nxCell) * 512u;
    for (var nyCell = yLo; nyCell <= yHi; nyCell = nyCell + 1) {
      let xyOff = xOff + u32(nyCell) * 16u;
      for (var nzCell = zLo; nzCell <= zHi; nzCell = nzCell + 1) {
        var j = p3mHead[xyOff + u32(nzCell)];
        var visited = 0u;
        loop {
          if (j == 0xffffffffu || visited >= maxVisit) { break; }
          if (j != i) {
            let other = posMass[j];
            let d = other.xyz - p;
            let r2 = dot(d, d);
            if (r2 < rCutSq && r2 > 1e-18) {
              let r = sqrt(r2);
              let res = p3mResidual(r, sigmaSoft, rCut);
              if (res > 0.0) {
                let rSoft2 = r2 + epsSrSq;
                let invR = inverseSqrt(rSoft2);
                let invR3 = u.gConst * other.w * res * invR * invR * invR;
                aSum += d * invR3;
              }
            }
          }
          j = p3mNext[j];
          visited = visited + 1u;
        }
      }
    }
  }

  acc[i] = vec4<f32>(acc[i].xyz + aSum, acc[i].w);
}
`;

export const MERGE_HASH_BUILD_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> hashHead: array<atomic<u32>>;
@group(0) @binding(3) var<storage, read_write> hashNext: array<u32>;
@group(0) @binding(4) var<storage, read_write> mergeParent: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }

  mergeParent[i] = i;
  let pm = posMass[i];
  if (pm.w <= 0.0 || u.mergeRadius <= 0.0) {
    hashNext[i] = 0xffffffffu;
    return;
  }

  let nx = clamp(u32((2.0 * u.halfX) / u.mergeRadius), 4u, 64u);
  let ny = clamp(u32((2.0 * u.halfY) / u.mergeRadius), 4u, 64u);
  let nz = clamp(u32((2.0 * u.halfZ) / u.mergeRadius), 4u, 32u);
  let gx = ((pm.x + u.halfX) / (2.0 * u.halfX)) * f32(nx);
  let gy = ((pm.y + u.halfY) / (2.0 * u.halfY)) * f32(ny);
  let gz = ((pm.z + u.halfZ) / (2.0 * u.halfZ)) * f32(nz);
  if (gx < 0.0 || gx >= f32(nx) || gy < 0.0 || gy >= f32(ny) || gz < 0.0 || gz >= f32(nz)) {
    hashNext[i] = 0xffffffffu;
    return;
  }
  let cell = (u32(gx) * ny + u32(gy)) * nz + u32(gz);
  hashNext[i] = atomicExchange(&hashHead[cell], i);
}
`;

export const MERGE_FIND_PARTNER_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> meta: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> hashHead: array<u32>;
@group(0) @binding(4) var<storage, read> hashNext: array<u32>;
@group(0) @binding(5) var<storage, read_write> mergeParent: array<u32>;
@group(0) @binding(6) var<storage, read> velRho: array<vec4<f32>>;

fn beatsPartner(idxA: u32, mA: f32, bhA: bool, idxB: u32, mB: f32, bhB: bool) -> bool {
  if (bhA != bhB) { return bhA; }
  if (abs(mA - mB) > 1e-12 * max(mA, mB)) { return mA > mB; }
  return idxA < idxB;
}

fn sweptHit(d: vec3<f32>, dv: vec3<f32>, rMergeSq: f32, dt: f32) -> bool {
  let r2 = dot(d, d);
  if (r2 <= rMergeSq) { return true; }
  if (dt <= 0.0) { return false; }
  let rv = dot(d, dv);
  if (rv <= 0.0) { return false; }
  let v2 = dot(dv, dv);
  if (v2 <= 1e-24) { return false; }
  let tau = min(dt, rv / v2);
  return r2 - 2.0 * tau * rv + tau * tau * v2 <= rMergeSq;
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count || u.mergeRadius <= 0.0) { return; }

  let pmI = posMass[i];
  if (pmI.w <= 0.0) { return; }
  let vI = velRho[i].xyz;

  let rMergeSq = u.mergeRadius * u.mergeRadius;
  let bhHorizonFac = select(0.0, 2.0 * u.gConst * u.invC2 * max(0.5, u.hiFiParams0.w), (u.relativisticGR & 3u) == 3u);
  let bhI = u32(round(meta[i].x)) == 3u;

  var bestIdx = i;
  var bestMass = pmI.w;
  var bestBH = bhI;

  if (u.count <= 1024u) {
    for (var j = 0u; j < u.count; j = j + 1u) {
      if (j == i) { continue; }
      let pmJ = posMass[j];
      if (pmJ.w <= 0.0) { continue; }
      let bhJ = u32(round(meta[j].x)) == 3u;
      var pairRSq = rMergeSq;
      if (bhHorizonFac > 0.0 && (bhI || bhJ)) {
        let rs = bhHorizonFac * (pmI.w + pmJ.w);
        pairRSq = max(rMergeSq, rs * rs);
      }
      let d = pmJ.xyz - pmI.xyz;
      let dv = velRho[j].xyz - vI;
      if (sweptHit(d, dv, pairRSq, u.dt)) {
        if (beatsPartner(j, pmJ.w, bhJ, bestIdx, bestMass, bestBH)) {
          bestIdx = j;
          bestMass = pmJ.w;
          bestBH = bhJ;
        }
      }
    }
    mergeParent[i] = bestIdx;
    return;
  }

  let nx = clamp(u32((2.0 * u.halfX) / u.mergeRadius), 4u, 64u);
  let ny = clamp(u32((2.0 * u.halfY) / u.mergeRadius), 4u, 64u);
  let nz = clamp(u32((2.0 * u.halfZ) / u.mergeRadius), 4u, 32u);
  let gx = ((pmI.x + u.halfX) / (2.0 * u.halfX)) * f32(nx);
  let gy = ((pmI.y + u.halfY) / (2.0 * u.halfY)) * f32(ny);
  let gz = ((pmI.z + u.halfZ) / (2.0 * u.halfZ)) * f32(nz);
  if (gx < 0.0 || gx >= f32(nx) || gy < 0.0 || gy >= f32(ny) || gz < 0.0 || gz >= f32(nz)) {
    return;
  }

  let cx = i32(gx);
  let cy = i32(gy);
  let cz = i32(gz);
  let xLo = max(0, cx - 1);
  let xHi = min(i32(nx) - 1, cx + 1);
  let yLo = max(0, cy - 1);
  let yHi = min(i32(ny) - 1, cy + 1);
  let zLo = max(0, cz - 1);
  let zHi = min(i32(nz) - 1, cz + 1);

  for (var nxCell = xLo; nxCell <= xHi; nxCell = nxCell + 1) {
    let xOff = u32(nxCell) * ny * nz;
    for (var nyCell = yLo; nyCell <= yHi; nyCell = nyCell + 1) {
      let xyOff = xOff + u32(nyCell) * nz;
      for (var nzCell = zLo; nzCell <= zHi; nzCell = nzCell + 1) {
        var j = hashHead[xyOff + u32(nzCell)];
        var guard = 0u;
        loop {
          if (j == 0xffffffffu || guard >= 16u) { break; }
          if (j != i) {
            let pmJ = posMass[j];
            if (pmJ.w > 0.0) {
              let bhJ = u32(round(meta[j].x)) == 3u;
              var pairRSq = rMergeSq;
              if (bhHorizonFac > 0.0 && (bhI || bhJ)) {
                let rs = bhHorizonFac * (pmI.w + pmJ.w);
                pairRSq = max(rMergeSq, rs * rs);
              }
              let d = pmJ.xyz - pmI.xyz;
              let dv = velRho[j].xyz - vI;
              if (sweptHit(d, dv, pairRSq, u.dt)) {
                if (beatsPartner(j, pmJ.w, bhJ, bestIdx, bestMass, bestBH)) {
                  bestIdx = j;
                  bestMass = pmJ.w;
                  bestBH = bhJ;
                }
              }
            }
          }
          j = hashNext[j];
          guard = guard + 1u;
        }
      }
    }
  }
  mergeParent[i] = bestIdx;
}
`;

export const MERGE_RESOLVE_ROOT_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> mergeParent: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  let p = mergeParent[i];
  if (p != i && p < u.count) {
    if (mergeParent[p] != p) {
      mergeParent[i] = i;
    }
  }
}
`;

export const MERGE_APPLY_ROOTS_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> meta: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> hashHead: array<u32>;
@group(0) @binding(5) var<storage, read> hashNext: array<u32>;
@group(0) @binding(6) var<storage, read> mergeParent: array<u32>;
@group(0) @binding(7) var<storage, read_write> mergeCounters: array<atomic<u32>>;
@group(0) @binding(8) var<storage, read_write> mergeFlashes: array<vec4<f32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count || u.mergeRadius <= 0.0) { return; }
  if (mergeParent[i] != i) { return; }

  let pmI = posMass[i];
  if (pmI.w <= 0.0) { return; }
  let vrI = velRho[i];
  let mI = meta[i];

  var totM = pmI.w;
  var totPos = pmI.xyz * pmI.w;
  var totVel = vrI.xyz * pmI.w;
  var anyBH = u32(round(mI.x)) == 3u;
  var absorbed = 0u;

  if (u.count <= 1024u) {
    for (var j = 0u; j < u.count; j = j + 1u) {
      if (j != i && mergeParent[j] == i) {
        let pmJ = posMass[j];
        if (pmJ.w > 0.0) {
          totM += pmJ.w;
          totPos += pmJ.xyz * pmJ.w;
          totVel += velRho[j].xyz * pmJ.w;
          if (u32(round(meta[j].x)) == 3u) { anyBH = true; }
          absorbed = absorbed + 1u;
        }
      }
    }
  } else {
    let nx = clamp(u32((2.0 * u.halfX) / u.mergeRadius), 4u, 64u);
    let ny = clamp(u32((2.0 * u.halfY) / u.mergeRadius), 4u, 64u);
    let nz = clamp(u32((2.0 * u.halfZ) / u.mergeRadius), 4u, 32u);
    let gx = ((pmI.x + u.halfX) / (2.0 * u.halfX)) * f32(nx);
    let gy = ((pmI.y + u.halfY) / (2.0 * u.halfY)) * f32(ny);
    let gz = ((pmI.z + u.halfZ) / (2.0 * u.halfZ)) * f32(nz);
    if (gx >= 0.0 && gx < f32(nx) && gy >= 0.0 && gy < f32(ny) && gz >= 0.0 && gz < f32(nz)) {
      let cx = i32(gx);
      let cy = i32(gy);
      let cz = i32(gz);
      let xLo = max(0, cx - 1);
      let xHi = min(i32(nx) - 1, cx + 1);
      let yLo = max(0, cy - 1);
      let yHi = min(i32(ny) - 1, cy + 1);
      let zLo = max(0, cz - 1);
      let zHi = min(i32(nz) - 1, cz + 1);

      for (var nxCell = xLo; nxCell <= xHi; nxCell = nxCell + 1) {
        let xOff = u32(nxCell) * ny * nz;
        for (var nyCell = yLo; nyCell <= yHi; nyCell = nyCell + 1) {
          let xyOff = xOff + u32(nyCell) * nz;
          for (var nzCell = zLo; nzCell <= zHi; nzCell = nzCell + 1) {
            var j = hashHead[xyOff + u32(nzCell)];
            var guard = 0u;
            loop {
              if (j == 0xffffffffu || guard >= 16u) { break; }
              if (j != i && mergeParent[j] == i) {
                let pmJ = posMass[j];
                if (pmJ.w > 0.0) {
                  totM += pmJ.w;
                  totPos += pmJ.xyz * pmJ.w;
                  totVel += velRho[j].xyz * pmJ.w;
                  if (u32(round(meta[j].x)) == 3u) { anyBH = true; }
                  absorbed = absorbed + 1u;
                }
              }
              j = hashNext[j];
              guard = guard + 1u;
            }
          }
        }
      }
    }
  }

  if (absorbed == 0u) { return; }

  let invM = 1.0 / max(1e-18, totM);
  posMass[i] = vec4<f32>(totPos * invM, totM);
  velRho[i] = vec4<f32>(totVel * invM, vrI.w);

  let avgMass = u.totalBaryonMass / max(1.0, f32(u.count));
  let sizeScale = pow(totM / max(1e-18, avgMass), 0.32);
  let newType = select(select(mI.x, 1.0, totM > avgMass * 4.0), 3.0, anyBH);
  let newSize = select(clamp(1.45 * sizeScale, mI.w, 4.2), clamp(2.4 * sizeScale, 4.6, 6.4), anyBH);
  meta[i] = vec4<f32>(newType, 1.0, 1.0, newSize);

  let fSlot = atomicAdd(&mergeCounters[1], 1u) & 63u;
  let flashScale = clamp(pow(totM / max(1e-18, avgMass), 0.25), 0.9, 2.8);
  mergeFlashes[fSlot * 2u] = vec4<f32>(totPos * invM, u.realTimeSec);
  mergeFlashes[fSlot * 2u + 1u] = vec4<f32>(flashScale, select(0.0, 1.0, anyBH), 0.0, 0.0);
}
`;

export const MERGE_CLEAR_ABSORBED_WGSL = /* wgsl */ `
${SIM_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> u: SimUniforms;
@group(0) @binding(1) var<storage, read_write> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> meta: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> mergeParent: array<u32>;
@group(0) @binding(5) var<storage, read_write> mergeCounters: array<atomic<u32>>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= u.count) { return; }
  let pm = posMass[i];
  if (pm.w <= 0.0) { return; }
  if (mergeParent[i] != i) {
    posMass[i] = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    velRho[i] = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    meta[i] = vec4<f32>(255.0, 0.0, 0.0, 0.0);
    atomicAdd(&mergeCounters[0], 1u);
  }
}
`;

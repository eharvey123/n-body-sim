/// <reference types="@webgpu/types" />

export const RENDER_UNIFORMS_WGSL = /* wgsl */ `
struct RenderUniforms {
  viewProj: mat4x4<f32>,
  forwardDir: vec4<f32>,
  viewport: vec4<f32>,
  optics: vec4<f32>,
  trailParams: vec4<f32>,
  massParams: vec4<f32>,
  flags: vec4<u32>,
  trailInfo: vec4<u32>,
  selInfo: vec4<u32>,
  selParams: vec4<f32>,
};
`;

export const BG_STARS_RENDER_WGSL = /* wgsl */ `
${RENDER_UNIFORMS_WGSL}

struct BgStar {
  posSize: vec4<f32>,
  colorPad: vec4<f32>,
};

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> bgStars: array<BgStar>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) quadUv: vec2<f32>,
};

const QUAD_CORNERS = array<vec2<f32>, 6>(
  vec2<f32>(-1.0, -1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(1.0, 1.0)
);

@vertex
fn vsMain(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32
) -> VSOut {
  var out: VSOut;
  let star = bgStars[iid];
  let corner = QUAD_CORNERS[vid];

  var clip = ru.viewProj * vec4<f32>(star.posSize.xyz, 0.0);
  if (clip.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec3<f32>(0.0);
    out.quadUv = corner;
    return out;
  }

  let px = star.posSize.w * ru.viewport.z;
  clip.x += corner.x * (px / ru.viewport.x) * clip.w;
  clip.y += corner.y * (px / ru.viewport.y) * clip.w;
  clip.z = 0.9999 * clip.w;

  out.pos = clip;
  out.color = star.colorPad.rgb;
  out.quadUv = corner;
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  let r2 = dot(in.quadUv, in.quadUv);
  if (r2 > 1.0) { discard; }
  let alpha = exp(-r2 * 5.0);
  return vec4<f32>(in.color * alpha, alpha);
}
`;

export const GRID_RENDER_WGSL = /* wgsl */ `
${RENDER_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> gridVerts: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) alpha: f32,
};

@vertex
fn vsMain(@builtin(vertex_index) vid: u32) -> VSOut {
  var out: VSOut;
  let v = gridVerts[vid];
  out.pos = ru.viewProj * vec4<f32>(v.xyz, 1.0);
  out.alpha = v.w;
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  return vec4<f32>(0.28, 0.56, 0.88, in.alpha);
}
`;

export const TRAILS_RENDER_WGSL = /* wgsl */ `
${RENDER_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> meta: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> trailIndices: array<u32>;
@group(0) @binding(4) var<storage, read> trailPos: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> selectedTrailPos: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec4<f32>,
  @location(1) edgeDist: f32,
  @location(2) halfWidth: f32,
  @location(3) subFade: f32,
};

const TRAIL_QUAD = array<vec2<f32>, 6>(
  vec2<f32>(0.0, -1.0),
  vec2<f32>(0.0, 1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(0.0, 1.0),
  vec2<f32>(1.0, 1.0)
);

const STELLAR_PAL = array<vec3<f32>, 5>(
  vec3<f32>(0.68, 0.86, 1.38),
  vec3<f32>(1.32, 0.96, 0.56),
  vec3<f32>(1.26, 0.62, 0.42),
  vec3<f32>(0.74, 1.08, 1.32),
  vec3<f32>(1.18, 0.82, 1.24)
);

@vertex
fn vsMain(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) segIdx: u32
) -> VSOut {
  var out: VSOut;
  out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
  out.color = vec4<f32>(0.0);
  out.edgeDist = 0.0;
  out.halfWidth = 1.0;
  out.subFade = 0.0;

  let samples = ru.trailInfo.x;
  let oldestSlot = ru.trailInfo.y;
  let trailLen = ru.trailInfo.w;

  if (samples == 0u) {
    return out;
  }

  let corner = TRAIL_QUAD[vid];
  let b = segIdx / samples;
  let s = segIdx % samples;

  let bodyIdx = trailIndices[b];
  let selIdx = ru.selInfo.x;
  let hasSelected = selIdx < ru.flags.x;
  if (hasSelected && bodyIdx == selIdx) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }
  if (s + 1u >= samples && posMass[bodyIdx].w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  let now = ru.trailParams.x;
  let trailDur = ru.trailParams.y;
  let baseAlpha = ru.trailParams.z;
  let invDur = 1.0 / max(1e-9, trailDur);
  let followSince = ru.selParams.x;

  var p0: vec4<f32>;
  var p1: vec4<f32>;
  var sp0 = vec4<f32>(0.0);
  var sp1 = vec4<f32>(0.0);

  if (s + 1u < samples) {
    let idx0 = (oldestSlot + s) % trailLen;
    let idx1 = (oldestSlot + s + 1u) % trailLen;
    p0 = trailPos[b * trailLen + idx0];
    p1 = trailPos[b * trailLen + idx1];
    if (hasSelected) {
      sp0 = selectedTrailPos[idx0];
      sp1 = selectedTrailPos[idx1];
    }
  } else {
    let idx0 = (oldestSlot + s) % trailLen;
    p0 = trailPos[b * trailLen + idx0];
    p1 = vec4<f32>(posMass[bodyIdx].xyz, now);
    if (hasSelected) {
      sp0 = selectedTrailPos[idx0];
    }
    if (now <= p0.w) {
      out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
      out.color = vec4<f32>(0.0);
      return out;
    }
  }

  if (p0.w < -1e8 || p1.w < -1e8) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  if (hasSelected && (p0.w < followSince || sp0.w < -1e8 || (s + 1u < samples && sp1.w < -1e8))) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  let age0 = now - p0.w;
  let age1 = now - p1.w;
  if (age1 >= trailDur) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec4<f32>(0.0);
    return out;
  }

  var pos0 = p0.xyz;
  var pos1 = p1.xyz;
  if (hasSelected) {
    let selNow = posMass[selIdx].xyz;
    let corotate = ru.selInfo.z != 0u;
    let thetaNow = select(0.0, atan2(selNow.y, selNow.x), corotate && length(selNow.xy) > 1e-5);

    var r0 = pos0.xy - sp0.xy;
    if (corotate) {
      let t0Ang = select(thetaNow, atan2(sp0.y, sp0.x), length(sp0.xy) > 1e-5);
      let d0 = thetaNow - t0Ang;
      let c0 = cos(d0);
      let s0Sin = sin(d0);
      r0 = vec2<f32>(r0.x * c0 - r0.y * s0Sin, r0.x * s0Sin + r0.y * c0);
    }
    pos0 = vec3<f32>(selNow.xy + r0, selNow.z + (pos0.z - sp0.z));

    if (s + 1u < samples) {
      var r1 = pos1.xy - sp1.xy;
      if (corotate) {
        let t1Ang = select(thetaNow, atan2(sp1.y, sp1.x), length(sp1.xy) > 1e-5);
        let d1 = thetaNow - t1Ang;
        let c1 = cos(d1);
        let s1Sin = sin(d1);
        r1 = vec2<f32>(r1.x * c1 - r1.y * s1Sin, r1.x * s1Sin + r1.y * c1);
      }
      pos1 = vec3<f32>(selNow.xy + r1, selNow.z + (pos1.z - sp1.z));
    }
  }

  var xyz0 = pos0;
  var alpha0: f32;
  if (age0 > trailDur) {
    let denom = max(1e-9, age0 - age1);
    let frac = clamp((age0 - trailDur) / denom, 0.0, 1.0);
    xyz0 = mix(xyz0, pos1, frac);
    alpha0 = 0.0;
  } else {
    let u0 = clamp(1.0 - age0 * invDur, 0.0, 1.0);
    alpha0 = u0 * u0 * baseAlpha;
  }

  let u1 = clamp(1.0 - age1 * invDur, 0.0, 1.0);
  let alpha1 = u1 * u1 * baseAlpha;

  var rgb: vec3<f32>;
  if (ru.flags.y != 0u) {
    rgb = STELLAR_PAL[bodyIdx % 5u];
  } else {
    let pType = u32(round(meta[bodyIdx].x));
    if (pType == 1u) {
      rgb = vec3<f32>(1.15, 0.85, 0.45);
    } else if (pType == 2u) {
      rgb = vec3<f32>(0.62, 0.68, 0.96);
    } else {
      rgb = vec3<f32>(0.48, 0.84, 1.24);
    }
  }

  var c0 = ru.viewProj * vec4<f32>(xyz0, 1.0);
  var c1 = ru.viewProj * vec4<f32>(pos1, 1.0);
  var a0 = alpha0;
  var a1 = alpha1;

  if (c0.w <= 1e-4 && c1.w <= 1e-4) {
    return out;
  }
  if (c0.w <= 1e-4) {
    let t = (1e-4 - c0.w) / max(1e-6, c1.w - c0.w);
    c0 = mix(c0, c1, t);
    a0 = mix(a0, a1, t);
  } else if (c1.w <= 1e-4) {
    let t = (1e-4 - c1.w) / max(1e-6, c0.w - c1.w);
    c1 = mix(c1, c0, t);
    a1 = mix(a1, a0, t);
  }

  let vp = ru.viewport.xy;
  let s0 = (c0.xy / c0.w) * 0.5 * vp;
  let s1 = (c1.xy / c1.w) * 0.5 * vp;
  let seg = s1 - s0;
  let segLen = length(seg);
  if (segLen < 1e-4) {
    return out;
  }

  let dir = seg / segLen;
  let perp = vec2<f32>(-dir.y, dir.x);
  let widthPx = max(0.3, ru.selParams.w * ru.viewport.z);
  let halfWidth = 0.5 * widthPx;
  let expandPx = halfWidth + 0.5;
  let subFade = clamp(widthPx / 1.15, 0.28, 1.0);

  let isEndF = corner.x;
  let side = corner.y;
  var c = mix(c0, c1, isEndF);
  let offsetNdc = (perp * side * expandPx) * (2.0 / vp) * c.w;
  c = vec4<f32>(c.xy + offsetNdc, c.zw);

  out.pos = c;
  out.color = vec4<f32>(rgb, mix(a0, a1, isEndF));
  out.edgeDist = side * expandPx;
  out.halfWidth = halfWidth;
  out.subFade = subFade;
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  let dist = abs(in.edgeDist);
  let aa = 1.0 - smoothstep(max(0.0, in.halfWidth - 0.5), in.halfWidth + 0.5, dist);
  let a = in.color.a * aa * in.subFade;
  if (a <= 0.001) { discard; }
  // Blend mode is (src-alpha, one): keep flat full-width intensity and linear 1px edge AA
  return vec4<f32>(in.color.rgb * in.color.a, a);
}
`;

export const GALAXY_PARTICLES_RENDER_WGSL = /* wgsl */ `
${RENDER_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> posMass: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> velRho: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> meta: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) alpha: f32,
  @location(2) quadUv: vec2<f32>,
  @location(3) coreBoost: f32,
  @location(4) holeFlag: f32,
};

const QUAD_CORNERS = array<vec2<f32>, 6>(
  vec2<f32>(-1.0, -1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(1.0, 1.0)
);

const STELLAR_PAL = array<vec3<f32>, 5>(
  vec3<f32>(0.68, 0.86, 1.38),
  vec3<f32>(1.32, 0.96, 0.56),
  vec3<f32>(1.26, 0.62, 0.42),
  vec3<f32>(0.74, 1.08, 1.32),
  vec3<f32>(1.18, 0.82, 1.24)
);

@vertex
fn vsMain(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32
) -> VSOut {
  var out: VSOut;
  let corner = QUAD_CORNERS[vid];
  let pm = posMass[iid];
  let vr = velRho[iid];
  let m = meta[iid];
  if (pm.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec3<f32>(0.0);
    out.alpha = 0.0;
    out.quadUv = corner;
    out.coreBoost = 1.0;
    out.holeFlag = 0.0;
    return out;
  }

  var clip = ru.viewProj * vec4<f32>(pm.xyz, 1.0);
  if (clip.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.color = vec3<f32>(0.0);
    out.alpha = 0.0;
    out.quadUv = corner;
    out.coreBoost = 1.0;
    out.holeFlag = 0.0;
    return out;
  }

  let pType = u32(round(m.x));
  let iVal = m.y;
  let bVal = m.z;
  var size = m.w;

  let invRefRho = ru.massParams.z;
  let radiusPhys = ru.massParams.w;
  let densityLog = clamp(log(1.0 + vr.w * invRefRho * 2.5) * 0.2258, 0.0, 1.4);

  let avgMass = ru.trailParams.w;
  let relMass = pm.w / max(1e-18, avgMass);
  let massLumBoost = clamp(pow(relMass, 0.22), 0.78, 1.65);

  let colorMode = u32(round(ru.optics.w));
  let isStellar = ru.flags.y != 0u;
  let isCentral = ru.flags.z != 0u;
  let regimeKind = ru.flags.w;

  var col = vec3<f32>(1.0);

  if (colorMode == 3u) {
    // Mass spectrum mode
    let logMin = ru.massParams.x;
    let invLogSpan = ru.massParams.y;
    let t = select(
      0.5,
      clamp((log(max(1e-18, pm.w)) * 0.43429448 - logMin) * invLogSpan, 0.0, 1.0),
      invLogSpan > 0.0
    );
    if (t < 0.5) {
      let u = t * 2.0;
      col = vec3<f32>(0.52 - 0.1 * u, 0.34 + 0.52 * u, 0.92 + 0.2 * u);
    } else {
      let u = (t - 0.5) * 2.0;
      col = vec3<f32>(0.42 + 1.04 * u, 0.86 + 0.46 * u, 1.12 - 0.44 * u + 0.82 * u * u * u);
    }
    col *= 0.8 + 0.7 * t;
  } else if (colorMode == 0u) {
    // Physical astrophysical coloring
    if (isCentral && iid == 0u) {
      col = vec3<f32>(1.55, 1.28, 0.74);
    } else if (isStellar) {
      col = STELLAR_PAL[iid % 5u] * (1.25 * massLumBoost);
      size *= 1.45;
    } else if (pType == 1u) {
      let coreHeat = clamp(1.0 - length(pm.xyz) / (0.4 * radiusPhys), 0.0, 1.0);
      col = (vec3<f32>(1.0, 0.74, 0.44) + vec3<f32>(0.25, 0.16, 0.22) * coreHeat) * massLumBoost;
      size *= 1.05 + 0.25 * coreHeat;
    } else if (pType == 2u) {
      col = vec3<f32>(0.56, 0.65, 0.88) * massLumBoost;
      size *= 0.72;
    } else {
      let cloudWeight = 1.0 - iVal;
      let armEnergy = clamp(bVal * 1.45 + densityLog * 0.42, 0.0, 1.3);
      let neb = vec3<f32>(0.32 + 0.28 * densityLog, 0.34 + 0.22 * densityLog, 0.76 + 0.3 * densityLog);
      let h2Knot = clamp((bVal - 0.42) * 1.9, 0.0, 0.75);
      let star = vec3<f32>(
        0.56 + 0.38 * iVal + 0.45 * h2Knot + 0.25 * armEnergy,
        0.74 + 0.14 * iVal - 0.18 * h2Knot + 0.26 * armEnergy,
        1.08 - 0.22 * iVal + 0.15 * h2Knot + 0.25 * armEnergy
      );
      let lum = (0.55 + 0.45 * iVal + 0.65 * bVal + 0.2 * densityLog) * massLumBoost;
      col = mix(neb, star, iVal) * lum;
      size *= 0.88 + 0.6 * bVal + 0.3 * cloudWeight;
    }
  } else if (colorMode == 1u) {
    // Doppler line-of-sight radial velocity
    var velToKmS = 977.7922;
    var vNormScale = 260.0;
    if (regimeKind == 0u) {
      velToKmS = 4.74047;
      vNormScale = 25.0;
    } else if (regimeKind == 1u) {
      velToKmS = 0.9777922;
      vNormScale = 12.0;
    }
    let hasSelVel = ru.selInfo.x < ru.flags.x;
    let refVel = select(vec3<f32>(0.0), velRho[ru.selInfo.x].xyz, hasSelVel);
    let vLos = dot(vr.xyz - refVel, ru.forwardDir.xyz) * velToKmS;
    let norm = clamp(vLos / vNormScale, -1.0, 1.0);
    if (norm < 0.0) {
      let t = -norm;
      col = vec3<f32>(0.88 - 0.64 * t, 0.92 - 0.26 * t, 0.96 + 0.34 * t);
    } else {
      let t = norm;
      col = vec3<f32>(0.9 + 0.45 * t, 0.88 - 0.55 * t, 0.85 - 0.68 * t);
    }
    col *= select(0.72 + 0.4 * densityLog, 1.25, isStellar);
  } else if (colorMode == 2u) {
    // Density heatmap
    let d = clamp(densityLog * 0.88, 0.0, 1.0);
    if (d < 0.35) {
      let t = d / 0.35;
      col = vec3<f32>(0.16 + 0.56 * t, 0.12 + 0.1 * t, 0.52 + 0.38 * t);
    } else if (d < 0.72) {
      let t = (d - 0.35) / 0.37;
      col = vec3<f32>(0.72 + 0.45 * t, 0.22 + 0.46 * t, 0.9 - 0.55 * t);
    } else {
      let t = (d - 0.72) / 0.28;
      col = vec3<f32>(1.17 + 0.35 * t, 0.68 + 0.65 * t, 0.35 + 0.95 * t);
    }
    size *= 0.85 + 0.55 * d;
  } else {
    // Population mode
    if (pType == 0u) {
      col = vec3<f32>(0.38, 0.82, 1.18);
    } else if (pType == 1u) {
      col = vec3<f32>(1.15, 0.78, 0.32);
    } else {
      col = vec3<f32>(0.74, 0.52, 1.05);
    }
    col *= select(0.72 + 0.35 * densityLog, 1.2, isStellar);
  }

  let worldScale = ru.forwardDir.w;
  let w = max(clip.w, 0.02 * worldScale);
  let isBH = pType == 3u;
  let minPx = select(1.2, 10.0, isBH);
  let effSize = select(size, max(4.4, size), isBH);
  let px = clamp(
    (effSize * ru.viewport.w * ru.optics.x * ru.viewport.y * worldScale) / (w * 28.0),
    minPx,
    140.0
  );

  clip.x += corner.x * (px / ru.viewport.x) * clip.w;
  clip.y += corner.y * (px / ru.viewport.y) * clip.w;

  out.pos = clip;
  out.color = col;
  out.alpha = clamp(px / 1.4, 0.35, 1.0);
  out.quadUv = corner;
  out.coreBoost = select(1.0, 2.4, ru.selParams.y > 1.0);
  out.holeFlag = select(0.0, 1.0, isBH);
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  let r2 = dot(in.quadUv, in.quadUv);
  if (r2 > 1.0) { discard; }

  if (in.holeFlag > 0.5) {
    let r = sqrt(r2);
    let hollow = smoothstep(0.28, 0.40, r);
    let photonRing = exp(-pow((r - 0.43) / 0.065, 2.0));
    let diskStreak = exp(-pow(in.quadUv.y / 0.14, 2.0)) * exp(-r2 * 2.1) * smoothstep(0.24, 0.46, r);
    let outerHalo = exp(-r2 * 3.8) * smoothstep(0.28, 0.55, r);
    let bhCol =
      vec3<f32>(1.65, 1.02, 0.42) * (photonRing * in.coreBoost * 1.45) +
      vec3<f32>(0.75, 0.92, 1.45) * (diskStreak * 1.25 + outerHalo * 0.55);
    let alpha = clamp((photonRing + diskStreak + outerHalo) * hollow * in.alpha, 0.0, 1.0);
    return vec4<f32>(bhCol * hollow * in.alpha, alpha);
  }

  let core = in.coreBoost * exp(-r2 * 14.5);
  let halo = 0.36 * exp(-r2 * 3.1);
  let intensity = (core + halo) * in.alpha;
  return vec4<f32>(in.color * intensity, intensity);
}
`;

export const MERGE_FLASH_RENDER_WGSL = /* wgsl */ `
${RENDER_UNIFORMS_WGSL}

@group(0) @binding(0) var<uniform> ru: RenderUniforms;
@group(0) @binding(1) var<storage, read> mergeFlashes: array<vec4<f32>>;

struct VSOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) quadUv: vec2<f32>,
  @location(1) progress: f32,
  @location(2) isBH: f32,
  @location(3) coreBoost: f32,
};

const QUAD_CORNERS = array<vec2<f32>, 6>(
  vec2<f32>(-1.0, -1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(-1.0, 1.0),
  vec2<f32>(1.0, -1.0),
  vec2<f32>(1.0, 1.0)
);

@vertex
fn vsMain(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32
) -> VSOut {
  var out: VSOut;
  let corner = QUAD_CORNERS[vid];
  let infoA = mergeFlashes[iid * 2u];
  let infoB = mergeFlashes[iid * 2u + 1u];
  let age = ru.selParams.z - infoA.w;
  if (infoA.w < -1.0 || age < 0.0 || age >= 0.52) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.quadUv = corner;
    out.progress = 1.0;
    out.isBH = 0.0;
    out.coreBoost = 1.0;
    return out;
  }

  var clip = ru.viewProj * vec4<f32>(infoA.xyz, 1.0);
  if (clip.w <= 0.0) {
    out.pos = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    out.quadUv = corner;
    out.progress = 1.0;
    out.isBH = 0.0;
    out.coreBoost = 1.0;
    return out;
  }

  let progress = clamp(age / 0.52, 0.0, 1.0);
  let worldScale = ru.forwardDir.w;
  let w = max(clip.w, 0.02 * worldScale);
  let basePx =
    (infoB.x * 1.45 * ru.viewport.w * ru.optics.x * ru.viewport.y * worldScale) /
    (w * 28.0);
  let pulse = 1.15 - 0.15 * progress;
  let px = clamp(basePx * pulse, 2.5, 48.0);
  clip.x += corner.x * (px / ru.viewport.x) * clip.w;
  clip.y += corner.y * (px / ru.viewport.y) * clip.w;

  out.pos = clip;
  out.quadUv = corner;
  out.progress = progress;
  out.isBH = infoB.y;
  out.coreBoost = select(1.0, 2.4, ru.selParams.y > 1.0);
  return out;
}

@fragment
fn fsMain(in: VSOut) -> @location(0) vec4<f32> {
  if (in.progress >= 1.0) { discard; }
  let r2 = dot(in.quadUv, in.quadUv);
  if (r2 > 1.0) { discard; }

  let fade = pow(1.0 - in.progress, 1.5);
  let core = exp(-r2 * 14.5) * 9.5 * fade * in.coreBoost;
  let halo = 0.42 * exp(-r2 * 3.1) * 3.4 * fade * in.coreBoost;

  let col = select(vec3<f32>(1.95, 2.25, 2.75), vec3<f32>(2.35, 1.65, 0.78), in.isBH > 0.5);
  let intensity = core + halo;
  return vec4<f32>(col * intensity, clamp(intensity, 0.0, 1.0));
}
`;

export const FULLSCREEN_VS_WGSL = /* wgsl */ `
struct QuadOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vsMain(@builtin(vertex_index) vid: u32) -> QuadOut {
  var out: QuadOut;
  let x = f32((vid << 1u) & 2u) * 2.0 - 1.0;
  let y = f32(vid & 2u) * 2.0 - 1.0;
  out.pos = vec4<f32>(x, y, 0.0, 1.0);
  out.uv = vec2<f32>(x * 0.5 + 0.5, 0.5 - y * 0.5);
  return out;
}
`;

export const BRIGHT_EXTRACT_WGSL = /* wgsl */ `
${FULLSCREEN_VS_WGSL}

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uScene: texture_2d<f32>;

@fragment
fn fsMain(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let s = textureSample(uScene, uSampler, uv);
  let col = s.rgb * min(1.0, s.a * 4.0);
  let lum = dot(col, vec3<f32>(0.2126, 0.7152, 0.0722));
  let soft = max(0.0, lum - 0.32) / (lum + 0.45);
  return vec4<f32>(col * soft, 1.0);
}
`;

export const GAUSSIAN_BLUR_WGSL = /* wgsl */ `
${FULLSCREEN_VS_WGSL}

struct BlurParams {
  direction: vec2<f32>,
  _pad: vec2<f32>,
};

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> bp: BlurParams;

@fragment
fn fsMain(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  var sum = textureSample(uTex, uSampler, uv).rgb * 0.227027;
  let off1 = bp.direction * 1.3846153846;
  let off2 = bp.direction * 3.2307692308;

  sum += textureSample(uTex, uSampler, uv + off1).rgb * 0.3162162162;
  sum += textureSample(uTex, uSampler, uv - off1).rgb * 0.3162162162;
  sum += textureSample(uTex, uSampler, uv + off2).rgb * 0.0702702703;
  sum += textureSample(uTex, uSampler, uv - off2).rgb * 0.0702702703;

  return vec4<f32>(sum, 1.0);
}
`;

export const HDR_COMPOSITE_WGSL = /* wgsl */ `
${FULLSCREEN_VS_WGSL}
${RENDER_UNIFORMS_WGSL}

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uScene: texture_2d<f32>;
@group(0) @binding(2) var uBloom: texture_2d<f32>;
@group(0) @binding(3) var<uniform> ru: RenderUniforms;

fn acesFilmic(x: vec3<f32>) -> vec3<f32> {
  let a = 2.51;
  let b = 0.03;
  let c = 2.43;
  let d = 0.59;
  let e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), vec3<f32>(0.0), vec3<f32>(1.0));
}

@fragment
fn fsMain(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let sceneCol = textureSample(uScene, uSampler, uv).rgb;
  let bloomCol = textureSample(uBloom, uSampler, uv).rgb;
  let exposure = ru.optics.y;
  let bloomStrength = ru.optics.z;

  let hdr = sceneCol + bloomCol * bloomStrength;
  let d = uv - vec2<f32>(0.5);
  let vig = 1.0 - dot(d, d) * 0.45;
  let spaceBg = vec3<f32>(0.011, 0.016, 0.036) * vig;

  let linearCol = (hdr + spaceBg) * exposure;
  let hdrMode = ru.selInfo.y;
  if (hdrMode == 1u) {
    // Extended linear shoulder peaking at 6.5x SDR white for Mac XDR / EDR displays
    let peak = 6.5;
    let mappedHdr = (linearCol * (1.0 + linearCol / (peak * peak))) / (1.0 + linearCol * 0.24);
    return vec4<f32>(mappedHdr, 1.0);
  }

  let mapped = acesFilmic(linearCol);
  let outCol = select(pow(mapped, vec3<f32>(1.0 / 2.2)), mapped, hdrMode == 2u);
  return vec4<f32>(outCol, 1.0);
}
`;

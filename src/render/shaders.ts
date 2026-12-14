export const BG_STAR_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aColor;
layout(location = 2) in float aSize;

uniform mat4 uViewProj;
uniform float uDpr;
uniform float uWorldScale;

out vec3 vColor;

void main() {
  vec4 clip = uViewProj * vec4(aPos, 0.0);
  if (clip.w <= 0.0) {
    gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
    gl_PointSize = 0.0;
    vColor = vec3(0.0);
    return;
  }
  gl_Position = vec4(clip.xy, 0.9999 * clip.w, clip.w);
  gl_PointSize = aSize * uDpr;
  vColor = aColor;
}
`;

export const BG_STAR_FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float alpha = exp(-r2 * 5.0);
  fragColor = vec4(vColor * alpha, alpha);
}
`;

export const GRID_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in float aAlpha;

uniform mat4 uViewProj;
out float vAlpha;

void main() {
  gl_Position = uViewProj * vec4(aPos, 1.0);
  vAlpha = aAlpha;
}
`;

export const GRID_FRAG = `#version 300 es
precision highp float;
in float vAlpha;
out vec4 fragColor;

void main() {
  fragColor = vec4(0.28, 0.56, 0.88, vAlpha);
}
`;

export const TRAIL_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos0;
layout(location = 1) in vec4 aCol0;
layout(location = 2) in vec3 aPos1;
layout(location = 3) in vec4 aCol1;

uniform mat4 uViewProj;
uniform vec2 uViewport;
uniform float uTrailWidth;
uniform float uDpr;

out vec4 vColor;
out float vEdgeDist;
out float vHalfWidth;
out float vSubFade;

void main() {
  vec4 c0 = uViewProj * vec4(aPos0, 1.0);
  vec4 c1 = uViewProj * vec4(aPos1, 1.0);
  vec4 col0 = aCol0;
  vec4 col1 = aCol1;

  if (c0.w <= 1e-4 && c1.w <= 1e-4) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    vColor = vec4(0.0);
    vEdgeDist = 0.0;
    vHalfWidth = 1.0;
    vSubFade = 0.0;
    return;
  }
  if (c0.w <= 1e-4) {
    float t = (1e-4 - c0.w) / max(1e-6, c1.w - c0.w);
    c0 = mix(c0, c1, t);
    col0 = mix(col0, col1, t);
  } else if (c1.w <= 1e-4) {
    float t = (1e-4 - c1.w) / max(1e-6, c0.w - c1.w);
    c1 = mix(c1, c0, t);
    col1 = mix(col1, col0, t);
  }

  vec2 s0 = (c0.xy / c0.w) * 0.5 * uViewport;
  vec2 s1 = (c1.xy / c1.w) * 0.5 * uViewport;
  vec2 seg = s1 - s0;
  float segLen = length(seg);
  if (segLen < 1e-4) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    vColor = vec4(0.0);
    vEdgeDist = 0.0;
    vHalfWidth = 1.0;
    vSubFade = 0.0;
    return;
  }

  vec2 dir = seg / segLen;
  vec2 perp = vec2(-dir.y, dir.x);

  float isEnd = float(gl_VertexID >> 1);
  float side = (gl_VertexID & 1) == 0 ? -1.0 : 1.0;

  float widthPx = max(0.3, uTrailWidth * uDpr);
  float halfWidth = 0.5 * widthPx;
  float expandPx = halfWidth + 0.5;
  float subFade = clamp(widthPx / 1.15, 0.28, 1.0);

  vec4 c = mix(c0, c1, isEnd);
  c.xy += (perp * side * expandPx) * (2.0 / uViewport) * c.w;

  gl_Position = c;
  vColor = mix(col0, col1, isEnd);
  vEdgeDist = side * expandPx;
  vHalfWidth = halfWidth;
  vSubFade = subFade;
}
`;

export const TRAIL_FRAG = `#version 300 es
precision highp float;
in vec4 vColor;
in float vEdgeDist;
in float vHalfWidth;
in float vSubFade;
out vec4 fragColor;

void main() {
  float dist = abs(vEdgeDist);
  float aa = 1.0 - smoothstep(max(0.0, vHalfWidth - 0.5), vHalfWidth + 0.5, dist);
  float a = vColor.a * aa * vSubFade;
  if (a <= 0.001) discard;
  // Blend mode is (SRC_ALPHA, ONE): keep flat full-width intensity and linear 1px edge AA
  fragColor = vec4(vColor.rgb * vColor.a, a);
}
`;

export const GALAXY_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aColor;
layout(location = 2) in float aSize;

uniform mat4 uViewProj;
uniform float uViewportHeight;
uniform float uStarSize;
uniform float uParticleScale;
uniform float uWorldScale;

out vec3 vColor;
out float vAlpha;
out float vBlackHole;

void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_Position = clip;

  vBlackHole = aSize < 0.0 ? 1.0 : 0.0;
  float absSize = abs(aSize);
  float w = max(clip.w, 0.02 * uWorldScale);
  float px = (absSize * uStarSize * uParticleScale * uViewportHeight * uWorldScale) / (w * 28.0);
  gl_PointSize = clamp(px, vBlackHole > 0.5 ? 10.0 : 1.2, 140.0);

  float subpixelFade = clamp(px / 1.4, 0.35, 1.0);
  vColor = aColor;
  vAlpha = subpixelFade;
}
`;

export const GALAXY_FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
in float vBlackHole;
uniform float uHdrCoreBoost;

out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;

  if (vBlackHole > 0.5) {
    float r = sqrt(r2);
    float hollow = smoothstep(0.28, 0.40, r);
    float photonRing = exp(-pow((r - 0.43) / 0.065, 2.0));
    float diskStreak = exp(-pow(p.y / 0.14, 2.0)) * exp(-r2 * 2.1) * smoothstep(0.24, 0.46, r);
    float outerHalo = exp(-r2 * 3.8) * smoothstep(0.28, 0.55, r);
    vec3 col =
      vec3(1.65, 1.02, 0.42) * (photonRing * uHdrCoreBoost * 1.45) +
      vec3(0.75, 0.92, 1.45) * (diskStreak * 1.25 + outerHalo * 0.55);
    float alpha = clamp((photonRing + diskStreak + outerHalo) * hollow * vAlpha, 0.0, 1.0);
    fragColor = vec4(col * hollow * vAlpha, alpha);
    return;
  }

  float core = uHdrCoreBoost * exp(-r2 * 14.5);
  float halo = 0.36 * exp(-r2 * 3.1);
  float intensity = (core + halo) * vAlpha;

  fragColor = vec4(vColor * intensity, intensity);
}
`;

export const QUAD_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const BRIGHT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
out vec4 fragColor;

void main() {
  vec4 s = texture(uScene, vUv);
  // Scene alpha masks bloom to stars/black holes/flashes so wide trails stay razor-sharp
  vec3 col = s.rgb * min(1.0, s.a * 4.0);
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float soft = max(0.0, lum - 0.32) / (lum + 0.45);
  fragColor = vec4(col * soft, 1.0);
}
`;

export const BLUR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDirection;
out vec4 fragColor;

void main() {
  vec3 sum = texture(uTex, vUv).rgb * 0.227027;
  vec2 off1 = uDirection * 1.3846153846;
  vec2 off2 = uDirection * 3.2307692308;

  sum += texture(uTex, vUv + off1).rgb * 0.3162162162;
  sum += texture(uTex, vUv - off1).rgb * 0.3162162162;
  sum += texture(uTex, vUv + off2).rgb * 0.0702702703;
  sum += texture(uTex, vUv - off2).rgb * 0.0702702703;

  fragColor = vec4(sum, 1.0);
}
`;

export const COMPOSITE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uExposure;
uniform float uBloomStrength;
uniform float uHdrOutput;

out vec4 fragColor;

vec3 acesFilmic(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec3 sceneCol = texture(uScene, vUv).rgb;
  vec3 bloomCol = texture(uBloom, vUv).rgb;

  vec3 hdr = sceneCol + bloomCol * uBloomStrength;

  vec2 d = vUv - 0.5;
  float vig = 1.0 - dot(d, d) * 0.45;
  vec3 spaceBg = vec3(0.011, 0.016, 0.036) * vig;

  vec3 linearCol = (hdr + spaceBg) * uExposure;
  if (uHdrOutput > 0.5 && uHdrOutput < 1.5) {
    // Extended linear shoulder peaking at 6.5x SDR white for Mac XDR / EDR displays
    float peak = 6.5;
    vec3 mappedHdr = (linearCol * (1.0 + linearCol / (peak * peak))) / (1.0 + linearCol * 0.24);
    fragColor = vec4(mappedHdr, 1.0);
    return;
  }

  vec3 mapped = acesFilmic(linearCol);
  vec3 outCol = uHdrOutput > 1.5 ? mapped : pow(mapped, vec3(1.0 / 2.2));
  fragColor = vec4(outCol, 1.0);
}
`;

export const MERGE_FLASH_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aParams; // x: progress [0..1], y: scale, z: isBH

uniform mat4 uViewProj;
uniform float uViewportHeight;
uniform float uStarSize;
uniform float uParticleScale;
uniform float uWorldScale;

out vec3 vParams;

void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_Position = clip;
  vParams = aParams;
  float w = max(clip.w, 0.02 * uWorldScale);
  float basePx = (aParams.y * 1.45 * uStarSize * uParticleScale * uViewportHeight * uWorldScale) / (w * 28.0);
  float pulse = 1.15 - 0.15 * clamp(aParams.x, 0.0, 1.0);
  gl_PointSize = clamp(basePx * pulse, 2.5, 48.0);
}
`;

export const MERGE_FLASH_FRAG = `#version 300 es
precision highp float;
in vec3 vParams;
uniform float uHdrCoreBoost;
out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;

  float progress = clamp(vParams.x, 0.0, 1.0);
  float isBH = vParams.z;
  float fade = pow(1.0 - progress, 1.5);

  float core = exp(-r2 * 14.5) * 9.5 * fade * uHdrCoreBoost;
  float halo = 0.42 * exp(-r2 * 3.1) * 3.4 * fade * uHdrCoreBoost;

  vec3 col = isBH > 0.5
    ? vec3(2.35, 1.65, 0.78)
    : vec3(1.95, 2.25, 2.75);

  float intensity = core + halo;
  fragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
}
`;

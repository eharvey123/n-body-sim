import { createRng } from '../sim/initialConditions';
import { MergerFlashEvent } from '../sim/mergers';
import { VisualConfig } from '../types';
import {
  BG_STAR_FRAG,
  BG_STAR_VERT,
  BLUR_FRAG,
  BRIGHT_FRAG,
  COMPOSITE_FRAG,
  GALAXY_FRAG,
  GALAXY_VERT,
  GRID_FRAG,
  GRID_VERT,
  MERGE_FLASH_FRAG,
  MERGE_FLASH_VERT,
  QUAD_VERT,
  TRAIL_FRAG,
  TRAIL_VERT,
} from './shaders';

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create WebGL program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || 'Unknown program link error';
    gl.deleteProgram(prog);
    throw new Error(info);
  }
  return prog;
}

interface FramebufferTarget {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
  width: number;
  height: number;
}

/**
 * WebGL2 HDR + Separable Gaussian Bloom renderer supporting N-body particles,
 * fading orbital trails for few-body systems, and scale-invariant camera framing.
 */
export class GalaxyRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly canvas: HTMLCanvasElement;
  private readonly useHalfFloat: boolean;
  private readonly hdrDisplayScreen: boolean;
  private hdrSwapchainActive = false;

  private readonly bgProgram: WebGLProgram;
  private readonly gridProgram: WebGLProgram;
  private readonly trailProgram: WebGLProgram;
  private readonly galaxyProgram: WebGLProgram;
  private readonly flashProgram: WebGLProgram;
  private readonly brightProgram: WebGLProgram;
  private readonly blurProgram: WebGLProgram;
  private readonly compositeProgram: WebGLProgram;

  private readonly uBgViewProj: WebGLUniformLocation | null;
  private readonly uBgDpr: WebGLUniformLocation | null;
  private readonly uBgWorldScale: WebGLUniformLocation | null;
  private readonly uGridViewProj: WebGLUniformLocation | null;
  private readonly uTrailViewProj: WebGLUniformLocation | null;
  private readonly uTrailViewport: WebGLUniformLocation | null;
  private readonly uTrailWidth: WebGLUniformLocation | null;
  private readonly uTrailDpr: WebGLUniformLocation | null;
  private readonly uGalViewProj: WebGLUniformLocation | null;
  private readonly uGalViewportH: WebGLUniformLocation | null;
  private readonly uGalStarSize: WebGLUniformLocation | null;
  private readonly uGalWorldScale: WebGLUniformLocation | null;
  private readonly uGalParticleScale: WebGLUniformLocation | null;
  private readonly uGalHdrBoost: WebGLUniformLocation | null;
  private readonly uFlashViewProj: WebGLUniformLocation | null;
  private readonly uFlashViewportH: WebGLUniformLocation | null;
  private readonly uFlashStarSize: WebGLUniformLocation | null;
  private readonly uFlashParticleScale: WebGLUniformLocation | null;
  private readonly uFlashWorldScale: WebGLUniformLocation | null;
  private readonly uFlashHdrBoost: WebGLUniformLocation | null;
  private readonly uBrightScene: WebGLUniformLocation | null;
  private readonly uBlurTex: WebGLUniformLocation | null;
  private readonly uBlurDir: WebGLUniformLocation | null;
  private readonly uCompScene: WebGLUniformLocation | null;
  private readonly uCompBloom: WebGLUniformLocation | null;
  private readonly uCompExposure: WebGLUniformLocation | null;
  private readonly uCompBloomStrength: WebGLUniformLocation | null;
  private readonly uCompHdrOutput: WebGLUniformLocation | null;

  private readonly bgVao: WebGLVertexArrayObject;
  private readonly bgVbo: WebGLBuffer;
  private readonly bgCount = 2400;

  private readonly gridVao: WebGLVertexArrayObject;
  private readonly gridVbo: WebGLBuffer;
  private gridVertexCount = 0;
  private lastGridRadius = -1;

  private readonly trailVao: WebGLVertexArrayObject;
  private readonly trailVbo: WebGLBuffer;
  private allocatedTrailVerts = 0;

  private readonly galaxyVao: WebGLVertexArrayObject;
  private readonly galaxyVbo: WebGLBuffer;
  private allocatedParticles = 0;

  private readonly quadVao: WebGLVertexArrayObject;
  private readonly quadVbo: WebGLBuffer;
  private readonly flashVao: WebGLVertexArrayObject;
  private readonly flashVbo: WebGLBuffer;
  private readonly flashData = new Float32Array(128 * 6);
  private readonly activeFlashes: {
    x: number;
    y: number;
    z: number;
    birthMs: number;
    scale: number;
    isBH: number;
  }[] = [];

  private sceneTarget: FramebufferTarget | null = null;
  private bloomA: FramebufferTarget | null = null;
  private bloomB: FramebufferTarget | null = null;
  private width = 0;
  private height = 0;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      throw new Error('WebGL2 is not supported in this browser.');
    }
    this.gl = gl;

    const extColorFloat = gl.getExtension('EXT_color_buffer_float');
    const extHalfLinear = gl.getExtension('OES_texture_float_linear');
    this.useHalfFloat = Boolean(extColorFloat && extHalfLinear);
    this.hdrDisplayScreen =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(dynamic-range: high)')?.matches === true;

    if (this.hdrDisplayScreen && this.useHalfFloat) {
      this.tryConfigureHdrDrawingBuffer(1, 1);
    }

    this.bgProgram = createProgram(gl, BG_STAR_VERT, BG_STAR_FRAG);
    this.gridProgram = createProgram(gl, GRID_VERT, GRID_FRAG);
    this.trailProgram = createProgram(gl, TRAIL_VERT, TRAIL_FRAG);
    this.galaxyProgram = createProgram(gl, GALAXY_VERT, GALAXY_FRAG);
    this.flashProgram = createProgram(gl, MERGE_FLASH_VERT, MERGE_FLASH_FRAG);
    this.brightProgram = createProgram(gl, QUAD_VERT, BRIGHT_FRAG);
    this.blurProgram = createProgram(gl, QUAD_VERT, BLUR_FRAG);
    this.compositeProgram = createProgram(gl, QUAD_VERT, COMPOSITE_FRAG);

    this.uBgViewProj = gl.getUniformLocation(this.bgProgram, 'uViewProj');
    this.uBgDpr = gl.getUniformLocation(this.bgProgram, 'uDpr');
    this.uBgWorldScale = gl.getUniformLocation(this.bgProgram, 'uWorldScale');
    this.uGridViewProj = gl.getUniformLocation(this.gridProgram, 'uViewProj');
    this.uTrailViewProj = gl.getUniformLocation(this.trailProgram, 'uViewProj');
    this.uTrailViewport = gl.getUniformLocation(this.trailProgram, 'uViewport');
    this.uTrailWidth = gl.getUniformLocation(this.trailProgram, 'uTrailWidth');
    this.uTrailDpr = gl.getUniformLocation(this.trailProgram, 'uDpr');
    this.uGalViewProj = gl.getUniformLocation(this.galaxyProgram, 'uViewProj');
    this.uGalViewportH = gl.getUniformLocation(this.galaxyProgram, 'uViewportHeight');
    this.uGalStarSize = gl.getUniformLocation(this.galaxyProgram, 'uStarSize');
    this.uGalWorldScale = gl.getUniformLocation(this.galaxyProgram, 'uWorldScale');
    this.uGalParticleScale = gl.getUniformLocation(this.galaxyProgram, 'uParticleScale');
    this.uGalHdrBoost = gl.getUniformLocation(this.galaxyProgram, 'uHdrCoreBoost');
    this.uFlashViewProj = gl.getUniformLocation(this.flashProgram, 'uViewProj');
    this.uFlashViewportH = gl.getUniformLocation(this.flashProgram, 'uViewportHeight');
    this.uFlashStarSize = gl.getUniformLocation(this.flashProgram, 'uStarSize');
    this.uFlashParticleScale = gl.getUniformLocation(this.flashProgram, 'uParticleScale');
    this.uFlashWorldScale = gl.getUniformLocation(this.flashProgram, 'uWorldScale');
    this.uFlashHdrBoost = gl.getUniformLocation(this.flashProgram, 'uHdrCoreBoost');
    this.uBrightScene = gl.getUniformLocation(this.brightProgram, 'uScene');
    this.uBlurTex = gl.getUniformLocation(this.blurProgram, 'uTex');
    this.uBlurDir = gl.getUniformLocation(this.blurProgram, 'uDirection');
    this.uCompScene = gl.getUniformLocation(this.compositeProgram, 'uScene');
    this.uCompBloom = gl.getUniformLocation(this.compositeProgram, 'uBloom');
    this.uCompExposure = gl.getUniformLocation(this.compositeProgram, 'uExposure');
    this.uCompBloomStrength = gl.getUniformLocation(this.compositeProgram, 'uBloomStrength');
    this.uCompHdrOutput = gl.getUniformLocation(this.compositeProgram, 'uHdrOutput');

    // 1. Background starfield VAO
    const bgData = new Float32Array(this.bgCount * 7);
    const rng = createRng(1337);
    for (let i = 0; i < this.bgCount; i++) {
      const i7 = i * 7;
      const theta = rng() * Math.PI * 2;
      const cosPhi = 2 * rng() - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const r = 760 + rng() * 140;

      bgData[i7] = r * sinPhi * Math.cos(theta);
      bgData[i7 + 1] = r * sinPhi * Math.sin(theta);
      bgData[i7 + 2] = r * cosPhi;

      const temp = rng();
      const bright = 0.25 + 0.65 * Math.pow(rng(), 2.2);
      bgData[i7 + 3] = bright * (0.78 + 0.32 * temp);
      bgData[i7 + 4] = bright * (0.82 + 0.12 * temp);
      bgData[i7 + 5] = bright * (1.05 - 0.35 * temp);
      bgData[i7 + 6] = 1.0 + 1.8 * Math.pow(rng(), 3.0);
    }

    this.bgVao = gl.createVertexArray()!;
    this.bgVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.bgVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bgVbo);
    gl.bufferData(gl.ARRAY_BUFFER, bgData, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);

    // 2. Reference Grid VAO
    this.gridVao = gl.createVertexArray()!;
    this.gridVbo = gl.createBuffer()!;
    this.rebuildReferenceGrid(32);

    // 3. Instanced Screen-Space Orbital Trail Ribbon VAO (2 endpoints = 14 floats = 56 bytes per segment instance)
    this.trailVao = gl.createVertexArray()!;
    this.trailVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.trailVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.trailVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 56, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 56, 12);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 56, 28);
    gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 56, 40);
    gl.vertexAttribDivisor(3, 1);

    // 4. Dynamic Galaxy Particle VAO (7 floats per particle = 28 bytes)
    this.galaxyVao = gl.createVertexArray()!;
    this.galaxyVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.galaxyVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.galaxyVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);

    // 5. Fullscreen Quad VAO
    this.quadVao = gl.createVertexArray()!;
    this.quadVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);

    // 6. Merger Flash Overlay VAO (6 floats per flash: pos3 + params3)
    this.flashVao = gl.createVertexArray()!;
    this.flashVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.flashVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.flashVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.flashData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);

    gl.bindVertexArray(null);
  }

  triggerMergerFlashes(events: MergerFlashEvent[]): void {
    if (events.length === 0) return;
    const now = performance.now();
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (this.activeFlashes.length >= 128) {
        this.activeFlashes.shift();
      }
      this.activeFlashes.push({
        x: ev.x,
        y: ev.y,
        z: ev.z,
        birthMs: now,
        scale: ev.scale,
        isBH: ev.isBH ? 1 : 0,
      });
    }
  }

  private rebuildReferenceGrid(radiusPhys: number): void {
    if (Math.abs(radiusPhys - this.lastGridRadius) < 0.01) return;
    this.lastGridRadius = radiusPhys;

    const gl = this.gl;
    const verts: number[] = [];
    const rings = [0.5, 1.0, 1.5, 2.0];
    const segs = 96;

    for (const mult of rings) {
      const rad = radiusPhys * mult;
      const alpha = mult === 1.0 ? 0.24 : 0.11;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        verts.push(
          rad * Math.cos(a0),
          rad * Math.sin(a0),
          0,
          alpha,
          rad * Math.cos(a1),
          rad * Math.sin(a1),
          0,
          alpha
        );
      }
    }

    const outer = radiusPhys * 2.0;
    for (let s = 0; s < 4; s++) {
      const a = (s * Math.PI) / 4;
      const dx = Math.cos(a) * outer;
      const dy = Math.sin(a) * outer;
      verts.push(-dx, -dy, 0, 0.09, dx, dy, 0, 0.09);
    }

    this.gridVertexCount = verts.length / 4;
    gl.bindVertexArray(this.gridVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gridVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
    gl.bindVertexArray(null);
  }

  private createTarget(w: number, h: number): FramebufferTarget {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    if (this.useHalfFloat) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        w,
        h,
        0,
        gl.RGBA,
        gl.HALF_FLOAT,
        null
      );
    } else {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        w,
        h,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null
      );
    }

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      tex,
      0
    );

    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error(`Framebuffer incomplete: status ${status}`);
    }

    return { fbo, tex, width: w, height: h };
  }

  private deleteTarget(target: FramebufferTarget | null): void {
    if (!target) return;
    this.gl.deleteFramebuffer(target.fbo);
    this.gl.deleteTexture(target.tex);
  }

  resize(): { width: number; height: number; aspect: number } {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const clientW = Math.max(1, this.canvas.clientWidth);
    const clientH = Math.max(1, this.canvas.clientHeight);
    const w = Math.max(1, Math.round(clientW * dpr));
    const h = Math.max(1, Math.round(clientH * dpr));

    if (w !== this.width || h !== this.height || dpr !== this.dpr) {
      this.width = w;
      this.height = h;
      this.dpr = dpr;
      this.canvas.width = w;
      this.canvas.height = h;
      if (this.hdrDisplayScreen && this.useHalfFloat) {
        this.tryConfigureHdrDrawingBuffer(w, h);
      }

      this.deleteTarget(this.sceneTarget);
      this.deleteTarget(this.bloomA);
      this.deleteTarget(this.bloomB);

      this.sceneTarget = this.createTarget(w, h);
      const bw = Math.max(1, w >> 2);
      const bh = Math.max(1, h >> 2);
      this.bloomA = this.createTarget(bw, bh);
      this.bloomB = this.createTarget(bw, bh);
    }

    return { width: this.width, height: this.height, aspect: this.width / this.height };
  }

  render(
    particleBuffer: Float32Array,
    particleCount: number,
    viewProj: Float32Array,
    visual: VisualConfig,
    radiusPhys: number,
    trailBuffer?: Float32Array,
    trailVertexCount = 0,
    uploadParticles = true,
    uploadTrails = true
  ): void {
    const gl = this.gl;
    if (!this.sceneTarget || !this.bloomA || !this.bloomB) {
      this.resize();
    }
    const sceneTarget = this.sceneTarget!;
    const bloomA = this.bloomA!;
    const bloomB = this.bloomB!;
    const worldScale = Math.max(0.02, radiusPhys / 32.0);

    // Upload particle vertex data only when particles changed
    if (uploadParticles) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.galaxyVbo);
      if (particleCount > this.allocatedParticles) {
        gl.bufferData(gl.ARRAY_BUFFER, particleCount * 7 * 4, gl.DYNAMIC_DRAW);
        this.allocatedParticles = particleCount;
      }
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        0,
        particleBuffer.subarray(0, particleCount * 7)
      );
    }

    // Upload trail vertex data if active and updated (geometric growth avoids per-frame VBO churn)
    if (uploadTrails && trailBuffer && trailVertexCount > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.trailVbo);
      if (trailVertexCount > this.allocatedTrailVerts) {
        let nextVerts = Math.max(4096, this.allocatedTrailVerts);
        while (nextVerts < trailVertexCount) {
          nextVerts =
            nextVerts < 262_144
              ? nextVerts * 2
              : Math.ceil((nextVerts * 1.5) / 4096) * 4096;
        }
        this.allocatedTrailVerts = nextVerts;
        gl.bufferData(
          gl.ARRAY_BUFFER,
          this.allocatedTrailVerts * 7 * 4,
          gl.DYNAMIC_DRAW
        );
      }
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        0,
        trailBuffer.subarray(0, trailVertexCount * 7)
      );
    }

    // 1. Render scene into offscreen HDR framebuffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneTarget.fbo);
    gl.viewport(0, 0, sceneTarget.width, sceneTarget.height);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);

    // Background stars
    gl.useProgram(this.bgProgram);
    gl.uniformMatrix4fv(this.uBgViewProj, false, viewProj);
    gl.uniform1f(this.uBgDpr, this.dpr);
    gl.uniform1f(this.uBgWorldScale, worldScale);
    gl.bindVertexArray(this.bgVao);
    gl.drawArrays(gl.POINTS, 0, this.bgCount);

    // Keep reference grid & orbital trails out of the bloom alpha mask so wide ribbons stay crisp
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);

    // Optional reference grid
    if (visual.showReferenceGrid) {
      this.rebuildReferenceGrid(radiusPhys);
      gl.useProgram(this.gridProgram);
      gl.uniformMatrix4fv(this.uGridViewProj, false, viewProj);
      gl.bindVertexArray(this.gridVao);
      gl.drawArrays(gl.LINES, 0, this.gridVertexCount);
    }

    // Anti-aliased screen-space variable-width orbital trail ribbons
    const trailSegCount = trailVertexCount >> 1;
    if (trailSegCount > 0) {
      gl.useProgram(this.trailProgram);
      gl.uniformMatrix4fv(this.uTrailViewProj, false, viewProj);
      gl.uniform2f(this.uTrailViewport, sceneTarget.width, sceneTarget.height);
      gl.uniform1f(this.uTrailWidth, visual.trailWidth);
      gl.uniform1f(this.uTrailDpr, this.dpr);
      gl.bindVertexArray(this.trailVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, trailSegCount);
    }

    // Restore bloom-mask alpha write for stars, black holes, and merger flashes
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);

    // N-body stars / super-particles
    gl.useProgram(this.galaxyProgram);
    gl.uniformMatrix4fv(this.uGalViewProj, false, viewProj);
    gl.uniform1f(this.uGalViewportH, sceneTarget.height);
    gl.uniform1f(this.uGalStarSize, visual.starSize);
    gl.uniform1f(this.uGalWorldScale, worldScale);

    const particleScale =
      particleCount <= 25
        ? 2.2
        : particleCount <= 1000
          ? 1.55
          : Math.min(1.5, Math.max(0.55, Math.sqrt(50000 / particleCount)));
    gl.uniform1f(this.uGalParticleScale, particleScale);
    const useHdrBoost =
      (this.hdrSwapchainActive || this.hdrDisplayScreen) && visual.hdrDisplay;
    gl.uniform1f(this.uGalHdrBoost, useHdrBoost ? 2.4 : 1.0);

    gl.bindVertexArray(this.galaxyVao);
    gl.drawArrays(gl.POINTS, 0, particleCount);

    // Brief HDR brightness pulse sized tightly to the merged star sprite itself
    if (this.activeFlashes.length > 0) {
      const now = performance.now();
      const durationMs = 520;
      let writeIdx = 0;
      for (let i = 0; i < this.activeFlashes.length; i++) {
        const f = this.activeFlashes[i];
        const age = now - f.birthMs;
        if (age >= durationMs) continue;
        this.activeFlashes[writeIdx] = f;
        const o = writeIdx * 6;
        this.flashData[o] = f.x;
        this.flashData[o + 1] = f.y;
        this.flashData[o + 2] = f.z;
        this.flashData[o + 3] = Math.min(1, Math.max(0, age / durationMs));
        this.flashData[o + 4] = f.scale;
        this.flashData[o + 5] = f.isBH;
        writeIdx++;
      }
      this.activeFlashes.length = writeIdx;

      if (writeIdx > 0) {
        gl.useProgram(this.flashProgram);
        gl.uniformMatrix4fv(this.uFlashViewProj, false, viewProj);
        gl.uniform1f(this.uFlashViewportH, sceneTarget.height);
        gl.uniform1f(this.uFlashStarSize, visual.starSize);
        gl.uniform1f(this.uFlashParticleScale, particleScale);
        gl.uniform1f(this.uFlashWorldScale, worldScale);
        gl.uniform1f(this.uFlashHdrBoost, useHdrBoost ? 2.4 : 1.0);
        gl.bindVertexArray(this.flashVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.flashVbo);
        gl.bufferSubData(
          gl.ARRAY_BUFFER,
          0,
          this.flashData.subarray(0, writeIdx * 6)
        );
        gl.drawArrays(gl.POINTS, 0, writeIdx);
      }
    }

    gl.disable(gl.BLEND);

    // 2. Bloom extraction + separable 9-tap Gaussian blur (2 passes)
    gl.bindVertexArray(this.quadVao);
    if (visual.bloomStrength > 0.001) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fbo);
      gl.viewport(0, 0, bloomA.width, bloomA.height);
      gl.useProgram(this.brightProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneTarget.tex);
      gl.uniform1i(this.uBrightScene, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.useProgram(this.blurProgram);

      for (let pass = 0; pass < 2; pass++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, bloomB.fbo);
        gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
        gl.uniform1i(this.uBlurTex, 0);
        gl.uniform2f(this.uBlurDir, 1 / bloomA.width, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fbo);
        gl.bindTexture(gl.TEXTURE_2D, bloomB.tex);
        gl.uniform1i(this.uBlurTex, 0);
        gl.uniform2f(this.uBlurDir, 0, 1 / bloomA.height);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fbo);
      gl.viewport(0, 0, bloomA.width, bloomA.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    // 3. Final ACES Filmic HDR Composite to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.compositeProgram);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneTarget.tex);
    gl.uniform1i(this.uCompScene, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
    gl.uniform1i(this.uCompBloom, 1);

    gl.uniform1f(this.uCompExposure, visual.exposure);
    gl.uniform1f(this.uCompBloomStrength, visual.bloomStrength);
    const hdrOutputMode = this.hdrSwapchainActive
      ? visual.hdrDisplay
        ? 1.0
        : 2.0
      : 0.0;
    gl.uniform1f(this.uCompHdrOutput, hdrOutputMode);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }

  isHdrActive(): boolean {
    return this.hdrSwapchainActive;
  }

  private tryConfigureHdrDrawingBuffer(w: number, h: number): void {
    const glAny = this.gl as unknown as {
      drawingBufferStorage?: (
        internalformat: number,
        width: number,
        height: number
      ) => void;
    };
    if (typeof glAny.drawingBufferStorage !== 'function') {
      this.hdrSwapchainActive = false;
      return;
    }
    try {
      const canvasAny = this.canvas as unknown as {
        configureHighDynamicRange?: (opts: { mode: string }) => void;
      };
      canvasAny.configureHighDynamicRange?.({ mode: 'extended' });
      glAny.drawingBufferStorage(this.gl.RGBA16F, w, h);
      this.hdrSwapchainActive = this.gl.getError() === this.gl.NO_ERROR;
    } catch {
      this.hdrSwapchainActive = false;
    }
  }

  dispose(): void {
    const gl = this.gl;
    this.deleteTarget(this.sceneTarget);
    this.deleteTarget(this.bloomA);
    this.deleteTarget(this.bloomB);
    gl.deleteBuffer(this.bgVbo);
    gl.deleteVertexArray(this.bgVao);
    gl.deleteBuffer(this.gridVbo);
    gl.deleteVertexArray(this.gridVao);
    gl.deleteBuffer(this.trailVbo);
    gl.deleteVertexArray(this.trailVao);
    gl.deleteBuffer(this.galaxyVbo);
    gl.deleteVertexArray(this.galaxyVao);
    gl.deleteBuffer(this.quadVbo);
    gl.deleteVertexArray(this.quadVao);
    gl.deleteBuffer(this.flashVbo);
    gl.deleteVertexArray(this.flashVao);
    gl.deleteProgram(this.bgProgram);
    gl.deleteProgram(this.gridProgram);
    gl.deleteProgram(this.trailProgram);
    gl.deleteProgram(this.galaxyProgram);
    gl.deleteProgram(this.flashProgram);
    gl.deleteProgram(this.brightProgram);
    gl.deleteProgram(this.blurProgram);
    gl.deleteProgram(this.compositeProgram);
  }
}

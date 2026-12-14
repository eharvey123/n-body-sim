import { CameraPreset } from '../types';

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function mulMat4(
  out: Float32Array,
  a: ArrayLike<number>,
  b: ArrayLike<number>
): void {
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
}

/**
 * Smoothly damped 3D spherical orbit camera using Z-up coordinates,
 * scaling zoom bounds and clip planes cleanly to any physical radius.
 */
export class OrbitCamera {
  azimuth = 0.65;
  elevation = 0.56;
  distance = 72;
  scaleRadius = 32;
  target: [number, number, number] = [0, 0, 0];

  targetAzimuth = 0.65;
  targetElevation = 0.56;
  targetDistance = 72;
  targetCenter: [number, number, number] = [0, 0, 0];

  isInteracting = false;
  lockedTarget: [number, number, number] | null = null;
  corotateEnabled = false;
  corotateAngle = 0;

  private readonly viewMat = new Float64Array(16);
  private readonly projMat = new Float64Array(16);
  private readonly projMatWebGPU = new Float64Array(16);
  readonly viewProj = new Float32Array(16);
  readonly viewProjWebGPU = new Float32Array(16);
  readonly eyePos: [number, number, number] = [0, 0, 0];
  readonly forwardDir: [number, number, number] = [0, 0, -1];
  readonly rightDir: [number, number, number] = [1, 0, 0];
  readonly upDir: [number, number, number] = [0, 1, 0];
  private lastAspect = 16 / 9;

  setPreset(preset: CameraPreset, radiusPhys = 32): void {
    this.scaleRadius = Math.max(0.5, radiusPhys);
    const baseDist = this.scaleRadius * 2.25;
    if (!this.lockedTarget) {
      this.targetCenter = [0, 0, 0];
    }
    if (preset === 'top') {
      this.targetElevation = 1.48;
      this.targetDistance = baseDist * 1.08;
    } else if (preset === 'edge') {
      this.targetElevation = 0.04;
      this.targetDistance = baseDist * 0.96;
    } else {
      this.targetElevation = 0.56;
      this.targetDistance = baseDist;
    }
  }

  /**
   * Locks (or unlocks) the camera orbit/zoom center strictly to a moving target position
   * with zero exponential tracking lag so the selected star remains dead-center.
   */
  setLockedTarget(pos: [number, number, number] | null): void {
    if (!pos) {
      if (this.corotateAngle !== 0) {
        this.azimuth += this.corotateAngle;
        this.targetAzimuth += this.corotateAngle;
      }
      this.corotateAngle = 0;
      this.lockedTarget = null;
      return;
    }
    if (!this.lockedTarget) {
      this.lockedTarget = [pos[0], pos[1], pos[2]];
      if (this.corotateEnabled && Math.hypot(pos[0], pos[1]) > 1e-5) {
        const nextAngle = Math.atan2(pos[1], pos[0]);
        this.azimuth -= nextAngle;
        this.targetAzimuth -= nextAngle;
        this.corotateAngle = nextAngle;
      }
    } else {
      this.lockedTarget[0] = pos[0];
      this.lockedTarget[1] = pos[1];
      this.lockedTarget[2] = pos[2];
      if (this.corotateEnabled && Math.hypot(pos[0], pos[1]) > 1e-5) {
        this.corotateAngle = Math.atan2(pos[1], pos[0]);
      } else {
        this.corotateAngle = 0;
      }
    }
    this.targetCenter[0] = pos[0];
    this.targetCenter[1] = pos[1];
    this.targetCenter[2] = pos[2];
    this.target[0] = pos[0];
    this.target[1] = pos[1];
    this.target[2] = pos[2];
  }

  /**
   * Toggles frame corotation around Z for the locked target without visual camera jumps.
   */
  setCorotate(enabled: boolean): void {
    if (this.corotateEnabled === enabled) return;
    this.corotateEnabled = enabled;
    if (!this.lockedTarget) {
      this.corotateAngle = 0;
      return;
    }
    if (enabled) {
      const rXY = Math.hypot(this.lockedTarget[0], this.lockedTarget[1]);
      const angle = rXY > 1e-5 ? Math.atan2(this.lockedTarget[1], this.lockedTarget[0]) : 0;
      this.azimuth -= angle;
      this.targetAzimuth -= angle;
      this.corotateAngle = angle;
    } else {
      this.azimuth += this.corotateAngle;
      this.targetAzimuth += this.corotateAngle;
      this.corotateAngle = 0;
    }
  }

  orbit(deltaAzimuth: number, deltaElevation: number): void {
    this.targetAzimuth += deltaAzimuth;
    this.targetElevation = clamp(this.targetElevation + deltaElevation, -1.48, 1.48);
  }

  zoom(scaleFactor: number): void {
    const minD = this.lockedTarget
      ? Math.max(1e-5, this.scaleRadius * 0.0001)
      : this.scaleRadius * 0.14;
    // Unbounded zoom-out (guarded only against float32 projection overflow)
    const maxD = 1e15;
    this.targetDistance = clamp(this.targetDistance * scaleFactor, minD, maxD);
  }

  pan(dxScreen: number, dyScreen: number): void {
    if (this.lockedTarget) return;
    const cosA = Math.cos(this.azimuth);
    const sinA = Math.sin(this.azimuth);
    const sinE = Math.sin(this.elevation);
    const cosE = Math.cos(this.elevation);

    const rx = -sinA;
    const ry = cosA;
    const ux = -cosA * sinE;
    const uy = -sinA * sinE;
    const uz = cosE;

    const scale = this.distance * 0.0014;
    const maxPan = Math.max(this.scaleRadius * 1.8, this.distance * 2.0);
    this.targetCenter[0] = clamp(
      this.targetCenter[0] - (rx * dxScreen - ux * dyScreen) * scale,
      -maxPan,
      maxPan
    );
    this.targetCenter[1] = clamp(
      this.targetCenter[1] - (ry * dxScreen - uy * dyScreen) * scale,
      -maxPan,
      maxPan
    );
    this.targetCenter[2] = clamp(
      this.targetCenter[2] + uz * dyScreen * scale,
      -maxPan,
      maxPan
    );
  }

  update(dtSeconds: number, autoOrbit: boolean, aspect: number): void {
    if (autoOrbit && !this.isInteracting) {
      this.targetAzimuth += dtSeconds * 0.095;
    }

    const alpha = 1 - Math.exp(-dtSeconds * 8.5);
    this.azimuth += (this.targetAzimuth - this.azimuth) * alpha;
    this.elevation += (this.targetElevation - this.elevation) * alpha;
    if (this.distance > 1e-9 && this.targetDistance > 1e-9) {
      this.distance *= Math.pow(this.targetDistance / this.distance, alpha);
    } else {
      this.distance += (this.targetDistance - this.distance) * alpha;
    }
    if (this.lockedTarget) {
      this.targetCenter[0] = this.lockedTarget[0];
      this.targetCenter[1] = this.lockedTarget[1];
      this.targetCenter[2] = this.lockedTarget[2];
      this.target[0] = this.lockedTarget[0];
      this.target[1] = this.lockedTarget[1];
      this.target[2] = this.lockedTarget[2];
    } else {
      this.target[0] += (this.targetCenter[0] - this.target[0]) * alpha;
      this.target[1] += (this.targetCenter[1] - this.target[1]) * alpha;
      this.target[2] += (this.targetCenter[2] - this.target[2]) * alpha;
    }

    const effAzimuth = this.azimuth + (this.lockedTarget ? this.corotateAngle : 0);
    const cosE = Math.cos(this.elevation);
    const sinE = Math.sin(this.elevation);
    const cosA = Math.cos(effAzimuth);
    const sinA = Math.sin(effAzimuth);

    const ex = this.target[0] + this.distance * cosE * cosA;
    const ey = this.target[1] + this.distance * cosE * sinA;
    const ez = this.target[2] + this.distance * sinE;

    this.eyePos[0] = ex;
    this.eyePos[1] = ey;
    this.eyePos[2] = ez;

    let fx = this.target[0] - ex;
    let fy = this.target[1] - ey;
    let fz = this.target[2] - ez;
    const fLen = Math.hypot(fx, fy, fz) || 1;
    fx /= fLen;
    fy /= fLen;
    fz /= fLen;
    this.forwardDir[0] = fx;
    this.forwardDir[1] = fy;
    this.forwardDir[2] = fz;

    const zx = -fx;
    const zy = -fy;
    const zz = -fz;

    let xx = -zy;
    let xy = zx;
    const xz = 0;
    const xLen = Math.hypot(xx, xy) || 1;
    xx /= xLen;
    xy /= xLen;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    this.rightDir[0] = xx;
    this.rightDir[1] = xy;
    this.rightDir[2] = xz;
    this.upDir[0] = yx;
    this.upDir[1] = yy;
    this.upDir[2] = yz;
    this.lastAspect = Math.max(0.1, aspect);

    const v = this.viewMat;
    v[0] = xx;
    v[1] = yx;
    v[2] = zx;
    v[3] = 0;

    v[4] = xy;
    v[5] = yy;
    v[6] = zy;
    v[7] = 0;

    v[8] = xz;
    v[9] = yz;
    v[10] = zz;
    v[11] = 0;

    v[12] = -(xx * ex + xy * ey + xz * ez);
    v[13] = -(yx * ex + yy * ey + yz * ez);
    v[14] = -(zx * ex + zy * ey + zz * ez);
    v[15] = 1;

    const fovY = (48 * Math.PI) / 180;
    const near =
      this.distance > this.scaleRadius * 5
        ? Math.max(this.scaleRadius * 0.01, this.distance * 0.002)
        : Math.max(
            1e-6,
            Math.min(this.distance * 0.05, this.scaleRadius * 0.01)
          );
    const far = Math.max(100, this.scaleRadius * 60, this.distance * 30);
    const f = 1 / Math.tan(fovY * 0.5);
    const nf = 1 / (near - far);

    const p = this.projMat;
    p.fill(0);
    p[0] = f / Math.max(0.1, aspect);
    p[5] = f;
    p[10] = (far + near) * nf;
    p[11] = -1;
    p[14] = 2 * far * near * nf;

    mulMat4(this.viewProj, p, v);

    // WebGPU [0, 1] Z-depth perspective matrix
    const pGpu = this.projMatWebGPU;
    pGpu.fill(0);
    pGpu[0] = p[0];
    pGpu[5] = f;
    pGpu[10] = far * nf;
    pGpu[11] = -1;
    pGpu[14] = far * near * nf;

    mulMat4(this.viewProjWebGPU, pGpu, v);
  }

  /**
   * Projects screen pixel coordinates onto the galactic orbital plane z = target[2]
   * (or the camera-facing plane through target when viewing near edge-on).
   */
  screenToWorldOnPlane(
    clientX: number,
    clientY: number,
    rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>
  ): [number, number, number] {
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const ndcX = ((clientX - rect.left) / w) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / h) * 2;
    const aspect = w / h || this.lastAspect;
    const tanHalf = Math.tan((48 * Math.PI) / 360);

    const fx = this.forwardDir[0];
    const fy = this.forwardDir[1];
    const fz = this.forwardDir[2];

    let rx =
      fx +
      ndcX * aspect * tanHalf * this.rightDir[0] +
      ndcY * tanHalf * this.upDir[0];
    let ry =
      fy +
      ndcX * aspect * tanHalf * this.rightDir[1] +
      ndcY * tanHalf * this.upDir[1];
    let rz =
      fz +
      ndcX * aspect * tanHalf * this.rightDir[2] +
      ndcY * tanHalf * this.upDir[2];
    const rLen = Math.hypot(rx, ry, rz) || 1;
    rx /= rLen;
    ry /= rLen;
    rz /= rLen;

    const ex = this.eyePos[0];
    const ey = this.eyePos[1];
    const ez = this.eyePos[2];
    const tx = this.target[0];
    const ty = this.target[1];
    const tz = this.target[2];

    let wx = tx;
    let wy = ty;
    let wz = tz;
    let hitOrbital = false;

    if (Math.abs(Math.sin(this.elevation)) > 0.2 && Math.abs(rz) > 1e-4) {
      const t = (tz - ez) / rz;
      if (t > 0) {
        wx = ex + t * rx;
        wy = ey + t * ry;
        wz = tz;
        hitOrbital = true;
      }
    }

    if (!hitOrbital) {
      const denom = rx * fx + ry * fy + rz * fz;
      if (Math.abs(denom) > 1e-4) {
        const num = (tx - ex) * fx + (ty - ey) * fy + (tz - ez) * fz;
        const t = Math.max(0.1, num / denom);
        wx = ex + t * rx;
        wy = ey + t * ry;
        wz = ez + t * rz;
      }
    }

    const dx = wx - tx;
    const dy = wy - ty;
    const dz = wz - tz;
    const dist = Math.hypot(dx, dy, dz);
    const maxR = Math.max(3.5 * this.scaleRadius, this.distance * 2.5);
    if (dist > maxR && dist > 1e-6) {
      const s = maxR / dist;
      wx = tx + dx * s;
      wy = ty + dy * s;
      wz = tz + dz * s;
    }

    return [wx, wy, wz];
  }

  /**
   * Projects a 3D world position to local canvas CSS pixel coordinates `(x, y)`.
   * Returns null when behind the camera near plane.
   */
  worldToScreen(
    wx: number,
    wy: number,
    wz: number,
    rect: Pick<DOMRect, 'width' | 'height'>
  ): { x: number; y: number } | null {
    const vp = this.viewProj;
    const xClip = vp[0] * wx + vp[4] * wy + vp[8] * wz + vp[12];
    const yClip = vp[1] * wx + vp[5] * wy + vp[9] * wz + vp[13];
    const wClip = vp[3] * wx + vp[7] * wy + vp[11] * wz + vp[15];
    if (wClip <= 1e-6) return null;
    const ndcX = xClip / wClip;
    const ndcY = yClip / wClip;
    return {
      x: (ndcX * 0.5 + 0.5) * rect.width,
      y: (0.5 - ndcY * 0.5) * rect.height,
    };
  }
}

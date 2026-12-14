/// <reference lib="webworker" />
import { MergerFlashEvent } from './mergers';
import { GalaxySimulation } from './galaxySim';
import { computeFrameSubstepCeiling, ScaleRegime } from './scaleRegime';
import {
  ColorMode,
  HighFidelityConfig,
  SelectedBodyInfo,
  SimConfig,
  SimStats,
} from '../types';

const MIN_TRAIL_FLOATS = 65_536;

function nextTrailFloatCap(neededFloats: number): number {
  let cap = MIN_TRAIL_FLOATS;
  while (cap < neededFloats) {
    cap =
      cap < 4_194_304
        ? cap * 2
        : Math.ceil((cap * 1.5) / 4096) * 4096;
  }
  return cap;
}

export type WorkerInMessage =
  | {
      type: 'init';
      config: SimConfig;
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
    }
  | { type: 'reset'; config: SimConfig; visual: WorkerVisualState; cameraDir: [number, number, number] }
  | {
      type: 'tick';
      playing: boolean;
      timeStepScale: number;
      fpsSmoothed: number;
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
      wantStats: boolean;
      spareRenderBuf?: ArrayBuffer;
      spareTrailBuf?: ArrayBuffer;
    }
  | {
      type: 'stepOnce';
      timeStepScale: number;
      fpsSmoothed: number;
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
      spareRenderBuf?: ArrayBuffer;
      spareTrailBuf?: ArrayBuffer;
    }
  | {
      type: 'setVisual';
      props: Partial<WorkerVisualState>;
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
    }
  | {
      type: 'addStar';
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      massMultiplier: number;
      isBlackHole: boolean;
      fpsSmoothed: number;
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
    }
  | {
      type: 'addStarCluster';
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      clusterCount: number;
      totalMassMultiplier: number;
      fpsSmoothed: number;
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
    }
  | {
      type: 'pickBody';
      requestId: number;
      clientX: number;
      clientY: number;
      rect: { left: number; top: number; width: number; height: number };
      viewProj: Float32Array;
      hitRadiusPx: number;
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
    }
  | {
      type: 'clearSelection';
      visual: WorkerVisualState;
      cameraDir: [number, number, number];
    };

export interface WorkerVisualState {
  adaptiveTimestep: boolean;
  shortRangeP3M: boolean;
  relativisticGR: boolean;
  highFidelity: boolean;
  hiFiConfig: HighFidelityConfig;
  corotatingFrame: boolean;
  mergersEnabled: boolean;
  mergeRadiusKpc: number;
  trailDurationFrac: number;
  colorMode: ColorMode;
  showTrails: boolean;
}

export type WorkerOutMessage =
  | {
      type: 'frame';
      count: number;
      regime: ScaleRegime;
      stats: SimStats | null;
      selectedBody: SelectedBodyInfo | null;
      flashes: MergerFlashEvent[];
      stepped: boolean;
      particlesUpdated: boolean;
      trailsUpdated: boolean;
      trailVertCount: number;
      renderBuf?: Float32Array;
      trailBuf?: Float32Array;
    }
  | {
      type: 'pickResult';
      requestId: number;
      pickedIdx: number | null;
      selectedBody: SelectedBodyInfo | null;
      particlesUpdated: boolean;
      trailsUpdated: boolean;
      trailVertCount: number;
      count: number;
      renderBuf?: Float32Array;
      trailBuf?: Float32Array;
    };

let sim: GalaxySimulation | null = null;
let mergeFrameTick = 0;
let dirtyEpoch = 1;
let lastRenderPackedEpoch = 0;
let lastTrailPackedEpoch = 0;
let lastColorMode: ColorMode = 'physical';
let lastShowTrails = true;
let lastTrailDurFrac = -1;
let lastCorotate = false;
let lastCamX = 0;
let lastCamY = 0;
let lastCamZ = -1;

let poolRenderBuf: Float32Array | null = null;
let poolTrailBuf: Float32Array | null = null;

function obtainRenderBuf(neededFloats: number, donated?: ArrayBuffer): Float32Array {
  if (donated && donated.byteLength >= neededFloats * 4) {
    return new Float32Array(donated);
  }
  if (poolRenderBuf && poolRenderBuf.length >= neededFloats) {
    const buf = poolRenderBuf;
    poolRenderBuf = null;
    return buf;
  }
  return new Float32Array(neededFloats);
}

function obtainTrailBuf(neededFloats: number, donated?: ArrayBuffer): Float32Array {
  const reqFloats = Math.max(MIN_TRAIL_FLOATS, neededFloats);
  if (donated && donated.byteLength >= reqFloats * 4) {
    return new Float32Array(donated);
  }
  if (poolTrailBuf && poolTrailBuf.length >= reqFloats) {
    const buf = poolTrailBuf;
    poolTrailBuf = null;
    return buf;
  }
  return new Float32Array(nextTrailFloatCap(reqFloats));
}

function applyVisual(s: GalaxySimulation, v: WorkerVisualState): void {
  s.adaptiveTimestep = v.adaptiveTimestep;
  s.shortRangeP3M = v.shortRangeP3M;
  s.relativisticGR = v.relativisticGR;
  s.highFidelity = v.highFidelity;
  s.hiFiConfig = { ...v.hiFiConfig };
  if (s.corotatingFrame !== v.corotatingFrame) {
    s.corotatingFrame = v.corotatingFrame;
    lastCorotate = v.corotatingFrame;
    dirtyEpoch++;
  }
  s.mergersEnabled = v.mergersEnabled;
  s.mergeRadiusKpc = v.mergeRadiusKpc;
  if (Math.abs(lastTrailDurFrac - v.trailDurationFrac) > 1e-7) {
    s.setTrailDurationFrac(v.trailDurationFrac);
    lastTrailDurFrac = v.trailDurationFrac;
    dirtyEpoch++;
  }
}

function emitFrame(
  visual: WorkerVisualState,
  cameraDir: [number, number, number],
  stats: SimStats | null,
  flashes: MergerFlashEvent[],
  stepped = false,
  forceParticles = false,
  forceTrails = false,
  donatedRender?: ArrayBuffer,
  donatedTrail?: ArrayBuffer
): void {
  if (!sim) return;
  const camChanged =
    Math.abs(cameraDir[0] - lastCamX) +
      Math.abs(cameraDir[1] - lastCamY) +
      Math.abs(cameraDir[2] - lastCamZ) >
    1e-4;

  const needParticles =
    forceParticles ||
    dirtyEpoch !== lastRenderPackedEpoch ||
    visual.colorMode !== lastColorMode ||
    (visual.colorMode === 'doppler' && camChanged);

  const needTrails =
    forceTrails ||
    (visual.showTrails && dirtyEpoch !== lastTrailPackedEpoch) ||
    visual.showTrails !== lastShowTrails ||
    visual.corotatingFrame !== lastCorotate;

  const transfers: Transferable[] = [];
  let renderBuf: Float32Array | undefined;
  let trailBuf: Float32Array | undefined;
  let trailVertCount = 0;

  if (needParticles) {
    renderBuf = obtainRenderBuf(sim.count * 7, donatedRender);
    sim.packRenderBuffer(renderBuf, visual.colorMode, cameraDir);
    lastRenderPackedEpoch = dirtyEpoch;
    lastColorMode = visual.colorMode;
    lastCamX = cameraDir[0];
    lastCamY = cameraDir[1];
    lastCamZ = cameraDir[2];
    transfers.push(renderBuf.buffer);
  } else if (donatedRender) {
    poolRenderBuf = new Float32Array(donatedRender);
  }

  if (needTrails) {
    if (visual.showTrails) {
      const trailDurPhys =
        visual.trailDurationFrac * sim.regime.maxTrailDuration;
      const neededTrailFloats = sim.getRequiredTrailFloats(trailDurPhys, true);
      if (neededTrailFloats > 0) {
        trailBuf = obtainTrailBuf(neededTrailFloats, donatedTrail);
        trailVertCount = sim.packTrailBuffer(trailBuf, trailDurPhys, true);
        transfers.push(trailBuf.buffer);
      } else if (donatedTrail) {
        poolTrailBuf = new Float32Array(donatedTrail);
      }
    } else if (donatedTrail) {
      poolTrailBuf = new Float32Array(donatedTrail);
    }
    lastTrailPackedEpoch = dirtyEpoch;
    lastShowTrails = visual.showTrails;
    lastCorotate = visual.corotatingFrame;
  } else if (donatedTrail) {
    poolTrailBuf = new Float32Array(donatedTrail);
  }

  const msg: WorkerOutMessage = {
    type: 'frame',
    count: sim.count,
    regime: { ...sim.regime },
    stats,
    selectedBody: sim.getSelectedBodyInfo(),
    flashes,
    stepped,
    particlesUpdated: needParticles,
    trailsUpdated: needTrails,
    trailVertCount,
    renderBuf,
    trailBuf,
  };
  (self as DedicatedWorkerGlobalScope).postMessage(msg, transfers);
}

self.onmessage = (ev: MessageEvent<WorkerInMessage>) => {
  const m = ev.data;

  if (m.type === 'init') {
    sim = new GalaxySimulation(m.config);
    applyVisual(sim, m.visual);
    dirtyEpoch++;
    emitFrame(m.visual, m.cameraDir, sim.getStats(60), [], false, true, true);
    return;
  }

  if (!sim) return;

  if (m.type === 'reset') {
    sim.reset(m.config);
    applyVisual(sim, m.visual);
    dirtyEpoch++;
    emitFrame(m.visual, m.cameraDir, sim.getStats(60), [], false, true, true);
    return;
  }

  if (m.type === 'setVisual') {
    applyVisual(sim, m.visual);
    return;
  }

  if (m.type === 'clearSelection') {
    sim.selectBody(null);
    dirtyEpoch++;
    emitFrame(m.visual, m.cameraDir, null, [], false, false, true);
    return;
  }

  if (m.type === 'stepOnce') {
    applyVisual(sim, m.visual);
    const dt = sim.regime.dtPhys * m.timeStepScale;
    sim.step(dt);
    if (sim.mergersEnabled && sim.count > sim.float64Limit) {
      sim.resolveMergers();
    }
    dirtyEpoch++;
    emitFrame(
      m.visual,
      m.cameraDir,
      sim.getStats(m.fpsSmoothed),
      sim.consumeMergerFlashes(),
      true,
      true,
      true,
      m.spareRenderBuf,
      m.spareTrailBuf
    );
    return;
  }

  if (m.type === 'addStar') {
    applyVisual(sim, m.visual);
    sim.addStar(m.x, m.y, m.z, m.vx, m.vy, m.vz, m.massMultiplier, {
      isBlackHole: m.isBlackHole,
    });
    dirtyEpoch++;
    emitFrame(
      m.visual,
      m.cameraDir,
      sim.getStats(m.fpsSmoothed),
      [],
      false,
      true,
      true
    );
    return;
  }

  if (m.type === 'addStarCluster') {
    applyVisual(sim, m.visual);
    sim.addStarCluster(
      m.x,
      m.y,
      m.z,
      m.vx,
      m.vy,
      m.vz,
      m.clusterCount,
      m.totalMassMultiplier
    );
    dirtyEpoch++;
    emitFrame(
      m.visual,
      m.cameraDir,
      sim.getStats(m.fpsSmoothed),
      [],
      false,
      true,
      true
    );
    return;
  }

  if (m.type === 'pickBody') {
    applyVisual(sim, m.visual);
    const pickedIdx = sim.pickBodyAtScreen(
      m.clientX,
      m.clientY,
      m.rect,
      m.viewProj,
      m.hitRadiusPx
    );
    let trailsUpdated = false;
    let trailVertCount = 0;
    let trailBuf: Float32Array | undefined;
    const transfers: Transferable[] = [];
    if (pickedIdx !== null) {
      sim.selectBody(pickedIdx);
      dirtyEpoch++;
      if (m.visual.showTrails) {
        const trailDurPhys =
          m.visual.trailDurationFrac * sim.regime.maxTrailDuration;
        const neededTrailFloats = sim.getRequiredTrailFloats(trailDurPhys, true);
        if (neededTrailFloats > 0) {
          trailBuf = obtainTrailBuf(neededTrailFloats);
          trailVertCount = sim.packTrailBuffer(trailBuf, trailDurPhys, true);
          transfers.push(trailBuf.buffer);
        }
        trailsUpdated = true;
        lastTrailPackedEpoch = dirtyEpoch;
      }
    } else if (sim.selectedBodyIdx !== null) {
      sim.selectBody(null);
      dirtyEpoch++;
      if (m.visual.showTrails) {
        const trailDurPhys =
          m.visual.trailDurationFrac * sim.regime.maxTrailDuration;
        const neededTrailFloats = sim.getRequiredTrailFloats(trailDurPhys, true);
        if (neededTrailFloats > 0) {
          trailBuf = obtainTrailBuf(neededTrailFloats);
          trailVertCount = sim.packTrailBuffer(trailBuf, trailDurPhys, true);
          transfers.push(trailBuf.buffer);
        }
        trailsUpdated = true;
        lastTrailPackedEpoch = dirtyEpoch;
      }
    }
    const res: WorkerOutMessage = {
      type: 'pickResult',
      requestId: m.requestId,
      pickedIdx,
      selectedBody: sim.getSelectedBodyInfo(),
      particlesUpdated: false,
      trailsUpdated,
      trailVertCount,
      count: sim.count,
      trailBuf,
    };
    (self as DedicatedWorkerGlobalScope).postMessage(res, transfers);
    return;
  }

  if (m.type === 'tick') {
    applyVisual(sim, m.visual);
    if (m.playing) {
      const dtPhys = sim.regime.dtPhys * m.timeStepScale;
      const maxSubsteps = computeFrameSubstepCeiling(
        sim.regime.solverMode,
        sim.count,
        m.timeStepScale,
        false
      );
      const stepStart = performance.now();
      let substeps = 0;
      do {
        sim.step(dtPhys);
        substeps++;
      } while (substeps < maxSubsteps && performance.now() - stepStart < 12);

      if (
        sim.mergersEnabled &&
        sim.count > sim.float64Limit &&
        (sim.count <= 100_000 || ++mergeFrameTick % 3 === 0)
      ) {
        sim.resolveMergers();
      }
      dirtyEpoch++;
    }

    const stats = m.wantStats ? sim.getStats(m.fpsSmoothed) : null;
    const flashes = m.playing ? sim.consumeMergerFlashes() : [];
    emitFrame(
      m.visual,
      m.cameraDir,
      stats,
      flashes,
      m.playing,
      false,
      false,
      m.spareRenderBuf,
      m.spareTrailBuf
    );
  }
};

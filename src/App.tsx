import { Crosshair, Plus, RotateCw, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { TimelineBar } from './components/TimelineBar';
import { TopHud } from './components/TopHud';
import { WebGPUSimulationEngine } from './gpu/webgpuEngine';
import {
  DEFAULT_HIFI_CONFIG,
  DEFAULT_SIM_CONFIG,
  DEFAULT_VISUAL_CONFIG,
  GALAXY_PRESETS,
} from './presets';
import { OrbitCamera } from './render/camera';
import { GalaxyRenderer } from './render/galaxyRenderer';
import { GalaxySimulation } from './sim/galaxySim';
import { SimWorkerClient } from './sim/simWorkerClient';
import { computeFrameSubstepCeiling } from './sim/scaleRegime';
import { RollingRateCounter } from './sim/telemetry';
import {
  CameraPreset,
  HighFidelityConfig,
  SelectedBodyInfo,
  SimConfig,
  SimStats,
  SpawnObjectKind,
  VisualConfig,
} from './types';

function configsEqual(a: SimConfig, b: SimConfig): boolean {
  return (
    a.starCount === b.starCount &&
    a.particleCount === b.particleCount &&
    a.cloudRadius === b.cloudRadius &&
    a.initialSpin === b.initialSpin &&
    a.turbulence === b.turbulence &&
    a.clumpiness === b.clumpiness &&
    a.darkMatterRatio === b.darkMatterRatio &&
    a.gasCooling === b.gasCooling &&
    a.cloudFlattening === b.cloudFlattening &&
    a.massDistribution === b.massDistribution &&
    a.massRatioMax === b.massRatioMax &&
    a.imfSlope === b.imfSlope &&
    (a.morphology ?? 'cloud') === (b.morphology ?? 'cloud') &&
    a.seed === b.seed
  );
}

const INITIAL_TRAIL_FLOATS = 65_536;

function growTrailFloatCap(currentCap: number, neededFloats: number): number {
  let cap = Math.max(INITIAL_TRAIL_FLOATS, currentCap);
  while (cap < neededFloats) {
    cap =
      cap < 4_194_304
        ? cap * 2
        : Math.ceil((cap * 1.5) / 4096) * 4096;
  }
  return cap;
}

interface DragLaunchState {
  startX: number;
  startY: number;
  currX: number;
  currY: number;
  startWorld: [number, number, number];
  currWorld: [number, number, number];
  vx: number;
  vy: number;
  vz: number;
  speedKmS: number;
  isStationary: boolean;
  previewPoints: { x: number; y: number }[];
}

const SPAWN_OBJECT_OPTIONS: {
  kind: SpawnObjectKind;
  label: string;
  mult: number;
  title: string;
}[] = [
  { kind: 'star', label: 'Star (1×)', mult: 1, title: 'Standard star (1× average mass)' },
  { kind: 'heavy', label: 'Giant (25×)', mult: 25, title: 'Massive blue giant (25× mass)' },
  {
    kind: 'black-hole',
    label: 'Black Hole (10k×)',
    mult: 10000,
    title: 'Relativistic black hole with photon ring (10,000× mass)',
  },
  {
    kind: 'cluster',
    label: 'Cluster (120)',
    mult: 60,
    title: 'Gravitationally bound 120-star mini cluster',
  },
];

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gpuEngineRef = useRef<WebGPUSimulationEngine | null>(null);
  const simWorkerRef = useRef<SimWorkerClient | null>(null);
  const simRef = useRef<GalaxySimulation | null>(null);
  const cameraRef = useRef<OrbitCamera | null>(null);
  const rendererRef = useRef<GalaxyRenderer | null>(null);
  const renderBufRef = useRef<Float32Array>(
    new Float32Array(DEFAULT_SIM_CONFIG.particleCount * 7)
  );
  const trailBufRef = useRef<Float32Array>(new Float32Array(INITIAL_TRAIL_FLOATS));

  const [activeConfig, setActiveConfig] =
    useState<SimConfig>(DEFAULT_SIM_CONFIG);
  const [draftConfig, setDraftConfig] = useState<SimConfig>(DEFAULT_SIM_CONFIG);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    'milky-way'
  );
  const [autoApplyOnRelease, setAutoApplyOnRelease] = useState(false);

  const [visualConfig, setVisualConfig] = useState<VisualConfig>(
    DEFAULT_VISUAL_CONFIG
  );
  const [playing, setPlaying] = useState(false);
  const [timeStepScale, setTimeStepScale] = useState(1.0);
  const [hudVisible, setHudVisible] = useState(true);
  const [addStarMode, setAddStarMode] = useState(false);
  const [spawnObjectKind, setSpawnObjectKind] =
    useState<SpawnObjectKind>('star');
  const [dragLaunch, setDragLaunch] = useState<DragLaunchState | null>(null);
  const [selectedBody, setSelectedBody] = useState<SelectedBodyInfo | null>(
    null
  );
  const [hdrActive, setHdrActive] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);

  const [stats, setStats] = useState<SimStats>(() => ({
    timeValue: 0,
    timeUnit: 'Myr',
    baseDt: 1.5,
    maxTrailDuration: 9000,
    epochDuration: 1500,
    phase: 'Protogalactic Cloud',
    fps: 60,
    starCount: DEFAULT_SIM_CONFIG.starCount,
    particleCount: DEFAULT_SIM_CONFIG.particleCount,
    starsPerBody:
      DEFAULT_SIM_CONFIG.starCount / DEFAULT_SIM_CONFIG.particleCount,
    solverMode: 'pm',
    backend: 'webgl2',
    adaptiveFactor: 1,
    regimeKind: 'galaxy',
    lengthUnit: 'kpc',
    diskFlatness: 0.45,
    halfMassRadius: 18,
    peakRotationKmS: 120,
    angularMomentumZ: 0,
    massMin: 1,
    massMax: 12,
    massMedian: 1.5,
    massRatioActual: 12,
    massHistogram: new Array(16).fill(0),
    rotationCurve: new Array(16).fill(0),
    rotationCurveKeplerian: new Array(16).fill(0),
    virialRatio: 1,
    totalEnergy: 0,
    energyDriftPct: 0,
    mergedCount: 0,
  }));

  const playingRef = useRef(playing);
  playingRef.current = playing;
  const timeStepScaleRef = useRef(timeStepScale);
  timeStepScaleRef.current = timeStepScale;
  const visualRef = useRef(visualConfig);
  visualRef.current = visualConfig;
  const addStarModeRef = useRef(addStarMode);
  addStarModeRef.current = addStarMode;
  const spawnObjectKindRef = useRef(spawnObjectKind);
  spawnObjectKindRef.current = spawnObjectKind;
  const dragLaunchRef = useRef<DragLaunchState | null>(null);

  const hasPendingChanges = useMemo(
    () => !configsEqual(draftConfig, activeConfig),
    [draftConfig, activeConfig]
  );

  const handleClearSelection = useCallback(() => {
    gpuEngineRef.current?.selectBody(null);
    simWorkerRef.current?.clearSelection(
      visualRef.current,
      cameraRef.current?.forwardDir ?? [0, 0, -1]
    );
    simRef.current?.selectBody(null);
    cameraRef.current?.setLockedTarget(null);
    setSelectedBody(null);
  }, []);

  const applyConfigAndReset = useCallback(
    (nextCfg: SimConfig, reframeCamera = true) => {
      cameraRef.current?.setLockedTarget(null);
      setSelectedBody(null);

      const gpu = gpuEngineRef.current;
      if (gpu) {
        const prevRadius = gpu.regime.radiusPhys;
        gpu.reset(nextCfg);

        if (
          reframeCamera &&
          Math.abs(gpu.regime.radiusPhys - prevRadius) > 0.05
        ) {
          cameraRef.current?.setPreset('oblique', gpu.regime.radiusPhys);
        }

        setActiveConfig({ ...nextCfg });
        setStats(gpu.getLatestStats(60));
        return;
      }

      const simW = simWorkerRef.current;
      if (simW) {
        const prevRadius = simW.regime.radiusPhys;
        simW.reset(
          nextCfg,
          visualRef.current,
          cameraRef.current?.forwardDir ?? [0, 0, -1]
        );
        if (
          reframeCamera &&
          Math.abs(simW.regime.radiusPhys - prevRadius) > 0.05
        ) {
          cameraRef.current?.setPreset('oblique', simW.regime.radiusPhys);
        }
        setActiveConfig({ ...nextCfg });
        return;
      }

      const sim = simRef.current;
      if (!sim) return;
      const prevRadius = sim.regime.radiusPhys;
      sim.reset(nextCfg);

      if (renderBufRef.current.length < sim.count * 7) {
        renderBufRef.current = new Float32Array(sim.count * 7);
      }

      if (
        reframeCamera &&
        Math.abs(sim.regime.radiusPhys - prevRadius) > 0.05
      ) {
        cameraRef.current?.setPreset('oblique', sim.regime.radiusPhys);
      }

      setActiveConfig({ ...nextCfg });
      setStats(sim.getStats(60));
    },
    []
  );

  const handleResetCloud = useCallback(() => {
    applyConfigAndReset(draftConfig, hasPendingChanges);
  }, [draftConfig, hasPendingChanges, applyConfigAndReset]);

  const handleUpdateDraft = useCallback(
    <K extends keyof SimConfig>(key: K, value: SimConfig[K]) => {
      setDraftConfig((prev) => ({ ...prev, [key]: value }));
      setActivePresetId(null);
    },
    []
  );

  const handleReleaseSlider = useCallback(() => {
    if (autoApplyOnRelease) {
      setDraftConfig((latest) => {
        applyConfigAndReset(latest, true);
        return latest;
      });
    }
  }, [autoApplyOnRelease, applyConfigAndReset]);

  const handleQuickSetStarCount = useCallback(
    (count: number) => {
      const next: SimConfig = {
        ...draftConfig,
        starCount: count,
        morphology: undefined,
      };
      if (count === 2) {
        next.darkMatterRatio = 0;
        next.gasCooling = 0;
        next.clumpiness = 0;
        next.cloudFlattening = 0;
        next.turbulence = 0.05;
      } else if (count <= 25) {
        next.darkMatterRatio = 0;
        next.gasCooling = 0;
        next.clumpiness = 0;
      } else if (count <= 100_000) {
        next.darkMatterRatio = 0;
        next.gasCooling = 0;
      } else if (
        draftConfig.starCount <= 100_000 &&
        draftConfig.darkMatterRatio === 0
      ) {
        next.darkMatterRatio = DEFAULT_SIM_CONFIG.darkMatterRatio;
        next.gasCooling = DEFAULT_SIM_CONFIG.gasCooling;
        next.clumpiness = DEFAULT_SIM_CONFIG.clumpiness;
        next.cloudFlattening = DEFAULT_SIM_CONFIG.cloudFlattening;
      }

      setDraftConfig(next);
      setActivePresetId(null);
      applyConfigAndReset(next, true);
    },
    [draftConfig, applyConfigAndReset]
  );

  const handleSelectPreset = useCallback(
    (presetId: string) => {
      const preset = GALAXY_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const prevPreset = GALAXY_PRESETS.find((p) => p.id === activePresetId);
      const merged: SimConfig = {
        ...DEFAULT_SIM_CONFIG,
        ...preset.config,
      };

      let nextVisual: VisualConfig | null = null;
      if (preset.recommendedVisual) {
        const { hiFiConfig: hiFiOver, ...visOver } = preset.recommendedVisual;
        nextVisual = {
          ...visualRef.current,
          ...visOver,
          hiFiConfig: {
            ...DEFAULT_HIFI_CONFIG,
            ...(hiFiOver ?? {}),
          },
        };
      } else if (prevPreset?.recommendedVisual) {
        // Switching away from a GR showcase preset back to a standard system:
        // restore default Fast mode and disable auto-enabled mergers cleanly.
        nextVisual = {
          ...visualRef.current,
          highFidelity: DEFAULT_VISUAL_CONFIG.highFidelity,
          hiFiConfig: { ...DEFAULT_HIFI_CONFIG },
          mergersEnabled: DEFAULT_VISUAL_CONFIG.mergersEnabled,
          mergeRadiusKpc: DEFAULT_VISUAL_CONFIG.mergeRadiusKpc,
          trailDurationFrac: DEFAULT_VISUAL_CONFIG.trailDurationFrac,
        };
      }

      if (nextVisual) {
        visualRef.current = nextVisual;
        setVisualConfig(nextVisual);
        if (simRef.current) {
          simRef.current.highFidelity = nextVisual.highFidelity;
          simRef.current.hiFiConfig = { ...nextVisual.hiFiConfig };
          simRef.current.relativisticGR = nextVisual.relativisticGR;
          simRef.current.mergersEnabled = nextVisual.mergersEnabled;
          simRef.current.mergeRadiusKpc = nextVisual.mergeRadiusKpc;
          simRef.current.setTrailDurationFrac(nextVisual.trailDurationFrac);
        }
        if (gpuEngineRef.current) {
          gpuEngineRef.current.highFidelity = nextVisual.highFidelity;
          gpuEngineRef.current.hiFiConfig = { ...nextVisual.hiFiConfig };
          gpuEngineRef.current.relativisticGR = nextVisual.relativisticGR;
          gpuEngineRef.current.mergersEnabled = nextVisual.mergersEnabled;
          gpuEngineRef.current.mergeRadiusKpc = nextVisual.mergeRadiusKpc;
          gpuEngineRef.current.setTrailDurationFrac(nextVisual.trailDurationFrac);
        }
        setStats((prev) => ({
          ...prev,
          highFidelity: nextVisual!.highFidelity,
        }));
      }

      setActivePresetId(preset.id);
      setDraftConfig(merged);
      applyConfigAndReset(merged, false);
      const radiusPhys =
        (gpuEngineRef.current ?? simWorkerRef.current ?? simRef.current)?.regime
          .radiusPhys ?? merged.cloudRadius;
      cameraRef.current?.setPreset('oblique', radiusPhys);
    },
    [activePresetId, applyConfigAndReset]
  );

  const handleStepOnce = useCallback(() => {
    const gpu = gpuEngineRef.current;
    if (gpu) {
      setPlaying(false);
      const dt = gpu.regime.dtPhys * timeStepScaleRef.current;
      gpu.stepBatch(dt, 1);
      setStats((prev) => gpu.getLatestStats(prev.fps));
      gpu.pollStats(60, setStats);
      if (gpu.selectedBodyIdx !== null) {
        gpu.pollSelectedBody((info) => {
          cameraRef.current?.setLockedTarget(info.worldPos);
          setSelectedBody(info);
        });
      }
      return;
    }

    const simW = simWorkerRef.current;
    if (simW) {
      setPlaying(false);
      simW.stepOnce(
        timeStepScaleRef.current,
        60,
        visualRef.current,
        cameraRef.current?.forwardDir ?? [0, 0, -1]
      );
      return;
    }

    const sim = simRef.current;
    if (!sim) return;
    setPlaying(false);
    const dt = sim.regime.dtPhys * timeStepScaleRef.current;
    sim.step(dt);
    if (sim.mergersEnabled && sim.count > sim.float64Limit) {
      sim.resolveMergers();
    }
    setStats((prev) => sim.getStats(prev.fps));
    const sel = sim.getSelectedBodyInfo();
    if (sel) {
      cameraRef.current?.setLockedTarget(sel.worldPos);
      setSelectedBody(sel);
    }
  }, []);

  const handleUpdateVisual = useCallback(
    <K extends keyof VisualConfig>(key: K, value: VisualConfig[K]) => {
      if (key === 'adaptiveTimestep') {
        const enabled = Boolean(value);
        if (simRef.current) simRef.current.adaptiveTimestep = enabled;
        if (gpuEngineRef.current) gpuEngineRef.current.adaptiveTimestep = enabled;
      } else if (key === 'shortRangeP3M') {
        const enabled = Boolean(value);
        if (simRef.current) simRef.current.shortRangeP3M = enabled;
        if (gpuEngineRef.current) gpuEngineRef.current.shortRangeP3M = enabled;
      } else if (key === 'relativisticGR') {
        const enabled = Boolean(value);
        if (simRef.current) simRef.current.relativisticGR = enabled;
        if (gpuEngineRef.current) gpuEngineRef.current.relativisticGR = enabled;
      } else if (key === 'highFidelity') {
        const enabled = Boolean(value);
        if (simRef.current) simRef.current.highFidelity = enabled;
        if (gpuEngineRef.current) gpuEngineRef.current.highFidelity = enabled;
        const autoEnableGR = enabled && !visualRef.current.relativisticGR;
        if (autoEnableGR) {
          if (simRef.current) simRef.current.relativisticGR = true;
          if (gpuEngineRef.current) gpuEngineRef.current.relativisticGR = true;
        }
        if (simWorkerRef.current) {
          const nextVisual = {
            ...visualRef.current,
            highFidelity: enabled,
            ...(autoEnableGR ? { relativisticGR: true } : {}),
          };
          simWorkerRef.current.updateVisualProps(
            autoEnableGR
              ? { highFidelity: enabled, relativisticGR: true }
              : { highFidelity: enabled },
            nextVisual,
            cameraRef.current?.forwardDir ?? [0, 0, -1]
          );
        }
        setStats((prev) => ({ ...prev, highFidelity: enabled }));
        setVisualConfig((prev) => ({
          ...prev,
          highFidelity: enabled,
          ...(autoEnableGR ? { relativisticGR: true } : {}),
        }));
        return;
      } else if (key === 'corotatingFrame') {
        const enabled = Boolean(value);
        if (simRef.current) simRef.current.corotatingFrame = enabled;
        cameraRef.current?.setCorotate(enabled);
      } else if (key === 'mergersEnabled') {
        const enabled = Boolean(value);
        if (simRef.current) simRef.current.mergersEnabled = enabled;
        if (gpuEngineRef.current) gpuEngineRef.current.mergersEnabled = enabled;
      } else if (key === 'mergeRadiusKpc') {
        const kpc = Number(value);
        if (simRef.current) simRef.current.mergeRadiusKpc = kpc;
        if (gpuEngineRef.current) gpuEngineRef.current.mergeRadiusKpc = kpc;
      } else if (key === 'trailDurationFrac') {
        const frac = Number(value);
        simRef.current?.setTrailDurationFrac(frac);
        gpuEngineRef.current?.setTrailDurationFrac(frac);
      }
      if (simWorkerRef.current) {
        const nextVisual = { ...visualRef.current, [key]: value };
        simWorkerRef.current.updateVisualProps(
          { [key]: value },
          nextVisual,
          cameraRef.current?.forwardDir ?? [0, 0, -1]
        );
      }
      setVisualConfig((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleUpdateHiFiConfig = useCallback(
    <K extends keyof HighFidelityConfig>(
      key: K,
      value: HighFidelityConfig[K]
    ) => {
      const nextHiFi: HighFidelityConfig = {
        ...visualRef.current.hiFiConfig,
        [key]: value,
      };
      if (simRef.current) simRef.current.hiFiConfig = { ...nextHiFi };
      if (gpuEngineRef.current) gpuEngineRef.current.hiFiConfig = { ...nextHiFi };
      if (simWorkerRef.current) {
        const nextVisual = {
          ...visualRef.current,
          hiFiConfig: nextHiFi,
        };
        simWorkerRef.current.updateVisualProps(
          { hiFiConfig: nextHiFi },
          nextVisual,
          cameraRef.current?.forwardDir ?? [0, 0, -1]
        );
      }
      setVisualConfig((prev) => ({ ...prev, hiFiConfig: nextHiFi }));
    },
    []
  );

  const handleResetHiFiConfig = useCallback(() => {
    const nextHiFi: HighFidelityConfig = { ...DEFAULT_HIFI_CONFIG };
    if (simRef.current) simRef.current.hiFiConfig = { ...nextHiFi };
    if (gpuEngineRef.current) gpuEngineRef.current.hiFiConfig = { ...nextHiFi };
    if (simWorkerRef.current) {
      const nextVisual = {
        ...visualRef.current,
        hiFiConfig: nextHiFi,
      };
      simWorkerRef.current.updateVisualProps(
        { hiFiConfig: nextHiFi },
        nextVisual,
        cameraRef.current?.forwardDir ?? [0, 0, -1]
      );
    }
    setVisualConfig((prev) => ({ ...prev, hiFiConfig: nextHiFi }));
  }, []);

  const handleSelectCameraPreset = useCallback((preset: CameraPreset) => {
    const radiusPhys =
      (gpuEngineRef.current ?? simWorkerRef.current ?? simRef.current)?.regime
        .radiusPhys ?? 32;
    cameraRef.current?.setPreset(preset, radiusPhys);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const camera = new OrbitCamera();
    cameraRef.current = camera;

    let cancelled = false;
    let rafId = 0;

    const startEngine = async () => {
      const gpu = await WebGPUSimulationEngine.create(
        canvas,
        DEFAULT_SIM_CONFIG,
        () => cancelled
      );
      if (cancelled) {
        gpu?.dispose();
        return;
      }

      if (gpu) {
        gpuEngineRef.current = gpu;
        gpu.setTrailDurationFrac(visualRef.current.trailDurationFrac);
        gpu.shortRangeP3M = visualRef.current.shortRangeP3M;
        gpu.relativisticGR = visualRef.current.relativisticGR;
        gpu.highFidelity = visualRef.current.highFidelity;
        gpu.hiFiConfig = { ...visualRef.current.hiFiConfig };
        gpu.mergersEnabled = visualRef.current.mergersEnabled;
        gpu.mergeRadiusKpc = visualRef.current.mergeRadiusKpc;
        setHdrActive(gpu.isHdrActive());
        camera.setPreset('oblique', gpu.regime.radiusPhys);
        setStats(gpu.getLatestStats(60));

        let lastTime = performance.now();
        let lastStatsPoll = lastTime;
        let lastUiPush = lastTime;
        const renderRate = new RollingRateCounter(60);
        let adaptivePmBudget = 2;
        let adaptiveDirectBudget = 6;

        const tickWebGPU = (now: number) => {
          if (cancelled) return;
          const dtSec = Math.min(
            0.08,
            Math.max(0.001, (now - lastTime) / 1000)
          );
          lastTime = now;
          const renderFps = renderRate.tick(now, 400);

          const directCap = computeFrameSubstepCeiling(
            'direct',
            gpu.count,
            timeStepScaleRef.current,
            true
          );
          const pmCap = computeFrameSubstepCeiling(
            'pm',
            gpu.count,
            timeStepScaleRef.current,
            true
          );
          adaptiveDirectBudget = Math.min(adaptiveDirectBudget, directCap);
          adaptivePmBudget = Math.min(adaptivePmBudget, pmCap);

          if (dtSec < 0.019) {
            adaptivePmBudget = Math.min(
              pmCap,
              Math.max(adaptivePmBudget + 1, Math.ceil(adaptivePmBudget * 1.25))
            );
            adaptiveDirectBudget = Math.min(
              directCap,
              Math.max(
                adaptiveDirectBudget + 2,
                Math.ceil(adaptiveDirectBudget * 1.25)
              )
            );
          } else if (dtSec > 0.028) {
            adaptivePmBudget = Math.max(1, Math.floor(adaptivePmBudget * 0.65));
            adaptiveDirectBudget = Math.max(
              1,
              Math.floor(adaptiveDirectBudget * 0.65)
            );
          }

          if (playingRef.current) {
            gpu.adaptiveTimestep = visualRef.current.adaptiveTimestep;
            const dtPhys = gpu.regime.dtPhys * timeStepScaleRef.current;
            const numSubsteps =
              gpu.regime.solverMode === 'direct'
                ? adaptiveDirectBudget
                : adaptivePmBudget;
            gpu.stepBatch(dtPhys, numSubsteps);
          }

          if (gpu.selectedBodyIdx !== null) {
            gpu.pollSelectedBody((info) => {
              camera.setLockedTarget(info.worldPos);
            });
            const selNow = gpu.getSelectedBodyInfo();
            if (selNow) {
              camera.setLockedTarget(selNow.worldPos);
            }
          }

          const { aspect } = gpu.resize();
          const vis = visualRef.current;
          camera.update(dtSec, vis.autoOrbit, aspect);
          gpu.render(camera, vis);

          const retEl = reticleRef.current;
          if (retEl) {
            const selAfter = gpu.getSelectedBodyInfo();
            const proj = selAfter
              ? camera.worldToScreen(
                  selAfter.worldPos[0],
                  selAfter.worldPos[1],
                  selAfter.worldPos[2],
                  { width: canvas.clientWidth, height: canvas.clientHeight }
                )
              : null;
            if (proj) {
              retEl.style.opacity = '1';
              retEl.style.transform = `translate3d(${proj.x}px, ${proj.y}px, 0) translate(-50%, -50%)`;
            } else {
              retEl.style.opacity = '0';
            }
          }

          if (now - lastStatsPoll > 150) {
            lastStatsPoll = now;
            gpu.pollStats(renderFps, setStats);
          } else if (now - lastUiPush > 85) {
            lastUiPush = now;
            setStats(gpu.getLatestStats(renderFps));
            if (gpu.selectedBodyIdx !== null) {
              setSelectedBody(gpu.getSelectedBodyInfo());
            }
          }

          rafId = requestAnimationFrame(tickWebGPU);
        };

        rafId = requestAnimationFrame(tickWebGPU);
        return;
      }

      // Automatic WebGL2 + Dedicated Worker Physics (or synchronous CPU fallback)
      let renderer: GalaxyRenderer;
      try {
        renderer = new GalaxyRenderer(canvas);
        rendererRef.current = renderer;
        setHdrActive(renderer.isHdrActive());
      } catch (err) {
        setWebglError(
          err instanceof Error
            ? err.message
            : 'Failed to initialize WebGPU or WebGL2'
        );
        return;
      }

      if (typeof Worker !== 'undefined') {
        const simW = new SimWorkerClient(
          DEFAULT_SIM_CONFIG,
          visualRef.current,
          camera.forwardDir
        );
        simWorkerRef.current = simW;
        camera.setPreset('oblique', simW.regime.radiusPhys);

        let lastTime = performance.now();
        let lastStatsTime = lastTime;
        let lastHudRatePush = lastTime;
        let wasPlaying = playingRef.current;
        const renderRate = new RollingRateCounter(60);

        simW.onStats = (nextStats) => {
          if (cancelled) return;
          const nowMs = performance.now();
          const liveRenderFps = renderRate.peek(nowMs);
          const liveSimFps = playingRef.current ? simW.getSimFps(nowMs) : 0;
          setStats({
            ...nextStats,
            fps: liveRenderFps,
            simFps:
              playingRef.current && liveSimFps > 0 ? liveSimFps : undefined,
          });
          if (simW.selectedBodyIdx !== null) {
            setSelectedBody(simW.latestSelectedBody);
          }
        };
        simW.onSelectedBody = (info) => {
          if (!cancelled && info) {
            camera.setLockedTarget(info.worldPos);
          }
        };

        const tickWebGL2Worker = (now: number) => {
          if (cancelled) return;
          const dtSec = Math.min(
            0.08,
            Math.max(0.001, (now - lastTime) / 1000)
          );
          lastTime = now;
          const renderFps = renderRate.tick(now, 400);

          const isPlaying = playingRef.current;
          if (isPlaying !== wasPlaying) {
            wasPlaying = isPlaying;
            simW.resetSimRate(now);
            if (!isPlaying) {
              setStats((prev) => ({
                ...prev,
                fps: renderFps,
                simFps: undefined,
              }));
            }
          }

          const vis = visualRef.current;
          const selNow = simW.latestSelectedBody;
          if (selNow) {
            camera.setLockedTarget(selNow.worldPos);
          }

          const { aspect } = renderer.resize();
          camera.update(dtSec, vis.autoOrbit, aspect);

          const retEl = reticleRef.current;
          if (retEl) {
            const proj = selNow
              ? camera.worldToScreen(
                  selNow.worldPos[0],
                  selNow.worldPos[1],
                  selNow.worldPos[2],
                  { width: canvas.clientWidth, height: canvas.clientHeight }
                )
              : null;
            if (proj) {
              retEl.style.opacity = '1';
              retEl.style.transform = `translate3d(${proj.x}px, ${proj.y}px, 0) translate(-50%, -50%)`;
            } else {
              retEl.style.opacity = '0';
            }
          }

          const flashes = simW.consumeFlashes();
          if (flashes.length > 0) {
            renderer.triggerMergerFlashes(flashes);
          }

          if (simW.renderBuf) {
            renderer.render(
              simW.renderBuf,
              simW.count,
              camera.viewProj,
              vis,
              simW.regime.radiusPhys,
              simW.trailBuf ?? undefined,
              simW.trailVertCount,
              simW.pendingParticlesUpload,
              simW.pendingTrailsUpload
            );
            simW.pendingParticlesUpload = false;
            simW.pendingTrailsUpload = false;
          }

          const wantStats = isPlaying && now - lastStatsTime > 85;
          const dispatched = simW.requestTick(
            isPlaying,
            timeStepScaleRef.current,
            renderFps,
            vis,
            camera.forwardDir,
            wantStats
          );
          if (dispatched && wantStats) {
            lastStatsTime = now;
          }

          if (now - lastHudRatePush > 250) {
            lastHudRatePush = now;
            const liveSimFps = isPlaying ? simW.getSimFps(now) : 0;
            setStats((prev) => ({
              ...prev,
              fps: renderFps,
              simFps: isPlaying && liveSimFps > 0 ? liveSimFps : undefined,
            }));
          }

          rafId = requestAnimationFrame(tickWebGL2Worker);
        };

        rafId = requestAnimationFrame(tickWebGL2Worker);
        return;
      }

      const sim = new GalaxySimulation(DEFAULT_SIM_CONFIG);
      simRef.current = sim;
      sim.setTrailDurationFrac(visualRef.current.trailDurationFrac);
      sim.shortRangeP3M = visualRef.current.shortRangeP3M;
      sim.relativisticGR = visualRef.current.relativisticGR;
      sim.highFidelity = visualRef.current.highFidelity;
      sim.hiFiConfig = { ...visualRef.current.hiFiConfig };
      sim.corotatingFrame = visualRef.current.corotatingFrame;
      sim.mergersEnabled = visualRef.current.mergersEnabled;
      sim.mergeRadiusKpc = visualRef.current.mergeRadiusKpc;
      camera.setPreset('oblique', sim.regime.radiusPhys);

      setStats(sim.getStats(60));

      let lastTime = performance.now();
      let lastStatsTime = lastTime;
      const renderRate = new RollingRateCounter(60);
      let mergeFrameTick = 0;

      const tickWebGL2 = (now: number) => {
        if (cancelled) return;
        const dtSec = Math.min(
          0.08,
          Math.max(0.001, (now - lastTime) / 1000)
        );
        lastTime = now;
        const renderFps = renderRate.tick(now, 400);

        if (playingRef.current) {
          sim.adaptiveTimestep = visualRef.current.adaptiveTimestep;
          const dtPhys = sim.regime.dtPhys * timeStepScaleRef.current;
          const maxSubsteps = computeFrameSubstepCeiling(
            sim.regime.solverMode,
            sim.count,
            timeStepScaleRef.current,
            false
          );
          const stepStart = performance.now();
          let substeps = 0;
          do {
            sim.step(dtPhys);
            substeps++;
          } while (
            substeps < maxSubsteps &&
            performance.now() - stepStart < 12
          );
          if (
            sim.mergersEnabled &&
            sim.count > sim.float64Limit &&
            (sim.count <= 100_000 || ++mergeFrameTick % 3 === 0)
          ) {
            sim.resolveMergers();
          }
        }

        const selBefore = sim.getSelectedBodyInfo();
        if (selBefore) {
          camera.setLockedTarget(selBefore.worldPos);
        }

        const { aspect } = renderer.resize();
        const vis = visualRef.current;
        camera.update(dtSec, vis.autoOrbit, aspect);

        const retEl = reticleRef.current;
        if (retEl) {
          const proj = selBefore
            ? camera.worldToScreen(
                selBefore.worldPos[0],
                selBefore.worldPos[1],
                selBefore.worldPos[2],
                { width: canvas.clientWidth, height: canvas.clientHeight }
              )
            : null;
          if (proj) {
            retEl.style.opacity = '1';
            retEl.style.transform = `translate3d(${proj.x}px, ${proj.y}px, 0) translate(-50%, -50%)`;
          } else {
            retEl.style.opacity = '0';
          }
        }

        if (renderBufRef.current.length < sim.count * 7) {
          renderBufRef.current = new Float32Array(sim.count * 7);
        }
        sim.packRenderBuffer(
          renderBufRef.current,
          vis.colorMode,
          camera.forwardDir
        );
        const trailDurPhys =
          vis.trailDurationFrac * sim.regime.maxTrailDuration;
        const neededTrailFloats = sim.getRequiredTrailFloats(
          trailDurPhys,
          vis.showTrails
        );
        if (neededTrailFloats > trailBufRef.current.length) {
          trailBufRef.current = new Float32Array(
            growTrailFloatCap(trailBufRef.current.length, neededTrailFloats)
          );
        }
        const trailVertCount = sim.packTrailBuffer(
          trailBufRef.current,
          trailDurPhys,
          vis.showTrails
        );
        const flashes = sim.consumeMergerFlashes();
        if (flashes.length > 0) {
          renderer.triggerMergerFlashes(flashes);
        }

        renderer.render(
          renderBufRef.current,
          sim.count,
          camera.viewProj,
          vis,
          sim.regime.radiusPhys,
          trailBufRef.current,
          trailVertCount
        );

        if (now - lastStatsTime > 85) {
          lastStatsTime = now;
          setStats(sim.getStats(renderFps));
          if (sim.selectedBodyIdx !== null) {
            setSelectedBody(sim.getSelectedBodyInfo());
          }
        }

        rafId = requestAnimationFrame(tickWebGL2);
      };

      rafId = requestAnimationFrame(tickWebGL2);
    };

    void startEngine();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      gpuEngineRef.current?.dispose();
      gpuEngineRef.current = null;
      simWorkerRef.current?.dispose();
      simWorkerRef.current = null;
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let dragging = false;
    let panMode = false;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;
    let downButton = 0;
    let maxDragDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      downButton = e.button;
      maxDragDist = 0;

      if (addStarModeRef.current && e.button === 0) {
        const cam = cameraRef.current;
        const engine =
          gpuEngineRef.current ?? simWorkerRef.current ?? simRef.current;
        if (!cam || !engine) return;
        const rect = canvas.getBoundingClientRect();
        const startWorld = cam.screenToWorldOnPlane(e.clientX, e.clientY, rect);
        const arc3D = engine.predictTrajectory(
          startWorld[0],
          startWorld[1],
          startWorld[2],
          0,
          0,
          0,
          28
        );
        const previewPoints: { x: number; y: number }[] = [
          { x: e.clientX, y: e.clientY },
        ];
        for (let i = 0; i < arc3D.length; i += 3) {
          const proj = cam.worldToScreen(
            arc3D[i],
            arc3D[i + 1],
            arc3D[i + 2],
            rect
          );
          if (proj) {
            previewPoints.push({
              x: rect.left + proj.x,
              y: rect.top + proj.y,
            });
          }
        }
        const nextDrag: DragLaunchState = {
          startX: e.clientX,
          startY: e.clientY,
          currX: e.clientX,
          currY: e.clientY,
          startWorld,
          currWorld: startWorld,
          vx: 0,
          vy: 0,
          vz: 0,
          speedKmS: 0,
          isStationary: true,
          previewPoints,
        };
        dragLaunchRef.current = nextDrag;
        setDragLaunch(nextDrag);
        canvas.setPointerCapture(e.pointerId);
        return;
      }

      dragging = true;
      panMode = (e.button === 2 && !addStarModeRef.current) || e.shiftKey;
      lastX = e.clientX;
      lastY = e.clientY;
      if (cameraRef.current) {
        cameraRef.current.isInteracting = true;
      }
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragLaunchRef.current) {
        const cam = cameraRef.current;
        const engine =
          gpuEngineRef.current ?? simWorkerRef.current ?? simRef.current;
        if (!cam || !engine) return;
        const rect = canvas.getBoundingClientRect();
        const currWorld = cam.screenToWorldOnPlane(e.clientX, e.clientY, rect);
        const prev = dragLaunchRef.current;
        const pxDist = Math.hypot(
          e.clientX - prev.startX,
          e.clientY - prev.startY
        );
        const isStationary = pxDist < 4;
        const velScale = 1.4 / Math.max(1e-6, engine.regime.tDyn);
        const vx = isStationary
          ? 0
          : (currWorld[0] - prev.startWorld[0]) * velScale;
        const vy = isStationary
          ? 0
          : (currWorld[1] - prev.startWorld[1]) * velScale;
        const vz = isStationary
          ? 0
          : (currWorld[2] - prev.startWorld[2]) * velScale;
        const speedKmS = Math.hypot(vx, vy, vz) * engine.regime.velToKmS;
        const arc3D = engine.predictTrajectory(
          prev.startWorld[0],
          prev.startWorld[1],
          prev.startWorld[2],
          vx,
          vy,
          vz,
          32
        );
        const previewPoints: { x: number; y: number }[] = [
          { x: prev.startX, y: prev.startY },
        ];
        for (let i = 0; i < arc3D.length; i += 3) {
          const proj = cam.worldToScreen(
            arc3D[i],
            arc3D[i + 1],
            arc3D[i + 2],
            rect
          );
          if (proj) {
            previewPoints.push({
              x: rect.left + proj.x,
              y: rect.top + proj.y,
            });
          }
        }

        const updated: DragLaunchState = {
          ...prev,
          currX: e.clientX,
          currY: e.clientY,
          currWorld,
          vx,
          vy,
          vz,
          speedKmS,
          isStationary,
          previewPoints,
        };
        dragLaunchRef.current = updated;
        setDragLaunch(updated);
        return;
      }

      if (!dragging || !cameraRef.current) return;
      maxDragDist = Math.max(
        maxDragDist,
        Math.hypot(e.clientX - downX, e.clientY - downY)
      );
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (panMode) {
        cameraRef.current.pan(dx, dy);
      } else {
        cameraRef.current.orbit(-dx * 0.0065, dy * 0.0055);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragLaunchRef.current) {
        const launch = dragLaunchRef.current;
        dragLaunchRef.current = null;
        setDragLaunch(null);
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }

        const opt =
          SPAWN_OBJECT_OPTIONS.find(
            (o) => o.kind === spawnObjectKindRef.current
          ) ?? SPAWN_OBJECT_OPTIONS[0];
        const gpu = gpuEngineRef.current;
        if (gpu) {
          if (opt.kind === 'cluster') {
            gpu.addStarCluster(
              launch.startWorld[0],
              launch.startWorld[1],
              launch.startWorld[2],
              launch.vx,
              launch.vy,
              launch.vz,
              120,
              opt.mult
            );
          } else {
            gpu.addStar(
              launch.startWorld[0],
              launch.startWorld[1],
              launch.startWorld[2],
              launch.vx,
              launch.vy,
              launch.vz,
              opt.mult,
              { isBlackHole: opt.kind === 'black-hole' }
            );
          }
          setStats((prev) => gpu.getLatestStats(prev.fps));
        } else if (simWorkerRef.current) {
          const simW = simWorkerRef.current;
          const camDir = cameraRef.current?.forwardDir ?? ([0, 0, -1] as [number, number, number]);
          if (opt.kind === 'cluster') {
            simW.addStarCluster(
              launch.startWorld[0],
              launch.startWorld[1],
              launch.startWorld[2],
              launch.vx,
              launch.vy,
              launch.vz,
              120,
              opt.mult,
              60,
              visualRef.current,
              camDir
            );
          } else {
            simW.addStar(
              launch.startWorld[0],
              launch.startWorld[1],
              launch.startWorld[2],
              launch.vx,
              launch.vy,
              launch.vz,
              opt.mult,
              opt.kind === 'black-hole',
              60,
              visualRef.current,
              camDir
            );
          }
        } else if (simRef.current) {
          const sim = simRef.current;
          if (opt.kind === 'cluster') {
            sim.addStarCluster(
              launch.startWorld[0],
              launch.startWorld[1],
              launch.startWorld[2],
              launch.vx,
              launch.vy,
              launch.vz,
              120,
              opt.mult
            );
          } else {
            sim.addStar(
              launch.startWorld[0],
              launch.startWorld[1],
              launch.startWorld[2],
              launch.vx,
              launch.vy,
              launch.vz,
              opt.mult,
              { isBlackHole: opt.kind === 'black-hole' }
            );
          }
          setStats((prev) => sim.getStats(prev.fps));
        }
        return;
      }

      const wasClick =
        dragging &&
        downButton === 0 &&
        !panMode &&
        !addStarModeRef.current &&
        maxDragDist < 5 &&
        Math.hypot(e.clientX - downX, e.clientY - downY) < 5;

      dragging = false;
      if (cameraRef.current) {
        cameraRef.current.isInteracting = false;
      }
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }

      if (wasClick && cameraRef.current) {
        const cam = cameraRef.current;
        const rect = canvas.getBoundingClientRect();
        const gpu = gpuEngineRef.current;
        if (gpu) {
          void gpu
            .pickBodyAtScreen(e.clientX, e.clientY, rect, cam, 22)
            .then((pickedIdx) => {
              if (pickedIdx !== null) {
                gpu.selectBody(pickedIdx);
                gpu.pollSelectedBody((info) => {
                  cameraRef.current?.setLockedTarget(info.worldPos);
                  setSelectedBody(info);
                });
              } else if (gpu.selectedBodyIdx !== null) {
                gpu.selectBody(null);
                cameraRef.current?.setLockedTarget(null);
                setSelectedBody(null);
              }
            });
        } else if (simWorkerRef.current) {
          const simW = simWorkerRef.current;
          void simW
            .pickBodyAtScreen(
              e.clientX,
              e.clientY,
              rect,
              cam.viewProj,
              22,
              visualRef.current,
              cam.forwardDir
            )
            .then(({ pickedIdx, selectedBody: info }) => {
              if (pickedIdx !== null && info) {
                cameraRef.current?.setLockedTarget(info.worldPos);
                setSelectedBody(info);
              } else {
                cameraRef.current?.setLockedTarget(null);
                setSelectedBody(null);
              }
            });
        } else if (simRef.current) {
          const sim = simRef.current;
          const pickedIdx = sim.pickBodyAtScreen(
            e.clientX,
            e.clientY,
            rect,
            cam.viewProj,
            22
          );
          if (pickedIdx !== null) {
            sim.selectBody(pickedIdx);
            const info = sim.getSelectedBodyInfo();
            if (info) {
              cam.setLockedTarget(info.worldPos);
              setSelectedBody(info);
            }
          } else if (sim.selectedBodyIdx !== null) {
            sim.selectBody(null);
            cam.setLockedTarget(null);
            setSelectedBody(null);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      const scale = Math.exp(e.deltaY * 0.0011);
      cameraRef.current.zoom(scale);
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        if (e.code !== 'Space' || tag !== 'INPUT') return;
        if ((e.target as HTMLInputElement).type === 'range') return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'r' || e.key === 'R') {
        handleResetCloud();
      } else if (e.key === 'h' || e.key === 'H') {
        setHudVisible((v) => !v);
      } else if (e.key === 'a' || e.key === 'A') {
        setAddStarMode((m) => !m);
      } else if (e.key === 'Escape') {
        if (dragLaunchRef.current || addStarModeRef.current) {
          dragLaunchRef.current = null;
          setDragLaunch(null);
          setAddStarMode(false);
        } else {
          handleClearSelection();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleResetCloud, handleClearSelection]);

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          cursor: addStarMode ? 'crosshair' : 'grab',
          touchAction: 'none',
        }}
      />

      {/* Live Selection Reticle (updated smoothly at 60fps via ref) */}
      <div
        ref={reticleRef}
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          width: 34,
          height: 34,
          pointerEvents: 'none',
          opacity: 0,
          zIndex: 12,
          willChange: 'transform',
        }}
      >
        <svg width="34" height="34" viewBox="0 0 34 34">
          <circle
            cx="17"
            cy="17"
            r="13"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.4"
            strokeDasharray="5 4"
            opacity="0.92"
          />
          <circle
            cx="17"
            cy="17"
            r="6"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.2"
            opacity="0.85"
          />
          <line x1="17" y1="0" x2="17" y2="5" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="17" y1="29" x2="17" y2="34" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="0" y1="17" x2="5" y2="17" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="29" y1="17" x2="34" y2="17" stroke="#38bdf8" strokeWidth="1.4" />
        </svg>
      </div>

      {/* Following Star Reference Frame HUD Pill */}
      {selectedBody && (
        <div
          className="hud-glass"
          data-testid="selected-star-banner"
          style={{
            position: 'fixed',
            bottom: 112,
            left: hudVisible ? 'calc(50% - 166px)' : '50%',
            transform: 'translateX(-50%)',
            maxWidth: hudVisible ? 'calc(100vw - 364px)' : 'calc(100vw - 32px)',
            borderRadius: 12,
            padding: '7px 12px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            zIndex: 23,
            borderColor: 'rgba(56, 189, 248, 0.45)',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 600,
              color: '#38bdf8',
            }}
          >
            <Crosshair size={14} />
            Following Star #{selectedBody.index + 1}
          </span>
          <span
            className="font-mono-num"
            style={{ fontSize: 11.5, color: '#cbd5e1' }}
          >
            {selectedBody.speedKmS.toFixed(selectedBody.speedKmS < 20 ? 1 : 0)}{' '}
            km/s · r = {selectedBody.distFromOrigin.toFixed(1)}{' '}
            {stats.lengthUnit} ·{' '}
            {(
              selectedBody.mass / Math.max(1e-18, stats.massMedian)
            ).toFixed(2)}
            × mass ·{' '}
            {visualConfig.corotatingFrame ? 'Corotating' : 'Co-moving'}
          </span>
          <button
            type="button"
            className={`hud-btn ${
              visualConfig.corotatingFrame ? 'hud-btn-active' : ''
            }`}
            onClick={() =>
              handleUpdateVisual('corotatingFrame', !visualConfig.corotatingFrame)
            }
            title="Rotate camera and orbital trails with this star's orbital angular motion (reveals L4/L5 Lagrange & spiral patterns)"
            style={{ padding: '3px 9px', fontSize: 11, borderRadius: 7 }}
          >
            <RotateCw size={12} />
            <span>Corotate</span>
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={handleClearSelection}
            title="Stop following star and return camera target (Esc)"
            style={{
              padding: '3px 9px',
              fontSize: 11,
              borderRadius: 7,
              borderColor: 'rgba(248, 113, 113, 0.35)',
              color: '#fca5a5',
            }}
          >
            <X size={12} />
            <span>Unfollow</span>
          </button>
        </div>
      )}

      {/* Live SVG Velocity Vector Overlay while click-dragging a new star */}
      {dragLaunch && (
        <svg
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 15,
          }}
        >
          <defs>
            <marker
              id="launch-arrow-head"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 8 3.5, 0 7" fill="#fbbf24" />
            </marker>
            <radialGradient id="launch-star-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle
            cx={dragLaunch.startX}
            cy={dragLaunch.startY}
            r={18}
            fill="url(#launch-star-glow)"
          />
          <circle
            cx={dragLaunch.startX}
            cy={dragLaunch.startY}
            r={4.5}
            fill="#ffffff"
            stroke="#38bdf8"
            strokeWidth={1.5}
          />

          {dragLaunch.previewPoints.length > 1 && (
            <polyline
              fill="none"
              stroke={
                spawnObjectKind === 'black-hole' ? '#f59e0b' : '#38bdf8'
              }
              strokeWidth={1.8}
              strokeDasharray="5 4"
              strokeLinecap="round"
              opacity={0.78}
              points={dragLaunch.previewPoints
                .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                .join(' ')}
            />
          )}

          {!dragLaunch.isStationary && (
            <>
              <line
                x1={dragLaunch.startX}
                y1={dragLaunch.startY}
                x2={dragLaunch.currX}
                y2={dragLaunch.currY}
                stroke="#38bdf8"
                strokeWidth={2.2}
                markerEnd="url(#launch-arrow-head)"
              />
              <line
                x1={dragLaunch.currX}
                y1={dragLaunch.currY}
                x2={
                  dragLaunch.currX + (dragLaunch.currX - dragLaunch.startX) * 0.45
                }
                y2={
                  dragLaunch.currY + (dragLaunch.currY - dragLaunch.startY) * 0.45
                }
                stroke="#fbbf24"
                strokeWidth={1.2}
                strokeDasharray="4 4"
                opacity={0.55}
              />
            </>
          )}
        </svg>
      )}

      {dragLaunch && (
        <div
          className="hud-glass font-mono-num"
          style={{
            position: 'fixed',
            left: Math.min(window.innerWidth - 190, dragLaunch.currX + 16),
            top: Math.max(16, dragLaunch.currY - 18),
            padding: '4px 9px',
            borderRadius: 8,
            fontSize: 11.5,
            fontWeight: 600,
            color: '#f8fafc',
            pointerEvents: 'none',
            zIndex: 16,
            whiteSpace: 'nowrap',
          }}
        >
          {(() => {
            const activeOpt =
              SPAWN_OBJECT_OPTIONS.find((o) => o.kind === spawnObjectKind) ??
              SPAWN_OBJECT_OPTIONS[0];
            return dragLaunch.isStationary
              ? `0 km/s (drop) · ${activeOpt.label}`
              : `${dragLaunch.speedKmS.toFixed(
                  dragLaunch.speedKmS < 20 ? 1 : 0
                )} km/s · ${activeOpt.label}`;
          })()}
        </div>
      )}

      {/* Top-Right: + Add Star toggle beside Hide HUD */}
      <button
        type="button"
        className={`hud-btn hud-glass ${addStarMode ? 'hud-btn-primary' : ''}`}
        onClick={() => setAddStarMode((m) => !m)}
        title="Click & drag on space to add stars (A)"
        style={{
          position: 'fixed',
          top: 16,
          right: 126,
          padding: '8px 12px',
          zIndex: 25,
        }}
      >
        {addStarMode ? <X size={15} /> : <Plus size={15} />}
        <span>{addStarMode ? 'Done Adding' : 'Add Star'}</span>
      </button>

      {/* Floating Launch Bar when Add Star mode is active */}
      {addStarMode && (
        <div
          className="hud-glass"
          style={{
            position: 'fixed',
            bottom: selectedBody ? 162 : 112,
            left: hudVisible ? 'calc(50% - 166px)' : '50%',
            transform: 'translateX(-50%)',
            maxWidth: hudVisible ? 'calc(100vw - 364px)' : 'calc(100vw - 32px)',
            borderRadius: 12,
            padding: '7px 12px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            zIndex: 22,
          }}
        >
          <span style={{ fontSize: 11.5, color: '#e2e8f0', fontWeight: 500 }}>
            Click & drag to launch star · Right-drag to orbit
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 11, color: '#94a3b8', marginRight: 2 }}>
              Spawn:
            </span>
            {SPAWN_OBJECT_OPTIONS.map((opt) => (
              <button
                key={opt.kind}
                type="button"
                className={`hud-btn ${
                  spawnObjectKind === opt.kind ? 'hud-btn-active' : ''
                }`}
                onClick={() => setSpawnObjectKind(opt.kind)}
                title={opt.title}
                style={{ padding: '3px 8px', fontSize: 11, borderRadius: 6 }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {webglError && (
        <div
          className="hud-glass"
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            padding: 20,
            borderRadius: 12,
            maxWidth: 420,
            color: '#fca5a5',
            zIndex: 40,
          }}
        >
          <strong>GPU Renderer Unavailable</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: '#cbd5e1' }}>
            {webglError}
          </p>
        </div>
      )}

      <TopHud
        stats={stats}
        effectiveDt={stats.baseDt * timeStepScale}
        hudVisible={hudVisible}
        onToggleHud={() => setHudVisible((v) => !v)}
      />

      {hudVisible && (
        <>
          <ControlPanel
            draftConfig={draftConfig}
            activePresetId={activePresetId}
            autoApplyOnRelease={autoApplyOnRelease}
            visualConfig={visualConfig}
            maxTrailDuration={stats.maxTrailDuration}
            timeUnit={stats.timeUnit}
            activeBodies={stats.particleCount}
            backend={stats.backend}
            hdrActive={hdrActive}
            onUpdateDraft={handleUpdateDraft}
            onReleaseSlider={handleReleaseSlider}
            onQuickSetStarCount={handleQuickSetStarCount}
            onSelectPreset={handleSelectPreset}
            onToggleAutoApply={setAutoApplyOnRelease}
            onUpdateVisual={handleUpdateVisual}
            onUpdateHiFiConfig={handleUpdateHiFiConfig}
            onResetHiFiConfig={handleResetHiFiConfig}
          />

          <TimelineBar
            playing={playing}
            timeValue={stats.timeValue}
            timeUnit={stats.timeUnit}
            baseDt={stats.baseDt}
            epochDuration={stats.epochDuration}
            regimeKind={stats.regimeKind}
            timeStepScale={timeStepScale}
            autoOrbit={visualConfig.autoOrbit}
            hasPendingChanges={hasPendingChanges}
            onTogglePlay={() => setPlaying((p) => !p)}
            onStepOnce={handleStepOnce}
            onReset={handleResetCloud}
            onChangeTimeStepScale={setTimeStepScale}
            onSelectCameraPreset={handleSelectCameraPreset}
            onToggleAutoOrbit={() =>
              handleUpdateVisual('autoOrbit', !visualConfig.autoOrbit)
            }
          />
        </>
      )}
    </div>
  );
}

export default App;

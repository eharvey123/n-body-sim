import {
  Compass,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { CameraPreset, ScaleRegimeKind, TimeUnit } from '../types';

interface TimelineBarProps {
  playing: boolean;
  timeValue: number;
  timeUnit: TimeUnit;
  baseDt: number;
  epochDuration: number;
  regimeKind: ScaleRegimeKind;
  timeStepScale: number;
  autoOrbit: boolean;
  hasPendingChanges?: boolean;
  onTogglePlay: () => void;
  onStepOnce: () => void;
  onReset: () => void;
  onChangeTimeStepScale: (scale: number) => void;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  onToggleAutoOrbit: () => void;
}

export const DT_SCALE_MIN = 0.00005;
export const DT_SCALE_MAX = 25.0;
const LOG_DT_MIN = Math.log10(DT_SCALE_MIN);
const LOG_DT_MAX = Math.log10(DT_SCALE_MAX);

export function dtScaleToSlider(scale: number): number {
  const clamped = Math.max(DT_SCALE_MIN, Math.min(DT_SCALE_MAX, scale));
  return Math.round(
    ((Math.log10(clamped) - LOG_DT_MIN) / (LOG_DT_MAX - LOG_DT_MIN)) * 1000
  );
}

export function sliderToDtScale(val: number): number {
  const t = Math.max(0, Math.min(1, val / 1000));
  const raw = Math.pow(10, LOG_DT_MIN + t * (LOG_DT_MAX - LOG_DT_MIN));
  if (Math.abs(raw - 1.0) < 0.02) return 1;
  return Math.max(
    DT_SCALE_MIN,
    Math.min(DT_SCALE_MAX, Number(raw.toPrecision(2)))
  );
}

export function formatDt(dt: number, unit: TimeUnit): string {
  if (unit === 'yr') {
    const hours = dt * 8766;
    if (hours < 1) return `${(dt * 525960).toFixed(1)} min`;
    if (dt < 0.00274) return `${hours.toFixed(1)} hr`;
    if (dt < 0.1) return `${(dt * 365.25).toFixed(1)} d`;
    if (dt < 10) return `${dt.toFixed(2)} yr`;
    return `${dt.toFixed(1)} yr`;
  }
  if (dt < 0.001) return `${Math.round(dt * 1e6)} yr`;
  if (dt < 0.05) return `${(dt * 1000).toFixed(1)} kyr`;
  if (dt < 10) return `${dt.toFixed(2)} Myr`;
  return `${dt.toFixed(1)} Myr`;
}

export function TimelineBar({
  playing,
  timeValue,
  timeUnit,
  baseDt,
  epochDuration,
  regimeKind,
  timeStepScale,
  autoOrbit,
  hasPendingChanges = false,
  onTogglePlay,
  onStepOnce,
  onReset,
  onChangeTimeStepScale,
  onSelectCameraPreset,
  onToggleAutoOrbit,
}: TimelineBarProps) {
  const safeEpoch = Math.max(1, epochDuration);
  const progressPct = Math.min(100, (timeValue / safeEpoch) * 100);
  const effectiveDt = baseDt * timeStepScale;
  const formattedDt = formatDt(effectiveDt, timeUnit);

  const milestones =
    regimeKind === 'stellar'
      ? [
          `0 ${timeUnit} · Start`,
          `${Math.round(safeEpoch * 0.25)} ${timeUnit}`,
          `${Math.round(safeEpoch * 0.5)} ${timeUnit} · Orbits`,
          `${Math.round(safeEpoch)}+ ${timeUnit}`,
        ]
      : regimeKind === 'cluster'
        ? [
            `0 ${timeUnit} · Cloud`,
            `${Math.round(safeEpoch * 0.2)} ${timeUnit} · Collapse`,
            `${Math.round(safeEpoch * 0.5)} ${timeUnit} · Virialize`,
            `${Math.round(safeEpoch)}+ ${timeUnit}`,
          ]
        : [
            `0 ${timeUnit} · Cloud`,
            `${Math.round(safeEpoch * 0.14)} ${timeUnit} · Collapse`,
            `${Math.round(safeEpoch * 0.34)} ${timeUnit} · Disk`,
            `${Math.round(safeEpoch)}+ ${timeUnit} · Spiral`,
          ];

  return (
    <div
      className="hud-glass"
      style={{
        position: 'fixed',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        borderRadius: 14,
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
        width: 'min(800px, calc(100vw - 32px))',
        zIndex: 20,
      }}
    >
      {/* Epoch progress bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 10,
            color: '#94a3b8',
            letterSpacing: '0.04em',
          }}
        >
          {milestones.map((label, idx) => (
            <span key={idx}>{label}</span>
          ))}
        </div>
        <div
          style={{
            position: 'relative',
            height: 6,
            borderRadius: 999,
            background: 'rgba(148, 163, 184, 0.16)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '14%',
              top: 0,
              bottom: 0,
              width: 1,
              background: 'rgba(255,255,255,0.2)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '34%',
              top: 0,
              bottom: 0,
              width: 1,
              background: 'rgba(255,255,255,0.2)',
            }}
          />
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              background:
                'linear-gradient(90deg, #818cf8 0%, #38bdf8 55%, #fbbf24 100%)',
              borderRadius: 999,
              transition: 'width 120ms linear',
            }}
          />
        </div>
      </div>

      {/* Controls row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="hud-btn hud-btn-primary"
            onClick={onTogglePlay}
            title="Play / Pause (Space)"
            style={{ minWidth: 80 }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onStepOnce}
            title={`Advance 1 step (Δt = ${formattedDt})`}
          >
            <SkipForward size={14} />
            <span>Step</span>
          </button>

          <button
            type="button"
            className={`hud-btn ${hasPendingChanges ? 'hud-btn-primary' : ''}`}
            onClick={onReset}
            title={
              hasPendingChanges
                ? 'Apply pending initial conditions & reset simulation (R)'
                : 'Reset initial state (R)'
            }
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>

        {/* Logarithmic Simulation Step Size Δt (0.00005x to 25x) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minWidth: 210,
            flex: '1 1 220px',
            maxWidth: 310,
          }}
          title="Integration step size Δt (0.00005× ultra-fine to 25× coarse; simulation runs as fast as hardware permits)"
        >
          <button
            type="button"
            onClick={() => onChangeTimeStepScale(1.0)}
            title="Simulation step size (click to reset to 1.0×)"
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              fontSize: 11,
              fontWeight: 600,
              color: timeStepScale === 1.0 ? '#94a3b8' : '#7dd3fc',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Time Step Δt
          </button>
          <input
            type="range"
            aria-label="Simulation step size"
            className="starfield-slider"
            min={0}
            max={1000}
            step={1}
            value={dtScaleToSlider(timeStepScale)}
            onChange={(e) =>
              onChangeTimeStepScale(sliderToDtScale(parseFloat(e.target.value)))
            }
          />
          <span
            className="font-mono-num"
            style={{
              fontSize: 11,
              color: '#7dd3fc',
              minWidth: 66,
              textAlign: 'right',
              whiteSpace: 'nowrap',
            }}
          >
            {formattedDt}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <button
            type="button"
            className="hud-btn"
            onClick={() => onSelectCameraPreset('oblique')}
            title="Oblique 3D perspective"
          >
            3D
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={() => onSelectCameraPreset('top')}
            title="Face-on top view"
          >
            Top
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={() => onSelectCameraPreset('edge')}
            title="Edge-on thickness view"
          >
            Edge
          </button>
          <button
            type="button"
            className={`hud-btn ${autoOrbit ? 'hud-btn-active' : ''}`}
            onClick={onToggleAutoOrbit}
            title="Toggle camera auto-orbit"
          >
            <Compass size={13} />
            <span>Orbit</span>
          </button>
        </div>
      </div>
    </div>
  );
}

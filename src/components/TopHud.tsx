import { Activity, Clock, Eye, EyeOff, Sparkles } from 'lucide-react';
import { GalaxyPhase, SimStats } from '../types';

interface TopHudProps {
  stats: SimStats;
  effectiveDt: number;
  hudVisible: boolean;
  onToggleHud: () => void;
}

const PHASE_COLORS: Record<
  GalaxyPhase,
  { bg: string; text: string; dot: string }
> = {
  'Binary Orbit': {
    bg: 'rgba(56, 189, 248, 0.2)',
    text: '#7dd3fc',
    dot: '#38bdf8',
  },
  'Few-Body System': {
    bg: 'rgba(167, 139, 250, 0.2)',
    text: '#ddd6fe',
    dot: '#a78bfa',
  },
  'Cluster Collapse': {
    bg: 'rgba(244, 114, 182, 0.18)',
    text: '#fbcfe8',
    dot: '#f472b6',
  },
  'Virialized Cluster': {
    bg: 'rgba(251, 191, 36, 0.18)',
    text: '#fde68a',
    dot: '#fbbf24',
  },
  'Protogalactic Cloud': {
    bg: 'rgba(139, 92, 246, 0.18)',
    text: '#c4b5fd',
    dot: '#a78bfa',
  },
  'Gravitational Collapse': {
    bg: 'rgba(236, 72, 153, 0.18)',
    text: '#f9a8d4',
    dot: '#f472b6',
  },
  'Disk Settling': {
    bg: 'rgba(56, 189, 248, 0.18)',
    text: '#7dd3fc',
    dot: '#38bdf8',
  },
  'Spiral Structure': {
    bg: 'rgba(34, 211, 238, 0.18)',
    text: '#67e8f9',
    dot: '#22d3ee',
  },
  'Mature Galaxy': {
    bg: 'rgba(251, 191, 36, 0.18)',
    text: '#fde68a',
    dot: '#fbbf24',
  },
};

export function formatStarCountLong(count: number): string {
  if (count >= 1e9) {
    const b = count / 1e9;
    return `${b >= 100 ? b.toFixed(0) : b.toFixed(1)} Billion Stars`;
  }
  if (count >= 1e6) {
    const m = count / 1e6;
    return `${m >= 100 ? m.toFixed(0) : m.toFixed(1)} Million Stars`;
  }
  if (count >= 1e4) {
    return `${(count / 1e3).toFixed(1)}k Stars`;
  }
  return `${count.toLocaleString()} ${count === 1 ? 'Star' : 'Stars'}`;
}

function formatBodyDetail(stats: SimStats): string {
  const solverLabel = stats.solverMode === 'direct' ? 'Direct' : 'PM';
  if (stats.starsPerBody <= 1.05) {
    return `Exact 1:1 ${solverLabel} · ${stats.particleCount.toLocaleString()} ${
      stats.particleCount === 1 ? 'body' : 'bodies'
    }`;
  }
  if (stats.starsPerBody >= 1e6) {
    return `${stats.particleCount.toLocaleString()} ${solverLabel} bodies · ${(
      stats.starsPerBody / 1e6
    ).toFixed(2)}M stars/body`;
  }
  if (stats.starsPerBody >= 1e3) {
    return `${stats.particleCount.toLocaleString()} ${solverLabel} bodies · ${(
      stats.starsPerBody / 1e3
    ).toFixed(1)}k stars/body`;
  }
  return `${stats.particleCount.toLocaleString()} ${solverLabel} bodies · ${Math.round(
    stats.starsPerBody
  )} stars/body`;
}

export function formatSimTime(
  timeValue: number,
  effectiveDt: number,
  timeUnit: 'yr' | 'Myr'
): string {
  const digits =
    timeUnit === 'yr'
      ? effectiveDt < 0.01
        ? 4
        : effectiveDt < 0.1
          ? 2
          : timeValue < 100
            ? 1
            : 0
      : effectiveDt < 0.02
        ? 4
        : effectiveDt < 0.5
          ? 2
          : 0;

  if (digits === 0) {
    return `${Math.round(timeValue).toLocaleString()} ${timeUnit}`;
  }
  return `${timeValue.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} ${timeUnit}`;
}

export function TopHud({
  stats,
  effectiveDt,
  hudVisible,
  onToggleHud,
}: TopHudProps) {
  const phaseStyle = PHASE_COLORS[stats.phase];
  const timePrimary = formatSimTime(
    stats.timeValue,
    effectiveDt,
    stats.timeUnit
  );

  const gyrDigits = effectiveDt < 0.02 ? 4 : effectiveDt < 0.5 ? 3 : 2;
  const timeSecondary =
    stats.timeUnit === 'yr'
      ? `R½ ${stats.halfMassRadius.toFixed(1)} ${stats.lengthUnit}`
      : `${(stats.timeValue / 1000).toFixed(gyrDigits)} Gyr · R½ ${stats.halfMassRadius.toFixed(
          1
        )} ${stats.lengthUnit}`;

  return (
    <>
      {hudVisible && (
        <div
          style={{
            position: 'fixed',
            top: 16,
            left: 16,
            right: 348,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'stretch',
            gap: 8,
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          {/* Brand + Phase */}
          <div
            className="hud-glass"
            style={{
              borderRadius: 12,
              padding: '8px 12px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 5,
              pointerEvents: 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={15} color="#38bdf8" />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.02em',
                  color: '#f8fafc',
                }}
              >
                STARFIELD
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: '#94a3b8',
                  borderLeft: '1px solid rgba(148,163,184,0.25)',
                  paddingLeft: 8,
                }}
              >
                3D N-Body
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  padding: '2px 6px',
                  borderRadius: 6,
                  background:
                    stats.backend === 'webgpu'
                      ? 'rgba(16, 185, 129, 0.2)'
                      : 'rgba(148, 163, 184, 0.16)',
                  color: stats.backend === 'webgpu' ? '#6ee7b7' : '#cbd5e1',
                  border:
                    stats.backend === 'webgpu'
                      ? '1px solid rgba(16, 185, 129, 0.4)'
                      : '1px solid rgba(148, 163, 184, 0.25)',
                }}
              >
                {stats.backend === 'webgpu' ? 'WebGPU' : 'WebGL2'}
              </span>
              {stats.highFidelity && (
                <span
                  title="High-Fidelity Physics Pipeline active: 2× isolated vacuum FFT, 1PN+2.5PN GW radiation reaction, Float64 Yoshida-4 ≤512, P³M ≤100k, ISM gas pressure"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    padding: '2px 6px',
                    borderRadius: 6,
                    background: 'rgba(139, 92, 246, 0.24)',
                    color: '#ddd6fe',
                    border: '1px solid rgba(167, 139, 250, 0.48)',
                  }}
                >
                  Hi-Fi GR
                </span>
              )}
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 9px',
                borderRadius: 999,
                background: phaseStyle.bg,
                color: phaseStyle.text,
                fontSize: 11,
                fontWeight: 600,
                width: 'fit-content',
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: phaseStyle.dot,
                  boxShadow: `0 0 8px ${phaseStyle.dot}`,
                }}
              />
              {stats.phase}
            </div>
          </div>

          {/* Star Count Scale */}
          <div
            className="hud-glass"
            style={{
              borderRadius: 12,
              padding: '8px 12px',
              minWidth: 185,
              pointerEvents: 'auto',
            }}
          >
            <div
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#94a3b8',
                marginBottom: 2,
              }}
            >
              Simulated Scale
            </div>
            <div
              className="font-mono-num"
              style={{ fontSize: 17, fontWeight: 700, color: '#f8fafc' }}
            >
              {formatStarCountLong(stats.starCount)}
            </div>
            <div
              className="font-mono-num"
              style={{ fontSize: 11, color: '#7dd3fc', marginTop: 2 }}
            >
              {formatBodyDetail(stats)}
            </div>
          </div>

          {/* Cosmic Time */}
          <div
            className="hud-glass"
            style={{
              borderRadius: 12,
              padding: '8px 12px',
              minWidth: 140,
              pointerEvents: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#94a3b8',
                marginBottom: 2,
              }}
            >
              <Clock size={11} />
              Simulation Time
            </div>
            <div
              className="font-mono-num"
              style={{ fontSize: 17, fontWeight: 700, color: '#f8fafc' }}
            >
              {timePrimary}
            </div>
            <div
              className="font-mono-num"
              style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}
            >
              {timeSecondary}
            </div>
          </div>

          {/* Dynamics Telemetry */}
          <div
            className="hud-glass"
            style={{
              borderRadius: 12,
              padding: '8px 12px',
              minWidth: 160,
              pointerEvents: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#94a3b8',
                marginBottom: 2,
              }}
            >
              <Activity size={11} />
              Kinematics
            </div>
            <div
              className="font-mono-num"
              style={{ fontSize: 15, fontWeight: 600, color: '#e2e8f0' }}
            >
              v<sub>max</sub> {stats.peakRotationKmS.toFixed(stats.peakRotationKmS < 20 ? 1 : 0)} km/s
            </div>
            <div
              className="font-mono-num"
              style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}
            >
              Flatness h/R {stats.diskFlatness.toFixed(2)} ·{' '}
              <span title="Display render frame rate (requestAnimationFrame)">
                {Math.round(stats.fps)} FPS
              </span>
              {stats.simFps !== undefined && (
                <span
                  style={{ color: '#cbd5e1' }}
                  title="Completed physics simulation updates per second on the background worker"
                >
                  {' '}
                  ·{' '}
                  {stats.simFps >= 10
                    ? Math.round(stats.simFps)
                    : stats.simFps.toFixed(1)}{' '}
                  sim/s
                </span>
              )}
              {stats.adaptiveFactor > 1 && (
                <span style={{ color: '#7dd3fc' }}>
                  {' '}
                  · Adapt {stats.adaptiveFactor}×
                </span>
              )}
              {stats.mergedCount > 0 && (
                <span style={{ color: '#fbbf24' }}>
                  {' '}
                  · {stats.mergedCount.toLocaleString()} merged
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Top-Right: HUD Toggle */}
      <button
        type="button"
        className="hud-btn hud-glass"
        onClick={onToggleHud}
        title="Toggle HUD Panels (H)"
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          padding: '8px 12px',
          zIndex: 25,
        }}
      >
        {hudVisible ? <EyeOff size={15} /> : <Eye size={15} />}
        <span>{hudVisible ? 'Hide HUD' : 'Show HUD'}</span>
      </button>
    </>
  );
}

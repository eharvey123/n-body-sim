import { Activity, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { SimStats } from '../types';

interface TelemetryPanelProps {
  stats: SimStats;
  hudVisible: boolean;
}

export function TelemetryPanel({ stats, hudVisible }: TelemetryPanelProps) {
  const [expanded, setExpanded] = useState(true);

  if (!hudVisible) return null;

  const obs = stats.rotationCurve;
  const kep = stats.rotationCurveKeplerian;
  const bins = Math.max(2, obs.length);
  const w = 220;
  const h = 68;
  const padX = 6;
  const padY = 6;

  let maxV = 1;
  for (let i = 0; i < obs.length; i++) {
    if (obs[i] > maxV) maxV = obs[i];
  }
  for (let i = 0; i < kep.length; i++) {
    if (kep[i] > maxV) maxV = kep[i];
  }

  const toPoints = (arr: number[]) =>
    arr
      .map((v, i) => {
        const x = padX + (i / (bins - 1)) * (w - padX * 2);
        const y = h - padY - (Math.min(maxV, Math.max(0, v)) / maxV) * (h - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const obsPoints = toPoints(obs);
  const kepPoints = toPoints(kep);

  const virialColor =
    stats.virialRatio >= 0.75 && stats.virialRatio <= 1.35
      ? '#4ade80'
      : stats.virialRatio < 0.75
        ? '#38bdf8'
        : '#fbbf24';

  const driftAbs = Math.abs(stats.energyDriftPct);
  const driftFormatted =
    driftAbs < 0.001
      ? '<0.001%'
      : `${stats.energyDriftPct >= 0 ? '+' : ''}${stats.energyDriftPct.toFixed(
          driftAbs < 0.1 ? 3 : 2
        )}%`;

  return (
    <div
      className="hud-glass"
      data-testid="telemetry-panel"
      style={{
        position: 'fixed',
        top: 174,
        left: 16,
        width: 248,
        borderRadius: 12,
        padding: expanded ? '8px 12px 10px' : '7px 12px',
        zIndex: 18,
        pointerEvents: 'auto',
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'none',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          color: '#cbd5e1',
        }}
        title="Toggle Rotation Curve v(r) & Virial Telemetry"
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: '#94a3b8',
          }}
        >
          <Activity size={12} color="#38bdf8" />
          Telemetry · 2K/|U| {stats.virialRatio.toFixed(2)}
        </span>
        {expanded ? <ChevronUp size={13} color="#64748b" /> : <ChevronDown size={13} color="#64748b" />}
      </button>

      {expanded && (
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              fontSize: 10.5,
              color: '#94a3b8',
            }}
          >
            <span>Rotation Curve v(r)</span>
            <span className="font-mono-num" style={{ color: '#cbd5e1' }}>
              {maxV < 10 ? maxV.toFixed(1) : Math.round(maxV)} km/s
            </span>
          </div>

          <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            style={{
              width: '100%',
              height: 68,
              borderRadius: 8,
              background: 'rgba(15, 23, 42, 0.55)',
              border: '1px solid rgba(148, 163, 184, 0.14)',
            }}
          >
            <line
              x1={padX}
              y1={h / 2}
              x2={w - padX}
              y2={h / 2}
              stroke="rgba(148, 163, 184, 0.16)"
              strokeDasharray="2 3"
            />
            {kep.length > 1 && (
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth={1.3}
                strokeDasharray="3 3"
                opacity={0.75}
                points={kepPoints}
              />
            )}
            {obs.length > 1 && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth={1.8}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={obsPoints}
              />
            )}
          </svg>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 10,
              color: '#64748b',
            }}
          >
            <span>
              <span style={{ color: '#38bdf8' }}>━</span> Obs ·{' '}
              <span style={{ color: '#f59e0b' }}>┄</span> Baryon
            </span>
            <span className="font-mono-num">0 → {(stats.halfMassRadius * 2).toFixed(0)} {stats.lengthUnit}</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 6,
              paddingTop: 4,
              borderTop: '1px solid rgba(148, 163, 184, 0.12)',
              fontSize: 10.5,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <span style={{ color: '#64748b', fontSize: 9.5 }}>Virial 2K/|U|</span>
              <span className="font-mono-num" style={{ color: virialColor, fontWeight: 600 }}>
                {stats.virialRatio.toFixed(2)}{' '}
                <span style={{ fontWeight: 400, fontSize: 9.5, color: '#94a3b8' }}>
                  {stats.virialRatio < 0.75
                    ? 'Infall'
                    : stats.virialRatio <= 1.35
                      ? 'Bound'
                      : 'Hot'}
                </span>
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1, textAlign: 'right' }}>
              <span style={{ color: '#64748b', fontSize: 9.5 }}>Energy ΔE/E₀</span>
              <span className="font-mono-num" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                {driftFormatted}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo } from 'react';
import { Sliders, Sparkles } from 'lucide-react';
import { GALAXY_PRESETS } from '../presets';
import { createRng } from '../sim/initialConditions';
import {
  computeMassSummary,
  getCentralCoreFraction,
  sampleMassDistribution,
} from '../sim/massDistribution';
import {
  formatMergeRadiusKpc,
  mergeRadiusToSlider,
  sliderToMergeRadius,
} from '../sim/mergers';
import { computeScaleRegime } from '../sim/scaleRegime';
import {
  ColorMode,
  ComputeBackend,
  MassDistributionType,
  SimConfig,
  TimeUnit,
  VisualConfig,
} from '../types';

interface ControlPanelProps {
  draftConfig: SimConfig;
  activePresetId: string | null;
  autoApplyOnRelease: boolean;
  visualConfig: VisualConfig;
  maxTrailDuration: number;
  timeUnit: TimeUnit;
  activeBodies: number;
  backend: ComputeBackend;
  hdrActive: boolean;
  onUpdateDraft: <K extends keyof SimConfig>(key: K, value: SimConfig[K]) => void;
  onReleaseSlider: () => void;
  onQuickSetStarCount: (count: number) => void;
  onSelectPreset: (presetId: string) => void;
  onToggleAutoApply: (enabled: boolean) => void;
  onUpdateVisual: <K extends keyof VisualConfig>(
    key: K,
    value: VisualConfig[K]
  ) => void;
}

const LOG_MIN = Math.log10(2);
const LOG_MAX = Math.log10(400_000_000_000);

export function starCountToSlider(count: number): number {
  const clamped = Math.max(2, Math.min(400_000_000_000, count));
  return Math.round(
    ((Math.log10(clamped) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 1000
  );
}

export function sliderToStarCount(val: number): number {
  const t = Math.max(0, Math.min(1, val / 1000));
  const raw = Math.pow(10, LOG_MIN + t * (LOG_MAX - LOG_MIN));
  if (raw < 25) return Math.max(2, Math.round(raw));
  const pow10 = Math.pow(10, Math.floor(Math.log10(raw)));
  const unit = pow10 / 10;
  return Math.max(2, Math.min(400_000_000_000, Math.round(raw / unit) * unit));
}

export const TRAIL_FRAC_MIN = 0.0005;
export const TRAIL_FRAC_MAX = 1.0;
const TRAIL_LOG_MIN = Math.log10(TRAIL_FRAC_MIN);
const TRAIL_LOG_MAX = Math.log10(TRAIL_FRAC_MAX);

export const BODY_CAP_MIN = 10_000;
export const BODY_CAP_MAX_WEBGL2 = 1_000_000;
export const BODY_CAP_MAX_WEBGPU = 5_000_000;

export function bodyCapToSlider(cap: number, maxCap: number): number {
  const minLog = Math.log10(BODY_CAP_MIN);
  const maxLog = Math.log10(Math.max(BODY_CAP_MIN * 2, maxCap));
  const clamped = Math.max(BODY_CAP_MIN, Math.min(maxCap, cap));
  return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 1000);
}

export function sliderToBodyCap(val: number, maxCap: number): number {
  const minLog = Math.log10(BODY_CAP_MIN);
  const maxLog = Math.log10(Math.max(BODY_CAP_MIN * 2, maxCap));
  const t = Math.max(0, Math.min(1, val / 1000));
  const raw = Math.pow(10, minLog + t * (maxLog - minLog));
  const step = raw < 100_000 ? 5_000 : raw < 1_000_000 ? 25_000 : 100_000;
  return Math.max(BODY_CAP_MIN, Math.min(maxCap, Math.round(raw / step) * step));
}

function formatBodyCap(cap: number): string {
  if (cap >= 1_000_000) {
    const m = cap / 1_000_000;
    return `${m % 1 === 0 ? m.toFixed(1) : m.toFixed(2)}M cap`;
  }
  return `${(cap / 1000).toFixed(0)}k cap`;
}

export function trailFracToSlider(frac: number): number {
  const clamped = Math.max(TRAIL_FRAC_MIN, Math.min(TRAIL_FRAC_MAX, frac));
  return Math.round(
    ((Math.log10(clamped) - TRAIL_LOG_MIN) / (TRAIL_LOG_MAX - TRAIL_LOG_MIN)) *
      1000
  );
}

export function sliderToTrailFrac(val: number): number {
  const t = Math.max(0, Math.min(1, val / 1000));
  return Math.pow(10, TRAIL_LOG_MIN + t * (TRAIL_LOG_MAX - TRAIL_LOG_MIN));
}

function formatTrailDuration(val: number, unit: TimeUnit): string {
  if (unit === 'Myr' && val >= 2000) {
    return `${(val / 1000).toFixed(val >= 10000 ? 1 : 2)} Gyr`;
  }
  if (val < 10) return `${val.toFixed(1)} ${unit}`;
  return `${Math.round(val).toLocaleString()} ${unit}`;
}

function formatStarCountShort(count: number): string {
  if (count >= 1e9) {
    const b = count / 1e9;
    return `${b >= 100 ? b.toFixed(0) : b >= 10 ? b.toFixed(0) : b.toFixed(1)}B stars`;
  }
  if (count >= 1e6) {
    const m = count / 1e6;
    return `${m >= 100 ? m.toFixed(0) : m >= 10 ? m.toFixed(0) : m.toFixed(1)}M stars`;
  }
  if (count >= 1e3) {
    const k = count / 1e3;
    return `${k >= 100 ? k.toFixed(0) : k >= 10 ? k.toFixed(0) : k.toFixed(1)}k stars`;
  }
  return `${count} ${count === 1 ? 'star' : 'stars'}`;
}

const QUICK_SCALES: { label: string; count: number }[] = [
  { label: '2', count: 2 },
  { label: '3', count: 3 },
  { label: '10', count: 10 },
  { label: '500', count: 500 },
  { label: '10k', count: 10_000 },
  { label: '1M', count: 1_000_000 },
  { label: '200B', count: 200_000_000_000 },
];

interface SliderRowProps {
  label: string;
  valueDisplay: string;
  tooltip: string;
  min: number;
  max: number;
  step: number;
  value: number;
  dimmed?: boolean;
  onChange: (v: number) => void;
  onRelease?: () => void;
}

function SliderRow({
  label,
  valueDisplay,
  tooltip,
  min,
  max,
  step,
  value,
  dimmed,
  onChange,
  onRelease,
}: SliderRowProps) {
  return (
    <div
      title={tooltip}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        opacity: dimmed ? 0.55 : 1,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontSize: 12,
        }}
      >
        <span style={{ color: '#cbd5e1' }}>{label}</span>
        <span
          className="font-mono-num"
          style={{ color: '#7dd3fc', fontSize: 11.5, fontWeight: 600 }}
        >
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        className="starfield-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        onMouseUp={onRelease}
        onTouchEnd={onRelease}
      />
    </div>
  );
}

const COLOR_MODES: { id: ColorMode; label: string }[] = [
  { id: 'physical', label: 'Physical' },
  { id: 'doppler', label: 'Doppler' },
  { id: 'density', label: 'Density' },
  { id: 'mass', label: 'Mass' },
  { id: 'population', label: 'Populations' },
];

const MASS_DISTRIBUTIONS: { id: MassDistributionType; label: string }[] = [
  { id: 'salpeter', label: 'Power-Law IMF (Salpeter)' },
  { id: 'uniform', label: 'Equal Mass (Uniform)' },
  { id: 'lognormal', label: 'Log-Normal (Chabrier)' },
  { id: 'bimodal', label: 'Bimodal (Heavy & Light)' },
  { id: 'central-dominant', label: 'Central Massive Core' },
];

export function ControlPanel({
  draftConfig,
  activePresetId,
  autoApplyOnRelease,
  visualConfig,
  maxTrailDuration,
  timeUnit,
  activeBodies,
  backend,
  hdrActive,
  onUpdateDraft,
  onReleaseSlider,
  onQuickSetStarCount,
  onSelectPreset,
  onToggleAutoApply,
  onUpdateVisual,
}: ControlPanelProps) {
  const activePreset = GALAXY_PRESETS.find((p) => p.id === activePresetId);
  const draftRegime = computeScaleRegime(draftConfig);
  const isStellarOrSmall = draftConfig.starCount <= 1000;

  const simModeHint =
    draftRegime.solverMode === 'direct'
      ? `Exact 1:1 Direct (${draftRegime.effectiveBodies} bodies)`
      : draftConfig.starCount <= draftConfig.particleCount
        ? `Exact 1:1 PM (${draftRegime.effectiveBodies.toLocaleString()} bodies)`
        : `Super-Particle PM (${draftRegime.effectiveBodies.toLocaleString()} cap)`;

  const radiusDisplay =
    draftRegime.radiusPhys >= 10
      ? `${draftRegime.radiusPhys.toFixed(0)} ${draftRegime.lengthUnit}`
      : `${draftRegime.radiusPhys.toFixed(1)} ${draftRegime.lengthUnit}`;

  const massPreview = useMemo(() => {
    const sampleN = Math.max(2, Math.min(draftConfig.starCount, 400));
    const rng = createRng(draftConfig.seed);
    const sample = sampleMassDistribution(sampleN, sampleN, draftConfig, rng);
    return computeMassSummary(sample);
  }, [
    draftConfig.starCount,
    draftConfig.massDistribution,
    draftConfig.massRatioMax,
    draftConfig.imfSlope,
    draftConfig.seed,
  ]);

  const ratioLabel =
    draftConfig.massDistribution === 'central-dominant'
      ? 'Core Dominance'
      : draftConfig.massDistribution === 'bimodal'
        ? 'Heavy : Light Ratio'
        : 'Mass Spread (Max:Min)';

  const ratioDisplay =
    draftConfig.massDistribution === 'uniform'
      ? '1:1'
      : draftConfig.massDistribution === 'central-dominant'
        ? `${Math.round(getCentralCoreFraction(draftConfig.massRatioMax) * 100)}% core`
        : `${draftConfig.massRatioMax.toFixed(draftConfig.massRatioMax < 5 ? 1 : 0)}×`;

  const previewRatioText =
    draftConfig.massDistribution === 'uniform'
      ? 'Equal 1:1'
      : `max/min ${
          massPreview.ratio >= 10
            ? massPreview.ratio.toFixed(0)
            : massPreview.ratio.toFixed(1)
        }×`;

  return (
    <aside
      className="hud-glass hud-scroll"
      style={{
        position: 'fixed',
        top: 62,
        right: 16,
        bottom: 112,
        width: 316,
        maxWidth: 'calc(100vw - 32px)',
        borderRadius: 14,
        padding: 14,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        zIndex: 20,
      }}
    >
      {/* Presets */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#94a3b8',
          }}
        >
          <Sparkles size={12} color="#38bdf8" />
          <span>System Presets</span>
        </div>

        <select
          value={activePresetId ?? 'custom'}
          onChange={(e) => {
            if (e.target.value !== 'custom') {
              onSelectPreset(e.target.value);
            }
          }}
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 8,
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            color: '#f1f5f9',
            fontSize: 12.5,
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          {GALAXY_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
          {!activePresetId && (
            <option value="custom">Custom Initial Conditions</option>
          )}
        </select>

        {activePreset && (
          <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>
            {activePreset.description}
          </div>
        )}
      </section>

      <div style={{ height: 1, background: 'rgba(148, 163, 184, 0.14)' }} />

      {/* Initial Conditions Sliders */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#94a3b8',
            }}
          >
            <Sliders size={12} color="#38bdf8" />
            <span>Initial Conditions</span>
          </div>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11,
              color: '#94a3b8',
              cursor: 'pointer',
            }}
            title="Automatically restart simulation when releasing a slider"
          >
            <input
              type="checkbox"
              checked={autoApplyOnRelease}
              onChange={(e) => onToggleAutoApply(e.target.checked)}
              style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
            />
            Auto-apply
          </label>
        </div>

        {/* Logarithmic Star Count (2 to 400B) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <SliderRow
            label="Number of Stars (Bodies)"
            valueDisplay={formatStarCountShort(draftConfig.starCount)}
            tooltip="Logarithmic scale from 2 stars (exact 2-body) up to 400 billion stars"
            min={0}
            max={1000}
            step={1}
            value={starCountToSlider(draftConfig.starCount)}
            onChange={(v) => onUpdateDraft('starCount', sliderToStarCount(v))}
            onRelease={onReleaseSlider}
          />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
              gap: 3,
            }}
          >
            {QUICK_SCALES.map((qs) => {
              const isSelected = draftConfig.starCount === qs.count;
              return (
                <button
                  key={qs.label}
                  type="button"
                  className={`hud-btn ${isSelected ? 'hud-btn-active' : ''}`}
                  onClick={() => onQuickSetStarCount(qs.count)}
                  style={{
                    padding: '3px 0',
                    fontSize: 10.5,
                    borderRadius: 6,
                  }}
                >
                  {qs.label}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 10.5, color: '#7dd3fc' }}>{simModeHint}</div>
        </div>

        <SliderRow
          label="Max Simulated Bodies"
          valueDisplay={formatBodyCap(draftConfig.particleCount)}
          tooltip="Maximum N-body super-particles used when star count exceeds this cap (logarithmic scale)"
          min={0}
          max={1000}
          step={1}
          value={bodyCapToSlider(
            draftConfig.particleCount,
            backend === 'webgpu' ? BODY_CAP_MAX_WEBGPU : BODY_CAP_MAX_WEBGL2
          )}
          dimmed={draftConfig.starCount <= draftConfig.particleCount}
          onChange={(v) =>
            onUpdateDraft(
              'particleCount',
              sliderToBodyCap(
                v,
                backend === 'webgpu' ? BODY_CAP_MAX_WEBGPU : BODY_CAP_MAX_WEBGL2
              )
            )
          }
          onRelease={onReleaseSlider}
        />

        <SliderRow
          label="Initial System Radius"
          valueDisplay={radiusDisplay}
          tooltip="Initial separation / cloud radius scaled to the active physical regime"
          min={15}
          max={60}
          step={1}
          value={draftConfig.cloudRadius}
          onChange={(v) => onUpdateDraft('cloudRadius', v)}
          onRelease={onReleaseSlider}
        />

        <SliderRow
          label="Initial Spin"
          valueDisplay={draftConfig.initialSpin.toFixed(2)}
          tooltip="Initial angular momentum / orbital velocity factor (1.0 = circular for binary)"
          min={0.0}
          max={1.8}
          step={0.02}
          value={draftConfig.initialSpin}
          onChange={(v) => onUpdateDraft('initialSpin', v)}
          onRelease={onReleaseSlider}
        />

        <SliderRow
          label="Velocity Dispersion"
          valueDisplay={draftConfig.turbulence.toFixed(2)}
          tooltip="Random 3D velocity perturbation / turbulence in the initial state"
          min={0.05}
          max={1.0}
          step={0.01}
          value={draftConfig.turbulence}
          onChange={(v) => onUpdateDraft('turbulence', v)}
          onRelease={onReleaseSlider}
        />

        <SliderRow
          label="Cloud Clumpiness"
          valueDisplay={draftConfig.clumpiness.toFixed(2)}
          tooltip="Fraction of protogalactic gas seeded into Jeans sub-clumps (N > 25)"
          min={0.0}
          max={1.0}
          step={0.02}
          value={draftConfig.clumpiness}
          dimmed={draftConfig.starCount <= 25}
          onChange={(v) => onUpdateDraft('clumpiness', v)}
          onRelease={onReleaseSlider}
        />

        <SliderRow
          label={
            isStellarOrSmall
              ? 'Dark Matter Halo (Galaxy)'
              : 'Dark Matter Halo Ratio'
          }
          valueDisplay={`${draftConfig.darkMatterRatio.toFixed(1)}×`}
          tooltip="Dark matter halo mass relative to baryonic mass (active at galactic scales)"
          min={0.0}
          max={10.0}
          step={0.2}
          value={draftConfig.darkMatterRatio}
          dimmed={draftRegime.dmWeight === 0}
          onChange={(v) => onUpdateDraft('darkMatterRatio', v)}
          onRelease={onReleaseSlider}
        />

        <SliderRow
          label={isStellarOrSmall ? 'Gas Cooling (Galaxy)' : 'Gas Cooling'}
          valueDisplay={draftConfig.gasCooling.toFixed(2)}
          tooltip="Radiative dissipation settling collapsing gas into a thin disk"
          min={0.0}
          max={1.0}
          step={0.02}
          value={draftConfig.gasCooling}
          dimmed={draftRegime.coolingWeight === 0}
          onChange={(v) => onUpdateDraft('gasCooling', v)}
          onRelease={onReleaseSlider}
        />

        <SliderRow
          label="Cloud Flattening"
          valueDisplay={draftConfig.cloudFlattening.toFixed(2)}
          tooltip="Initial oblate flattening along the Z-axis"
          min={0.0}
          max={0.7}
          step={0.02}
          value={draftConfig.cloudFlattening}
          onChange={(v) => onUpdateDraft('cloudFlattening', v)}
          onRelease={onReleaseSlider}
        />

        {/* Body Mass Distribution */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: '9px 10px',
            borderRadius: 10,
            background: 'rgba(15, 23, 42, 0.52)',
            border: '1px solid rgba(148, 163, 184, 0.14)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 11.5,
            }}
          >
            <span style={{ color: '#e2e8f0', fontWeight: 600 }}>
              Body Mass Distribution
            </span>
            <span
              className="font-mono-num"
              style={{ color: '#fbbf24', fontSize: 10.5 }}
            >
              {previewRatioText}
            </span>
          </div>

          <select
            aria-label="Body Mass Distribution"
            value={draftConfig.massDistribution}
            onChange={(e) =>
              onUpdateDraft(
                'massDistribution',
                e.target.value as MassDistributionType
              )
            }
            onBlur={onReleaseSlider}
            style={{
              width: '100%',
              padding: '6px 8px',
              borderRadius: 7,
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              color: '#f1f5f9',
              fontSize: 12,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            {MASS_DISTRIBUTIONS.map((md) => (
              <option key={md.id} value={md.id}>
                {md.label}
              </option>
            ))}
          </select>

          {/* 16-bin Log-Mass Distribution Sparkline */}
          <svg
            viewBox="0 0 160 32"
            preserveAspectRatio="none"
            style={{
              width: '100%',
              height: 30,
              display: 'block',
              borderRadius: 5,
              background: 'rgba(4, 6, 13, 0.65)',
              padding: '3px 4px',
            }}
          >
            {massPreview.histogram.map((h, idx) => {
              const barH = Math.max(1.5, h * 24);
              const x = idx * 10 + 1;
              const y = 27 - barH;
              const t = idx / 15;
              const fill =
                t < 0.45 ? '#60a5fa' : t < 0.78 ? '#38bdf8' : '#fbbf24';
              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width={7.5}
                  height={barH}
                  rx={1.2}
                  fill={fill}
                  opacity={h > 0 ? 0.9 : 0.16}
                />
              );
            })}
          </svg>

          <SliderRow
            label={ratioLabel}
            valueDisplay={ratioDisplay}
            tooltip="Ratio between heaviest and lightest bodies (or central core fraction)"
            min={1}
            max={100}
            step={1}
            value={draftConfig.massRatioMax}
            dimmed={draftConfig.massDistribution === 'uniform'}
            onChange={(v) => onUpdateDraft('massRatioMax', v)}
            onRelease={onReleaseSlider}
          />

          {draftConfig.massDistribution === 'salpeter' && (
            <SliderRow
              label="IMF Slope (α)"
              valueDisplay={`α = ${draftConfig.imfSlope.toFixed(2)}`}
              tooltip="Salpeter power-law exponent (2.35 = standard Milky Way IMF)"
              min={1.1}
              max={3.2}
              step={0.05}
              value={draftConfig.imfSlope}
              onChange={(v) => onUpdateDraft('imfSlope', v)}
              onRelease={onReleaseSlider}
            />
          )}
        </div>
      </section>

      <div style={{ height: 1, background: 'rgba(148, 163, 184, 0.14)' }} />

      {/* Live Visual Controls */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#94a3b8',
          }}
        >
          Display & Optics
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 5,
          }}
        >
          {COLOR_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`hud-btn ${
                visualConfig.colorMode === m.id ? 'hud-btn-active' : ''
              }`}
              onClick={() => onUpdateVisual('colorMode', m.id)}
              style={{ padding: '6px 4px', fontSize: 11 }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <SliderRow
          label="Exposure"
          valueDisplay={visualConfig.exposure.toFixed(2)}
          tooltip="HDR camera exposure"
          min={0.1}
          max={2.5}
          step={0.05}
          value={visualConfig.exposure}
          onChange={(v) => onUpdateVisual('exposure', v)}
        />

        <SliderRow
          label="Star Size"
          valueDisplay={visualConfig.starSize.toFixed(1)}
          tooltip="Apparent point size of stars and super-particles (up to 10.0)"
          min={0.2}
          max={10.0}
          step={0.1}
          value={visualConfig.starSize}
          onChange={(v) => onUpdateVisual('starSize', v)}
        />

        <SliderRow
          label="Bloom Glow"
          valueDisplay={visualConfig.bloomStrength.toFixed(2)}
          tooltip="Optical HDR bloom intensity"
          min={0.0}
          max={1.5}
          step={0.05}
          value={visualConfig.bloomStrength}
          onChange={(v) => onUpdateVisual('bloomStrength', v)}
        />

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
          title="Unlock >1.0 peak brightness for Mac XDR / HDR displays"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            HDR Display (EDR)
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: 999,
                background: hdrActive
                  ? 'rgba(56, 189, 248, 0.16)'
                  : 'rgba(148, 163, 184, 0.14)',
                color: hdrActive ? '#7dd3fc' : '#94a3b8',
              }}
            >
              {hdrActive ? 'EDR Active' : 'SDR'}
            </span>
          </span>
          <input
            type="checkbox"
            aria-label="HDR Display (Mac EDR)"
            checked={visualConfig.hdrDisplay}
            onChange={(e) => onUpdateVisual('hdrDisplay', e.target.checked)}
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
        >
          <span>
            Star Trails{' '}
            <span style={{ fontSize: 10.5, color: '#64748b' }}>
              ({activeBodies <= 160 ? `all ${activeBodies}` : '160 tracers'})
            </span>
          </span>
          <input
            type="checkbox"
            aria-label="Show star trails"
            checked={visualConfig.showTrails}
            onChange={(e) => onUpdateVisual('showTrails', e.target.checked)}
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </label>

        <SliderRow
          label="Trail Duration"
          valueDisplay={formatTrailDuration(
            visualConfig.trailDurationFrac * maxTrailDuration,
            timeUnit
          )}
          tooltip="How long star trails remain visible in simulation time (logarithmic scale)"
          min={0}
          max={1000}
          step={1}
          value={trailFracToSlider(visualConfig.trailDurationFrac)}
          dimmed={!visualConfig.showTrails}
          onChange={(v) =>
            onUpdateVisual('trailDurationFrac', sliderToTrailFrac(v))
          }
        />

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
          title="Automatically subdivide steps for fast-curving bodies when direction changes sharply"
        >
          <span>Adaptive Substeps</span>
          <input
            type="checkbox"
            aria-label="Adaptive substeps"
            checked={visualConfig.adaptiveTimestep}
            onChange={(e) =>
              onUpdateVisual('adaptiveTimestep', e.target.checked)
            }
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
          title="Resolve close sub-grid binary encounters and cluster core collapse in 1k–25k PM runs"
        >
          <span>Close-Encounter P³M</span>
          <input
            type="checkbox"
            aria-label="Short-range P3M gravity"
            checked={visualConfig.shortRangeP3M}
            onChange={(e) =>
              onUpdateVisual('shortRangeP3M', e.target.checked)
            }
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
          title="1st-order Post-Newtonian General Relativity (perihelion precession for Black Holes and close few-body orbits)"
        >
          <span>Relativistic GR (1PN)</span>
          <input
            type="checkbox"
            aria-label="Relativistic GR 1PN correction"
            checked={visualConfig.relativisticGR}
            onChange={(e) =>
              onUpdateVisual('relativisticGR', e.target.checked)
            }
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
          title="Combine stars & black holes within Merge Radius, summing mass and conserving momentum"
        >
          <span>Body Mergers (Stars &amp; BH)</span>
          <input
            type="checkbox"
            aria-label="Enable body mergers"
            checked={visualConfig.mergersEnabled}
            onChange={(e) =>
              onUpdateVisual('mergersEnabled', e.target.checked)
            }
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </label>

        <SliderRow
          label="Merge Radius"
          valueDisplay={formatMergeRadiusKpc(visualConfig.mergeRadiusKpc)}
          tooltip="Capture radius from 1 AU up to 8 kpc within which stars & black holes combine (logarithmic scale)"
          min={0}
          max={1000}
          step={1}
          value={mergeRadiusToSlider(visualConfig.mergeRadiusKpc)}
          dimmed={!visualConfig.mergersEnabled}
          onChange={(v) => {
            if (!visualConfig.mergersEnabled) {
              onUpdateVisual('mergersEnabled', true);
            }
            onUpdateVisual('mergeRadiusKpc', sliderToMergeRadius(v));
          }}
        />

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
        >
          <span>Reference Plane Grid</span>
          <input
            type="checkbox"
            checked={visualConfig.showReferenceGrid}
            onChange={(e) =>
              onUpdateVisual('showReferenceGrid', e.target.checked)
            }
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </label>
      </section>
    </aside>
  );
}

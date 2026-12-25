import { ExternalLink } from "lucide-react";
import type { MoonComparisonInfo } from "@/types/capsule";

interface MoonSectionProps {
  moon: MoonComparisonInfo;
  formattedDate: string;
}

function RealisticMoonSvg({
  phaseAngleDeg,
  size = 136,
}: {
  phaseAngleDeg: number;
  size?: number;
}) {
  const rad = (phaseAngleDeg * Math.PI) / 180;
  const rx = Math.abs(Math.cos(rad)) * 46;
  const isWaxing = phaseAngleDeg <= 180;
  const isGibbous = phaseAngleDeg > 90 && phaseAngleDeg < 270;

  let litPath = "";
  if (phaseAngleDeg < 2 || phaseAngleDeg > 358) {
    litPath = "";
  } else if (Math.abs(phaseAngleDeg - 180) < 2) {
    litPath = "M 50 4 A 46 46 0 1 1 50 96 A 46 46 0 1 1 50 4 Z";
  } else if (isWaxing) {
    const sweepTerminator = isGibbous ? 1 : 0;
    litPath = `M 50 4 A 46 46 0 0 1 50 96 A ${rx} 46 0 0 ${sweepTerminator} 50 4 Z`;
  } else {
    const sweepTerminator = isGibbous ? 0 : 1;
    litPath = `M 50 4 A 46 46 0 0 0 50 96 A ${rx} 46 0 0 ${sweepTerminator} 50 4 Z`;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Lunar phase at ${phaseAngleDeg} degrees`}
      className="drop-shadow-[0_0_22px_rgba(243,236,220,0.2)]"
    >
      <defs>
        <radialGradient id="moonLitAtlas" cx="38%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#F4E6DC" />
          <stop offset="65%" stopColor="#E4CEBE" />
          <stop offset="100%" stopColor="#B28A52" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill="#291A22" stroke="rgba(178,138,82,0.55)" strokeWidth="0.9" />
      <circle cx="38" cy="40" r="9" fill="#1B1016" opacity="0.55" />
      <circle cx="60" cy="34" r="12" fill="#1B1016" opacity="0.42" />
      <circle cx="55" cy="62" r="10" fill="#1B1016" opacity="0.45" />
      {litPath && <path d={litPath} fill="url(#moonLitAtlas)" />}
    </svg>
  );
}

export function MoonSection({ moon, formattedDate }: MoonSectionProps) {
  const { birth_moon, current_moon } = moon;

  return (
    <section className="almanac-frame p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-2.5">
        <div className="flex items-center gap-2 font-engraved text-base sm:text-lg font-semibold tracking-[0.12em] text-[var(--ink)]">
          <span className="text-[var(--brass)]">✦</span>
          <span>A. The Moon When You Arrived</span>
        </div>
        <span className="text-xs italic text-[var(--ink-muted)]">
          {moon.reference_time_note}
        </span>
      </div>

      {/* Celestial Night-Sky Inset (inspired by Space Atlas) */}
      <div className="bg-[var(--celestial)] text-[var(--parchment-light)] border border-[var(--ink)] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative overflow-hidden">
        <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-6">
          <div className="shrink-0">
            <RealisticMoonSvg phaseAngleDeg={birth_moon.phase_angle_deg} size={140} />
          </div>

          <div className="space-y-2 text-center sm:text-left">
            <div className="font-mono-meta text-[11px] uppercase tracking-widest text-[var(--brass)]">
              {formattedDate}
            </div>
            <h3 className="font-engraved text-2xl sm:text-3xl font-semibold tracking-wide">
              {birth_moon.phase_name}
            </h3>
            <p className="text-sm text-[var(--parchment-deep)]/85 leading-relaxed">
              {birth_moon.explanation}
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-4 pt-1 font-mono-meta text-xs text-[var(--brass)]">
              <span>Illumination: {birth_moon.illumination_percent}%</span>
              <span>Lunar Age: {birth_moon.lunar_age_days} days</span>
            </div>
          </div>
        </div>

        {/* Comparison with Current Moon */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[var(--brass-muted)] pt-5 lg:pt-0 lg:pl-6 flex items-center gap-4">
          <div className="shrink-0">
            <RealisticMoonSvg phaseAngleDeg={current_moon.phase_angle_deg} size={76} />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[var(--brass)]">
              Tonight&apos;s Sky
            </div>
            <div className="font-display text-xl font-semibold">
              {current_moon.phase_name}
            </div>
            <div className="font-mono-meta text-xs text-[var(--parchment-deep)]/75">
              {current_moon.illumination_percent}% · {current_moon.lunar_age_days}d old
            </div>
            <a
              href={moon.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-[var(--brass)] hover:underline pt-1"
            >
              {moon.source.name} <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

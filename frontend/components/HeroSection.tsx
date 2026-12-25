import type { TimeCapsuleRequest } from "@/types/capsule";
import { CapsuleForm } from "./CapsuleForm";
import { VictorianCorner, VictorianWaxSeal } from "./VictorianOrnaments";

interface HeroSectionProps {
  isLoading: boolean;
  onSubmit: (payload: TimeCapsuleRequest) => void;
}

export function HeroSection({ isLoading, onSubmit }: HeroSectionProps) {
  return (
    <section className="relative victorian-damask text-[var(--parchment-light)] overflow-hidden">
      {/* Subtle atmospheric radial glow matching Harbor Memory Archive & Bazar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(199,125,99,0.22),transparent_55%),radial-gradient(circle_at_20%_20%,rgba(178,138,82,0.16),transparent_45%)]"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
        {/* Left: Engraved Headline + Compact Parchment Input Form */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-6 h-px bg-[var(--brass)]" />
            <span className="font-mono-meta text-[10px] uppercase tracking-[0.22em] text-[var(--brass)]">
              Archival Time Capsule
            </span>
          </div>

          <h1 className="font-engraved text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-wide text-[var(--parchment-light)]">
            Every Date Has a Story
          </h1>

          <p className="text-base sm:text-lg text-[var(--parchment-deep)]/85 max-w-xl leading-relaxed">
            Enter a birth date and birthplace to uncover your living timeline, the moon above you, front-page headlines, music charts, weather, and everyday prices then versus now.
          </p>

          <CapsuleForm isLoading={isLoading} onSubmit={onSubmit} />
        </div>

        {/* Right: Framed Historical Collage + Overlapping Torn Parchment Card + Wax Seal */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-sm">
            <div className="brass-cameo overflow-hidden bg-[var(--obsidian-card)] p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-collage.jpg"
                alt="Historical archival collage with vintage brass pocket watch, world map engraving, and sepia skyline"
                className="w-full h-auto object-cover aspect-[3/4]"
              />
            </div>

            <div className="torn-edge-top torn-edge-bottom bg-[var(--parchment)] text-[var(--ink)] px-6 py-4 -mt-10 mx-4 relative z-20 shadow-lg">
              <VictorianCorner position="tl" />
              <VictorianCorner position="br" />
              <div className="absolute -top-6 -right-3 z-30 rotate-12">
                <VictorianWaxSeal label="DAY" sublabel="ARCHIVE" className="w-14 h-14" />
              </div>
              <div className="font-engraved text-xs font-semibold tracking-[0.12em] text-[var(--crimson)]">
                ❧ From the Compendium
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
                Live astronomical ephemeris, Open-Meteo reanalysis, Wikidata chronicles, and World Bank CPI records.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Torn Parchment Transition into Compendium */}
      <div className="h-4 w-full bg-[var(--parchment)] torn-edge-top" />
    </section>
  );
}

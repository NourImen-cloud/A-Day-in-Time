import { ArrowRight, Compass } from "lucide-react";
import type { TimeCapsuleResponse } from "@/types/capsule";

interface HeroExhibitionProps {
  capsule: TimeCapsuleResponse | null;
}

export function HeroExhibition({ capsule }: HeroExhibitionProps) {
  const featuredPerson = capsule?.famous_birthdays.find((b) => b.image_url) || capsule?.famous_birthdays[0];

  return (
    <section className="relative overflow-hidden border-b border-[rgba(200,155,84,0.28)] bg-[radial-gradient(ellipse_at_68%_35%,rgba(200,155,84,0.22),rgba(24,18,13,0.92)_55%,#110d0a_95%)]">
      {/* Subtle Compass Rose Watermark */}
      <div className="pointer-events-none absolute -top-10 -left-10 opacity-15">
        <Compass className="w-64 h-64 text-[var(--brass)] stroke-[0.75]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Dark Exhibition Intro */}
        <div className="lg:col-span-7 space-y-5 relative z-10">
          <div className="font-mono-archival text-xs uppercase tracking-[0.2em] text-[var(--brass)]">
            {capsule
              ? `Archive Edition · ${capsule.location.display_name}`
              : "Digital Memory Archive · Worldwide"}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] text-[var(--cream)]">
            {capsule ? (
              <>
                {capsule.formatted_date}
                {capsule.person_name ? (
                  <span className="block text-2xl sm:text-3xl font-normal italic text-[var(--brass)] mt-2">
                    Prepared for {capsule.person_name}
                  </span>
                ) : null}
              </>
            ) : (
              <>
                Lives Along
                <br />a Day in Time
              </>
            )}
          </h1>

          <p className="text-base sm:text-lg text-[var(--cream-muted)] max-w-xl leading-relaxed">
            {capsule
              ? capsule.archival_summary
              : "Explore the weather, historical milestones, and notable personalities that shaped any date you choose—assembled from verified public archives."}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <a
              href={capsule ? "#weather" : "#dispatch"}
              className="brass-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-display font-medium tracking-wide"
            >
              {capsule ? "Open Exhibition" : "Enter the Archive"}
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Right Circular Brass Medallion + Torn Parchment "From the Collection" Card */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end relative z-10">
          <div className="relative w-full max-w-xs">
            {/* Circular Brass Portrait / Compass Medallion */}
            <div className="brass-ring w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden bg-[#1e1711] mx-auto lg:ml-auto lg:mr-4 relative z-20 flex items-center justify-center">
              {featuredPerson?.image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={featuredPerson.image_url}
                  alt={featuredPerson.name}
                  className="w-full h-full object-cover sepia-photo"
                />
              ) : (
                <div className="text-center p-4">
                  <Compass className="w-12 h-12 text-[var(--brass)] mx-auto mb-1 stroke-[1.25]" />
                  <span className="font-mono-archival text-[10px] uppercase tracking-widest text-[var(--cream-muted)]">
                    {capsule ? capsule.location.country_code || "EARTH" : "TIME CAPSULE"}
                  </span>
                </div>
              )}
            </div>

            {/* Torn Parchment "From the Collection" Card */}
            <div className="parchment-torn -mt-8 pt-10 pb-5 px-5 rounded-sm relative z-10">
              <div className="font-display text-lg font-bold text-[var(--ink)] border-b border-[var(--ink)]/25 pb-1.5">
                From the Collection
              </div>
              <p className="text-xs sm:text-sm text-[#3d3124] mt-2 leading-relaxed">
                {capsule
                  ? `${capsule.exact_date_events.length + capsule.on_this_day_events.length} historical dispatches & ${capsule.famous_birthdays.length} notable birthdays indexed for ${capsule.formatted_date}.`
                  : "Enter a birth date and city below to unseal meteorological records, world headlines, and shared birthdays."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { ExternalLink } from "lucide-react";
import type { TimeCapsuleResponse } from "@/types/capsule";
import { BirthdaysGallery } from "./BirthdaysGallery";
import { InteractiveTimeline } from "./InteractiveTimeline";
import { LifeDashboard } from "./LifeDashboard";
import { MoonSection } from "./MoonSection";
import { MusicSection } from "./MusicSection";
import { ThenVsNowSection } from "./ThenVsNowSection";
import { VictorianCorner, VictorianDivider } from "./VictorianOrnaments";
import { WeatherDispatch } from "./WeatherDispatch";

interface CapsuleReportProps {
  capsule: TimeCapsuleResponse;
}

export function CapsuleReport({ capsule }: CapsuleReportProps) {
  const dateObj = new Date(`${capsule.target_date}T00:00:00`);
  const monthDayLabel = dateObj.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
  const targetYear = dateObj.getFullYear();

  const featuredEvent =
    capsule.exact_date_events.find((e) => e.image_url) ||
    capsule.exact_date_events[0] ||
    capsule.on_this_day_events.find((e) => e.image_url) ||
    capsule.on_this_day_events[0] ||
    null;

  const remainingExact = featuredEvent
    ? capsule.exact_date_events.filter((e) => e.id !== featuredEvent.id)
    : capsule.exact_date_events;
  const remainingHistory = featuredEvent
    ? capsule.on_this_day_events.filter((e) => e.id !== featuredEvent.id)
    : capsule.on_this_day_events;

  return (
    <div className="animate-fade-up">
      {/* 1. Personalized Life Dashboard */}
      <LifeDashboard
        targetDate={capsule.target_date}
        formattedDate={capsule.formatted_date}
        locationName={capsule.location.display_name}
        personName={capsule.person_name}
        archivalSummary={capsule.archival_summary}
        slug={capsule.slug}
      />

      {/* Compendium Body on Aged Parchment */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* 2. The Moon When You Arrived */}
        <MoonSection moon={capsule.moon} formattedDate={capsule.formatted_date} />

        {/* 3. The Headline of Your Day + Historical Weather */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7">
            {featuredEvent ? (
              <article className="almanac-frame p-5 sm:p-7 h-full flex flex-col justify-between space-y-4">
                <VictorianCorner position="tl" />
                <VictorianCorner position="tr" />
                <VictorianCorner position="bl" />
                <VictorianCorner position="br" />
                <div className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-2.5">
                    <div className="font-engraved text-sm sm:text-base font-semibold tracking-[0.12em] text-[var(--ink)]">
                      B. The Headline of Your Day
                    </div>
                    <span className="font-mono-meta text-[11px] text-[var(--crimson)]">
                      {featuredEvent.is_exact_date
                        ? `Exact Date (${featuredEvent.date_label})`
                        : `On This Day (${featuredEvent.date_label})`}
                    </span>
                  </div>

                  {featuredEvent.image_url && (
                    <div className="h-56 sm:h-64 w-full overflow-hidden border border-[var(--ink)]/40 bg-[var(--parchment-deep)] p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={featuredEvent.image_url}
                        alt={featuredEvent.title}
                        className="w-full h-full object-cover sepia-archival"
                      />
                    </div>
                  )}

                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)] leading-tight">
                    {featuredEvent.title}
                  </h3>

                  <p className="victorian-dropcap text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
                    {featuredEvent.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-[11px] font-mono-meta text-[var(--ink-muted)]">
                  <span>{featuredEvent.source.name}</span>
                  <a
                    href={featuredEvent.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--crimson)] hover:underline"
                  >
                    Read Record <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ) : (
              <div className="almanac-frame p-6 h-full flex items-center justify-center text-sm italic text-[var(--ink-muted)]">
                Explore the scroll timeline below for events on {monthDayLabel}.
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <WeatherDispatch
              location={capsule.location}
              weather={capsule.weather}
              formattedDate={capsule.formatted_date}
            />
          </div>
        </section>

        {/* 4. Scroll Timeline */}
        <VictorianDivider />
        <InteractiveTimeline
          exactDateEvents={remainingExact}
          onThisDayEvents={remainingHistory}
          targetYear={targetYear}
          monthDayLabel={monthDayLabel}
        />

        {/* 5. Soundtrack of Your Birth */}
        <VictorianDivider />
        <MusicSection music={capsule.music} birthYear={targetYear} />

        {/* 6. Then vs. Now Prices */}
        <VictorianDivider />
        <ThenVsNowSection economics={capsule.economics} />

        {/* 7. Notable Birthdays Cameo Strip */}
        <VictorianDivider />
        <BirthdaysGallery
          birthdays={capsule.famous_birthdays}
          monthDayLabel={monthDayLabel}
        />

        {/* Sources Ledger */}
        <div className="pt-4 border-t border-[var(--rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-engraved text-xs tracking-[0.14em] text-[var(--ink-muted)]">
            Verified Archival Sources
          </span>
          <div className="flex flex-wrap gap-2">
            {capsule.sources.map((src) => (
              <a
                key={src.name}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--parchment-light)] border border-[var(--rule)] hover:border-[var(--crimson)] text-[11px] font-mono-meta text-[var(--ink)] transition-colors"
              >
                {src.name}
                <ExternalLink className="w-2.5 h-2.5 text-[var(--crimson)]" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

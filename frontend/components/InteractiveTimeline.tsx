"use client";

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import type { EventCategory, HistoricalEventItem } from "@/types/capsule";

interface InteractiveTimelineProps {
  exactDateEvents: HistoricalEventItem[];
  onThisDayEvents: HistoricalEventItem[];
  targetYear: number;
  monthDayLabel: string;
}

const CATEGORY_LABELS: Record<EventCategory | "all", string> = {
  all: "All",
  world: "World",
  science: "Science",
  culture: "Culture",
  sports: "Sports",
  disaster: "Nature",
  other: "Other",
};

export function InteractiveTimeline({
  exactDateEvents,
  onThisDayEvents,
  targetYear,
  monthDayLabel,
}: InteractiveTimelineProps) {
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | "all">("all");
  const [scope, setScope] = useState<"all" | "exact" | "history">(
    exactDateEvents.length > 0 ? "all" : "history"
  );

  const combinedEvents = useMemo(() => {
    const list =
      scope === "exact"
        ? exactDateEvents
        : scope === "history"
        ? onThisDayEvents
        : [...exactDateEvents, ...onThisDayEvents];

    if (selectedCategory === "all") return list;
    return list.filter((ev) => ev.category === selectedCategory);
  }, [exactDateEvents, onThisDayEvents, scope, selectedCategory]);

  const availableCategories = useMemo(() => {
    const all = [...exactDateEvents, ...onThisDayEvents];
    const present = new Set(all.map((e) => e.category));
    return (["all", "world", "science", "culture", "sports", "disaster"] as const).filter(
      (cat) => cat === "all" || present.has(cat)
    );
  }, [exactDateEvents, onThisDayEvents]);

  return (
    <section id="timeline" className="almanac-frame p-5 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--rule)] pb-3">
        <div>
          <div className="font-engraved text-base sm:text-lg font-semibold tracking-[0.12em] text-[var(--ink)]">
            D. Chronicle Scroll · {monthDayLabel}
          </div>
          <p className="text-xs italic text-[var(--ink-muted)]">
            Exact-year events from {targetYear} distinguished from milestones across other years
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setScope("all")}
            className={`px-2.5 py-1 text-xs font-mono-meta border transition-colors cursor-pointer ${
              scope === "all"
                ? "bg-[var(--ink)] text-[var(--parchment-light)] border-[var(--ink)]"
                : "bg-[var(--parchment)] text-[var(--ink-muted)] border-[var(--rule)] hover:text-[var(--ink)]"
            }`}
          >
            All ({exactDateEvents.length + onThisDayEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setScope("exact")}
            className={`px-2.5 py-1 text-xs font-mono-meta border transition-colors cursor-pointer ${
              scope === "exact"
                ? "bg-[var(--crimson)] text-[var(--parchment-light)] border-[var(--crimson)]"
                : "bg-[var(--parchment)] text-[var(--ink-muted)] border-[var(--rule)] hover:text-[var(--ink)]"
            }`}
          >
            {targetYear} ({exactDateEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setScope("history")}
            className={`px-2.5 py-1 text-xs font-mono-meta border transition-colors cursor-pointer ${
              scope === "history"
                ? "bg-[var(--ink)] text-[var(--parchment-light)] border-[var(--ink)]"
                : "bg-[var(--parchment)] text-[var(--ink-muted)] border-[var(--rule)] hover:text-[var(--ink)]"
            }`}
          >
            Other Years ({onThisDayEvents.length})
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {availableCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-2.5 py-1 text-[11px] font-engraved tracking-wider border transition-colors cursor-pointer ${
              selectedCategory === cat
                ? "bg-[var(--parchment-deep)] border-[var(--crimson)] text-[var(--crimson)] font-semibold"
                : "bg-transparent border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {combinedEvents.length === 0 ? (
        <div className="p-6 text-center text-sm text-[var(--ink-muted)] border border-dashed border-[var(--rule)]">
          No documented events matched this filter.{" "}
          <button
            type="button"
            onClick={() => {
              setScope("all");
              setSelectedCategory("all");
            }}
            className="underline text-[var(--crimson)] cursor-pointer"
          >
            Show all
          </button>
        </div>
      ) : (
        /* Vertical Scroll Spine with Circular Medallions (Reference Image 4) */
        <div className="relative pl-8 sm:pl-10 space-y-4 before:content-[''] before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-[var(--ink)]/35">
          {combinedEvents.map((ev) => (
            <article
              key={ev.id}
              className={`relative p-4 border transition-colors ${
                ev.is_exact_date
                  ? "bg-[#f8efe0] border-[var(--crimson)]/60"
                  : "bg-[var(--parchment)] border-[var(--rule)]"
              }`}
            >
              <span
                className={`absolute -left-[25px] sm:-left-[29px] top-5 w-3.5 h-3.5 rounded-full border-2 border-[var(--parchment-light)] ${
                  ev.is_exact_date ? "bg-[var(--crimson)]" : "bg-[var(--brass)]"
                }`}
              />

              <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono-meta text-[11px]">
                    <span className="font-semibold text-[var(--ink)]">{ev.date_label}</span>
                    {ev.is_exact_date && (
                      <span className="px-1.5 py-0.5 bg-[var(--crimson)] text-[var(--parchment-light)] text-[10px] uppercase">
                        Exact Year
                      </span>
                    )}
                    <span className="text-[var(--ink-muted)]">· {CATEGORY_LABELS[ev.category] || ev.category}</span>
                  </div>

                  <h4 className="font-display text-xl font-semibold text-[var(--ink)] leading-snug">
                    {ev.title}
                  </h4>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                    {ev.description}
                  </p>

                  <a
                    href={ev.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono-meta text-[var(--crimson)] hover:underline pt-1"
                  >
                    {ev.source.name} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {ev.image_url && (
                  <div className="sm:w-28 sm:h-24 shrink-0 overflow-hidden border border-[var(--ink)]/30 bg-[var(--parchment-deep)] p-0.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ev.image_url}
                      alt={ev.title}
                      loading="lazy"
                      className="w-full h-full object-cover sepia-archival"
                    />
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

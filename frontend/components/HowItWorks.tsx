"use client";

import Link from "next/link";
import { ArrowRight, Clock, CloudSun, Coins, Disc3, Moon, Newspaper } from "lucide-react";
import type { SavedCapsuleSummary } from "@/types/capsule";

interface HowItWorksProps {
  recent: SavedCapsuleSummary[];
  onSelectEra: (date: string, location: string) => void;
}

const SPECIMENS = [
  { icon: Clock, title: "Life Counters", note: "Days, seconds & heartbeats" },
  { icon: Moon, title: "Lunar Phase", note: "Exact birth sky & illumination" },
  { icon: Newspaper, title: "Front Page", note: "Headlines & archival events" },
  { icon: CloudSun, title: "Weather Log", note: "Temperature, wind & rain" },
  { icon: Disc3, title: "Soundtrack", note: "Top songs & chart hits" },
  { icon: Coins, title: "Then vs. Now", note: "Everyday prices & inflation" },
];

const ERAS = [
  { year: "1945", date: "1945-05-08", location: "London, UK" },
  { year: "1969", date: "1969-07-20", location: "Houston, USA" },
  { year: "1989", date: "1989-11-09", location: "Berlin, Germany" },
  { year: "2005", date: "2005-07-15", location: "Algeria" },
];

export function HowItWorks({ recent, onSelectEra }: HowItWorksProps) {
  return (
    <>
      {/* 6-Column Specimen Strip (inspired by Reference Image 1's Piezas Destacadas) */}
      <section id="specimen-strip" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2">
          <div className="flex items-center gap-2 font-engraved text-sm tracking-[0.16em] text-[var(--ink)]">
            <span className="text-[var(--brass)]">✦</span>
            <span>Inside Each Edition</span>
            <span className="text-[var(--brass)]">✦</span>
          </div>
          <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            6 Archival Chapters
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {SPECIMENS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="almanac-frame p-3.5 text-center flex flex-col items-center justify-between gap-2"
              >
                <div className="w-11 h-11 rounded-full bg-[var(--obsidian)] text-[var(--brass)] flex items-center justify-center border border-[var(--brass)]">
                  <Icon className="w-5 h-5 stroke-[1.5]" />
                </div>
                <div>
                  <h3 className="font-engraved text-xs font-semibold tracking-wider text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="text-[11px] italic text-[var(--ink-muted)] mt-0.5 leading-snug">
                    {item.note}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {recent.length > 0 && (
          <div className="pt-4 space-y-3">
            <div className="font-engraved text-xs tracking-[0.14em] text-[var(--ink-muted)]">
              Recently Unsealed Capsules
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recent.slice(0, 3).map((item) => (
                <Link
                  key={item.slug}
                  href={`/capsule/${item.slug}`}
                  className="almanac-frame p-3.5 flex items-center justify-between gap-2 hover:border-[var(--crimson)] transition-colors group"
                >
                  <div className="min-w-0">
                    <div className="font-mono-meta text-[10px] text-[var(--crimson)]">
                      {item.formatted_date}
                    </div>
                    <div className="font-display text-base font-semibold text-[var(--ink)] truncate">
                      {item.location_name}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:text-[var(--crimson)] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Dark Era Index Band (inspired by Reference Image 3's Vessel Index) */}
      <section id="how-it-works" className="victorian-damask text-[var(--parchment-light)] border-t border-[var(--brass-muted)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 space-y-1.5">
            <h2 className="font-engraved text-2xl tracking-[0.1em] text-[var(--parchment-light)]">
              Chronicle Index
            </h2>
            <p className="text-xs sm:text-sm text-[var(--parchment-deep)]/75 leading-relaxed">
              Select a defining year on the timeline to immediately unseal that historical edition.
            </p>
          </div>

          <div className="md:col-span-7">
            <div className="relative flex items-center justify-between gap-2 pt-2 pb-5">
              <div className="absolute left-6 right-6 bottom-2 h-px bg-[var(--brass-muted)]" />
              {ERAS.map((era) => (
                <button
                  key={era.year}
                  type="button"
                  onClick={() => onSelectEra(era.date, era.location)}
                  className="relative flex flex-col items-center group cursor-pointer"
                >
                  <span className="px-3 py-1 bg-[var(--obsidian-card)] border border-[var(--brass-muted)] group-hover:border-[var(--brass)] group-hover:bg-[var(--crimson)] text-xs font-mono-meta text-[var(--parchment-light)] transition-colors">
                    {era.year}
                  </span>
                  <span className="mt-2.5 w-2.5 h-2.5 rounded-full bg-[var(--obsidian)] border border-[var(--brass)] group-hover:bg-[var(--brass)] transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

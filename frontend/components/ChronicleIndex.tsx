"use client";

import { Compass } from "lucide-react";

interface ChronicleIndexProps {
  activeYear?: number;
  onSelectEra: (date: string, location: string) => void;
}

const ERAS = [
  { year: 1945, date: "1945-05-08", location: "London, UK" },
  { year: 1969, date: "1969-07-20", location: "Houston, USA" },
  { year: 1989, date: "1989-11-09", location: "Berlin, Germany" },
  { year: 2005, date: "2005-07-15", location: "Algeria" },
];

export function ChronicleIndex({ activeYear, onSelectEra }: ChronicleIndexProps) {
  return (
    <section className="relative overflow-hidden border-y border-[rgba(200,155,84,0.28)] bg-[radial-gradient(ellipse_at_50%_50%,rgba(200,155,84,0.12),#110d0a_75%)] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Title & Description */}
        <div className="md:col-span-4 space-y-2">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--cream)]">
            Chronicle Index
          </h3>
          <p className="text-sm text-[var(--cream-muted)] leading-relaxed">
            Jump across defining eras in modern history to compare weather, headlines, and cultural milestones.
          </p>
        </div>

        {/* Center Compass / Astrolabe Emblem */}
        <div className="md:col-span-3 flex justify-center">
          <div className="w-28 h-28 rounded-full border border-[rgba(200,155,84,0.35)] flex items-center justify-center relative">
            <div className="w-22 h-22 rounded-full border border-dashed border-[rgba(200,155,84,0.3)] flex items-center justify-center">
              <Compass className="w-10 h-10 text-[var(--brass)] stroke-[1.1]" />
            </div>
          </div>
        </div>

        {/* Right Horizontal Era Track (1945 — 1969 — 1989 — 2005) */}
        <div className="md:col-span-5">
          <div className="relative flex items-center justify-between gap-2 pt-2 pb-6">
            <div className="absolute left-6 right-6 bottom-2.5 h-px bg-[rgba(200,155,84,0.4)]" />
            {ERAS.map((era) => {
              const isActive = activeYear === era.year;
              return (
                <button
                  key={era.year}
                  type="button"
                  onClick={() => onSelectEra(era.date, era.location)}
                  className="relative flex flex-col items-center group cursor-pointer"
                >
                  <span
                    className={`px-3 py-1 rounded-sm text-xs font-mono-archival border transition-all ${
                      isActive
                        ? "bg-[var(--brass)] text-[var(--obsidian)] border-[var(--brass)] font-bold shadow-[0_0_15px_rgba(200,155,84,0.35)]"
                        : "bg-[var(--obsidian-card)] text-[var(--cream-muted)] border-[rgba(200,155,84,0.35)] group-hover:border-[var(--brass)] group-hover:text-[var(--cream)]"
                    }`}
                  >
                    {era.year}
                  </span>
                  <span
                    className={`mt-3 w-2.5 h-2.5 rounded-full border transition-all ${
                      isActive
                        ? "bg-[var(--brass)] border-[var(--cream)] scale-125"
                        : "bg-[var(--obsidian)] border-[var(--brass)] group-hover:bg-[var(--brass)]"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

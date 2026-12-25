import { ExternalLink } from "lucide-react";
import type { FamousBirthdayItem } from "@/types/capsule";

interface BirthdaysGalleryProps {
  birthdays: FamousBirthdayItem[];
  monthDayLabel: string;
}

export function BirthdaysGallery({
  birthdays,
  monthDayLabel,
}: BirthdaysGalleryProps) {
  return (
    <section id="birthdays" className="space-y-5">
      <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2">
        <div className="flex items-center gap-2 font-engraved text-base sm:text-lg font-semibold tracking-[0.12em] text-[var(--ink)]">
          <span className="text-[var(--brass)]">✦</span>
          <span>G. Notable Souls Born on {monthDayLabel}</span>
        </div>
        <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
          {birthdays.length} recorded
        </span>
      </div>

      {birthdays.length === 0 ? (
        <div className="almanac-frame p-6 text-center text-sm italic text-[var(--ink-muted)]">
          No notable birthday records were returned for this date.
        </div>
      ) : (
        /* Round Cameo Strip (inspired by Reference Image 1's Lo Que Dicen) */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {birthdays.slice(0, 9).map((person) => {
            const initials = person.name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase();

            return (
              <article key={person.id} className="flex items-start gap-3.5">
                {person.image_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={person.image_url}
                    alt={person.name}
                    loading="lazy"
                    className="brass-cameo w-16 h-16 rounded-full object-cover shrink-0 sepia-archival"
                  />
                ) : (
                  <div className="brass-cameo w-16 h-16 rounded-full bg-[var(--obsidian)] flex items-center justify-center font-engraved text-base font-semibold text-[var(--brass)] shrink-0">
                    {initials}
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h4 className="font-engraved text-xs font-semibold tracking-wider text-[var(--ink)]">
                      {person.name}
                    </h4>
                    {person.birth_year !== null && (
                      <span className="font-mono-meta text-[10px] text-[var(--crimson)]">
                        b. {person.birth_year}
                      </span>
                    )}
                  </div>
                  <p className="text-xs italic text-[var(--ink-muted)] line-clamp-2 leading-relaxed">
                    &ldquo;{person.description}&rdquo;
                  </p>
                  <a
                    href={person.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-mono-meta text-[var(--crimson)] hover:underline"
                  >
                    {person.profession} <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

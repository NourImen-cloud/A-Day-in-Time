"use client";

import { useEffect, useRef, useState } from "react";
import { CapsuleReport } from "@/components/CapsuleReport";
import { HeroSection } from "@/components/HeroSection";
import { HowItWorks } from "@/components/HowItWorks";
import { Masthead, TimeEmblem } from "@/components/Masthead";
import { fetchRecentCapsules, generateTimeCapsule } from "@/services/api";
import type {
  SavedCapsuleSummary,
  TimeCapsuleRequest,
  TimeCapsuleResponse,
} from "@/types/capsule";

function TimeTravelLoader() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4 animate-fade-up">
      <div className="w-14 h-14 mx-auto rounded-full border border-[var(--brass)] bg-[var(--obsidian)] flex items-center justify-center shadow-md">
        <svg viewBox="0 0 36 36" className="w-8 h-8" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="14" stroke="#B28A52" strokeWidth="1.2" strokeDasharray="3 3" />
          <line
            x1="18"
            y1="18"
            x2="18"
            y2="7"
            stroke="#F4E6DC"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="animate-clock-hand"
          />
          <circle cx="18" cy="18" r="2" fill="#C77D63" />
        </svg>
      </div>
      <div className="space-y-1">
        <h2 className="font-engraved text-2xl tracking-wider text-[var(--ink)]">
          Unsealing Your Time Capsule…
        </h2>
        <p className="text-sm italic text-[var(--ink-muted)]">
          Consulting astronomical ephemeris, weather reanalysis, and historical archives.
        </p>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [capsule, setCapsule] = useState<TimeCapsuleResponse | null>(null);
  const [recent, setRecent] = useState<SavedCapsuleSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const loadRecent = async () => {
    try {
      const items = await fetchRecentCapsules(6);
      setRecent(items);
    } catch {
      // Backend might still be starting up; ignore silently
    }
  };

  useEffect(() => {
    void loadRecent();
  }, []);

  const handleGenerate = async (payload: TimeCapsuleRequest) => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);

    try {
      const result = await generateTimeCapsule(payload);
      setCapsule(result);
      void loadRecent();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open this time capsule right now."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead />

      <HeroSection isLoading={isLoading} onSubmit={handleGenerate} />

      <main className="flex-1 w-full">
        <div ref={resultsRef} className="scroll-mt-16">
          {error && (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
              <div
                role="alert"
                className="p-4 border border-[var(--crimson)] bg-[#f7e7e5] text-[var(--crimson)] text-sm font-medium"
              >
                {error}
              </div>
            </div>
          )}

          {isLoading && <TimeTravelLoader />}

          {!isLoading && capsule && <CapsuleReport capsule={capsule} />}
        </div>

        <HowItWorks
          recent={recent}
          onSelectEra={(date, location) =>
            void handleGenerate({ target_date: date, location })
          }
        />
      </main>

      {/* Dark Torn-Edge Footer (Reference Image 1) */}
      <footer className="victorian-damask text-[var(--parchment-deep)]">
        <div className="h-3 w-full bg-[var(--parchment)] torn-edge-bottom" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="inline-flex items-center gap-2 text-[var(--parchment-light)]">
            <TimeEmblem className="w-5 h-5 text-[var(--brass)]" />
            <span className="font-engraved tracking-[0.14em] text-sm">A Day in Time</span>
          </div>
          <span className="font-mono-meta text-[11px] text-[var(--parchment-deep)]/70">
            Open-Meteo · Wikidata · Wikipedia · World Bank Open Data
          </span>
        </div>
      </footer>
    </div>
  );
}

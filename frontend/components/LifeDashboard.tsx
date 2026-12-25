"use client";

import { useEffect, useState } from "react";
import { Check, Copy, HeartPulse, Orbit, Printer, Sun } from "lucide-react";
import { VictorianWaxSeal } from "./VictorianOrnaments";

interface LifeDashboardProps {
  targetDate: string;
  formattedDate: string;
  locationName: string;
  personName: string | null;
  archivalSummary: string;
  slug: string;
}

interface LifeStats {
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  estimatedHeartbeats: number;
  solarOrbits: number;
}

function computeLifeStats(birthIso: string, nowMs: number): LifeStats {
  const birthMs = new Date(`${birthIso}T00:00:00Z`).getTime();
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - birthMs) / 1000));
  const totalMinutes = Math.floor(elapsedSeconds / 60);
  const totalHours = Math.floor(elapsedSeconds / 3600);
  const totalDays = Math.floor(elapsedSeconds / 86400);
  const estimatedHeartbeats = Math.floor(elapsedSeconds * (72 / 60));
  const solarOrbits = elapsedSeconds / 86400 / 365.24219;

  return {
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds: elapsedSeconds,
    estimatedHeartbeats,
    solarOrbits,
  };
}

export function LifeDashboard({
  targetDate,
  formattedDate,
  locationName,
  personName,
  archivalSummary,
  slug,
}: LifeDashboardProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  const stats = nowMs !== null ? computeLifeStats(targetDate, nowMs) : null;

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/capsule/${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="victorian-damask text-[var(--parchment-light)] border-b border-[var(--brass-muted)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--brass-muted)] pb-4">
          <div className="inline-flex items-center gap-3">
            <VictorianWaxSeal
              label={targetDate.slice(0, 4)}
              sublabel="EDITION"
              className="w-11 h-11 shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-engraved text-xs tracking-[0.18em] text-[var(--brass)]">
                {personName ? `Personal Compendium · ${personName}` : "Archival Edition"}
              </span>
              <span className="font-mono-meta text-[10px] text-[var(--parchment-deep)]/60">
                Sealed Memorial Ledger
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--obsidian-card)] hover:bg-[var(--crimson)] border border-[var(--brass-muted)] text-xs font-engraved tracking-wider text-[var(--parchment-light)] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied" : "Share"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--obsidian-card)] hover:bg-[var(--crimson)] border border-[var(--brass-muted)] text-xs font-engraved tracking-wider text-[var(--parchment-light)] transition-colors cursor-pointer"
            >
              <Printer className="w-3 h-3" />
              Print
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-1">
            <h2 className="font-engraved text-4xl sm:text-5xl font-semibold tracking-wide text-[var(--parchment-light)]">
              {formattedDate}
            </h2>
            <p className="font-display text-2xl sm:text-3xl italic text-[var(--brass)]">
              {locationName}
            </p>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[var(--parchment-deep)]/85 leading-relaxed border-l border-[var(--brass)] pl-4">
              {archivalSummary}
            </p>
          </div>
        </div>

        {/* Compact 4-Column Almanac Counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--brass-muted)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--brass-muted)] bg-[var(--obsidian-card)]">
          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-engraved tracking-wider text-[var(--brass)]">
              <span>Days Lived</span>
              <Sun className="w-3.5 h-3.5" />
            </div>
            <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums">
              {stats ? stats.totalDays.toLocaleString() : "—"}
            </div>
            <div className="font-mono-meta text-[11px] text-[var(--parchment-deep)]/65 tabular-nums">
              {stats ? `${stats.totalHours.toLocaleString()} hours` : "…"}
            </div>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-engraved tracking-wider text-[var(--brass)]">
              <span>Seconds Lived</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums">
              {stats ? stats.totalSeconds.toLocaleString() : "—"}
            </div>
            <div className="font-mono-meta text-[11px] text-[var(--parchment-deep)]/65 tabular-nums">
              {stats ? `${stats.totalMinutes.toLocaleString()} mins` : "…"}
            </div>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-engraved tracking-wider text-[var(--brass)]">
              <span>Heartbeats (Est.)</span>
              <HeartPulse className="w-3.5 h-3.5 text-[#d97775]" />
            </div>
            <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums">
              {stats ? stats.estimatedHeartbeats.toLocaleString() : "—"}
            </div>
            <div className="text-[11px] italic text-[var(--parchment-deep)]/65">
              ~72 bpm estimate, not medical
            </div>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-engraved tracking-wider text-[var(--brass)]">
              <span>Solar Orbits</span>
              <Orbit className="w-3.5 h-3.5" />
            </div>
            <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums">
              {stats ? stats.solarOrbits.toFixed(2) : "—"}
            </div>
            <div className="text-[11px] italic text-[var(--parchment-deep)]/65">
              Trips around the Sun
            </div>
          </div>
        </div>
      </div>

      {/* Torn Parchment Edge into Results Body */}
      <div className="h-4 w-full bg-[var(--parchment)] torn-edge-top" />
    </section>
  );
}

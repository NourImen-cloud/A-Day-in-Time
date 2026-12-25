"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Calendar, MapPin, User } from "lucide-react";
import type { TimeCapsuleRequest } from "@/types/capsule";

interface CapsuleFormProps {
  initialValues?: Partial<TimeCapsuleRequest>;
  isLoading: boolean;
  onSubmit: (payload: TimeCapsuleRequest) => void;
}

const EXAMPLE_DATES = [
  { label: "July 20, 1969 — Moon Landing", date: "1969-07-20", location: "Houston, USA" },
  { label: "November 9, 1989 — Berlin Wall", date: "1989-11-09", location: "Berlin, Germany" },
  { label: "July 15, 2005 — Algiers", date: "2005-07-15", location: "Algeria" },
];

export function CapsuleForm({ initialValues, isLoading, onSubmit }: CapsuleFormProps) {
  const [targetDate, setTargetDate] = useState(initialValues?.target_date || "2005-07-15");
  const [location, setLocation] = useState(initialValues?.location || "Algeria");
  const [personName, setPersonName] = useState(initialValues?.person_name || "");
  const [todayIso, setTodayIso] = useState<string | undefined>(undefined);

  useEffect(() => {
    setTodayIso(new Date().toISOString().split("T")[0]);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetDate || !location.trim()) return;
    onSubmit({
      target_date: targetDate,
      location: location.trim(),
      person_name: personName.trim() || undefined,
    });
  };

  const applyExample = (ex: (typeof EXAMPLE_DATES)[number]) => {
    setTargetDate(ex.date);
    setLocation(ex.location);
    onSubmit({
      target_date: ex.date,
      location: ex.location,
      person_name: personName.trim() || undefined,
    });
  };

  return (
    <div id="capsule-form" className="space-y-3">
      <form onSubmit={handleSubmit} className="almanac-frame p-4 sm:p-5 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="target_date"
              className="flex items-center gap-1.5 font-engraved text-[10px] tracking-[0.14em] text-[var(--ink-muted)] mb-1"
            >
              <Calendar className="w-3 h-3 text-[var(--crimson)]" />
              Date
            </label>
            <input
              id="target_date"
              type="date"
              required
              max={todayIso}
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-2.5 py-2 bg-[var(--parchment)] border border-[var(--ink)]/40 text-[var(--ink)] font-mono-meta text-xs focus:outline-none focus:border-[var(--crimson)]"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="flex items-center gap-1.5 font-engraved text-[10px] tracking-[0.14em] text-[var(--ink-muted)] mb-1"
            >
              <MapPin className="w-3 h-3 text-[var(--crimson)]" />
              City or Country
            </label>
            <input
              id="location"
              type="text"
              required
              minLength={2}
              placeholder="e.g., Algiers, Paris, Tokyo"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-2.5 py-2 bg-[var(--parchment)] border border-[var(--ink)]/40 text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--crimson)]"
            />
          </div>

          <div>
            <label
              htmlFor="person_name"
              className="flex items-center gap-1.5 font-engraved text-[10px] tracking-[0.14em] text-[var(--ink-muted)] mb-1"
            >
              <User className="w-3 h-3 text-[var(--brass)]" />
              Name (Optional)
            </label>
            <input
              id="person_name"
              type="text"
              placeholder="Personalize edition"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="w-full px-2.5 py-2 bg-[var(--parchment)] border border-[var(--ink)]/40 text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--crimson)]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[var(--crimson)] hover:bg-[var(--crimson-hover)] text-[var(--parchment)] font-engraved font-bold text-xs tracking-[0.16em] transition-colors disabled:opacity-60 cursor-pointer group"
        >
          <span>{isLoading ? "Unsealing Archive…" : "Open Time Capsule"}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--parchment-deep)]/80">
          Examples:
        </span>
        {EXAMPLE_DATES.map((ex) => (
          <button
            key={ex.date}
            type="button"
            disabled={isLoading}
            onClick={() => applyExample(ex)}
            className="px-2.5 py-1 text-[11px] bg-[var(--obsidian-card)]/80 hover:bg-[var(--crimson)] text-[var(--parchment-light)] border border-[var(--brass-muted)] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {ex.label}
          </button>
        ))}
      </div>
    </div>
  );
}

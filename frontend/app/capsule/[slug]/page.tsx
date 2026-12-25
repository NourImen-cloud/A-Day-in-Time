import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { CapsuleReport } from "@/components/CapsuleReport";
import { Masthead, TimeEmblem } from "@/components/Masthead";
import { fetchCapsuleBySlug } from "@/services/api";

interface CapsulePageProps {
  params: Promise<{ slug: string }>;
}

async function CapsuleContent({ params }: CapsulePageProps) {
  const { slug } = await params;

  let capsule = null;
  let errorMessage: string | null = null;

  try {
    capsule = await fetchCapsuleBySlug(slug);
  } catch (err) {
    errorMessage =
      err instanceof Error ? err.message : "Could not load this time capsule.";
  }

  if (capsule) {
    return (
      <div>
        <div className="bg-[var(--obsidian)] text-[var(--parchment-light)] border-b border-[var(--brass-muted)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-engraved text-xs tracking-wider text-[var(--brass)] hover:text-[var(--parchment-light)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Explore Another Date
            </Link>
          </div>
        </div>
        <CapsuleReport capsule={capsule} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <div className="almanac-frame p-8 text-center space-y-4">
        <h2 className="font-engraved text-2xl font-semibold text-[var(--ink)]">
          Time Capsule Not Found
        </h2>
        <p className="text-sm text-[var(--ink-muted)]">
          {errorMessage || "This archival link does not match a saved time capsule."}
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--crimson)] text-[var(--parchment-light)] font-engraved text-xs tracking-wider"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

export default function CapsulePage({ params }: CapsulePageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Masthead />

      <main className="flex-1 w-full">
        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--crimson)] mx-auto" />
              <p className="font-engraved text-xl text-[var(--ink)]">
                Retrieving your saved edition…
              </p>
            </div>
          }
        >
          <CapsuleContent params={params} />
        </Suspense>
      </main>

      <footer className="bg-[var(--obsidian)] text-[var(--parchment-deep)]">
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

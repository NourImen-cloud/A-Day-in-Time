import Link from "next/link";

export function TimeEmblem({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <circle cx="16" cy="17" r="10.5" stroke="currentColor" strokeWidth="1.4" />
      <circle
        cx="16"
        cy="17"
        r="7.8"
        stroke="#B28A52"
        strokeWidth="0.9"
        strokeDasharray="2 2"
      />
      <path d="M13 3.5h6M16 3.5V6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M16 11.5V17l3.5 2.2"
        stroke="#C77D63"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Masthead() {
  return (
    <header className="w-full bg-[var(--parchment)] border-b border-[var(--rule)] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <nav aria-label="Left" className="hidden md:flex items-center gap-6 text-xs font-engraved tracking-[0.14em] text-[var(--crimson)]">
          <a href="/#specimen-strip" className="hover:text-[var(--ink)] transition-colors">
            Compendium
          </a>
          <a href="/#how-it-works" className="hover:text-[var(--ink)] transition-colors">
            Era Index
          </a>
        </nav>

        <Link href="/" className="mx-auto md:mx-0 flex flex-col items-center text-center group">
          <div className="inline-flex items-center gap-2 text-[var(--crimson)]">
            <span className="text-[var(--brass)] text-xs">✦</span>
            <TimeEmblem className="w-5 h-5 text-[var(--crimson)] transition-transform duration-500 group-hover:rotate-12" />
            <span className="font-engraved text-xl sm:text-2xl font-semibold tracking-[0.12em]">
              A Day in Time
            </span>
            <span className="text-[var(--brass)] text-xs">✦</span>
          </div>
          <span className="font-mono-meta text-[9px] uppercase tracking-[0.22em] text-[var(--ink-muted)]">
            Personal Historical Time Capsule
          </span>
        </Link>

        <div className="hidden md:flex items-center justify-end">
          <a
            href="/#capsule-form"
            className="px-4 py-1.5 rounded-sm bg-[var(--crimson)] hover:bg-[var(--crimson-hover)] text-[var(--parchment-light)] font-engraved text-[11px] tracking-[0.14em] transition-colors"
          >
            Open Capsule
          </a>
        </div>
      </div>
    </header>
  );
}

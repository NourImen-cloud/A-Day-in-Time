export function VictorianDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-[var(--brass)] select-none ${className}`}
    >
      <span className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-[var(--brass)]/60" />
      <span className="text-sm leading-none">❧</span>
      <span className="text-xs leading-none text-[var(--crimson)]">✦</span>
      <span className="text-sm leading-none">☙</span>
      <span className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-[var(--brass)]/60" />
    </div>
  );
}

export function VictorianWaxSeal({
  label = "EST",
  sublabel = "TIME",
  className = "w-14 h-14",
}: {
  label?: string;
  sublabel?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`drop-shadow-[0_4px_10px_rgba(41,26,34,0.45)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#8C3D41" />
          <stop offset="65%" stopColor="#702F32" />
          <stop offset="100%" stopColor="#4A1C1F" />
        </radialGradient>
      </defs>
      {/* Organic scalloped wax rim */}
      <path
        d="M40 4 C46 3, 52 7, 57 8 C63 9, 68 15, 71 21 C75 26, 76 33, 76 40 C77 47, 73 53, 71 59 C69 65, 62 70, 56 72 C50 75, 45 77, 40 76 C34 77, 28 74, 22 71 C16 69, 11 63, 9 57 C5 52, 4 46, 5 40 C4 33, 7 27, 9 21 C12 15, 17 10, 23 8 C28 5, 34 4, 40 4 Z"
        fill="url(#waxGrad)"
        stroke="#4A1C1F"
        strokeWidth="1.2"
      />
      {/* Embossed inner ring */}
      <circle
        cx="40"
        cy="40"
        r="26"
        fill="none"
        stroke="#B28A52"
        strokeWidth="1.2"
        strokeDasharray="2 1.5"
        opacity="0.85"
      />
      <circle
        cx="40"
        cy="40"
        r="22"
        fill="none"
        stroke="#D9B894"
        strokeWidth="0.7"
        opacity="0.65"
      />
      <text
        x="40"
        y="38"
        textAnchor="middle"
        fill="#F4E6DC"
        fontSize="9"
        fontWeight="700"
        letterSpacing="1.6"
        style={{ fontFamily: '"Cinzel Decorative", Georgia, serif' }}
      >
        {label}
      </text>
      <text
        x="40"
        y="50"
        textAnchor="middle"
        fill="#D9B894"
        fontSize="7"
        letterSpacing="1.4"
        style={{ fontFamily: '"JetBrains Mono", monospace' }}
      >
        {sublabel}
      </text>
    </svg>
  );
}

export function VictorianCorner({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  const transforms: Record<string, string> = {
    tl: "top-1.5 left-1.5",
    tr: "top-1.5 right-1.5 scale-x-[-1]",
    bl: "bottom-1.5 left-1.5 scale-y-[-1]",
    br: "bottom-1.5 right-1.5 scale-[-1]",
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute w-4 h-4 text-[var(--brass)] opacity-75 ${transforms[position]}`}
    >
      <path
        d="M2 18V4a2 2 0 0 1 2-2h14M2 10c4 0 8-4 8-8M6 2v4H2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

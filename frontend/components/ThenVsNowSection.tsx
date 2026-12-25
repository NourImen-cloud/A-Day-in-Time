import { ExternalLink } from "lucide-react";
import type { EconomicsInfo } from "@/types/capsule";

interface ThenVsNowSectionProps {
  economics: EconomicsInfo;
}

function formatPrice(value: number, currency: string): string {
  if (currency === "JPY" || currency === "DZD") {
    return `${Math.round(value).toLocaleString()} ${currency}`;
  }
  return `${value.toFixed(2)} ${currency}`;
}

export function ThenVsNowSection({ economics }: ThenVsNowSectionProps) {
  return (
    <section id="then-vs-now" className="almanac-frame p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-2.5">
        <div className="flex items-center gap-2 font-engraved text-base sm:text-lg font-semibold tracking-[0.12em] text-[var(--ink)]">
          <span className="text-[var(--brass)]">✦</span>
          <span>F. Then vs. Now · {economics.country_name}</span>
        </div>

        {economics.available && economics.inflation_multiplier !== null && (
          <span className="font-mono-meta text-xs text-[var(--crimson)] font-semibold">
            {economics.birth_year} → {economics.latest_year}: {economics.inflation_multiplier}× (+
            {economics.percent_change}%)
          </span>
        )}
      </div>

      {!economics.available || economics.items.length === 0 ? (
        <div className="p-4 bg-[var(--parchment)] border border-dashed border-[var(--rule)] text-sm text-[var(--ink-muted)]">
          {economics.unavailable_reason ||
            "Comparable historical Consumer Price Index records were unavailable for this country and year."}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--ink)]/30 font-engraved text-[11px] tracking-wider text-[var(--ink-muted)]">
                  <th className="py-2 pr-4">Item / Service</th>
                  <th className="py-2 px-3">Unit</th>
                  <th className="py-2 px-3 text-right">{economics.birth_year} (Est.)</th>
                  <th className="py-2 px-3 text-right">{economics.latest_year} (Est.)</th>
                  <th className="py-2 pl-3 text-right">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)]">
                {economics.items.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--parchment)]/70">
                    <td className="py-2.5 pr-4 font-display font-semibold text-[var(--ink)]">
                      {item.name}
                    </td>
                    <td className="py-2.5 px-3 text-xs italic text-[var(--ink-muted)]">
                      {item.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-meta text-xs text-[var(--ink)]">
                      {formatPrice(item.historical_price, economics.currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-meta text-xs font-semibold text-[var(--crimson)]">
                      {formatPrice(item.current_price, economics.currency)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono-meta text-xs text-[var(--ink-muted)]">
                      +{item.percent_change}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {economics.methodology_note && (
            <p className="text-xs italic text-[var(--ink-muted)] leading-relaxed">
              {economics.methodology_note}
            </p>
          )}
        </>
      )}

      <div className="pt-2 border-t border-[var(--rule)] flex items-center justify-between text-[11px] font-mono-meta text-[var(--ink-muted)]">
        <span>{economics.source.name}</span>
        <a
          href={economics.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[var(--crimson)] hover:underline"
        >
          World Bank CPI <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </section>
  );
}

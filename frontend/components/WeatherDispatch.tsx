import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  ExternalLink,
  Sun,
  Wind,
} from "lucide-react";
import type { LocationInfo, WeatherInfo } from "@/types/capsule";

interface WeatherDispatchProps {
  location: LocationInfo;
  weather: WeatherInfo;
  formattedDate: string;
}

function getWeatherIcon(code: number | null) {
  if (code === null) return Sun;
  if (code <= 1) return Sun;
  if (code <= 3) return Cloud;
  if (code === 45 || code === 48) return CloudFog;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return CloudRain;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return CloudSnow;
  if (code >= 95) return CloudLightning;
  return Sun;
}

export function WeatherDispatch({
  location,
  weather,
  formattedDate,
}: WeatherDispatchProps) {
  const WeatherIcon = getWeatherIcon(weather.weather_code);

  return (
    <article
      id="weather"
      className="almanac-frame p-5 sm:p-6 flex flex-col justify-between h-full"
    >
      <div>
        <div className="flex items-start justify-between gap-3 border-b border-[var(--rule)] pb-3 mb-4">
          <div>
            <div className="font-engraved text-sm sm:text-base font-semibold tracking-[0.12em] text-[var(--ink)]">
              C. Historical Weather
            </div>
            <div className="font-mono-meta text-[10px] text-[var(--crimson)] mt-0.5">
              {weather.observation_type === "reanalysis"
                ? "Observed · ERA5 Reanalysis"
                : "Unavailable"}
            </div>
          </div>

          <div className="w-10 h-10 rounded-full bg-[var(--obsidian)] text-[var(--brass)] flex items-center justify-center border border-[var(--brass)] shrink-0">
            <WeatherIcon className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        <div className="text-xs italic text-[var(--ink-muted)] mb-3">
          {location.display_name} · {formattedDate}
        </div>

        {weather.available ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-3 border-b border-[var(--rule)] pb-3">
              <div>
                <div className="font-display text-4xl font-semibold text-[var(--ink)]">
                  {weather.temperature_mean_c !== null
                    ? `${weather.temperature_mean_c.toFixed(1)}°C`
                    : "—"}
                </div>
                <div className="text-sm italic text-[var(--ink-muted)]">
                  {weather.condition_label || "Recorded conditions"}
                </div>
              </div>

              {weather.temperature_min_c !== null &&
                weather.temperature_max_c !== null && (
                  <div className="text-right font-mono-meta text-xs text-[var(--ink-muted)]">
                    <div>High {weather.temperature_max_c.toFixed(0)}°C</div>
                    <div>Low {weather.temperature_min_c.toFixed(0)}°C</div>
                  </div>
                )}
            </div>

            {weather.summary && (
              <p className="text-sm text-[var(--ink)] leading-relaxed">
                {weather.summary}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 bg-[var(--parchment)] border border-[var(--rule)] flex items-center gap-2">
                <Wind className="w-4 h-4 text-[var(--crimson)] shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Max Wind
                  </div>
                  <div className="font-mono-meta font-semibold">
                    {weather.wind_speed_max_kmh !== null
                      ? `${weather.wind_speed_max_kmh.toFixed(0)} km/h`
                      : "—"}
                  </div>
                </div>
              </div>

              <div className="p-2.5 bg-[var(--parchment)] border border-[var(--rule)] flex items-center gap-2">
                <Droplets className="w-4 h-4 text-[var(--crimson)] shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Rain / Precip
                  </div>
                  <div className="font-mono-meta font-semibold">
                    {weather.precipitation_mm !== null
                      ? `${weather.precipitation_mm.toFixed(1)} mm`
                      : "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-[var(--parchment)] border border-dashed border-[var(--ink)]/40 text-sm text-[var(--ink-muted)]">
            {weather.unavailable_reason ||
              "No verified meteorological observation was available for this date and location."}
          </div>
        )}
      </div>

      <div className="pt-3 mt-4 border-t border-[var(--rule)] flex items-center justify-between text-[11px] font-mono-meta text-[var(--ink-muted)]">
        <span>{weather.source.name}</span>
        <a
          href={weather.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[var(--crimson)] hover:underline"
        >
          Verify <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </article>
  );
}

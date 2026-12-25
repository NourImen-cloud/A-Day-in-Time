export interface SourceAttribution {
  name: string;
  url: string;
}

export interface LocationInfo {
  display_name: string;
  city: string | null;
  country: string | null;
  country_code: string | null;
  latitude: number;
  longitude: number;
  timezone: string | null;
  source: SourceAttribution;
}

export interface WeatherInfo {
  available: boolean;
  observation_type: "reanalysis" | "unavailable";
  unavailable_reason: string | null;
  temperature_mean_c: number | null;
  temperature_max_c: number | null;
  temperature_min_c: number | null;
  precipitation_mm: number | null;
  wind_speed_max_kmh: number | null;
  weather_code: number | null;
  condition_label: string | null;
  summary: string | null;
  source: SourceAttribution;
}

export type EventCategory =
  | "world"
  | "science"
  | "culture"
  | "sports"
  | "disaster"
  | "other";

export interface HistoricalEventItem {
  id: string;
  title: string;
  description: string;
  year: number | null;
  date_label: string;
  category: EventCategory;
  is_exact_date: boolean;
  image_url: string | null;
  source: SourceAttribution;
}

export interface FamousBirthdayItem {
  id: string;
  name: string;
  birth_year: number | null;
  profession: string;
  description: string;
  image_url: string | null;
  is_exact_birth_year: boolean;
  source: SourceAttribution;
}

export interface MoonSnapshot {
  phase_name: string;
  illumination_percent: number;
  lunar_age_days: number;
  phase_angle_deg: number;
  explanation: string;
  timestamp_utc: string;
}

export interface MoonComparisonInfo {
  birth_moon: MoonSnapshot;
  current_moon: MoonSnapshot;
  reference_time_note: string;
  source: SourceAttribution;
}

export interface MusicTrackItem {
  chart_position: number;
  title: string;
  artist: string;
  is_birth_month_hit: boolean;
  artwork_url: string | null;
  apple_music_url: string | null;
  spotify_url: string | null;
  youtube_music_url: string | null;
  preview_url: string | null;
}

export interface MusicInfo {
  available: boolean;
  unavailable_reason: string | null;
  chart_name: string;
  chart_country: string;
  chart_period_label: string;
  tracks: MusicTrackItem[];
  source: SourceAttribution;
}

export interface PriceComparisonItem {
  id: string;
  name: string;
  unit: string;
  historical_price: number;
  current_price: number;
  percent_change: number;
}

export interface EconomicsInfo {
  available: boolean;
  unavailable_reason: string | null;
  country_name: string;
  country_code: string;
  birth_year: number;
  latest_year: number | null;
  currency: string;
  inflation_multiplier: number | null;
  percent_change: number | null;
  methodology_note: string | null;
  items: PriceComparisonItem[];
  source: SourceAttribution;
}

export interface TimeCapsuleResponse {
  slug: string;
  target_date: string;
  formatted_date: string;
  person_name: string | null;
  cached: boolean;
  location: LocationInfo;
  weather: WeatherInfo;
  moon: MoonComparisonInfo;
  music: MusicInfo;
  economics: EconomicsInfo;
  exact_date_events: HistoricalEventItem[];
  on_this_day_events: HistoricalEventItem[];
  famous_birthdays: FamousBirthdayItem[];
  archival_summary: string;
  sources: SourceAttribution[];
  created_at: string;
}

export interface TimeCapsuleRequest {
  target_date: string;
  location: string;
  person_name?: string;
}

export interface SavedCapsuleSummary {
  slug: string;
  target_date: string;
  formatted_date: string;
  location_name: string;
  person_name: string | null;
  created_at: string;
}

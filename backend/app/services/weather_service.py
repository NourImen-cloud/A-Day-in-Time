from datetime import date, timedelta
from urllib.parse import urlencode

import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.models.entities import LocationCache, WeatherRecord

WMO_WEATHER_CODES: dict[int, str] = {
    0: "Clear skies",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snowfall",
    73: "Moderate snowfall",
    75: "Heavy snowfall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
}

OPEN_METEO_ARCHIVE_START = date(1940, 1, 1)


def _describe_wind(wind_kmh: float | None) -> str:
    if wind_kmh is None:
        return "calm winds"
    if wind_kmh < 12:
        return "light winds"
    if wind_kmh < 28:
        return "moderate breezes"
    if wind_kmh < 45:
        return "fresh winds"
    return "strong winds"


def _build_weather_summary(
    display_name: str,
    temp_mean: float | None,
    temp_max: float | None,
    temp_min: float | None,
    condition: str | None,
    wind_kmh: float | None,
    precip_mm: float | None,
) -> str:
    parts: list[str] = []
    if temp_mean is not None:
        parts.append(f"the average temperature in {display_name} was {temp_mean:.1f}°C")
    elif temp_max is not None and temp_min is not None:
        parts.append(
            f"temperatures in {display_name} ranged from {temp_min:.1f}°C to {temp_max:.1f}°C"
        )
    else:
        parts.append(f"recorded conditions in {display_name} were documented")

    if condition:
        parts.append(f"with {condition.lower()}")
    if wind_kmh is not None:
        parts.append(f"and {_describe_wind(wind_kmh)} (up to {wind_kmh:.0f} km/h)")
    if precip_mm is not None and precip_mm > 0.1:
        parts.append(f"with {precip_mm:.1f} mm of precipitation")

    sentence = " ".join(parts).strip()
    return f"On this day, {sentence}."


async def geocode_location(query: str, db: Session) -> LocationCache:
    normalized = " ".join(query.strip().lower().split())
    cached = db.query(LocationCache).filter(LocationCache.query_normalized == normalized).first()
    if cached:
        return cached

    params = {"name": query.strip(), "count": 1, "language": "en", "format": "json"}
    url = f"https://geocoding-api.open-meteo.com/v1/search?{urlencode(params)}"

    async with httpx.AsyncClient(
        timeout=settings.http_timeout_seconds,
        headers={"User-Agent": settings.user_agent},
    ) as client:
        response = await client.get(url)
        response.raise_for_status()
        payload = response.json()

    results = payload.get("results") or []
    if not results:
        raise ValueError(f"Could not find geographic coordinates for '{query}'. Try a city or country name.")

    top = results[0]
    name = top.get("name") or query.strip()
    country = top.get("country")
    display_name = f"{name}, {country}" if country and country.lower() != name.lower() else name

    record = LocationCache(
        query_normalized=normalized,
        display_name=display_name,
        city=name if country and country.lower() != name.lower() else None,
        country=country,
        country_code=top.get("country_code"),
        latitude=float(top["latitude"]),
        longitude=float(top["longitude"]),
        timezone=top.get("timezone"),
        source_name="Open-Meteo Geocoding API",
        source_url="https://open-meteo.com/en/docs/geocoding-api",
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


async def get_historical_weather(
    location: LocationCache, target_date: date, db: Session
) -> WeatherRecord:
    cached = (
        db.query(WeatherRecord)
        .filter(
            WeatherRecord.location_id == location.id,
            WeatherRecord.target_date == target_date,
        )
        .first()
    )
    if cached:
        return cached

    archive_source_url = (
        f"https://archive-api.open-meteo.com/v1/archive?"
        f"latitude={location.latitude}&longitude={location.longitude}"
        f"&start_date={target_date.isoformat()}&end_date={target_date.isoformat()}"
    )

    if target_date < OPEN_METEO_ARCHIVE_START:
        record = WeatherRecord(
            location_id=location.id,
            target_date=target_date,
            available=False,
            unavailable_reason=(
                f"Historical reanalysis weather data is not available before {OPEN_METEO_ARCHIVE_START.isoformat()} "
                "from Open-Meteo's archive."
            ),
            source_name="Open-Meteo Historical Weather API",
            source_url="https://open-meteo.com/en/docs/historical-weather-api",
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    # Open-Meteo ERA5 archive typically lags ~5 days behind today
    if target_date > date.today() - timedelta(days=5):
        record = WeatherRecord(
            location_id=location.id,
            target_date=target_date,
            available=False,
            unavailable_reason=(
                "Historical archive records for the most recent days are still being finalized by Open-Meteo."
            ),
            source_name="Open-Meteo Historical Weather API",
            source_url="https://open-meteo.com/en/docs/historical-weather-api",
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    params = {
        "latitude": location.latitude,
        "longitude": location.longitude,
        "start_date": target_date.isoformat(),
        "end_date": target_date.isoformat(),
        "daily": ",".join(
            [
                "weather_code",
                "temperature_2m_max",
                "temperature_2m_min",
                "temperature_2m_mean",
                "precipitation_sum",
                "wind_speed_10m_max",
            ]
        ),
        "timezone": location.timezone or "UTC",
    }

    try:
        async with httpx.AsyncClient(
            timeout=settings.http_timeout_seconds,
            headers={"User-Agent": settings.user_agent},
        ) as client:
            response = await client.get(
                "https://archive-api.open-meteo.com/v1/archive", params=params
            )
            response.raise_for_status()
            payload = response.json()
    except httpx.HTTPError as exc:
        record = WeatherRecord(
            location_id=location.id,
            target_date=target_date,
            available=False,
            unavailable_reason=f"Historical weather service temporarily unavailable ({exc.__class__.__name__}).",
            source_name="Open-Meteo Historical Weather API",
            source_url=archive_source_url,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    daily = payload.get("daily") or {}
    dates = daily.get("time") or []
    if not dates:
        record = WeatherRecord(
            location_id=location.id,
            target_date=target_date,
            available=False,
            unavailable_reason="No historical weather observation was returned for this date and location.",
            source_name="Open-Meteo Historical Weather API",
            source_url=archive_source_url,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    def _first(key: str):
        values = daily.get(key) or []
        return values[0] if values else None

    temp_mean = _first("temperature_2m_mean")
    temp_max = _first("temperature_2m_max")
    temp_min = _first("temperature_2m_min")
    precip = _first("precipitation_sum")
    wind_max = _first("wind_speed_10m_max")
    wmo_code = _first("weather_code")

    if temp_mean is None and temp_max is None and temp_min is None:
        record = WeatherRecord(
            location_id=location.id,
            target_date=target_date,
            available=False,
            unavailable_reason="Weather station/reanalysis measurements were missing for this date.",
            source_name="Open-Meteo Historical Weather API",
            source_url=archive_source_url,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    condition_label = WMO_WEATHER_CODES.get(int(wmo_code), "Recorded conditions") if wmo_code is not None else None
    summary = _build_weather_summary(
        display_name=location.display_name,
        temp_mean=temp_mean,
        temp_max=temp_max,
        temp_min=temp_min,
        condition=condition_label,
        wind_kmh=wind_max,
        precip_mm=precip,
    )

    record = WeatherRecord(
        location_id=location.id,
        target_date=target_date,
        available=True,
        temperature_mean_c=temp_mean,
        temperature_max_c=temp_max,
        temperature_min_c=temp_min,
        precipitation_mm=precip,
        wind_speed_max_kmh=wind_max,
        weather_code=int(wmo_code) if wmo_code is not None else None,
        condition_label=condition_label,
        summary=summary,
        source_name="Open-Meteo Historical Weather API",
        source_url=archive_source_url,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

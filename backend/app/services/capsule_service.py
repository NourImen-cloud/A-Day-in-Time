import asyncio
import hashlib
import re
from datetime import date

from sqlalchemy.orm import Session

from app.models.entities import LocationCache, TimeCapsule, WeatherRecord
from app.schemas.capsule import (
    EconomicsInfo,
    FamousBirthdayItem,
    HistoricalEventItem,
    LocationInfo,
    MoonComparisonInfo,
    MoonSnapshot,
    MusicInfo,
    MusicTrackItem,
    PriceComparisonItem,
    SavedCapsuleSummary,
    SourceAttribution,
    TimeCapsuleRequest,
    TimeCapsuleResponse,
    WeatherInfo,
)
from app.services.astronomy_service import get_moon_comparison
from app.services.economics_service import get_then_vs_now_economics
from app.services.music_service import get_birth_soundtrack
from app.services.weather_service import geocode_location, get_historical_weather
from app.services.wikidata_service import get_famous_birthdays, get_historical_events


def _format_long_date(target_date: date) -> str:
    return target_date.strftime("%d %B %Y").lstrip("0")


def _make_slug(target_date: date, location_name: str, person_name: str | None) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", location_name.lower()).strip("-")[:24] or "earth"
    digest_input = f"{target_date.isoformat()}|{location_name.lower()}|{(person_name or '').lower()}"
    short_hash = hashlib.sha1(digest_input.encode("utf-8")).hexdigest()[:8]
    return f"{target_date.isoformat()}-{base}-{short_hash}"


def _build_archival_summary(
    target_date: date,
    location: LocationCache,
    weather: WeatherRecord | None,
    exact_events: list[HistoricalEventItem],
    on_this_day_events: list[HistoricalEventItem],
    birthdays: list[FamousBirthdayItem],
    moon_raw: dict,
    person_name: str | None,
) -> str:
    formatted = _format_long_date(target_date)
    greeting = f"Prepared for {person_name}: " if person_name else ""
    parts: list[str] = [
        f"{greeting}This archival edition explores {formatted} in {location.display_name}."
    ]

    birth_moon = moon_raw["birth_moon"]
    parts.append(
        f"Above the horizon, the Moon was a {birth_moon['phase_name']} ({birth_moon['illumination_percent']}% illuminated)."
    )

    if weather and weather.available and weather.summary:
        parts.append(weather.summary)
    elif weather and weather.unavailable_reason:
        parts.append(
            f"Historical weather records for {location.display_name} are unavailable for this date."
        )

    if exact_events:
        top_titles = "; ".join(ev.title for ev in exact_events[:2])
        parts.append(
            f"On this exact date in {target_date.year}, documented headlines include: {top_titles}."
        )
    elif on_this_day_events:
        parts.append(
            f"Across other years on {target_date.strftime('%B %d')}, {len(on_this_day_events)} notable historical milestones were recorded."
        )

    if birthdays:
        featured = ", ".join(
            f"{b.name} ({b.birth_year})" if b.birth_year else b.name for b in birthdays[:3]
        )
        parts.append(f"Notable figures sharing this birthday include {featured}.")

    return " ".join(parts)


def _assemble_response(
    capsule: TimeCapsule,
    events_raw: list[dict],
    birthdays_raw: list[dict],
    moon_raw: dict,
    music_raw: dict,
    econ_raw: dict,
    cached: bool,
) -> TimeCapsuleResponse:
    location = capsule.location
    weather = capsule.weather

    exact_events: list[HistoricalEventItem] = []
    on_this_day_events: list[HistoricalEventItem] = []

    for ev in events_raw:
        is_exact = ev.get("year") == capsule.target_date.year
        item = HistoricalEventItem(
            id=ev["id"],
            title=ev["title"],
            description=ev["description"],
            year=ev.get("year"),
            date_label=ev.get("date_label") or str(ev.get("year") or ""),
            category=ev.get("category") or "world",
            is_exact_date=is_exact,
            image_url=ev.get("image_url"),
            source=SourceAttribution(name=ev["source_name"], url=ev["source_url"]),
        )
        if is_exact:
            exact_events.append(item)
        else:
            on_this_day_events.append(item)

    birthdays: list[FamousBirthdayItem] = [
        FamousBirthdayItem(
            id=b["id"],
            name=b["name"],
            birth_year=b.get("birth_year"),
            profession=b.get("profession") or "Notable figure",
            description=b.get("description") or "",
            image_url=b.get("image_url"),
            is_exact_birth_year=(b.get("birth_year") == capsule.target_date.year),
            source=SourceAttribution(name=b["source_name"], url=b["source_url"]),
        )
        for b in birthdays_raw
    ]

    weather_info = (
        WeatherInfo(
            available=weather.available,
            observation_type="reanalysis" if weather.available else "unavailable",
            unavailable_reason=weather.unavailable_reason,
            temperature_mean_c=weather.temperature_mean_c,
            temperature_max_c=weather.temperature_max_c,
            temperature_min_c=weather.temperature_min_c,
            precipitation_mm=weather.precipitation_mm,
            wind_speed_max_kmh=weather.wind_speed_max_kmh,
            weather_code=weather.weather_code,
            condition_label=weather.condition_label,
            summary=weather.summary,
            source=SourceAttribution(name=weather.source_name, url=weather.source_url),
        )
        if weather
        else WeatherInfo(
            available=False,
            observation_type="unavailable",
            unavailable_reason="Weather data was not recorded for this capsule.",
            source=SourceAttribution(
                name="Open-Meteo Historical Weather API",
                url="https://open-meteo.com/en/docs/historical-weather-api",
            ),
        )
    )

    moon_info = MoonComparisonInfo(
        birth_moon=MoonSnapshot(**moon_raw["birth_moon"]),
        current_moon=MoonSnapshot(**moon_raw["current_moon"]),
        reference_time_note=moon_raw["reference_time_note"],
        source=SourceAttribution(name=moon_raw["source_name"], url=moon_raw["source_url"]),
    )

    music_info = MusicInfo(
        available=music_raw["available"],
        unavailable_reason=music_raw.get("unavailable_reason"),
        chart_name=music_raw["chart_name"],
        chart_country=music_raw["chart_country"],
        chart_period_label=music_raw["chart_period_label"],
        tracks=[MusicTrackItem(**t) for t in music_raw.get("tracks", [])],
        source=SourceAttribution(name=music_raw["source_name"], url=music_raw["source_url"]),
    )

    economics_info = EconomicsInfo(
        available=econ_raw["available"],
        unavailable_reason=econ_raw.get("unavailable_reason"),
        country_name=econ_raw["country_name"],
        country_code=econ_raw["country_code"],
        birth_year=econ_raw["birth_year"],
        latest_year=econ_raw.get("latest_year"),
        currency=econ_raw["currency"],
        inflation_multiplier=econ_raw.get("inflation_multiplier"),
        percent_change=econ_raw.get("percent_change"),
        methodology_note=econ_raw.get("methodology_note"),
        items=[PriceComparisonItem(**i) for i in econ_raw.get("items", [])],
        source=SourceAttribution(name=econ_raw["source_name"], url=econ_raw["source_url"]),
    )

    location_info = LocationInfo(
        display_name=location.display_name,
        city=location.city,
        country=location.country,
        country_code=location.country_code,
        latitude=location.latitude,
        longitude=location.longitude,
        timezone=location.timezone,
        source=SourceAttribution(name=location.source_name, url=location.source_url),
    )

    sources_map: dict[str, SourceAttribution] = {
        location_info.source.name: location_info.source,
        weather_info.source.name: weather_info.source,
        moon_info.source.name: moon_info.source,
        music_info.source.name: music_info.source,
        economics_info.source.name: economics_info.source,
    }
    for ev in exact_events + on_this_day_events:
        sources_map.setdefault(ev.source.name, ev.source)
    for b in birthdays:
        sources_map.setdefault(b.source.name, b.source)

    summary = _build_archival_summary(
        target_date=capsule.target_date,
        location=location,
        weather=weather,
        exact_events=exact_events,
        on_this_day_events=on_this_day_events,
        birthdays=birthdays,
        moon_raw=moon_raw,
        person_name=capsule.person_name,
    )

    return TimeCapsuleResponse(
        slug=capsule.slug,
        target_date=capsule.target_date,
        formatted_date=_format_long_date(capsule.target_date),
        person_name=capsule.person_name,
        cached=cached,
        location=location_info,
        weather=weather_info,
        moon=moon_info,
        music=music_info,
        economics=economics_info,
        exact_date_events=exact_events,
        on_this_day_events=on_this_day_events,
        famous_birthdays=birthdays,
        archival_summary=summary,
        sources=list(sources_map.values()),
        created_at=capsule.created_at,
    )


async def generate_time_capsule(payload: TimeCapsuleRequest, db: Session) -> TimeCapsuleResponse:
    location = await geocode_location(payload.location, db)
    slug = _make_slug(payload.target_date, location.display_name, payload.person_name)

    existing = db.query(TimeCapsule).filter(TimeCapsule.slug == slug).first()
    weather = await get_historical_weather(location, payload.target_date, db)

    events_raw, birthdays_raw, music_raw, econ_raw = await asyncio.gather(
        get_historical_events(payload.target_date.month, payload.target_date.day, db),
        get_famous_birthdays(payload.target_date.month, payload.target_date.day, db),
        get_birth_soundtrack(payload.target_date, db),
        get_then_vs_now_economics(
            location.country_code, location.country, payload.target_date.year, db
        ),
    )
    moon_raw = get_moon_comparison(payload.target_date)

    if existing:
        return _assemble_response(
            existing, events_raw, birthdays_raw, moon_raw, music_raw, econ_raw, cached=True
        )

    capsule = TimeCapsule(
        slug=slug,
        target_date=payload.target_date,
        location_query=payload.location,
        person_name=payload.person_name,
        location_id=location.id,
        weather_id=weather.id,
    )
    db.add(capsule)
    db.commit()
    db.refresh(capsule)

    return _assemble_response(
        capsule, events_raw, birthdays_raw, moon_raw, music_raw, econ_raw, cached=False
    )


async def get_time_capsule_by_slug(slug: str, db: Session) -> TimeCapsuleResponse | None:
    capsule = db.query(TimeCapsule).filter(TimeCapsule.slug == slug).first()
    if not capsule:
        return None
    events_raw, birthdays_raw, music_raw, econ_raw = await asyncio.gather(
        get_historical_events(capsule.target_date.month, capsule.target_date.day, db),
        get_famous_birthdays(capsule.target_date.month, capsule.target_date.day, db),
        get_birth_soundtrack(capsule.target_date, db),
        get_then_vs_now_economics(
            capsule.location.country_code,
            capsule.location.country,
            capsule.target_date.year,
            db,
        ),
    )
    moon_raw = get_moon_comparison(capsule.target_date)
    return _assemble_response(
        capsule, events_raw, birthdays_raw, moon_raw, music_raw, econ_raw, cached=True
    )


def list_recent_capsules(db: Session, limit: int = 8) -> list[SavedCapsuleSummary]:
    rows = (
        db.query(TimeCapsule)
        .order_by(TimeCapsule.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        SavedCapsuleSummary(
            slug=row.slug,
            target_date=row.target_date,
            formatted_date=_format_long_date(row.target_date),
            location_name=row.location.display_name,
            person_name=row.person_name,
            created_at=row.created_at,
        )
        for row in rows
    ]

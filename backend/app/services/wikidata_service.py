import re
from typing import Any

import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.models.entities import FamousBirthdayCache, HistoricalEventCache

WIKIDATA_SPARQL_URL = "https://query.wikidata.org/sparql"

CATEGORY_KEYWORDS: list[tuple[str, tuple[str, ...]]] = [
    ("science", ("science", "space", "launch", "satellite", "eclipse", "discovery", "nobel", "physics", "medicine", "nasa", "planet", "comet", "invention", "computer", "internet", "software")),
    ("culture", ("film", "movie", "music", "album", "song", "festival", "novel", "book", "opera", "art", "award", "grammy", "oscar", "premiere", "theater", "television")),
    ("sports", ("olympic", "world cup", "championship", "champions", "tournament", "grand slam", "marathon", "football", "soccer", "basketball", "tennis", "boxing", "formula")),
    ("disaster", ("earthquake", "tsunami", "hurricane", "cyclone", "typhoon", "eruption", "flood", "wildfire", "crash", "wreck", "sinking", "disaster", "explosion")),
]


def _classify_event(text: str) -> str:
    lowered = text.lower()
    for category, keywords in CATEGORY_KEYWORDS:
        if any(kw in lowered for kw in keywords):
            return category
    return "world"


def _extract_year(iso_or_str: str | None) -> int | None:
    if not iso_or_str:
        return None
    match = re.match(r"^(-?\d{1,4})", iso_or_str.strip())
    if not match:
        return None
    return int(match.group(1))


def _commons_thumb_url(image_value: str | None) -> str | None:
    if not image_value:
        return None
    if image_value.startswith("http://"):
        image_value = "https://" + image_value[len("http://"):]
    if "Special:FilePath" in image_value and "width=" not in image_value:
        sep = "&" if "?" in image_value else "?"
        return f"{image_value}{sep}width=400"
    return image_value


async def _run_sparql(query: str) -> list[dict[str, Any]]:
    headers = {
        "User-Agent": settings.user_agent,
        "Accept": "application/sparql-results+json",
    }
    async with httpx.AsyncClient(timeout=settings.http_timeout_seconds, headers=headers) as client:
        response = await client.get(WIKIDATA_SPARQL_URL, params={"query": query, "format": "json"})
        response.raise_for_status()
        data = response.json()
    return data.get("results", {}).get("bindings", [])


async def _fetch_wikimedia_onthisday(month: int, day: int) -> list[dict[str, Any]]:
    url = f"https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/{month:02d}/{day:02d}"
    headers = {"User-Agent": settings.user_agent}
    async with httpx.AsyncClient(timeout=settings.http_timeout_seconds, headers=headers) as client:
        response = await client.get(url)
        response.raise_for_status()
        payload = response.json()

    items: list[dict[str, Any]] = []
    seen_titles: set[str] = set()
    for group_key in ("selected", "events"):
        for entry in payload.get(group_key) or []:
            year = entry.get("year")
            text = (entry.get("text") or "").strip()
            if not text:
                continue
            pages = entry.get("pages") or []
            primary_page = pages[0] if pages else {}
            title = (
                primary_page.get("titles", {}).get("normalized")
                or primary_page.get("normalizedtitle")
                or text[:72]
            )
            if title in seen_titles:
                continue
            seen_titles.add(title)
            page_url = (
                primary_page.get("content_urls", {}).get("desktop", {}).get("page")
                or f"https://en.wikipedia.org/wiki/{month:02d}/{day:02d}"
            )
            thumb = primary_page.get("thumbnail", {}).get("source")
            items.append(
                {
                    "id": f"wp-{month}-{day}-{year or 'unk'}-{len(items)}",
                    "title": title,
                    "description": text,
                    "year": int(year) if year is not None else None,
                    "date_label": f"{year}" if year is not None else f"{month:02d}/{day:02d}",
                    "category": _classify_event(f"{title} {text}"),
                    "image_url": thumb,
                    "source_name": "Wikipedia On This Day",
                    "source_url": page_url,
                }
            )
            if len(items) >= 24:
                return items
    return items


async def get_historical_events(month: int, day: int, db: Session) -> list[dict[str, Any]]:
    cached = (
        db.query(HistoricalEventCache)
        .filter(HistoricalEventCache.month == month, HistoricalEventCache.day == day)
        .first()
    )
    if cached and cached.events_json:
        return cached.events_json

    sparql = f"""
    SELECT ?item ?itemLabel ?itemDescription ?date ?image ?sitelinks WHERE {{
      ?item wdt:P585 ?date .
      FILTER(MONTH(?date) = {month} && DAY(?date) = {day})
      ?item wikibase:sitelinks ?sitelinks .
      FILTER(?sitelinks >= 12)
      OPTIONAL {{ ?item wdt:P18 ?image . }}
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en". }}
    }}
    ORDER BY DESC(?sitelinks)
    LIMIT 25
    """

    events: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    try:
        bindings = await _run_sparql(sparql)
        for row in bindings:
            uri = row.get("item", {}).get("value", "")
            qid = uri.rsplit("/", 1)[-1] if uri else ""
            if not qid or qid in seen_ids:
                continue
            label = (row.get("itemLabel", {}).get("value") or "").strip()
            if not label or label == qid:
                continue
            seen_ids.add(qid)
            desc = (row.get("itemDescription", {}).get("value") or "Historical event recorded on Wikidata.").strip()
            year = _extract_year(row.get("date", {}).get("value"))
            image_url = _commons_thumb_url(row.get("image", {}).get("value"))
            events.append(
                {
                    "id": f"wd-{qid}",
                    "title": label,
                    "description": desc,
                    "year": year,
                    "date_label": f"{year}" if year is not None else f"{month:02d}/{day:02d}",
                    "category": _classify_event(f"{label} {desc}"),
                    "image_url": image_url,
                    "source_name": "Wikidata",
                    "source_url": uri,
                }
            )
    except Exception:
        events = []

    # Supplement with Wikimedia OnThisDay if Wikidata SPARQL returned few results or timed out
    if len(events) < 8:
        try:
            wp_events = await _fetch_wikimedia_onthisday(month, day)
            existing_titles = {e["title"].lower() for e in events}
            for item in wp_events:
                if item["title"].lower() not in existing_titles:
                    events.append(item)
                    existing_titles.add(item["title"].lower())
                if len(events) >= 24:
                    break
        except Exception:
            pass

    if events:
        if cached:
            cached.events_json = events
        else:
            db.add(HistoricalEventCache(month=month, day=day, events_json=events))
        db.commit()

    return events


async def get_famous_birthdays(month: int, day: int, db: Session) -> list[dict[str, Any]]:
    cached = (
        db.query(FamousBirthdayCache)
        .filter(FamousBirthdayCache.month == month, FamousBirthdayCache.day == day)
        .first()
    )
    if cached and cached.birthdays_json:
        return cached.birthdays_json

    sparql = f"""
    SELECT ?person ?personLabel ?personDescription ?birthDate ?image (SAMPLE(?occLabel) AS ?profession) ?sitelinks WHERE {{
      ?person wdt:P31 wd:Q5 ;
              wdt:P569 ?birthDate ;
              wikibase:sitelinks ?sitelinks .
      FILTER(MONTH(?birthDate) = {month} && DAY(?birthDate) = {day})
      FILTER(?sitelinks >= 35)
      OPTIONAL {{ ?person wdt:P18 ?image . }}
      OPTIONAL {{
        ?person wdt:P106 ?occ .
        ?occ rdfs:label ?occLabel .
        FILTER(LANG(?occLabel) = "en")
      }}
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en". }}
    }}
    GROUP BY ?person ?personLabel ?personDescription ?birthDate ?image ?sitelinks
    ORDER BY DESC(?sitelinks)
    LIMIT 18
    """

    birthdays: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    try:
        bindings = await _run_sparql(sparql)
        for row in bindings:
            uri = row.get("person", {}).get("value", "")
            qid = uri.rsplit("/", 1)[-1] if uri else ""
            if not qid or qid in seen_ids:
                continue
            name = (row.get("personLabel", {}).get("value") or "").strip()
            if not name or name == qid:
                continue
            seen_ids.add(qid)
            birth_year = _extract_year(row.get("birthDate", {}).get("value"))
            profession = (row.get("profession", {}).get("value") or "Notable figure").strip().capitalize()
            description = (
                row.get("personDescription", {}).get("value")
                or f"{profession} born on this date."
            ).strip()
            image_url = _commons_thumb_url(row.get("image", {}).get("value"))
            birthdays.append(
                {
                    "id": f"wd-{qid}",
                    "name": name,
                    "birth_year": birth_year,
                    "profession": profession,
                    "description": description,
                    "image_url": image_url,
                    "source_name": "Wikidata",
                    "source_url": uri,
                }
            )
    except Exception:
        birthdays = []

    if not birthdays:
        try:
            url = f"https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/births/{month:02d}/{day:02d}"
            headers = {"User-Agent": settings.user_agent}
            async with httpx.AsyncClient(timeout=settings.http_timeout_seconds, headers=headers) as client:
                response = await client.get(url)
                response.raise_for_status()
                payload = response.json()

            seen_names: set[str] = set()
            for entry in payload.get("births") or []:
                text = (entry.get("text") or "").strip()
                if not text:
                    continue
                pages = entry.get("pages") or []
                primary_page = pages[0] if pages else {}
                name = (
                    primary_page.get("titles", {}).get("normalized")
                    or primary_page.get("normalizedtitle")
                    or text.split(",")[0].strip()
                )
                if not name or name in seen_names:
                    continue
                seen_names.add(name)
                birth_year = entry.get("year")
                description = (
                    primary_page.get("description")
                    or primary_page.get("extract")
                    or text
                ).strip()
                profession = (
                    primary_page.get("description") or "Notable figure"
                ).split(",")[0].strip().capitalize()
                page_url = (
                    primary_page.get("content_urls", {}).get("desktop", {}).get("page")
                    or f"https://en.wikipedia.org/wiki/{month:02d}/{day:02d}"
                )
                thumb = primary_page.get("thumbnail", {}).get("source")
                birthdays.append(
                    {
                        "id": f"wp-bday-{month}-{day}-{birth_year or 'unk'}-{len(birthdays)}",
                        "name": name,
                        "birth_year": int(birth_year) if birth_year is not None else None,
                        "profession": profession[:64],
                        "description": description,
                        "image_url": thumb,
                        "source_name": "Wikipedia On This Day",
                        "source_url": page_url,
                    }
                )
                if len(birthdays) >= 18:
                    break
        except Exception:
            pass

    if birthdays:
        if cached:
            cached.birthdays_json = birthdays
        else:
            db.add(FamousBirthdayCache(month=month, day=day, birthdays_json=birthdays))
        db.commit()

    return birthdays

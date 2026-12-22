import asyncio
from datetime import date
from html.parser import HTMLParser
import re
from urllib.parse import quote_plus

import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.models.entities import MusicChartCache

WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/api.php"
ITUNES_SEARCH_URL = "https://itunes.apple.com/search"


class _TableParser(HTMLParser):
    """Lightweight HTML table extractor with zero external dependencies."""

    def __init__(self) -> None:
        super().__init__()
        self.in_table = False
        self.in_row = False
        self.in_cell = False
        self.tables: list[list[list[str]]] = []
        self._current_table: list[list[str]] = []
        self._current_row: list[str] = []
        self._current_cell: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_dict = dict(attrs)
        if tag == "table" and "wikitable" in (attr_dict.get("class") or ""):
            self.in_table = True
            self._current_table = []
        elif self.in_table and tag == "tr":
            self.in_row = True
            self._current_row = []
        elif self.in_row and tag in ("td", "th"):
            self.in_cell = True
            self._current_cell = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "table" and self.in_table:
            self.in_table = False
            if self._current_table:
                self.tables.append(self._current_table)
        elif tag == "tr" and self.in_row:
            self.in_row = False
            if self._current_row:
                self._current_table.append(self._current_row)
        elif tag in ("td", "th") and self.in_cell:
            self.in_cell = False
            cell_text = " ".join("".join(self._current_cell).split())
            cell_text = re.sub(r"\[\d+\]", "", cell_text).strip()
            self._current_row.append(cell_text)

    def handle_data(self, data: str) -> None:
        if self.in_cell:
            self._current_cell.append(data)


def _clean_title(raw: str) -> str:
    return raw.strip().strip('"').strip("“").strip("”").strip()


async def _fetch_wikipedia_tables(page_title: str) -> list[list[list[str]]]:
    params = {
        "action": "parse",
        "page": page_title,
        "prop": "text",
        "format": "json",
    }
    headers = {"User-Agent": settings.user_agent}
    async with httpx.AsyncClient(timeout=settings.http_timeout_seconds, headers=headers) as client:
        res = await client.get(WIKIPEDIA_API_URL, params=params)
        res.raise_for_status()
        data = res.json()

    html = data.get("parse", {}).get("text", {}).get("*", "")
    if not html:
        return []
    parser = _TableParser()
    parser.feed(html)
    return parser.tables


async def _enrich_with_itunes(track: dict) -> dict:
    query = f"{track['title']} {track['artist']}"
    spotify_url = f"https://open.spotify.com/search/{quote_plus(query)}"
    youtube_url = f"https://music.youtube.com/search?q={quote_plus(query)}"
    track["spotify_url"] = spotify_url
    track["youtube_music_url"] = youtube_url

    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            res = await client.get(
                ITUNES_SEARCH_URL,
                params={"term": query, "entity": "song", "limit": 1},
            )
            if res.status_code == 200:
                results = res.json().get("results") or []
                if results:
                    top = results[0]
                    artwork = top.get("artworkUrl100")
                    if artwork:
                        track["artwork_url"] = artwork.replace("100x100bb", "300x300bb")
                    track["apple_music_url"] = top.get("trackViewUrl")
                    track["preview_url"] = top.get("previewUrl")
    except Exception:
        pass
    return track


def _parse_year_end_rows(tables: list[list[list[str]]]) -> list[dict]:
    tracks: list[dict] = []
    for table in tables:
        if len(table) < 5:
            continue
        header = [h.lower() for h in table[0]]
        if not any("title" in h or "single" in h or "song" in h for h in header):
            continue
        for row in table[1:]:
            if len(row) < 3:
                continue
            pos_str = re.sub(r"[^\d]", "", row[0])
            if not pos_str:
                continue
            pos = int(pos_str)
            title = _clean_title(row[1])
            artist = row[2].strip()
            if not title or not artist:
                continue
            tracks.append(
                {
                    "chart_position": pos,
                    "title": title,
                    "artist": artist,
                    "is_birth_month_hit": False,
                    "artwork_url": None,
                    "apple_music_url": None,
                    "preview_url": None,
                }
            )
            if len(tracks) >= 6:
                return tracks
    return tracks


def _parse_monthly_number_one(tables: list[list[list[str]]], month: int) -> dict | None:
    month_name = date(2000, month, 1).strftime("%B").lower()
    for table in tables:
        for row in table[1:]:
            joined = " ".join(row).lower()
            if month_name in joined and len(row) >= 3:
                # Typical format: [Issue date, Song, Artist] or [No., Issue date, Song, Artist]
                title_idx = 1 if month_name in row[0].lower() else 2
                if len(row) > title_idx + 1:
                    title = _clean_title(row[title_idx])
                    artist = row[title_idx + 1].strip()
                    if title and artist:
                        return {
                            "chart_position": 1,
                            "title": title,
                            "artist": artist,
                            "is_birth_month_hit": True,
                            "artwork_url": None,
                            "apple_music_url": None,
                            "preview_url": None,
                        }
    return None


async def get_birth_soundtrack(target_date: date, db: Session) -> dict:
    year = target_date.year
    month = target_date.month

    cached = (
        db.query(MusicChartCache)
        .filter(MusicChartCache.year == year, MusicChartCache.month == month)
        .first()
    )
    if cached and cached.payload_json:
        return cached.payload_json

    if year < 1946:
        payload = {
            "available": False,
            "unavailable_reason": (
                f"Modern Billboard Year-End & weekly pop charts begin in 1946, so verified chart rankings are unavailable for {year}."
            ),
            "chart_name": "Billboard Hot 100",
            "chart_country": "United States",
            "chart_period_label": f"{year}",
            "tracks": [],
            "source_name": "Wikipedia Billboard Chart Archive",
            "source_url": "https://en.wikipedia.org/wiki/Billboard_Hot_100",
        }
        return payload

    year_end_page = f"Billboard_Year-End_Hot_100_singles_of_{year}"
    weekly_page = f"List_of_Billboard_Hot_100_number_ones_of_{year}"
    source_url = f"https://en.wikipedia.org/wiki/{year_end_page}"

    tracks: list[dict] = []
    chart_period_label = f"Year-End {year}"

    try:
        year_end_tables, weekly_tables = await asyncio.gather(
            _fetch_wikipedia_tables(year_end_page),
            _fetch_wikipedia_tables(weekly_page) if year >= 1958 else asyncio.sleep(0, result=[]),
            return_exceptions=True,
        )

        if isinstance(weekly_tables, list) and weekly_tables:
            monthly_hit = _parse_monthly_number_one(weekly_tables, month)
            if monthly_hit:
                tracks.append(monthly_hit)
                chart_period_label = f"{target_date.strftime('%B %Y')} (#1 Hit + Year-End)"

        if isinstance(year_end_tables, list) and year_end_tables:
            year_end_tracks = _parse_year_end_rows(year_end_tables)
            existing_titles = {t["title"].lower() for t in tracks}
            for t in year_end_tracks:
                if t["title"].lower() not in existing_titles:
                    tracks.append(t)
                    existing_titles.add(t["title"].lower())
                if len(tracks) >= 6:
                    break
    except Exception:
        tracks = []

    if not tracks:
        return {
            "available": False,
            "unavailable_reason": f"Chart rankings for {year} could not be retrieved from the archive right now.",
            "chart_name": "Billboard Hot 100",
            "chart_country": "United States",
            "chart_period_label": f"{year}",
            "tracks": [],
            "source_name": "Wikipedia Billboard Chart Archive",
            "source_url": source_url,
        }

    enriched = await asyncio.gather(*[_enrich_with_itunes(t) for t in tracks])

    payload = {
        "available": True,
        "unavailable_reason": None,
        "chart_name": "Billboard Hot 100",
        "chart_country": "United States",
        "chart_period_label": chart_period_label,
        "tracks": list(enriched),
        "source_name": "Wikipedia Billboard Archive & iTunes",
        "source_url": source_url,
    }

    db.add(MusicChartCache(year=year, month=month, payload_json=payload))
    db.commit()
    return payload

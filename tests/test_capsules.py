from datetime import date
import os
from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.services import capsule_service  # noqa: E402


@pytest.fixture()
def client(tmp_path: Path):
    db_file = tmp_path / "test_capsules.db"
    engine = create_engine(f"sqlite:///{db_file}", connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health_check(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_rejects_future_date(client: TestClient):
    res = client.post(
        "/api/capsules",
        json={"target_date": "2099-01-01", "location": "Algiers"},
    )
    assert res.status_code == 422


def test_create_and_retrieve_capsule_with_mocks(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    from app.models.entities import LocationCache, WeatherRecord

    async def fake_geocode(query: str, db):
        existing = db.query(LocationCache).filter(LocationCache.query_normalized == query.lower()).first()
        if existing:
            return existing
        loc = LocationCache(
            query_normalized=query.lower(),
            display_name="Algiers, Algeria",
            city="Algiers",
            country="Algeria",
            country_code="DZ",
            latitude=36.7538,
            longitude=3.0588,
            timezone="Africa/Algiers",
            source_name="Open-Meteo Geocoding API",
            source_url="https://open-meteo.com/en/docs/geocoding-api",
        )
        db.add(loc)
        db.commit()
        db.refresh(loc)
        return loc

    async def fake_weather(location, target_date: date, db):
        existing = (
            db.query(WeatherRecord)
            .filter(WeatherRecord.location_id == location.id, WeatherRecord.target_date == target_date)
            .first()
        )
        if existing:
            return existing
        if target_date.year < 1940:
            rec = WeatherRecord(
                location_id=location.id,
                target_date=target_date,
                available=False,
                unavailable_reason="Historical reanalysis weather data is not available before 1940-01-01.",
                source_name="Open-Meteo Historical Weather API",
                source_url="https://open-meteo.com/en/docs/historical-weather-api",
            )
        else:
            rec = WeatherRecord(
                location_id=location.id,
                target_date=target_date,
                available=True,
                temperature_mean_c=27.4,
                temperature_max_c=31.2,
                temperature_min_c=22.1,
                precipitation_mm=0.0,
                wind_speed_max_kmh=14.5,
                weather_code=0,
                condition_label="Clear skies",
                summary="On this day, the average temperature in Algiers, Algeria was 27.4°C with clear skies.",
                source_name="Open-Meteo Historical Weather API",
                source_url="https://archive-api.open-meteo.com/v1/archive",
            )
        db.add(rec)
        db.commit()
        db.refresh(rec)
        return rec

    async def fake_events(month: int, day: int, db):
        return [
            {
                "id": "wd-Q1",
                "title": "Sample 2005 Event",
                "description": "An example event in 2005.",
                "year": 2005,
                "date_label": "2005",
                "category": "science",
                "image_url": None,
                "source_name": "Wikidata",
                "source_url": "https://www.wikidata.org/wiki/Q1",
            },
            {
                "id": "wd-Q2",
                "title": "Earlier Historical Milestone",
                "description": "An event from another year on this day.",
                "year": 1969,
                "date_label": "1969",
                "category": "world",
                "image_url": None,
                "source_name": "Wikidata",
                "source_url": "https://www.wikidata.org/wiki/Q2",
            },
        ]

    async def fake_birthdays(month: int, day: int, db):
        return [
            {
                "id": "wd-Q10",
                "name": "Rembrandt",
                "birth_year": 1606,
                "profession": "Painter",
                "description": "Dutch Golden Age painter and printmaker.",
                "image_url": None,
                "source_name": "Wikidata",
                "source_url": "https://www.wikidata.org/wiki/Q10",
            }
        ]

    monkeypatch.setattr(capsule_service, "geocode_location", fake_geocode)
    monkeypatch.setattr(capsule_service, "get_historical_weather", fake_weather)
    monkeypatch.setattr(capsule_service, "get_historical_events", fake_events)
    monkeypatch.setattr(capsule_service, "get_famous_birthdays", fake_birthdays)

    res = client.post(
        "/api/capsules",
        json={"target_date": "2005-07-15", "location": "Algeria", "person_name": "Amine"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["person_name"] == "Amine"
    assert body["location"]["display_name"] == "Algiers, Algeria"
    assert body["weather"]["available"] is True
    assert len(body["exact_date_events"]) == 1
    assert len(body["on_this_day_events"]) == 1
    assert body["famous_birthdays"][0]["name"] == "Rembrandt"
    assert "Amine" in body["archival_summary"]

    slug = body["slug"]
    get_res = client.get(f"/api/capsules/{slug}")
    assert get_res.status_code == 200
    assert get_res.json()["cached"] is True

    recent_res = client.get("/api/capsules/recent")
    assert recent_res.status_code == 200
    assert len(recent_res.json()) == 1

    # Pre-1940 date should return unavailable weather without fabricating data
    old_res = client.post(
        "/api/capsules",
        json={"target_date": "1920-07-15", "location": "Algeria"},
    )
    assert old_res.status_code == 200
    assert old_res.json()["weather"]["available"] is False
    assert "1940-01-01" in old_res.json()["weather"]["unavailable_reason"]

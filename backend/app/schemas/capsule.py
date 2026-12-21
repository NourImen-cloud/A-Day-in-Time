from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class SourceAttribution(BaseModel):
    name: str
    url: str


class TimeCapsuleRequest(BaseModel):
    target_date: date = Field(..., description="Target historical date (YYYY-MM-DD)")
    location: str = Field(..., min_length=2, max_length=150, description="City or country name")
    person_name: str | None = Field(
        default=None, max_length=100, description="Optional name to personalize the time capsule"
    )

    @field_validator("location")
    @classmethod
    def clean_location(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Location must be at least 2 characters.")
        return cleaned

    @field_validator("person_name")
    @classmethod
    def clean_person_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("target_date")
    @classmethod
    def validate_not_future(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("Target date cannot be in the future.")
        if value.year < 1:
            raise ValueError("Year must be 1 CE or later.")
        return value


class LocationInfo(BaseModel):
    display_name: str
    city: str | None = None
    country: str | None = None
    country_code: str | None = None
    latitude: float
    longitude: float
    timezone: str | None = None
    source: SourceAttribution


class WeatherInfo(BaseModel):
    available: bool
    unavailable_reason: str | None = None
    temperature_mean_c: float | None = None
    temperature_max_c: float | None = None
    temperature_min_c: float | None = None
    precipitation_mm: float | None = None
    wind_speed_max_kmh: float | None = None
    weather_code: int | None = None
    condition_label: str | None = None
    summary: str | None = None
    source: SourceAttribution


EventCategory = Literal["world", "science", "culture", "sports", "disaster", "other"]


class HistoricalEventItem(BaseModel):
    id: str
    title: str
    description: str
    year: int | None = None
    date_label: str
    category: EventCategory = "world"
    is_exact_date: bool = False
    image_url: str | None = None
    source: SourceAttribution


class FamousBirthdayItem(BaseModel):
    id: str
    name: str
    birth_year: int | None = None
    profession: str
    description: str
    image_url: str | None = None
    is_exact_birth_year: bool = False
    source: SourceAttribution


class TimeCapsuleResponse(BaseModel):
    slug: str
    target_date: date
    formatted_date: str
    person_name: str | None = None
    cached: bool = False
    location: LocationInfo
    weather: WeatherInfo
    exact_date_events: list[HistoricalEventItem]
    on_this_day_events: list[HistoricalEventItem]
    famous_birthdays: list[FamousBirthdayItem]
    archival_summary: str
    sources: list[SourceAttribution]
    created_at: datetime


class SavedCapsuleSummary(BaseModel):
    slug: str
    target_date: date
    formatted_date: str
    location_name: str
    person_name: str | None = None
    created_at: datetime

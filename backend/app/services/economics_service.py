import httpx
from sqlalchemy.orm import Session

from app.models.entities import EconomicsCache

WORLD_BANK_CPI_URL = "https://api.worldbank.org/v2/country/{code}/indicator/FP.CPI.TOTL"

# Documented baseline everyday consumer basket in USD purchasing power (approximate 2024/2025 US/global reference)
# Scaled transparently using each country's official World Bank Consumer Price Index (FP.CPI.TOTL)
CURRENCY_BY_COUNTRY: dict[str, tuple[str, float]] = {
    "US": ("USD", 1.0),
    "DZ": ("DZD", 134.0),
    "FR": ("EUR", 0.92),
    "DE": ("EUR", 0.92),
    "ES": ("EUR", 0.92),
    "IT": ("EUR", 0.92),
    "GB": ("GBP", 0.79),
    "CA": ("CAD", 1.38),
    "JP": ("JPY", 152.0),
    "MA": ("MAD", 10.0),
    "TN": ("TND", 3.1),
    "EG": ("EGP", 49.0),
    "SA": ("SAR", 3.75),
    "AE": ("AED", 3.67),
    "AU": ("AUD", 1.54),
    "BR": ("BRL", 5.6),
    "IN": ("INR", 84.0),
}

EVERYDAY_BASKET_USD = [
    {"id": "bread", "name": "Loaf of Bread", "unit": "1 loaf", "current_usd": 3.40},
    {"id": "milk", "name": "Fresh Milk", "unit": "1 liter", "current_usd": 1.25},
    {"id": "eggs", "name": "Dozen Eggs", "unit": "12 eggs", "current_usd": 3.80},
    {"id": "fuel", "name": "Gasoline / Petrol", "unit": "1 liter", "current_usd": 1.05},
    {"id": "transport", "name": "City Bus / Metro Fare", "unit": "1 single ride", "current_usd": 2.25},
    {"id": "cinema", "name": "Cinema Ticket", "unit": "1 adult admission", "current_usd": 12.50},
]


async def get_then_vs_now_economics(
    country_code: str | None,
    country_name: str | None,
    birth_year: int,
    db: Session,
) -> dict:
    cc = (country_code or "US").upper()
    display_country = country_name or cc

    cached = (
        db.query(EconomicsCache)
        .filter(EconomicsCache.country_code == cc, EconomicsCache.birth_year == birth_year)
        .first()
    )
    if cached and cached.payload_json:
        return cached.payload_json

    wb_source_url = f"https://data.worldbank.org/indicator/FP.CPI.TOTL?locations={cc}"

    if birth_year < 1960:
        return {
            "available": False,
            "unavailable_reason": (
                f"World Bank Consumer Price Index (FP.CPI.TOTL) records begin in 1960, so comparable inflation data is unavailable for {birth_year}."
            ),
            "country_name": display_country,
            "country_code": cc,
            "birth_year": birth_year,
            "latest_year": None,
            "currency": "USD",
            "inflation_multiplier": None,
            "percent_change": None,
            "methodology_note": None,
            "items": [],
            "source_name": "World Bank Open Data (FP.CPI.TOTL)",
            "source_url": wb_source_url,
        }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(
                WORLD_BANK_CPI_URL.format(code=cc),
                params={"format": "json", "per_page": 80},
            )
            res.raise_for_status()
            raw = res.json()
    except Exception:
        raw = []

    series: dict[int, float] = {}
    if isinstance(raw, list) and len(raw) > 1 and isinstance(raw[1], list):
        for entry in raw[1]:
            val = entry.get("value")
            yr = entry.get("date")
            if val is not None and yr and str(yr).isdigit():
                series[int(yr)] = float(val)

    if not series:
        return {
            "available": False,
            "unavailable_reason": f"No World Bank CPI series was available for {display_country} ({cc}).",
            "country_name": display_country,
            "country_code": cc,
            "birth_year": birth_year,
            "latest_year": None,
            "currency": "USD",
            "inflation_multiplier": None,
            "percent_change": None,
            "methodology_note": None,
            "items": [],
            "source_name": "World Bank Open Data (FP.CPI.TOTL)",
            "source_url": wb_source_url,
        }

    latest_year = max(series.keys())
    cpi_latest = series[latest_year]

    # Find exact birth year or closest available year within +/- 2 years
    matched_birth_year = birth_year if birth_year in series else None
    if matched_birth_year is None:
        for offset in (1, -1, 2, -2):
            if (birth_year + offset) in series:
                matched_birth_year = birth_year + offset
                break

    if matched_birth_year is None or series[matched_birth_year] <= 0:
        return {
            "available": False,
            "unavailable_reason": (
                f"Consumer Price Index records for {display_country} were not reported around {birth_year}."
            ),
            "country_name": display_country,
            "country_code": cc,
            "birth_year": birth_year,
            "latest_year": latest_year,
            "currency": "USD",
            "inflation_multiplier": None,
            "percent_change": None,
            "methodology_note": None,
            "items": [],
            "source_name": "World Bank Open Data (FP.CPI.TOTL)",
            "source_url": wb_source_url,
        }

    cpi_birth = series[matched_birth_year]
    multiplier = cpi_latest / cpi_birth
    percent_change = (multiplier - 1.0) * 100.0

    currency, fx_rate = CURRENCY_BY_COUNTRY.get(cc, ("USD", 1.0))
    decimals = 0 if currency in ("JPY", "DZD") else 2

    items = []
    for item in EVERYDAY_BASKET_USD:
        current_price = round(item["current_usd"] * fx_rate, decimals)
        historical_price = round(current_price / multiplier, decimals if decimals == 0 else 2)
        items.append(
            {
                "id": item["id"],
                "name": item["name"],
                "unit": item["unit"],
                "historical_price": historical_price,
                "current_price": current_price,
                "percent_change": round(percent_change, 1),
            }
        )

    payload = {
        "available": True,
        "unavailable_reason": None,
        "country_name": display_country,
        "country_code": cc,
        "birth_year": matched_birth_year,
        "latest_year": latest_year,
        "currency": currency,
        "inflation_multiplier": round(multiplier, 2),
        "percent_change": round(percent_change, 1),
        "methodology_note": (
            f"Inflation-adjusted estimate using {display_country}'s official World Bank Consumer Price Index "
            f"({matched_birth_year} CPI: {cpi_birth:.1f} vs. {latest_year} CPI: {cpi_latest:.1f}, {multiplier:.2f}× cumulative change)."
        ),
        "items": items,
        "source_name": "World Bank Open Data (FP.CPI.TOTL)",
        "source_url": wb_source_url,
    }

    db.add(EconomicsCache(country_code=cc, birth_year=birth_year, payload_json=payload))
    db.commit()
    return payload

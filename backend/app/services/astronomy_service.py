from datetime import UTC, date, datetime
import math

SYNODIC_MONTH_DAYS = 29.530588853
KNOWN_NEW_MOON_UTC = datetime(2000, 1, 6, 18, 14, tzinfo=UTC)

PHASE_EXPLANATIONS: dict[str, str] = {
    "New Moon": "The Moon sat between Earth and the Sun, turning its unlit side toward the night sky—a quiet astronomical reset.",
    "Waxing Crescent": "A slender silver arc appeared in the western dusk as the Moon began its monthly journey toward fullness.",
    "First Quarter": "Half of the lunar disk was illuminated in crisp relief, marking the first quarter of the synodic cycle.",
    "Waxing Gibbous": "More than half of the Moon's face glowed brightly, swelling night by night toward a full lunar disk.",
    "Full Moon": "Earth stood directly between the Sun and the Moon, bathing the night in near-complete lunar illumination.",
    "Waning Gibbous": "Just past fullness, the Moon rose later in the evening with its eastern edge gently beginning to recede.",
    "Last Quarter": "Half-illuminated once more, the Moon lingered into the morning sky as the lunar cycle entered its final week.",
    "Waning Crescent": "Only a delicate sliver remained visible before dawn, signaling the close of the 29.5-day lunar month.",
}


def _classify_phase(age_days: float) -> str:
    fraction = age_days / SYNODIC_MONTH_DAYS
    if fraction < 0.03 or fraction >= 0.97:
        return "New Moon"
    if fraction < 0.22:
        return "Waxing Crescent"
    if fraction < 0.28:
        return "First Quarter"
    if fraction < 0.47:
        return "Waxing Gibbous"
    if fraction < 0.53:
        return "Full Moon"
    if fraction < 0.72:
        return "Waning Gibbous"
    if fraction < 0.78:
        return "Last Quarter"
    return "Waning Crescent"


def compute_moon_snapshot(dt_utc: datetime) -> dict:
    delta_days = (dt_utc - KNOWN_NEW_MOON_UTC).total_seconds() / 86400.0
    lunar_age = delta_days % SYNODIC_MONTH_DAYS
    phase_fraction = lunar_age / SYNODIC_MONTH_DAYS
    phase_angle_deg = phase_fraction * 360.0
    illumination = 0.5 * (1.0 - math.cos(math.radians(phase_angle_deg))) * 100.0
    phase_name = _classify_phase(lunar_age)

    return {
        "phase_name": phase_name,
        "illumination_percent": round(illumination, 1),
        "lunar_age_days": round(lunar_age, 2),
        "phase_angle_deg": round(phase_angle_deg, 1),
        "explanation": PHASE_EXPLANATIONS[phase_name],
        "timestamp_utc": dt_utc.isoformat(),
    }


def get_moon_comparison(target_date: date) -> dict:
    birth_dt = datetime(target_date.year, target_date.month, target_date.day, 12, 0, tzinfo=UTC)
    now_dt = datetime.now(UTC)

    birth_moon = compute_moon_snapshot(birth_dt)
    current_moon = compute_moon_snapshot(now_dt)

    return {
        "birth_moon": birth_moon,
        "current_moon": current_moon,
        "reference_time_note": "Calculated for 12:00 UTC on your selected date (exact birth time not specified).",
        "source_name": "Astronomical Synodic Epoch Model (Meeus)",
        "source_url": "https://aa.usno.navy.mil/data/MoonPhases",
    }

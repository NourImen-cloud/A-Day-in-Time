from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.capsule import SavedCapsuleSummary, TimeCapsuleRequest, TimeCapsuleResponse
from app.services.capsule_service import (
    generate_time_capsule,
    get_time_capsule_by_slug,
    list_recent_capsules,
)

router = APIRouter(prefix="/api/capsules", tags=["capsules"])


@router.post("", response_model=TimeCapsuleResponse)
async def create_or_get_capsule(
    payload: TimeCapsuleRequest,
    db: Session = Depends(get_db),
) -> TimeCapsuleResponse:
    try:
        return await generate_time_capsule(payload, db)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.get("/recent", response_model=list[SavedCapsuleSummary])
def get_recent_capsules(
    limit: int = 8,
    db: Session = Depends(get_db),
) -> list[SavedCapsuleSummary]:
    safe_limit = max(1, min(limit, 24))
    return list_recent_capsules(db, limit=safe_limit)


@router.get("/{slug}", response_model=TimeCapsuleResponse)
async def get_capsule(
    slug: str,
    db: Session = Depends(get_db),
) -> TimeCapsuleResponse:
    capsule = await get_time_capsule_by_slug(slug, db)
    if not capsule:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Time capsule not found.")
    return capsule

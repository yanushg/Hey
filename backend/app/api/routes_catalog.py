from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

import app.core.db as dbmod
from app.models.values import Value
from app.models.preferences import PreferenceQuestion

router = APIRouter(prefix="/catalog", tags=["catalog"])


# DB dependency (simple + explicit)
def get_db():
    db = dbmod.SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/values")
def get_values(db: Session = Depends(get_db)):
    values = (
        db.query(Value)
        .filter(Value.is_active.is_(True))
        .order_by(Value.label)
        .all()
    )

    return [
        {
            "id": str(v.id),
            "slug": v.slug,
            "label": v.label,
            "description": v.description,
        }
        for v in values
    ]


@router.get("/preferences")
def get_preferences(db: Session = Depends(get_db)):
    questions = (
        db.query(PreferenceQuestion)
        .filter(PreferenceQuestion.is_active.is_(True))
        .order_by(PreferenceQuestion.sort_order)
        .all()
    )

    result = []
    for q in questions:
        result.append(
            {
                "id": str(q.id),
                "key": q.key,
                "label": q.label,
                "description": q.description,
                "answer_type": q.answer_type,
                "is_required": q.is_required,
                "options": [
                    {
                        "id": str(o.id),
                        "value": o.value,
                        "label": o.label,
                        "sort_order": o.sort_order,
                    }
                    for o in sorted(q.options, key=lambda x: x.sort_order)
                ],
            }
        )

    return result

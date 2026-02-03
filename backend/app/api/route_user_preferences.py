from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.values import Value
from app.models.preferences import (
    PreferenceQuestion,
    PreferenceOption,
    UserPreferenceAnswer,
)
# If you created the UserCoreValue model:
from app.models.user_values import UserCoreValue
from app.api.auth import get_current_user
from app.models.user import User

from app.schemas.user_preferences import UserPreferencesSaveIn, UserPreferencesSaveOut

router = APIRouter(prefix="/user", tags=["user-preferences"])


@router.post("/preferences", response_model=UserPreferencesSaveOut)
def save_user_preferences(payload: UserPreferencesSaveIn, db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    user_id= current_user.id
    # 1) Validate simple business rules
    if payload.min_age > payload.max_age:
        raise HTTPException(status_code=400, detail="min_age cannot be greater than max_age")

    if len(payload.top_value_keys) > 5:
        raise HTTPException(status_code=400, detail="You can select up to 5 core values")

    if len(payload.top_value_keys) != len(set(payload.top_value_keys)):
        raise HTTPException(status_code=400, detail="Duplicate values are not allowed")

    # 2) Resolve values by slug
    if payload.top_value_keys:
        values = db.query(Value).filter(Value.slug.in_(payload.top_value_keys)).all()
        if len(values) != len(payload.top_value_keys):
            raise HTTPException(status_code=400, detail="One or more core values are invalid")

        # Replace existing values (V1 simplicity)
        # Replace existing values (top 5) for this user
        db.query(UserCoreValue).filter(UserCoreValue.user_id == user_id).delete()

        # Preserve FE order + write rank 1..5
        slug_to_value = {v.slug: v for v in values}

        for idx, slug in enumerate(payload.top_value_keys, start=1):
            v = slug_to_value[slug]  # exists because we validated all slugs
            db.add(
                UserCoreValue(
                    user_id=user_id,
                    value_id=v.id,
                    rank=idx,
                )
            )

    else:
        # clear values
        db.query(UserCoreValue).filter(UserCoreValue.user_id == user_id).delete()

    # 3) Save answers (V1: single-choice from wizard)
    for a in payload.answers:
        q = db.query(PreferenceQuestion).filter(PreferenceQuestion.key == a.question_key).one_or_none()
        if not q:
            raise HTTPException(status_code=400, detail=f"Unknown question_key: {a.question_key}")

        if q.answer_type == "single":
            if not a.option_id:
                raise HTTPException(status_code=400, detail=f"Missing option_id for question {q.key}")

            opt = (
                db.query(PreferenceOption)
                .filter(PreferenceOption.question_id == q.id, PreferenceOption.value == a.option_id)
                .one_or_none()
            )
            if not opt:
                raise HTTPException(status_code=400, detail=f"Invalid option_id '{a.option_id}' for question {q.key}")

            existing = (
                db.query(UserPreferenceAnswer)
                .filter(UserPreferenceAnswer.user_id == user_id, UserPreferenceAnswer.question_id == q.id)
                .one_or_none()
            )

            if not existing:
                existing = UserPreferenceAnswer(
                    user_id=user_id,
                    question_id=q.id,
                    option_id=opt.id,
                )
                db.add(existing)
            else:
                existing.option_id = opt.id

    db.commit()
    return {"ok": True}

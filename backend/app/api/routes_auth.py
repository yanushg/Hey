import os
import secrets
import hashlib
from datetime import datetime,timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
import logging
import inspect

from app.core.db import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.models.user import User
from app.schemas.auth import SignupIn, LoginIn, TokenOut, MeOut
from app.api.auth import get_current_user
from app.models.password_reset import PasswordResetToken
from app.schemas.auth import ForgotPasswordIn, ResetPasswordIn
log = logging.getLogger(__name__)

FRONTEND_BASE_URL = os.getenv("FRONTEND_BASE_URL", "http://localhost:5173")
RESET_EXPIRE_MINUTES = int(os.getenv("RESET_EXPIRE_MINUTES", "30"))

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/signup", response_model=TokenOut, status_code=201)
def signup(payload: SignupIn, db: Session = Depends(get_db)):
    try:
        user = User(
            email=payload.email,
            password_hash=hash_password(payload.password),
            phone_number=payload.phone_number,
        )

        db.add(user)
        db.commit()
        db.refresh(user)

    except IntegrityError:
        db.rollback()
        # email uniqueness violation
        raise HTTPException(status_code=400, detail="Email already registered")

    except Exception:
        db.rollback()
        log.exception("Signup failed")  # ← prints full traceback
        raise HTTPException(status_code=500, detail="Internal server error")

    token = create_access_token(str(user.id))
    return {"access_token": token, "token_type": "bearer"}

@router.post("/login", response_model=TokenOut)
def login(payload: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).one_or_none()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(subject=str(user.id))
    return TokenOut(access_token=token)

@router.get("/me", response_model=MeOut)
def me(current_user: User = Depends(get_current_user)):
    return MeOut(id=current_user.id, email=current_user.email, phone_number=current_user.phone_number)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordIn, db: Session = Depends(get_db)):
    # Always return ok (avoid user enumeration)
    user = db.query(User).filter(User.email == payload.email).one_or_none()
    if not user:
        return {"ok": True}

    # generate token
    token = secrets.token_urlsafe(32)  # ~43 chars
    token_hash = _hash_token(token)

    expires_at = datetime.utcnow() + timedelta(minutes=RESET_EXPIRE_MINUTES)

    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=expires_at,
            used_at=None,
        )
    )
    db.commit()

    reset_link = f"{FRONTEND_BASE_URL}/reset-password?email={user.email}&token={token}"

    body = (
        "Hi,\n\n"
        "We received a request to reset your Hey password.\n\n"
        f"Reset your password here:\n{reset_link}\n\n"
        f"This link expires in {RESET_EXPIRE_MINUTES} minutes.\n"
        "If you didn’t request this, you can ignore this email.\n"
    )

    send_email(user.email, "Reset your Hey password", body)
    return {"ok": True}


@router.post("/reset-password")
def reset_password(payload: ResetPasswordIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).one_or_none()
    if not user:
        # generic error
        raise HTTPException(status_code=400, detail="Invalid or expired reset link")

    token_hash = _hash_token(payload.token)

    prt = (
        db.query(PasswordResetToken)
        .filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.token_hash == token_hash,
            PasswordResetToken.used_at.is_(None),
        )
        .order_by(PasswordResetToken.created_at.desc())
        .first()
    )

    if not prt or prt.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Invalid or expired reset link")

    user.password_hash = hash_password(payload.new_password)
    prt.used_at = datetime.utcnow()

    db.commit()
    return {"ok": True}

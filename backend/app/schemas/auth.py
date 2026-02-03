from pydantic import BaseModel, EmailStr, validator
from typing import Optional


def _validate_password(v: str) -> str:
    if v is None:
        raise ValueError("Password is required")

    # Optional: prevent accidental whitespace/newlines from copy-paste
    v = v.strip()

    if len(v) < 8:
        raise ValueError("Password must be at least 8 characters")

    # bcrypt limit is 72 BYTES (not characters)
    if len(v.encode("utf-8")) > 72:
        raise ValueError("Password is too long (max 72 bytes). Remove emojis or shorten it.")

    return v


class SignupIn(BaseModel):
    email: EmailStr
    password: str
    phone_number: Optional[str] = None

    @validator("password")
    def password_rules(cls, v: str) -> str:
        return _validate_password(v)


class LoginIn(BaseModel):
    email: EmailStr
    password: str

    @validator("password")
    def password_rules(cls, v: str) -> str:
        return _validate_password(v)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class MeOut(BaseModel):
    id: int
    email: EmailStr
    phone_number: Optional[str] = None

class ForgotPasswordIn(BaseModel):
    email: EmailStr

class ResetPasswordIn(BaseModel):
    email: EmailStr
    token: str
    new_password: str
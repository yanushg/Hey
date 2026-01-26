from pydantic import BaseModel, Field
from typing import List, Optional, Literal

class PreferenceAnswerIn(BaseModel):
    question_key: str
    option_id: Optional[str] = None

class UserPreferencesSaveIn(BaseModel):
    user_id: int
    min_age: int = Field(ge=18, le=99)
    max_age: int = Field(ge=18, le=99)
    strictness: Literal["strict", "balanced", "open"]
    top_value_keys: List[str]
    answers: List[PreferenceAnswerIn]

class UserPreferencesSaveOut(BaseModel):
    ok: bool

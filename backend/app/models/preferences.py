import uuid
from sqlalchemy import (
    Column, String, Boolean, Integer, ForeignKey, UniqueConstraint, Text, Float
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.db import Base


class PreferenceQuestion(Base):
    __tablename__ = "preference_questions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # unique identifier used by FE/BE (e.g. "smoking", "kids", "start_feeling")
    key = Column(String(64), nullable=False, unique=True, index=True)

    # ✅ NEW: group for FE pagination / sections
    # e.g. "energy_pace", "emotional_style", "lifestyle_rhythm", "values_depth"
    group = Column(String(64), nullable=False, default="other", index=True)

    # What FE shows as the prompt:
    # We can keep your label/description, but for V1:
    # - label = question text
    # - description = optional helper text
    label = Column(String(128), nullable=False)
    description = Column(Text, nullable=True)

    # "single" | "multi" | "number" | "text" | "range"
    answer_type = Column(String(16), nullable=False)

    is_required = Column(Boolean, nullable=False, default=False)
    is_active = Column(Boolean, nullable=False, default=True)

    # This controls order inside a group
    sort_order = Column(Integer, nullable=False, default=0)

    options = relationship(
        "PreferenceOption",
        back_populates="question",
        cascade="all, delete-orphan",
        order_by="PreferenceOption.sort_order",
    )


class PreferenceOption(Base):
    __tablename__ = "preference_options"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    question_id = Column(UUID(as_uuid=True), ForeignKey("preference_questions.id", ondelete="CASCADE"), nullable=False)

    # stored value used by FE as option "id" (e.g. "calm", "fast", "mixed_signals")
    value = Column(String(64), nullable=False)
    label = Column(String(128), nullable=False)
    sort_order = Column(Integer, nullable=False, default=0)

    question = relationship("PreferenceQuestion", back_populates="options")

    __table_args__ = (
        UniqueConstraint("question_id", "value", name="uq_pref_option_question_value"),
    )


class UserPreferenceAnswer(Base):
    """
    One row per (user, question).
    For single: option_id filled
    For number/text: value_number/value_text filled
    For range: value_min/value_max filled
    For multi: create an answer row + join rows in UserPreferenceAnswerOption
    """
    __tablename__ = "user_preference_answers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    question_id = Column(UUID(as_uuid=True), ForeignKey("preference_questions.id", ondelete="CASCADE"), nullable=False)

    # For single choice
    option_id = Column(UUID(as_uuid=True), ForeignKey("preference_options.id", ondelete="SET NULL"), nullable=True)

    # For text/number/range
    value_text = Column(Text, nullable=True)
    value_number = Column(Float, nullable=True)
    value_min = Column(Float, nullable=True)
    value_max = Column(Float, nullable=True)

    multi_options = relationship(
        "UserPreferenceAnswerOption",
        back_populates="answer",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        UniqueConstraint("user_id", "question_id", name="uq_user_question_answer"),
    )


class UserPreferenceAnswerOption(Base):
    __tablename__ = "user_preference_answer_options"

    answer_id = Column(UUID(as_uuid=True), ForeignKey("user_preference_answers.id", ondelete="CASCADE"), primary_key=True)
    option_id = Column(UUID(as_uuid=True), ForeignKey("preference_options.id", ondelete="CASCADE"), primary_key=True)

    answer = relationship("UserPreferenceAnswer", back_populates="multi_options")

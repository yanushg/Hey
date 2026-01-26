import uuid
from sqlalchemy import Column, String, Boolean, Integer, ForeignKey, UniqueConstraint, Text
from sqlalchemy.dialects.postgresql import UUID

from app.core.db import Base


class Value(Base):
    __tablename__ = "values"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    slug = Column(String(64), nullable=False, unique=True, index=True)
    label = Column(String(128), nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)


class UserValue(Base):
    __tablename__ = "user_values"

    # ✅ users.id is INTEGER in your DB → user_id must be Integer
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)

    # ✅ values.id is UUID → keep UUID
    value_id = Column(UUID(as_uuid=True), ForeignKey("values.id", ondelete="CASCADE"), primary_key=True)

    rank = Column(Integer, nullable=False)     # 1..5
    weight = Column(Integer, nullable=True)    # optional

    __table_args__ = (
        UniqueConstraint("user_id", "rank", name="uq_user_value_rank"),
    )

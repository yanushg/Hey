"""add user values

Revision ID: 1c867a41a76c
Revises: 628d2a3f7680
Create Date: 2026-01-26 18:21:09.050013

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '1c867a41a76c'
down_revision: Union[str, None] = '628d2a3f7680'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "user_core_values",
        sa.Column("id", sa.dialects.postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("value_id", sa.dialects.postgresql.UUID(as_uuid=True), sa.ForeignKey("values.id", ondelete="CASCADE"),
                  nullable=False),
        sa.UniqueConstraint("user_id", "value_id", name="uq_user_value"),
    )
    op.create_index("ix_user_core_values_user_id", "user_core_values", ["user_id"])
    op.create_index("ix_user_core_values_value_id", "user_core_values", ["value_id"])


def downgrade() -> None:
    pass

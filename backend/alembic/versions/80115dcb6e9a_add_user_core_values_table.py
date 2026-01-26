"""add user_core_values table

Revision ID: 80115dcb6e9a
Revises: 1c867a41a76c
Create Date: 2026-01-26 19:00:54.600358

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql



# revision identifiers, used by Alembic.
revision: str = '80115dcb6e9a'
down_revision: Union[str, None] = '1c867a41a76c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.create_table(
        "user_core_values",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("value_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("values.id", ondelete="CASCADE"), nullable=False),
        sa.UniqueConstraint("user_id", "value_id", name="uq_user_value"),
    )
    op.create_index("ix_user_core_values_user_id", "user_core_values", ["user_id"])
    op.create_index("ix_user_core_values_value_id", "user_core_values", ["value_id"])

def downgrade():
    op.drop_index("ix_user_core_values_value_id", table_name="user_core_values")
    op.drop_index("ix_user_core_values_user_id", table_name="user_core_values")
    op.drop_table("user_core_values")

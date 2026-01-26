"""add group to preference_questions

Revision ID: 628d2a3f7680
Revises: a983bdcc5274
Create Date: 2026-01-26 16:57:45.019429

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '628d2a3f7680'
down_revision: Union[str, None] = 'a983bdcc5274'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.add_column(
        "preference_questions",
        sa.Column("group", sa.String(length=64), nullable=False, server_default="other")
    )
    op.create_index(
        "ix_preference_questions_group",
        "preference_questions",
        ["group"]
    )

def downgrade():
    op.drop_index("ix_preference_questions_group", table_name="preference_questions")
    op.drop_column("preference_questions", "group")
"""add group to preference questions

Revision ID: a983bdcc5274
Revises: 9dda83aef783
Create Date: 2026-01-26 16:39:50.532612

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a983bdcc5274'
down_revision: Union[str, None] = '9dda83aef783'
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
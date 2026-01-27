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
    op.execute("""
    DO $$
    BEGIN
        IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema='public' AND table_name='preference_questions'
        ) AND NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema='public' AND table_name='preference_questions' AND column_name='group'
        ) THEN
            ALTER TABLE preference_questions
            ADD COLUMN "group" VARCHAR(64) NOT NULL DEFAULT 'other';
        END IF;
    END $$;
    """)

def downgrade():
    op.drop_index("ix_preference_questions_group", table_name="preference_questions")
    op.drop_column("preference_questions", "group")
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
    op.execute("""
    DO $$
    BEGIN
        IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = 'preference_questions'
        ) AND NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'preference_questions' AND column_name = 'group'
        ) THEN
            ALTER TABLE preference_questions
            ADD COLUMN "group" VARCHAR(64) NOT NULL DEFAULT 'other';
        END IF;
    END $$;
    """)


def downgrade():
    op.execute("""
    DO $$
    BEGIN
        IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema='public' AND table_name='preference_questions' AND column_name='group'
        ) THEN
            ALTER TABLE preference_questions DROP COLUMN "group";
        END IF;
    END $$;
    """)
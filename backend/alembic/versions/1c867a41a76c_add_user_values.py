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
    op.execute("""
    CREATE TABLE IF NOT EXISTS values (
      id uuid PRIMARY KEY,
      slug varchar(64) NOT NULL UNIQUE,
      label varchar(128) NOT NULL,
      description text,
      is_active boolean NOT NULL DEFAULT true
    );
    """)

    # 2) Ensure 'users' exists (should already exist, but safe)
    op.execute("""
    CREATE TABLE IF NOT EXISTS users (
      id integer PRIMARY KEY,
      email varchar NOT NULL,
      password_hash varchar NOT NULL,
      phone_number varchar
    );
    """)

    # 3) Create the table you actually want to use in code.
    # If your code uses user_values, create user_values (not user_core_values).
    op.execute("""
    CREATE TABLE IF NOT EXISTS user_values (
      user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      value_id uuid NOT NULL REFERENCES values(id) ON DELETE CASCADE,
      rank integer NOT NULL,
      weight integer,
      PRIMARY KEY (user_id, value_id),
      CONSTRAINT uq_user_value_rank UNIQUE (user_id, rank)
    );
    """)

def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS user_values;")


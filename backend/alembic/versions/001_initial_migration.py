"""initial migration - create users and papers tables

Revision ID: 0001_initial
Revises:
Create Date: 2026-08-01 00:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic
revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # --- users table ---
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )
    
    op.create_index(op.f("ix_users_email"), "users", ["email"], unique=True)

    # --- papers table ---
    op.create_table(
        "papers",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("title", sa.String(length=500), nullable=False),
        sa.Column("authors", sa.String(length=1000), nullable=True),
        sa.Column("abstract", sa.Text(), nullable=True),
        sa.Column("publication_year", sa.Integer(), nullable=True),
        sa.Column("file_url", sa.String(length=1000), nullable=False),
        sa.Column(
            "upload_date",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column("owner_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["owner_id"], ["users.id"]),
    )

    op.create_index(op.f("ix_papers_title"), "papers", ["title"], unique=False)
    op.create_index(op.f("ix_papers_owner_id"), "papers", ["owner_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_papers_owner_id"), table_name="papers")
    op.drop_index(op.f("ix_papers_title"), table_name="papers")
    
    op.drop_table("papers")

    op.drop_index(op.f("ix_users_email"), table_name="users")

    op.drop_table("users")
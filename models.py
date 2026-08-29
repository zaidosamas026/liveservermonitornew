from datetime import datetime

from sqlalchemy import Table, Column, Integer, Float, String, DateTime

from database import metadata


readings = Table(
    "readings",
    metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "value",
        Float,
        nullable=False
    ),

    Column(
        "status",
        String,
        nullable=False
    ),

    Column(
        "created_at",
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
)

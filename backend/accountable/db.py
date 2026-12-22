"""The database: four tables (spec Part 2 §2), built with SQLAlchemy Core."""

from pathlib import Path

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    Engine,
    Float,
    ForeignKey,
    Index,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    event,
)

from . import config
from .stages import STAGES

metadata = MetaData()


def _timestamps():
    return (
        Column("created_at", DateTime, nullable=False, default=config.now),
        Column("updated_at", DateTime, nullable=False, default=config.now, onupdate=config.now),
    )


organizations = Table(
    "organizations",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(200), nullable=False),
    Column("website", String(500), nullable=False, default=""),
    Column("industry", String(100), nullable=False, default=""),
    Column("notes", Text, nullable=False, default=""),
    Column("deleted_at", DateTime, nullable=True),
    *_timestamps(),
    CheckConstraint("length(name) > 0", name="org_name_required"),
    sqlite_autoincrement=True,
)

contacts = Table(
    "contacts",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("first_name", String(100), nullable=False),
    Column("last_name", String(100), nullable=False, default=""),
    Column("email", String(200), nullable=False, default=""),
    Column("phone", String(50), nullable=False, default=""),
    Column("job_title", String(100), nullable=False, default=""),
    Column("organization_id", Integer, ForeignKey("organizations.id"), nullable=False, index=True),
    Column("status", String(20), nullable=False, default="lead"),
    *_timestamps(),
    CheckConstraint("length(first_name) > 0", name="contact_first_name_required"),
    CheckConstraint("status in ('lead', 'qualified', 'customer')", name="contact_status_valid"),
    sqlite_autoincrement=True,
)

_stage_list = ", ".join(f"'{s}'" for s in STAGES)

deals = Table(
    "deals",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(200), nullable=False),
    Column("organization_id", Integer, ForeignKey("organizations.id"), nullable=False, index=True),
    Column("contact_id", Integer, ForeignKey("contacts.id"), nullable=False, index=True),
    Column("stage", String(20), nullable=False, default="new"),
    Column("value_cents", Integer, nullable=False),
    Column("probability", Integer, nullable=False),
    Column("probability_overridden", Boolean, nullable=False, default=False),
    Column("close_date", Date, nullable=False),
    Column("position", Float, nullable=False, default=1.0),
    *_timestamps(),
    CheckConstraint("length(name) > 0", name="deal_name_required"),
    CheckConstraint(f"stage in ({_stage_list})", name="deal_stage_valid"),
    CheckConstraint("value_cents >= 0", name="deal_value_not_negative"),
    CheckConstraint("probability between 0 and 100", name="deal_probability_range"),
    Index("ix_deals_stage_position", "stage", "position"),
    sqlite_autoincrement=True,
)

activities = Table(
    "activities",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("type", String(20), nullable=False),
    Column("contact_id", Integer, ForeignKey("contacts.id"), nullable=True, index=True),
    Column("deal_id", Integer, ForeignKey("deals.id"), nullable=True, index=True),
    Column("description", Text, nullable=False, default=""),
    Column("occurred_at", DateTime, nullable=False),
    Column("follow_up_date", Date, nullable=True),
    Column("follow_up_done", Boolean, nullable=False, default=False),
    Column("from_stage", String(20), nullable=True),
    Column("to_stage", String(20), nullable=True),
    *_timestamps(),
    CheckConstraint("type in ('note', 'call', 'email', 'stage_change')", name="activity_type_valid"),
    CheckConstraint(
        "(contact_id is null) != (deal_id is null)", name="activity_on_contact_or_deal"
    ),
    Index("ix_activities_follow_up", "follow_up_done", "follow_up_date"),
    sqlite_autoincrement=True,
)


_engines: dict[str, Engine] = {}


def _engine_for(path: str) -> Engine:
    if path in _engines:
        return _engines[path]
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(f"sqlite:///{path}", connect_args={"check_same_thread": False})

    @event.listens_for(engine, "connect")
    def _turn_on_foreign_keys(dbapi_connection, _record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    _engines[path] = engine
    return engine


def get_engine() -> Engine:
    return _engine_for(str(config.db_path()))


def dispose_engines() -> None:
    """Close every open database connection (before a database file is replaced)."""
    for engine in _engines.values():
        engine.dispose()
    _engines.clear()


def create_tables(engine: Engine) -> None:
    metadata.create_all(engine)

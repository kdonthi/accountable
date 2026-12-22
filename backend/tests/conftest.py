"""A fresh temporary database for every test, with "today" fixed at 2026-12-20."""

from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from accountable import config
from accountable.api import build_app
from accountable.db import activities, contacts, create_tables, deals, dispose_engines, get_engine, organizations

TODAY = date(2026, 12, 20)


@pytest.fixture(autouse=True)
def isolated_database(tmp_path, monkeypatch):
    path = tmp_path / "test.db"
    monkeypatch.setenv("ACCOUNTABLE_DB", str(path))
    monkeypatch.setenv("ACCOUNTABLE_TODAY", TODAY.isoformat())
    monkeypatch.setattr(config, "BACKUP_DIR", tmp_path / "backups")
    assert config.db_path() != config.REAL_DB.resolve(), "Tests must never use the real database."
    dispose_engines()
    create_tables(get_engine())
    yield path
    dispose_engines()


@pytest.fixture
def engine():
    return get_engine()


@pytest.fixture
def conn(engine):
    with engine.begin() as connection:
        yield connection


@pytest.fixture
def client():
    return TestClient(build_app())


class Make:
    """Small factories, so each test builds only what it needs."""

    def __init__(self, engine):
        self.engine = engine

    def _insert(self, table, **values):
        with self.engine.begin() as c:
            return c.execute(table.insert().values(**values)).inserted_primary_key[0]

    def org(self, name="Acme Ltd", **kw):
        return self._insert(organizations, name=name, **kw)

    def contact(self, org_id, first="Jane", last="Doe", status="lead", **kw):
        return self._insert(contacts, first_name=first, last_name=last, organization_id=org_id, status=status, **kw)

    def deal(self, org_id, contact_id, name="Website redo", stage="new", value=1_000_000, probability=None,
             close=None, position=1.0, **kw):
        from accountable.stages import USUAL_PROBABILITY

        return self._insert(
            deals,
            name=name,
            organization_id=org_id,
            contact_id=contact_id,
            stage=stage,
            value_cents=value,
            probability=USUAL_PROBABILITY[stage] if probability is None else probability,
            close_date=close or TODAY + timedelta(days=30),
            position=position,
            **kw,
        )

    def activity(self, *, contact_id=None, deal_id=None, type="note", description="Note", days_ago=0, hour=10, **kw):
        from datetime import datetime, time

        when = datetime.combine(TODAY - timedelta(days=days_ago), time(hour))
        return self._insert(
            activities, type=type, contact_id=contact_id, deal_id=deal_id, description=description,
            occurred_at=when, **kw,
        )

    def get(self, table, record_id):
        with self.engine.connect() as c:
            return c.execute(select(table).where(table.c.id == record_id)).mappings().first()

    def all(self, table, *where):
        with self.engine.connect() as c:
            return list(c.execute(select(table).where(*where)).mappings())


@pytest.fixture
def make(engine):
    return Make(engine)

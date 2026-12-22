"""SEED-1 to SEED-4: the sample data fills every screen, with dates counted from today."""

from datetime import date, timedelta

from sqlalchemy import select

from accountable import seed
from accountable.db import activities, contacts, deals, organizations
from accountable.stages import STAGES


def _load(engine):
    with engine.begin() as c:
        seed.load(c)


def test_fills_every_screen(engine, make):  # SEED-1
    _load(engine)
    orgs = make.all(organizations)
    live = [o for o in orgs if o["deleted_at"] is None]
    assert len(live) == 12 and len(orgs) == 13
    assert len({o["industry"] for o in live}) >= 6
    assert {c["status"] for c in make.all(contacts)} == {"lead", "qualified", "customer"}
    assert len(make.all(contacts)) == 40
    assert {d["stage"] for d in make.all(deals)} == set(STAGES)
    assert len(make.all(deals)) == 45
    assert len(make.all(activities, activities.c.type != "stage_change")) >= 80


def test_has_past_future_and_late_deals(engine, make, client):  # SEED-2
    _load(engine)
    today = date(2026, 12, 20)
    rows = make.all(deals)
    won = [d for d in rows if d["stage"] == "won"]
    assert min(d["close_date"] for d in won) >= today - timedelta(days=365)
    assert any(d["close_date"] > today for d in rows if d["stage"] not in ("won", "lost"))
    assert client.get("/api/pipeline").json()["late_count"] >= 4


def test_has_follow_ups_due_soon_and_overdue(engine, client):  # SEED-3
    _load(engine)
    follow_ups = client.get("/api/dashboard").json()["follow_ups"]
    overdue = [f for f in follow_ups if f["overdue"]]
    soon = [f for f in follow_ups if 0 <= f["days"] <= 7]
    assert len(overdue) >= 3 and len(soon) >= 3


def test_dates_move_with_today(engine, monkeypatch):  # SEED-4
    _load(engine)
    with engine.connect() as c:
        first = sorted(c.execute(select(deals.c.name, deals.c.close_date)).all())
    with engine.begin() as c:
        for table in (activities, deals, contacts, organizations):
            c.execute(table.delete())
    monkeypatch.setenv("ACCOUNTABLE_TODAY", "2027-03-01")
    _load(engine)
    with engine.connect() as c:
        second = sorted(c.execute(select(deals.c.name, deals.c.close_date)).all())
    shift = date(2027, 3, 1) - date(2026, 12, 20)
    assert [(n, d + shift) for n, d in first] == second


def test_every_deal_has_a_stage_history(engine, make):  # C3
    _load(engine)
    with_history = {a["deal_id"] for a in make.all(activities, activities.c.type == "stage_change")}
    assert with_history == {d["id"] for d in make.all(deals)}


def test_won_deals_contacts_are_customers(engine, make):  # DEAL-8
    _load(engine)
    statuses = {c["id"]: c["status"] for c in make.all(contacts)}
    assert all(statuses[d["contact_id"]] == "customer" for d in make.all(deals) if d["stage"] == "won")

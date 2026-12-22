"""DEAL-5 to DEAL-9 and ACT-5: what a stage change does."""

from datetime import date

from accountable.db import activities, contacts, deals
from accountable.rules import change_stage

from .conftest import TODAY


def _setup(make, stage="proposal", **kw):
    org = make.org()
    person = make.contact(org)
    deal = make.deal(org, person, stage=stage, **kw)
    return org, person, deal


def test_new_stage_takes_its_usual_probability(make, conn):  # DEAL-6
    _, _, deal = _setup(make, stage="qualified")
    change_stage(conn, deal, "negotiation")
    row = conn.execute(deals.select().where(deals.c.id == deal)).mappings().one()
    assert row["probability"] == 75
    assert row["probability_overridden"] is False


def test_hand_set_probability_is_replaced_on_stage_change(make, conn):  # DEAL-6
    _, _, deal = _setup(make, stage="qualified", probability=40, probability_overridden=True)
    change_stage(conn, deal, "proposal")
    row = conn.execute(deals.select().where(deals.c.id == deal)).mappings().one()
    assert (row["probability"], row["probability_overridden"]) == (50, False)


def test_typed_probability_wins_when_stage_and_probability_change_together(make, conn):  # spec §3 rule 1
    _, _, deal = _setup(make)
    change_stage(conn, deal, "negotiation", typed_probability=60)
    row = conn.execute(deals.select().where(deals.c.id == deal)).mappings().one()
    assert (row["probability"], row["probability_overridden"]) == (60, True)


def test_stage_change_is_recorded_in_the_timeline(make, conn):  # ACT-5
    _, _, deal = _setup(make)
    change_stage(conn, deal, "negotiation")
    entry = conn.execute(activities.select().where(activities.c.deal_id == deal)).mappings().one()
    assert entry["type"] == "stage_change"
    assert entry["description"] == "Moved from Proposal to Negotiation"
    assert (entry["from_stage"], entry["to_stage"]) == ("proposal", "negotiation")


def test_won_and_lost_set_the_close_date_to_today(make, conn):  # DEAL-7
    _, _, won = _setup(make, close=date(2027, 3, 1))
    _, _, lost = _setup(make, close=date(2027, 3, 1))
    change_stage(conn, won, "won")
    change_stage(conn, lost, "lost")
    for deal in (won, lost):
        assert conn.execute(deals.select().where(deals.c.id == deal)).mappings().one()["close_date"] == TODAY


def test_winning_makes_the_main_contact_a_customer(make, conn):  # DEAL-8
    _, person, deal = _setup(make)
    change_stage(conn, deal, "won")
    assert conn.execute(contacts.select().where(contacts.c.id == person)).mappings().one()["status"] == "customer"


def test_losing_does_not_change_the_contact(make, conn):  # DEAL-8
    _, person, deal = _setup(make)
    change_stage(conn, deal, "lost")
    assert conn.execute(contacts.select().where(contacts.c.id == person)).mappings().one()["status"] == "lead"


def test_leaving_won_keeps_close_date_and_customer(make, conn):  # DEAL-9
    _, person, deal = _setup(make, stage="won", close=date(2026, 11, 2))
    conn.execute(contacts.update().where(contacts.c.id == person).values(status="customer"))
    change_stage(conn, deal, "negotiation")
    row = conn.execute(deals.select().where(deals.c.id == deal)).mappings().one()
    assert row["close_date"] == date(2026, 11, 2)
    assert conn.execute(contacts.select().where(contacts.c.id == person)).mappings().one()["status"] == "customer"


def test_same_stage_changes_nothing(make, conn):
    _, _, deal = _setup(make)
    change_stage(conn, deal, "proposal")
    assert conn.execute(activities.select()).all() == []

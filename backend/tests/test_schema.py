"""DATA-1 to DATA-4: the tables enforce their own rules."""

import pytest
from sqlalchemy.exc import IntegrityError

from accountable.db import activities, contacts, deals


def test_contact_needs_an_existing_organization(make):  # DATA-2
    with pytest.raises(IntegrityError):
        make.contact(999)


def test_contact_status_must_be_one_of_three(make):  # DATA-2
    org = make.org()
    with pytest.raises(IntegrityError):
        make.contact(org, status="friend")


def test_deal_value_cannot_be_negative(make):  # DATA-3
    org = make.org()
    person = make.contact(org)
    with pytest.raises(IntegrityError):
        make.deal(org, person, value=-1)


def test_deal_stage_must_be_a_real_stage(make):  # DATA-3
    org = make.org()
    person = make.contact(org)
    with pytest.raises(IntegrityError):
        make._insert(deals, name="X", organization_id=org, contact_id=person, stage="maybe",
                     value_cents=1, probability=10, close_date=__import__("datetime").date(2027, 1, 1))


def test_activity_is_on_exactly_one_contact_or_deal(make):  # DATA-4
    org = make.org()
    person = make.contact(org)
    deal = make.deal(org, person)
    with pytest.raises(IntegrityError):
        make.activity(contact_id=person, deal_id=deal)
    with pytest.raises(IntegrityError):
        make.activity()


def test_organization_name_is_required(make):  # DATA-1
    with pytest.raises(IntegrityError):
        make.org(name="")


def test_tables_exist(make):
    assert make.all(contacts) == []
    assert make.all(activities) == []


def test_ids_of_deleted_records_are_never_reused(client, make):
    """An old link to a deleted record must not open a different, newer one."""
    org = make.org()
    first = client.post("/api/contacts", json={"first_name": "A", "organization_id": org}).json()["id"]
    client.delete(f"/api/contacts/{first}")
    second = client.post("/api/contacts", json={"first_name": "B", "organization_id": org}).json()["id"]
    assert second != first

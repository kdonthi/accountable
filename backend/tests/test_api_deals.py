"""Deals through the API: DEAL-1 to DEAL-6, TBL, DATA-3, DATA-5."""

from datetime import date

from accountable.db import contacts


def _base(make):
    org = make.org()
    jane = make.contact(org)
    return org, jane


def _new(client, org, jane, **kw):
    body = {"name": "Website redo", "organization_id": org, "contact_id": jane, "value_cents": 1_250_000,
            "close_date": "2027-01-30", **kw}
    return client.post("/api/deals", json=body)


def test_create_takes_the_stages_probability(client, make):  # DEAL-5, DATA-3
    org, jane = _base(make)
    deal = _new(client, org, jane, stage="proposal").json()
    assert (deal["stage"], deal["probability"], deal["probability_overridden"]) == ("proposal", 50, False)
    assert deal["timeline"][0]["description"] == "Created in Proposal"


def test_hand_set_probability_kept_until_stage_changes(client, make):  # DEAL-6
    org, jane = _base(make)
    deal = _new(client, org, jane).json()
    edited = client.patch(f"/api/deals/{deal['id']}", json={"probability": 40}).json()
    assert (edited["probability"], edited["probability_overridden"]) == (40, True)
    renamed = client.patch(f"/api/deals/{deal['id']}", json={"name": "Website rebuild"}).json()
    assert renamed["probability"] == 40
    moved = client.patch(f"/api/deals/{deal['id']}", json={"stage": "qualified"}).json()
    assert (moved["probability"], moved["probability_overridden"]) == (25, False)


def test_form_stage_and_probability_together(client, make):  # spec §3 rule 1
    org, jane = _base(make)
    deal = _new(client, org, jane).json()
    edited = client.patch(f"/api/deals/{deal['id']}", json={"stage": "proposal", "probability": 60}).json()
    assert (edited["stage"], edited["probability"], edited["probability_overridden"]) == ("proposal", 60, True)


def test_organization_can_differ_from_the_contacts(client, make):  # DEAL-4
    org, jane = _base(make)
    client_org = make.org("Globex")
    deal = _new(client, client_org, jane).json()
    assert deal["organization"]["name"] == "Globex"


def test_late_flag(client, make):  # DEAL-2
    org, jane = _base(make)
    make.deal(org, jane, name="Late one", stage="proposal", close=date(2026, 12, 1))
    make.deal(org, jane, name="Won late", stage="won", close=date(2026, 12, 1))
    rows = {d["name"]: d["is_late"] for d in client.get("/api/deals").json()["items"]}
    assert rows == {"Late one": True, "Won late": False}


def test_list_shows_stage_value_probability_close(client, make):  # DEAL-1
    org, jane = _base(make)
    _new(client, org, jane)
    row = client.get("/api/deals").json()["items"][0]
    assert {"stage", "value_cents", "probability", "close_date", "organization", "contact"} <= set(row)


def test_search_and_sort(client, make):  # TBL-1, TBL-2
    org, jane = _base(make)
    for name, value in [("Alpha", 300), ("Beta", 100), ("Gamma", 200)]:
        _new(client, org, jane, name=name, value_cents=value)
    by_value = [d["name"] for d in client.get("/api/deals?sort=value&order=desc").json()["items"]]
    assert by_value == ["Alpha", "Gamma", "Beta"]
    assert [d["name"] for d in client.get("/api/deals?q=amm").json()["items"]] == ["Gamma"]
    assert client.get("/api/deals?q=jane doe").json()["total"] == 3


def test_winning_through_the_form(client, make):  # DEAL-7, DEAL-8
    org, jane = _base(make)
    deal = _new(client, org, jane).json()
    won = client.patch(f"/api/deals/{deal['id']}", json={"stage": "won"}).json()
    assert won["close_date"] == "2026-12-20"
    assert make.get(contacts, jane)["status"] == "customer"


def test_validation(client, make):  # DATA-5
    org, jane = _base(make)
    errors = client.post("/api/deals", json={"name": "", "value_cents": -5, "organization_id": org}).json()["errors"]
    assert errors["name"] == "Name is required."
    assert errors["value_cents"] == "Value can't be negative."
    assert errors["contact_id"] == "Main contact is required."
    assert errors["close_date"] == "Close date is required."
    bad_contact = _new(client, org, 999)
    assert bad_contact.status_code == 422 and "contact_id" in bad_contact.json()["errors"]


def test_close_date_typed_while_winning_is_kept(client, make):  # DEAL-7
    org, jane = _base(make)
    deal = _new(client, org, jane).json()
    won = client.patch(f"/api/deals/{deal['id']}", json={"stage": "won", "close_date": "2026-12-15"}).json()
    assert (won["stage"], won["close_date"]) == ("won", "2026-12-15")


def test_close_date_left_as_it_was_becomes_today_when_won(client, make):  # DEAL-7
    org, jane = _base(make)
    deal = _new(client, org, jane).json()
    won = client.patch(f"/api/deals/{deal['id']}", json={"stage": "won", "close_date": deal["close_date"]}).json()
    assert won["close_date"] == "2026-12-20"

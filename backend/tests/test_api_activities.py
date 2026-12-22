"""Activities through the API: ACT-1, ACT-4, ACT-7."""


def _setup(make):
    org = make.org()
    jane = make.contact(org)
    deal = make.deal(org, jane)
    return jane, deal


def test_log_on_a_contact_or_a_deal(client, make):  # ACT-1
    jane, deal = _setup(make)
    on_contact = client.post("/api/activities", json={"type": "call", "contact_id": jane, "description": "Intro call"})
    on_deal = client.post("/api/activities", json={
        "type": "email", "deal_id": deal, "description": "Sent proposal", "follow_up_date": "2026-12-23",
    })
    assert on_contact.status_code == on_deal.status_code == 201
    assert on_deal.json()["follow_up_date"] == "2026-12-23"
    assert on_deal.json()["deal_name"] == "Website redo"


def test_must_be_on_exactly_one(client, make):
    jane, deal = _setup(make)
    both = client.post("/api/activities", json={"type": "note", "contact_id": jane, "deal_id": deal, "description": "x"})
    neither = client.post("/api/activities", json={"type": "note", "description": "x"})
    assert both.status_code == neither.status_code == 422


def test_edit_and_delete(client, make):  # ACT-4
    jane, _ = _setup(make)
    made = client.post("/api/activities", json={"type": "note", "contact_id": jane, "description": "Draft"}).json()
    edited = client.patch(f"/api/activities/{made['id']}", json={"description": "Final", "type": "call"}).json()
    assert (edited["description"], edited["type"]) == ("Final", "call")
    assert client.delete(f"/api/activities/{made['id']}").status_code == 204
    assert client.get(f"/api/contacts/{jane}").json()["timeline"] == []


def test_mark_follow_up_done(client, make):  # ACT-7
    jane, _ = _setup(make)
    made = client.post("/api/activities", json={
        "type": "call", "contact_id": jane, "description": "Call back", "follow_up_date": "2026-12-21",
    }).json()
    done = client.patch(f"/api/activities/{made['id']}", json={"follow_up_done": True}).json()
    assert done["follow_up_done"] is True


def test_validation(client, make):
    jane, _ = _setup(make)
    errors = client.post("/api/activities", json={"type": "fax", "contact_id": jane, "description": ""}).json()["errors"]
    assert "type" in errors and errors["description"] == "Description is required."

"""ACT-2, ACT-3, ACT-6: timelines are newest first, deal activity shows on the main contact."""


def _setup(make):
    org = make.org()
    jane = make.contact(org)
    tom = make.contact(org, "Tom", "Reyes")
    deal = make.deal(org, jane)
    return jane, tom, deal


def test_newest_first(client, make):  # ACT-2
    jane, _, _ = _setup(make)
    old = make.activity(contact_id=jane, days_ago=5, description="Old")
    new = make.activity(contact_id=jane, days_ago=1, description="New")
    timeline = client.get(f"/api/contacts/{jane}").json()["timeline"]
    assert [a["id"] for a in timeline] == [new, old]


def test_deal_activity_shows_on_the_main_contact(client, make):  # ACT-3
    jane, _, deal = _setup(make)
    on_deal = make.activity(deal_id=deal, description="Sent the proposal.")
    timeline = client.get(f"/api/contacts/{jane}").json()["timeline"]
    assert [(a["id"], a["deal_name"]) for a in timeline] == [(on_deal, "Website redo")]


def test_deal_activity_moves_with_a_new_main_contact(client, make):  # ACT-3
    jane, tom, deal = _setup(make)
    make.activity(deal_id=deal)
    client.patch(f"/api/deals/{deal}", json={"contact_id": tom})
    assert client.get(f"/api/contacts/{jane}").json()["timeline"] == []
    assert len(client.get(f"/api/contacts/{tom}").json()["timeline"]) == 1


def test_stage_changes_cannot_be_edited_or_deleted(client, make):  # ACT-6
    _, _, deal = _setup(make)
    client.post(f"/api/deals/{deal}/move", json={"stage": "qualified"})
    entry = client.get(f"/api/deals/{deal}").json()["timeline"][0]
    assert entry["type"] == "stage_change" and entry["editable"] is False
    assert client.patch(f"/api/activities/{entry['id']}", json={"description": "x"}).status_code == 409
    assert client.delete(f"/api/activities/{entry['id']}").status_code == 409

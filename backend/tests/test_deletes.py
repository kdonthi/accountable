"""DEL-1 to DEL-7: what deleting does to linked records, and the preview the dialog shows."""

from accountable.db import activities, contacts, deals, organizations

from .conftest import TODAY


def _org_with_people(make):
    org = make.org("Northwind Traders")
    a = make.contact(org, "Alex", "Turner")
    b = make.contact(org, "Kim", "Nguyen")
    open_1 = make.deal(org, a, name="Ops tool", stage="proposal", value=4_000_000)
    open_2 = make.deal(org, b, name="Store Wi-Fi", stage="new", value=2_300_000)
    won = make.deal(org, a, name="Audit", stage="won", value=900_000, close=TODAY.replace(day=1))
    return org, (a, b), (open_1, open_2, won)


def test_ghosting_keeps_contacts_and_deals(client, make):  # DEL-2
    org, people, all_deals = _org_with_people(make)
    response = client.delete(f"/api/organizations/{org}?open_deals=keep")
    assert response.status_code == 204
    assert make.get(organizations, org)["deleted_at"] is not None
    assert len(make.all(contacts, contacts.c.organization_id == org)) == 2
    assert len(make.all(deals, deals.c.organization_id == org)) == 3


def test_ghosting_with_open_deals_needs_a_choice(client, make):  # DEL-7
    org, _, _ = _org_with_people(make)
    response = client.delete(f"/api/organizations/{org}")
    assert response.status_code == 422
    assert "open_deals" in response.json()["errors"]
    assert make.get(organizations, org)["deleted_at"] is None


def test_ghosting_without_open_deals_needs_no_choice(client, make):  # DEL-7
    org = make.org("Quiet Co")
    assert client.delete(f"/api/organizations/{org}").status_code == 204


def test_marking_open_deals_lost(client, make):  # DEL-7
    org, _, (open_1, open_2, won) = _org_with_people(make)
    assert client.delete(f"/api/organizations/{org}?open_deals=lost").status_code == 204
    for deal in (open_1, open_2):
        row = make.get(deals, deal)
        assert (row["stage"], row["probability"], row["close_date"]) == ("lost", 0, TODAY)
        entries = make.all(activities, activities.c.deal_id == deal)
        assert [e["to_stage"] for e in entries] == ["lost"]
    assert make.get(deals, won)["stage"] == "won"


def test_keeping_open_deals_open(client, make):  # DEL-7
    org, _, (open_1, open_2, _) = _org_with_people(make)
    client.delete(f"/api/organizations/{org}?open_deals=keep")
    assert {make.get(deals, d)["stage"] for d in (open_1, open_2)} == {"proposal", "new"}


def test_won_deals_of_a_ghost_still_count(client, make):  # DEL-7
    org, _, _ = _org_with_people(make)
    before = client.get("/api/dashboard?months=12").json()["revenue_won_cents"]
    client.delete(f"/api/organizations/{org}?open_deals=lost")
    assert client.get("/api/dashboard?months=12").json()["revenue_won_cents"] == before == 900_000


def test_contact_on_a_deal_cannot_be_deleted(client, make):  # DEL-3
    org = make.org()
    jane = make.contact(org)
    make.deal(org, jane, name="Website redo")
    make.deal(org, jane, name="Training")
    response = client.delete(f"/api/contacts/{jane}")
    assert response.status_code == 409
    body = response.json()
    assert body["message"] == "Jane Doe is the main contact on 2 deals. Change their main contact first."
    assert [d["name"] for d in body["deals"]] == ["Training", "Website redo"]
    assert make.get(contacts, jane) is not None


def test_deleting_a_contact_takes_their_activities(client, make):  # DEL-4
    org = make.org()
    jane = make.contact(org)
    other = make.contact(org, "Tom")
    make.activity(contact_id=jane)
    make.activity(contact_id=jane, follow_up_date=TODAY)
    kept = make.activity(contact_id=other)
    assert client.delete(f"/api/contacts/{jane}").status_code == 204
    assert make.get(contacts, jane) is None
    assert [a["id"] for a in make.all(activities)] == [kept]


def test_deleting_a_deal_takes_its_activities(client, make):  # DEL-5
    org = make.org()
    jane = make.contact(org)
    deal = make.deal(org, jane)
    keep = make.activity(contact_id=jane)
    make.activity(deal_id=deal)
    make.activity(deal_id=deal, type="stage_change", from_stage="new", to_stage="qualified")
    assert client.delete(f"/api/deals/{deal}").status_code == 204
    assert make.get(deals, deal) is None
    assert [a["id"] for a in make.all(activities)] == [keep]


def test_deleting_an_activity_takes_only_it(client, make):  # DEL-6
    org = make.org()
    jane = make.contact(org)
    first = make.activity(contact_id=jane)
    second = make.activity(contact_id=jane)
    assert client.delete(f"/api/activities/{first}").status_code == 204
    assert [a["id"] for a in make.all(activities)] == [second]


def test_previews_match_what_deleting_does(client, make):  # DEL-1
    org, (alex, _), (open_1, _, _) = _org_with_people(make)
    make.activity(deal_id=open_1)
    make.activity(deal_id=open_1, type="stage_change", from_stage="new", to_stage="proposal")
    make.activity(contact_id=alex)
    assert client.get(f"/api/delete-preview/organization/{org}").json() == {
        "kind": "organization", "name": "Northwind Traders", "contacts": 2, "deals": 3,
        "open_deals": 2, "open_value_cents": 6_300_000,
    }
    contact = client.get(f"/api/delete-preview/contact/{alex}").json()
    assert contact["activities"] == 1
    assert [d["name"] for d in contact["blocking_deals"]] == ["Audit", "Ops tool"]
    assert client.get(f"/api/delete-preview/deal/{open_1}").json()["activities"] == 1

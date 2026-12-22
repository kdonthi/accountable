"""CON-3: a contact who changes organization, and their open deals."""

from accountable.db import deals


def _setup(make):
    acme = make.org("Acme Ltd")
    globex = make.org("Globex")
    other = make.org("Kestrel Software")
    jane = make.contact(acme)
    open_1 = make.deal(acme, jane, name="Website redo", stage="proposal")
    open_2 = make.deal(acme, jane, name="Training", stage="new")
    won = make.deal(acme, jane, name="Audit", stage="won")
    consulting = make.deal(other, jane, name="Consulting days", stage="qualified")
    return acme, globex, jane, (open_1, open_2), won, consulting


def _orgs(make, ids):
    return [make.get(deals, i)["organization_id"] for i in ids]


def test_lists_the_deals_that_would_stay_behind(client, make):
    acme, _, jane, (open_1, open_2), _, _ = _setup(make)
    found = client.get(f"/api/contacts/{jane}/open-deals-with/{acme}").json()
    assert sorted(d["id"] for d in found) == sorted([open_1, open_2])


def test_move_moves_only_open_deals_with_the_old_organization(client, make):
    acme, globex, jane, open_ids, won, consulting = _setup(make)
    response = client.patch(f"/api/contacts/{jane}", json={"organization_id": globex, "move_open_deals": True})
    assert response.status_code == 200
    assert _orgs(make, open_ids) == [globex, globex]
    assert _orgs(make, [won]) == [acme]
    assert make.get(deals, consulting)["organization_id"] != globex
    assert make.get(deals, open_ids[0])["stage"] == "proposal"


def test_keep_moves_nothing(client, make):
    acme, globex, jane, open_ids, _, _ = _setup(make)
    client.patch(f"/api/contacts/{jane}", json={"organization_id": globex, "move_open_deals": False})
    assert _orgs(make, open_ids) == [acme, acme]


def test_missing_choice_is_refused_and_nothing_changes(client, make):
    acme, globex, jane, open_ids, _, _ = _setup(make)
    response = client.patch(f"/api/contacts/{jane}", json={"organization_id": globex})
    assert response.status_code == 422
    assert "move_open_deals" in response.json()["errors"]
    assert client.get(f"/api/contacts/{jane}").json()["organization"]["id"] == acme


def test_no_question_when_there_are_no_such_deals(client, make):
    acme = make.org("Acme Ltd")
    globex = make.org("Globex")
    tom = make.contact(acme, "Tom")
    response = client.patch(f"/api/contacts/{tom}", json={"organization_id": globex})
    assert response.status_code == 200
    assert response.json()["organization"]["id"] == globex

"""ORG-1, ORG-3, ORG-4: ghosts are hidden from the list and pickers, and shown as deleted elsewhere."""


def _ghost(client, make):
    live = make.org("Acme Ltd")
    ghost = make.org("Northwind Traders")
    alex = make.contact(ghost, "Alex", "Turner")
    make.deal(ghost, alex, name="Ops tool", stage="lost")
    client.delete(f"/api/organizations/{ghost}")
    return live, ghost, alex


def test_ghosts_leave_the_organizations_list(client, make):  # ORG-1
    _ghost(client, make)
    names = [o["name"] for o in client.get("/api/organizations").json()["items"]]
    assert names == ["Acme Ltd"]


def test_ghosts_show_as_deleted_on_contacts_and_deals(client, make):  # ORG-3
    _, ghost, alex = _ghost(client, make)
    contact = client.get(f"/api/contacts/{alex}").json()
    assert contact["organization"] == {"id": ghost, "name": "Northwind Traders", "deleted": True}
    deal = client.get("/api/deals").json()["items"][0]
    assert deal["organization"]["deleted"] is True
    assert client.get(f"/api/organizations/{ghost}").json()["deleted"] is True


def test_a_ghost_cannot_be_chosen(client, make):  # ORG-4
    live, ghost, alex = _ghost(client, make)
    response = client.post("/api/contacts", json={"first_name": "New", "organization_id": ghost})
    assert response.status_code == 422
    assert "deleted" in response.json()["errors"]["organization_id"]
    response = client.post("/api/deals", json={
        "name": "X", "organization_id": ghost, "contact_id": alex, "value_cents": 100, "close_date": "2027-01-01",
    })
    assert response.status_code == 422


def test_a_contact_at_a_ghost_can_still_be_edited(client, make):  # C8
    _, ghost, alex = _ghost(client, make)
    response = client.patch(f"/api/contacts/{alex}", json={"job_title": "Owner"})
    assert response.status_code == 200
    assert response.json()["organization"]["id"] == ghost


def test_a_new_organization_may_reuse_a_ghosts_name(client, make):  # C8
    _ghost(client, make)
    assert client.post("/api/organizations", json={"name": "Northwind Traders"}).status_code == 201

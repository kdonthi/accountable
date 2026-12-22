"""TBL-1 to TBL-6 and DATA-1, DATA-5 for organizations."""


def _many(client):
    for name, industry in [("Acme Ltd", "Manufacturing"), ("Globex", "Energy"), ("Initech", "Software"),
                           ("Brightwater Foods", "Food and drink"), ("Kestrel Software", "Software")]:
        client.post("/api/organizations", json={"name": name, "industry": industry})


def test_create_read_edit(client):  # TBL-4, TBL-5, DATA-1
    created = client.post("/api/organizations", json={"name": "Acme Ltd", "website": "acme.example.com"})
    assert created.status_code == 201
    org = created.json()
    assert org["website"] == "https://acme.example.com"
    edited = client.patch(f"/api/organizations/{org['id']}", json={"notes": "Big account"}).json()
    assert edited["notes"] == "Big account" and edited["name"] == "Acme Ltd"


def test_search_finds_by_name_or_industry(client):  # TBL-1
    _many(client)
    names = [o["name"] for o in client.get("/api/organizations?q=soft").json()["items"]]
    assert names == ["Initech", "Kestrel Software"]
    assert client.get("/api/organizations?q=%25").json()["total"] == 0


def test_sort_both_ways(client):  # TBL-2
    _many(client)
    up = [o["name"] for o in client.get("/api/organizations?sort=name").json()["items"]]
    down = [o["name"] for o in client.get("/api/organizations?sort=name&order=desc").json()["items"]]
    assert up == sorted(up, key=str.lower) and down == list(reversed(up))
    assert client.get("/api/organizations?sort=colour").status_code == 422


def test_paging(client):  # TBL-3
    _many(client)
    page = client.get("/api/organizations?page=2&page_size=2").json()
    assert page["total"] == 5 and page["page"] == 2 and len(page["items"]) == 2


def test_record_page_has_contacts_and_deals(client, make):  # ORG-2
    org = make.org()
    jane = make.contact(org)
    make.deal(org, jane)
    page = client.get(f"/api/organizations/{org}").json()
    assert [c["name"] for c in page["contacts"]] == ["Jane Doe"]
    assert [d["name"] for d in page["deals"]] == ["Website redo"]


def test_list_counts(client, make):
    org = make.org()
    jane = make.contact(org)
    make.deal(org, jane, value=500_000)
    make.deal(org, jane, stage="won", value=900_000)
    row = client.get("/api/organizations").json()["items"][0]
    assert (row["contact_count"], row["open_deal_count"], row["open_value_cents"]) == (1, 1, 500_000)


def test_validation_messages(client):  # DATA-5
    response = client.post("/api/organizations", json={"name": " ", "website": "not a site"})
    assert response.status_code == 422
    errors = response.json()["errors"]
    assert errors["name"] == "Name is required."
    assert "web address" in errors["website"]
    assert client.get("/api/organizations").json()["total"] == 0


def test_missing_record(client):
    assert client.get("/api/organizations/999").status_code == 404

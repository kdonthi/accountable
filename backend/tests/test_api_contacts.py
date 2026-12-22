"""Contacts through the API: CON-1, CON-2, TBL, DATA-2, DATA-5."""


def test_create_and_read(client, make):  # DATA-2, CON-2
    org = make.org()
    created = client.post("/api/contacts", json={"first_name": "Jane", "last_name": "Doe", "organization_id": org})
    assert created.status_code == 201
    body = created.json()
    assert body["name"] == "Jane Doe" and body["status"] == "lead"
    assert body["organization"]["name"] == "Acme Ltd"
    assert body["deals"] == [] and body["timeline"] == []


def test_filter_by_status(client, make):  # CON-1
    org = make.org()
    make.contact(org, "Lea", status="lead")
    make.contact(org, "Quinn", status="qualified")
    make.contact(org, "Cara", status="customer")
    names = [c["first_name"] for c in client.get("/api/contacts?status=customer").json()["items"]]
    assert names == ["Cara"]
    assert client.get("/api/contacts").json()["total"] == 3
    assert client.get("/api/contacts?status=friend").status_code == 422


def test_search_by_name_email_or_organization(client, make):  # TBL-1
    acme = make.org()
    globex = make.org("Globex")
    make.contact(acme, "Jane", "Doe", email="jane@acme.example.com")
    make.contact(globex, "Ann", "Wu")
    assert [c["name"] for c in client.get("/api/contacts?q=jane doe").json()["items"]] == ["Jane Doe"]
    assert [c["name"] for c in client.get("/api/contacts?q=acme.example").json()["items"]] == ["Jane Doe"]
    assert [c["name"] for c in client.get("/api/contacts?q=globex").json()["items"]] == ["Ann Wu"]


def test_sort_by_organization(client, make):  # TBL-2
    make.contact(make.org("Zed"), "Ann")
    make.contact(make.org("Alpha"), "Bob")
    names = [c["first_name"] for c in client.get("/api/contacts?sort=organization").json()["items"]]
    assert names == ["Bob", "Ann"]


def test_validation(client, make):  # DATA-5
    org = make.org()
    response = client.post("/api/contacts", json={"first_name": "", "email": "nope", "organization_id": org})
    errors = response.json()["errors"]
    assert response.status_code == 422
    assert errors["first_name"] == "First name is required."
    assert "email address" in errors["email"]
    missing = client.post("/api/contacts", json={"first_name": "Jane"}).json()["errors"]
    assert missing["organization_id"] == "Organization is required."


def test_edit(client, make):  # TBL-5
    jane = make.contact(make.org())
    assert client.patch(f"/api/contacts/{jane}", json={"status": "qualified"}).json()["status"] == "qualified"

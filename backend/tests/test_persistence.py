"""RUN-4: what one app instance saves, a new one reads from the same file."""

from fastapi.testclient import TestClient

from accountable.api import build_app
from accountable.db import dispose_engines


def test_data_survives_a_restart():
    first = TestClient(build_app())
    org = first.post("/api/organizations", json={"name": "Acme Ltd"}).json()
    dispose_engines()
    second = TestClient(build_app())
    assert second.get(f"/api/organizations/{org['id']}").json()["name"] == "Acme Ltd"

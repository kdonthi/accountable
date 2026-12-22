"""Security: the API only answers requests addressed to this computer (DNS rebinding)."""

from fastapi.testclient import TestClient

from accountable.api import build_app


def test_requests_for_other_host_names_are_refused():
    app = build_app()
    assert TestClient(app, base_url="http://evil.example:8000").get("/api/contacts").status_code == 400
    assert TestClient(app, base_url="http://localhost:8000").get("/api/contacts").status_code == 200
    assert TestClient(app, base_url="http://127.0.0.1:8000").get("/api/contacts").status_code == 200

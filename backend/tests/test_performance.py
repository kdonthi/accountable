"""RUN-7: a few hundred of each record stays quick (each request under 300 ms)."""

import time
from datetime import date, datetime

from accountable.db import activities, contacts, deals, organizations
from accountable.stages import STAGES, USUAL_PROBABILITY


def test_lists_pipeline_and_dashboard_stay_fast(engine, client):
    with engine.begin() as c:
        c.execute(organizations.insert(), [{"name": f"Org {i}", "industry": "Retail"} for i in range(500)])
        c.execute(contacts.insert(), [
            {"first_name": f"Person{i}", "last_name": "Test", "organization_id": i % 500 + 1} for i in range(500)
        ])
        c.execute(deals.insert(), [
            {"name": f"Deal {i}", "organization_id": i % 500 + 1, "contact_id": i % 500 + 1,
             "stage": STAGES[i % 6], "value_cents": 100_000 + i, "probability": USUAL_PROBABILITY[STAGES[i % 6]],
             "close_date": date(2026, 1 + i % 12, 1 + i % 28), "position": float(i)} for i in range(500)
        ])
        c.execute(activities.insert(), [
            {"type": "note", "deal_id": i % 500 + 1, "description": "n", "occurred_at": datetime(2026, 12, 1)}
            for i in range(1000)
        ])
    for url in ["/api/organizations?sort=open_value", "/api/contacts?q=person", "/api/deals?sort=stage",
                "/api/pipeline", "/api/dashboard"]:
        client.get(url)  # warm up
        started = time.perf_counter()
        response = client.get(url)
        took = time.perf_counter() - started
        assert response.status_code == 200
        assert took < 0.3, f"{url} took {took:.3f}s"

"""DASH-2 to DASH-9: every dashboard figure against numbers worked out by hand.

Today is 2026-12-20. The data set, and what the dashboard should say about it:

  deal  stage        value     prob  close       notes
  A1    won          $10,000   100   2026-12-05  won in Dec
  A2    won          $20,000   100   2026-11-10  won in Nov
  A3    won          $5,000    100   2026-08-01  won in Aug (inside 12 months, outside 3)
  L1    lost         $7,000      0   2026-10-15  lost in Oct, after reaching Proposal
  N1    new          $10,000    10   2027-01-10  expected $1,000
  N2    new          $5,000     10   2027-03-01  expected $500
  Q1    qualified    $20,000    25   2026-12-01  late; expected $5,000
  P1    proposal     $40,000    50   2027-02-01  expected $20,000
  G1    negotiation  $40,000    80   2027-01-05  probability set by hand; expected $32,000
  G2    negotiation  $10,000    75   2026-12-19  late; expected $7,500

  open value         10+5+20+40+40+10        = $125,000
  expected revenue   1,000+500+5,000+20,000+32,000+7,500 = $66,000
  late deals         Q1, G2                  = 2
  3 months           Oct, Nov, Dec: won $30,000 (2 deals), lost 1 in Oct
  12 months          won $35,000 (3 deals)
  funnel (all deals, skipped stages count as passed)
    New          every deal                          = $167,000
    Qualified    A1 A2 A3 L1 Q1 P1 G1 G2             = $152,000
    Proposal     A1 A2 A3 L1 P1 G1 G2                = $132,000
    Negotiation  A1 A2 A3 G1 G2                      = $85,000
    Won          A1 A2 A3                            = $35,000
"""

from datetime import date

import pytest

from accountable.db import activities

DOLLARS = 100


@pytest.fixture
def data(make):
    org = make.org()
    jane = make.contact(org)
    ids = {}
    rows = [
        ("A1", "won", 10_000, None, date(2026, 12, 5)),
        ("A2", "won", 20_000, None, date(2026, 11, 10)),
        ("A3", "won", 5_000, None, date(2026, 8, 1)),
        ("L1", "lost", 7_000, None, date(2026, 10, 15)),
        ("N1", "new", 10_000, None, date(2027, 1, 10)),
        ("N2", "new", 5_000, None, date(2027, 3, 1)),
        ("Q1", "qualified", 20_000, None, date(2026, 12, 1)),
        ("P1", "proposal", 40_000, None, date(2027, 2, 1)),
        ("G1", "negotiation", 40_000, 80, date(2027, 1, 5)),
        ("G2", "negotiation", 10_000, None, date(2026, 12, 19)),
    ]
    for name, stage, value, prob, close in rows:
        ids[name] = make.deal(org, jane, name=name, stage=stage, value=value * DOLLARS, probability=prob, close=close)
    make.activity(deal_id=ids["L1"], type="stage_change", from_stage="new", to_stage="proposal", days_ago=90)
    make.activity(deal_id=ids["L1"], type="stage_change", from_stage="proposal", to_stage="lost", days_ago=66)
    make.activity(contact_id=jane, description="Call back", follow_up_date=date(2026, 12, 17), days_ago=10)
    make.activity(contact_id=jane, description="Send quote", follow_up_date=date(2026, 12, 22), days_ago=1)
    make.activity(contact_id=jane, description="Done one", follow_up_date=date(2026, 12, 10), follow_up_done=True, days_ago=20)
    return ids, jane


def test_headline_figures(client, data):  # DASH-4
    d = client.get("/api/dashboard?months=12").json()
    assert d["open_value_cents"] == 125_000 * DOLLARS
    assert d["expected_cents"] == 66_000 * DOLLARS
    assert d["late_count"] == 2
    assert d["open_deal_count"] == 6


def test_twelve_months(client, data):  # DASH-2, DASH-3
    d = client.get("/api/dashboard?months=12").json()
    assert d["revenue_won_cents"] == 35_000 * DOLLARS
    assert d["deals_won"] == 3
    assert [m["month"] for m in d["monthly"]][0] == "2026-01"
    assert [m["month"] for m in d["monthly"]][-1] == "2026-12"
    by_month = {m["month"]: m for m in d["monthly"]}
    assert by_month["2026-08"]["revenue_won_cents"] == 5_000 * DOLLARS


def test_three_months(client, data):  # DASH-2, DASH-3
    d = client.get("/api/dashboard?months=3").json()
    assert [m["month"] for m in d["monthly"]] == ["2026-10", "2026-11", "2026-12"]
    assert [m["revenue_won_cents"] for m in d["monthly"]] == [0, 20_000 * DOLLARS, 10_000 * DOLLARS]
    assert [m["deals_won"] for m in d["monthly"]] == [0, 1, 1]
    assert [m["deals_lost"] for m in d["monthly"]] == [1, 0, 0]
    assert d["revenue_won_cents"] == 30_000 * DOLLARS


def test_six_months_is_accepted_and_others_are_not(client, data):  # DASH-2
    assert len(client.get("/api/dashboard?months=6").json()["monthly"]) == 6
    assert client.get("/api/dashboard?months=5").status_code == 422


def test_open_pipeline_by_stage(client, data):  # DASH-4
    d = client.get("/api/dashboard").json()
    assert [(s["stage"], s["count"], s["value_cents"] // DOLLARS, s["expected_cents"] // DOLLARS) for s in d["open_by_stage"]] == [
        ("new", 2, 15_000, 1_500),
        ("qualified", 1, 20_000, 5_000),
        ("proposal", 1, 40_000, 20_000),
        ("negotiation", 2, 50_000, 39_500),
    ]


def test_funnel(client, data):  # DASH-5
    d = client.get("/api/dashboard").json()
    assert [(f["stage"], f["value_cents"] // DOLLARS) for f in d["funnel"]] == [
        ("new", 167_000),
        ("qualified", 152_000),
        ("proposal", 132_000),
        ("negotiation", 85_000),
        ("won", 35_000),
    ]


def test_follow_ups_overdue_first(client, data):  # DASH-7
    follow_ups = client.get("/api/dashboard").json()["follow_ups"]
    assert [(f["description"], f["overdue"], f["days"]) for f in follow_ups] == [
        ("Call back", True, -3),
        ("Send quote", False, 2),
    ]


def test_recent_activity_includes_stage_changes(client, data):  # DASH-6
    recent = client.get("/api/dashboard").json()["recent_activity"]
    assert recent[0]["description"] == "Send quote"
    assert any(a["type"] == "stage_change" for a in recent)
    assert all("organization_name" in a for a in recent)


def test_figures_change_after_a_win_and_a_follow_up(client, data, make):  # DASH-9
    ids, jane = data
    client.post(f"/api/deals/{ids['P1']}/move", json={"stage": "won"})
    d = client.get("/api/dashboard?months=3").json()
    assert d["revenue_won_cents"] == 70_000 * DOLLARS
    assert d["open_value_cents"] == 85_000 * DOLLARS
    new = client.post("/api/activities", json={
        "type": "call", "contact_id": jane, "description": "Check in", "follow_up_date": "2026-12-28",
    }).json()
    assert len(client.get("/api/dashboard").json()["follow_ups"]) == 3
    client.patch(f"/api/activities/{new['id']}", json={"follow_up_done": True})
    assert len(client.get("/api/dashboard").json()["follow_ups"]) == 2
    assert make.get(activities, new["id"])["follow_up_done"] is True

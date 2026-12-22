"""PIPE-1, PIPE-2, PIPE-3, PIPE-6: the board and moving cards."""

from accountable.stages import STAGES


def _board(make):
    org = make.org()
    jane = make.contact(org)
    a = make.deal(org, jane, name="A", stage="new", value=1_000_000, position=1)
    b = make.deal(org, jane, name="B", stage="new", value=2_000_000, position=2)
    c = make.deal(org, jane, name="C", stage="proposal", value=4_000_000, position=1)
    w = make.deal(org, jane, name="W", stage="won", value=9_000_000, position=1)
    return a, b, c, w


def _names(board, stage):
    return [d["name"] for col in board["columns"] if col["stage"] == stage for d in col["deals"]]


def test_columns_in_stage_and_position_order(client, make):  # PIPE-1
    _board(make)
    board = client.get("/api/pipeline").json()
    assert [c["stage"] for c in board["columns"]] == list(STAGES)
    assert _names(board, "new") == ["A", "B"]


def test_totals(client, make):  # PIPE-6
    _board(make)
    board = client.get("/api/pipeline").json()
    new = board["columns"][0]
    assert (new["count"], new["value_cents"], new["expected_cents"]) == (2, 3_000_000, 300_000)
    assert board["open_value_cents"] == 7_000_000
    assert board["expected_cents"] == 300_000 + 2_000_000


def test_move_to_another_column_changes_stage_and_place(client, make):  # PIPE-2, PIPE-3
    a, b, c, w = _board(make)
    moved = client.post(f"/api/deals/{b}/move", json={"stage": "proposal", "before_id": None, "after_id": c}).json()
    assert (moved["stage"], moved["probability"]) == ("proposal", 50)
    board = client.get("/api/pipeline").json()
    assert _names(board, "proposal") == ["B", "C"]
    assert _names(board, "new") == ["A"]
    assert board["expected_cents"] == 100_000 + 3_000_000


def test_move_within_a_column(client, make):  # PIPE-3
    a, b, c, w = _board(make)
    client.post(f"/api/deals/{a}/move", json={"stage": "new", "before_id": b})
    assert _names(client.get("/api/pipeline").json(), "new") == ["B", "A"]
    timeline = client.get(f"/api/deals/{a}").json()["timeline"]
    assert timeline == []


def test_new_deal_goes_to_the_top_of_its_column(client, make):  # PIPE-4
    a, b, c, w = _board(make)
    org_id = client.get("/api/organizations").json()["items"][0]["id"]
    jane_id = client.get("/api/contacts").json()["items"][0]["id"]
    client.post("/api/deals", json={"name": "Fresh", "organization_id": org_id, "contact_id": jane_id,
                                    "stage": "new", "value_cents": 100, "close_date": "2027-01-01"})
    assert _names(client.get("/api/pipeline").json(), "new") == ["Fresh", "A", "B"]

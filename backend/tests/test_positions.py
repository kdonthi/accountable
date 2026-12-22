"""PIPE-3: a card dropped anywhere in a column stays exactly there."""

from accountable.db import deals
from accountable.rules import column_ids, place_between


def _column(make, n=3):
    org = make.org()
    person = make.contact(org)
    return [make.deal(org, person, name=f"D{i}", stage="proposal", position=float(i)) for i in range(1, n + 1)]


def test_drop_at_the_top(make, conn):
    a, b, c = _column(make)
    place_between(conn, c, "proposal", None, a)
    assert column_ids(conn, "proposal") == [c, a, b]


def test_drop_in_the_middle(make, conn):
    a, b, c = _column(make)
    place_between(conn, a, "proposal", b, c)
    assert column_ids(conn, "proposal") == [b, a, c]


def test_drop_at_the_bottom(make, conn):
    a, b, c = _column(make)
    place_between(conn, a, "proposal", c, None)
    assert column_ids(conn, "proposal") == [b, c, a]


def test_drop_into_an_empty_column(make, conn):
    a, b, c = _column(make)
    conn.execute(deals.update().where(deals.c.id == b).values(stage="won"))
    place_between(conn, b, "won", None, None)
    assert column_ids(conn, "won") == [b]


def test_sixty_drops_in_the_same_gap_stay_in_order(make, conn):
    """Halving the gap each time runs out of room; the column is renumbered and stays in order."""
    a, b, c = _column(make)
    org = make.org("Other")
    person = make.contact(org)
    movers = [make.deal(org, person, name=f"M{i}", stage="proposal", position=1000.0 + i) for i in range(60)]
    above = a
    for mover in movers:
        place_between(conn, mover, "proposal", above, b)
        above = mover
    assert column_ids(conn, "proposal") == [a, *movers, b, c]

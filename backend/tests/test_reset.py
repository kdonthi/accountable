"""RUN-3, RUN-5: first start loads sample data; reset asks, backs up, and starts again."""

from accountable import config, reset
from accountable.db import deals, get_engine, organizations


def _count(table):
    with get_engine().connect() as c:
        return len(c.execute(table.select()).all())


def test_answering_no_changes_nothing(make):
    make.org("My real customer")
    assert reset.main([], ask=lambda _q: "n") == 1
    assert _count(organizations) == 1
    assert not config.BACKUP_DIR.exists()


def test_answering_yes_backs_up_then_loads_sample_data(make, isolated_database):
    make.org("My real customer")
    assert reset.main([], ask=lambda _q: "y") == 0
    backups = list(config.BACKUP_DIR.glob("accountable-*.db"))
    assert len(backups) == 1
    import sqlite3

    with sqlite3.connect(backups[0]) as old:
        assert old.execute("select name from organizations").fetchall() == [("My real customer",)]
    assert _count(deals) == 45


def test_yes_flag_skips_the_question(make):
    asked = []
    assert reset.main(["--yes"], ask=lambda q: asked.append(q) or "n") == 0
    assert asked == []
    assert _count(deals) == 45


def test_first_start_loads_sample_data(isolated_database):  # RUN-3
    isolated_database.unlink()
    from accountable.db import dispose_engines

    dispose_engines()
    assert reset.load_sample_data_if_new() is True
    assert _count(deals) == 45
    assert reset.load_sample_data_if_new() is False

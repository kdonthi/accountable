"""QA-1: the tests use a database of their own, so running them never changes real data."""

from accountable import config


def test_tests_never_use_the_real_database(isolated_database):
    assert config.db_path() == isolated_database
    assert config.db_path() != config.REAL_DB.resolve()
    assert not str(config.db_path()).endswith("data/accountable.db")

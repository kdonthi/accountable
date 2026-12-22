"""Settings read from the environment, and the app's idea of "today" and "now".

ACCOUNTABLE_DB     path of the SQLite database (default: data/accountable.db)
ACCOUNTABLE_TODAY  fixes today's date, as YYYY-MM-DD (tests use this)
ACCOUNTABLE_TEST   "1" turns on test-only endpoints (end-to-end tests only)
"""

import os
from datetime import date, datetime, time, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "data"
REAL_DB = DATA_DIR / "accountable.db"
BACKUP_DIR = DATA_DIR / "backups"


def db_path() -> Path:
    value = os.environ.get("ACCOUNTABLE_DB")
    return Path(value).resolve() if value else REAL_DB


def test_mode() -> bool:
    return os.environ.get("ACCOUNTABLE_TEST") == "1"


def today() -> date:
    fixed = os.environ.get("ACCOUNTABLE_TODAY")
    return date.fromisoformat(fixed) if fixed else date.today()


def now() -> datetime:
    """The current moment in UTC, without tzinfo (how timestamps are stored)."""
    if os.environ.get("ACCOUNTABLE_TODAY"):
        return datetime.combine(today(), time(12, 0))
    return datetime.now(timezone.utc).replace(tzinfo=None)

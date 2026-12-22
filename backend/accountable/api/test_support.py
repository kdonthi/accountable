"""Test-only endpoints, registered only when ACCOUNTABLE_TEST=1 (end-to-end tests)."""

from fastapi import APIRouter

from .. import config
from ..reset import fresh_database

router = APIRouter(tags=["tests"])


@router.post("/test/reset", status_code=204)
def reset_to_sample_data():
    if config.db_path() == config.REAL_DB.resolve():
        raise RuntimeError("Refusing to reset the real database from a test.")
    fresh_database()

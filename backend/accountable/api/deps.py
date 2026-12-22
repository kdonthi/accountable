"""Shared pieces for the routes: a database transaction per request, and paging parameters."""

from collections.abc import Iterator

from fastapi import Query
from sqlalchemy import Connection

from ..db import get_engine
from ..repo.common import Page


def transaction() -> Iterator[Connection]:
    """One transaction per request: everything a request changes is saved together, or not at all."""
    with get_engine().begin() as conn:
        yield conn


def page_params(
    q: str = "",
    sort: str = "",
    order: str = Query("asc", pattern="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=1000),
) -> Page:
    return Page(q=q.strip(), sort=sort, order=order, page=page, page_size=page_size)

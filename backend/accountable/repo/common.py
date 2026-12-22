"""Pieces shared by the repository modules: paging, sorting and how records look in JSON."""

from dataclasses import dataclass

from sqlalchemy import Select, and_, func, select
from sqlalchemy.sql import ColumnElement

from .. import config
from ..db import contacts, deals, organizations
from ..errors import FieldErrors
from ..stages import OPEN_STAGES

MAX_PAGE_SIZE = 1000


@dataclass
class Page:
    q: str = ""
    sort: str = ""
    order: str = "asc"
    page: int = 1
    page_size: int = 25


def paginate(conn, query: Select, sort_columns: dict[str, ColumnElement], default_sort: str, page: Page):
    """Apply sort and paging to a query, and return {items, total, page, page_size}."""
    if page.sort and page.sort not in sort_columns:
        raise FieldErrors({"sort": f"You can't sort by {page.sort}."})
    column = sort_columns[page.sort or default_sort]
    ordered = column.desc() if page.order == "desc" else column.asc()
    size = max(1, min(page.page_size, MAX_PAGE_SIZE))
    number = max(1, page.page)
    total = conn.execute(select(func.count()).select_from(query.order_by(None).subquery())).scalar()
    rows = conn.execute(
        query.order_by(ordered, query.selected_columns.id.asc()).limit(size).offset((number - 1) * size)
    ).mappings()
    return {"items": [dict(r) for r in rows], "total": total, "page": number, "page_size": size}


def like(text: str) -> str:
    escaped = text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def org_ref(row, prefix="org_") -> dict:
    return {
        "id": row[f"{prefix}id"],
        "name": row[f"{prefix}name"],
        "deleted": row[f"{prefix}deleted_at"] is not None,
    }


def contact_name(first: str, last: str) -> str:
    return f"{first} {last}".strip()


def deal_columns():
    """The columns every deal listing shows, with its organization and main contact."""
    late = and_(deals.c.stage.in_(OPEN_STAGES), deals.c.close_date < config.today())
    return [
        deals.c.id,
        deals.c.name,
        deals.c.stage,
        deals.c.value_cents,
        deals.c.probability,
        deals.c.probability_overridden,
        deals.c.close_date,
        deals.c.position,
        deals.c.organization_id,
        deals.c.contact_id,
        organizations.c.id.label("org_id"),
        organizations.c.name.label("org_name"),
        organizations.c.deleted_at.label("org_deleted_at"),
        contacts.c.first_name.label("contact_first_name"),
        contacts.c.last_name.label("contact_last_name"),
        late.label("is_late"),
    ]


def deal_select() -> Select:
    return select(*deal_columns()).select_from(
        deals.join(organizations, organizations.c.id == deals.c.organization_id).join(
            contacts, contacts.c.id == deals.c.contact_id
        )
    )


def deal_json(row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "stage": row["stage"],
        "value_cents": row["value_cents"],
        "probability": row["probability"],
        "probability_overridden": bool(row["probability_overridden"]),
        "close_date": row["close_date"].isoformat(),
        "position": row["position"],
        "is_late": bool(row["is_late"]),
        "organization": org_ref(row),
        "contact": {
            "id": row["contact_id"],
            "name": contact_name(row["contact_first_name"], row["contact_last_name"]),
        },
    }


def iso(value) -> str | None:
    if value is None:
        return None
    return value.isoformat() + ("Z" if hasattr(value, "hour") and value.tzinfo is None else "")

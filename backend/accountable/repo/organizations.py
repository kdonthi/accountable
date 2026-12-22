"""Organizations: listing, reading, saving and deleting (as a ghost)."""

from typing import Literal

from sqlalchemy import Connection, and_, func, or_, select, update

from .. import config
from ..db import contacts, deals, organizations
from ..errors import Conflict, FieldErrors, NotFound
from ..rules import change_stage
from ..stages import OPEN_STAGES
from .common import Page, contact_name, deal_json, deal_select, iso, like, paginate


def _counts():
    contact_count = (
        select(func.count())
        .where(contacts.c.organization_id == organizations.c.id)
        .scalar_subquery()
        .label("contact_count")
    )
    open_deal_count = (
        select(func.count())
        .where(and_(deals.c.organization_id == organizations.c.id, deals.c.stage.in_(OPEN_STAGES)))
        .scalar_subquery()
        .label("open_deal_count")
    )
    open_value = (
        select(func.coalesce(func.sum(deals.c.value_cents), 0))
        .where(and_(deals.c.organization_id == organizations.c.id, deals.c.stage.in_(OPEN_STAGES)))
        .scalar_subquery()
        .label("open_value_cents")
    )
    return contact_count, open_deal_count, open_value


def list_organizations(conn: Connection, page: Page, include_ghosts: bool = False) -> dict:
    """The Organizations table (ORG-1). Ghosts are left out unless asked for."""
    contact_count, open_deal_count, open_value = _counts()
    query = select(
        organizations.c.id,
        organizations.c.name,
        organizations.c.industry,
        organizations.c.website,
        contact_count,
        open_deal_count,
        open_value,
    )
    if not include_ghosts:
        query = query.where(organizations.c.deleted_at.is_(None))
    if page.q:
        pattern = like(page.q)
        query = query.where(
            or_(
                organizations.c.name.ilike(pattern, escape="\\"),
                organizations.c.industry.ilike(pattern, escape="\\"),
                organizations.c.website.ilike(pattern, escape="\\"),
            )
        )
    sorts = {
        "name": func.lower(organizations.c.name),
        "industry": func.lower(organizations.c.industry),
        "website": func.lower(organizations.c.website),
        "contacts": contact_count,
        "open_deals": open_deal_count,
        "open_value": open_value,
    }
    return paginate(conn, query, sorts, "name", page)


def industries(conn: Connection) -> list[str]:
    rows = conn.execute(
        select(organizations.c.industry)
        .where(organizations.c.industry != "")
        .group_by(organizations.c.industry)
        .order_by(organizations.c.industry)
    )
    return [r.industry for r in rows]


def find(conn: Connection, organization_id: int):
    row = conn.execute(select(organizations).where(organizations.c.id == organization_id)).mappings().first()
    if row is None:
        raise NotFound("That organization doesn't exist.")
    return row


def org_json(row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "website": row["website"],
        "industry": row["industry"],
        "notes": row["notes"],
        "deleted": row["deleted_at"] is not None,
        "created_at": iso(row["created_at"]),
        "updated_at": iso(row["updated_at"]),
    }


def get_organization(conn: Connection, organization_id: int) -> dict:
    """An organization's page: details, contacts and deals (ORG-2)."""
    org = org_json(find(conn, organization_id))
    people = conn.execute(
        select(contacts)
        .where(contacts.c.organization_id == organization_id)
        .order_by(func.lower(contacts.c.first_name), func.lower(contacts.c.last_name))
    ).mappings()
    org["contacts"] = [
        {
            "id": p["id"],
            "name": contact_name(p["first_name"], p["last_name"]),
            "job_title": p["job_title"],
            "email": p["email"],
            "status": p["status"],
        }
        for p in people
    ]
    deal_rows = conn.execute(
        deal_select().where(deals.c.organization_id == organization_id).order_by(deals.c.close_date.desc())
    ).mappings()
    org["deals"] = [deal_json(d) for d in deal_rows]
    return org


def create_organization(conn: Connection, data: dict) -> int:
    return conn.execute(organizations.insert().values(**data)).inserted_primary_key[0]


def update_organization(conn: Connection, organization_id: int, data: dict) -> None:
    find(conn, organization_id)
    if "name" in data and not data["name"]:
        raise FieldErrors({"name": "Name is required."})
    if data:
        conn.execute(update(organizations).where(organizations.c.id == organization_id).values(**data))


def open_deals_of(conn: Connection, organization_id: int) -> list:
    return list(
        conn.execute(
            select(deals.c.id, deals.c.name, deals.c.value_cents).where(
                and_(deals.c.organization_id == organization_id, deals.c.stage.in_(OPEN_STAGES))
            )
        ).mappings()
    )


def ghost_organization(
    conn: Connection, organization_id: int, open_deals: Literal["lost", "keep"] | None
) -> None:
    """Delete an organization by making it a ghost (DEL-2, DEL-7).

    Its contacts and deals stay. If it has open deals, the caller must say whether
    they are marked Lost or kept open.
    """
    org = find(conn, organization_id)
    if org["deleted_at"] is not None:
        raise Conflict("That organization has already been deleted.")
    still_open = open_deals_of(conn, organization_id)
    if still_open and open_deals not in ("lost", "keep"):
        raise FieldErrors({"open_deals": "Choose whether its open deals are marked Lost or kept open."})
    if open_deals == "lost":
        for deal in still_open:
            change_stage(conn, deal["id"], "lost")
    conn.execute(
        update(organizations).where(organizations.c.id == organization_id).values(deleted_at=config.now())
    )


def require_live(conn: Connection, organization_id: int, field: str = "organization_id") -> None:
    """A ghost can't be chosen for a new or edited contact or deal (ORG-4)."""
    row = conn.execute(
        select(organizations.c.deleted_at).where(organizations.c.id == organization_id)
    ).first()
    if row is None:
        raise FieldErrors({field: "Choose an organization."})
    if row.deleted_at is not None:
        raise FieldErrors({field: "That organization has been deleted. Choose another."})

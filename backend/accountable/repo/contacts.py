"""Contacts: listing, reading, saving, moving organization and deleting."""

from sqlalchemy import Connection, and_, delete, func, or_, select, update

from ..db import activities, contacts, deals, organizations
from ..errors import Conflict, FieldErrors, NotFound
from ..stages import OPEN_STAGES
from .activities import timeline_for_contact
from .common import Page, contact_name, deal_json, deal_select, iso, like, org_ref, paginate
from .organizations import require_live


def _select():
    return select(
        contacts.c.id,
        contacts.c.first_name,
        contacts.c.last_name,
        contacts.c.email,
        contacts.c.phone,
        contacts.c.job_title,
        contacts.c.status,
        contacts.c.organization_id,
        organizations.c.id.label("org_id"),
        organizations.c.name.label("org_name"),
        organizations.c.deleted_at.label("org_deleted_at"),
    ).select_from(contacts.join(organizations, organizations.c.id == contacts.c.organization_id))


def contact_json(row) -> dict:
    return {
        "id": row["id"],
        "first_name": row["first_name"],
        "last_name": row["last_name"],
        "name": contact_name(row["first_name"], row["last_name"]),
        "email": row["email"],
        "phone": row["phone"],
        "job_title": row["job_title"],
        "status": row["status"],
        "organization": org_ref(row),
    }


def list_contacts(conn: Connection, page: Page, status: str | None = None) -> dict:
    """The Contacts table, filterable by status (CON-1)."""
    query = _select()
    if status:
        query = query.where(contacts.c.status == status)
    if page.q:
        pattern = like(page.q)
        full_name = contacts.c.first_name + " " + contacts.c.last_name
        query = query.where(
            or_(
                full_name.ilike(pattern, escape="\\"),
                contacts.c.email.ilike(pattern, escape="\\"),
                contacts.c.job_title.ilike(pattern, escape="\\"),
                organizations.c.name.ilike(pattern, escape="\\"),
            )
        )
    sorts = {
        "name": func.lower(contacts.c.first_name + " " + contacts.c.last_name),
        "organization": func.lower(organizations.c.name),
        "job_title": func.lower(contacts.c.job_title),
        "email": func.lower(contacts.c.email),
        "phone": contacts.c.phone,
        "status": contacts.c.status,
    }
    result = paginate(conn, query, sorts, "name", page)
    result["items"] = [contact_json(r) for r in result["items"]]
    return result


def find(conn: Connection, contact_id: int):
    row = conn.execute(_select().where(contacts.c.id == contact_id)).mappings().first()
    if row is None:
        raise NotFound("That contact doesn't exist.")
    return row


def get_contact(conn: Connection, contact_id: int) -> dict:
    """A contact's page: details, organization, their deals and timeline (CON-2)."""
    contact = contact_json(find(conn, contact_id))
    rows = conn.execute(
        deal_select().where(deals.c.contact_id == contact_id).order_by(deals.c.close_date.desc())
    ).mappings()
    contact["deals"] = [deal_json(r) for r in rows]
    contact["timeline"] = timeline_for_contact(conn, contact_id)
    return contact


def create_contact(conn: Connection, data: dict) -> int:
    require_live(conn, data["organization_id"])
    return conn.execute(contacts.insert().values(**data)).inserted_primary_key[0]


def open_deals_left_behind(conn: Connection, contact_id: int, old_organization_id: int) -> list:
    """Open deals this contact leads that are with their old organization (CON-3)."""
    return list(
        conn.execute(
            select(deals.c.id, deals.c.name).where(
                and_(
                    deals.c.contact_id == contact_id,
                    deals.c.organization_id == old_organization_id,
                    deals.c.stage.in_(OPEN_STAGES),
                )
            )
        ).mappings()
    )


def update_contact(conn: Connection, contact_id: int, data: dict, move_open_deals: bool | None = None) -> None:
    """Save a contact. Changing their organization asks once about their open deals (CON-3)."""
    current = find(conn, contact_id)
    new_org = data.get("organization_id")
    if new_org is not None and new_org != current["organization_id"]:
        require_live(conn, new_org)
        left_behind = open_deals_left_behind(conn, contact_id, current["organization_id"])
        if left_behind and move_open_deals is None:
            raise FieldErrors(
                {"move_open_deals": "Choose whether their open deals move to the new organization."}
            )
        if left_behind and move_open_deals:
            conn.execute(
                update(deals)
                .where(deals.c.id.in_([d["id"] for d in left_behind]))
                .values(organization_id=new_org)
            )
    for field in ("first_name",):
        if field in data and not data[field]:
            raise FieldErrors({field: "First name is required."})
    if data:
        conn.execute(update(contacts).where(contacts.c.id == contact_id).values(**data))


def deals_led_by(conn: Connection, contact_id: int) -> list:
    return list(
        conn.execute(
            select(deals.c.id, deals.c.name).where(deals.c.contact_id == contact_id).order_by(deals.c.name)
        ).mappings()
    )


def delete_contact(conn: Connection, contact_id: int) -> None:
    """Delete a contact and their own activities (DEL-4), unless they're on a deal (DEL-3)."""
    contact = find(conn, contact_id)
    on_deals = deals_led_by(conn, contact_id)
    if on_deals:
        name = contact_name(contact["first_name"], contact["last_name"])
        raise Conflict(
            f"{name} is the main contact on {len(on_deals)} deal{'s' if len(on_deals) != 1 else ''}. "
            "Change their main contact first.",
            deals=[dict(d) for d in on_deals],
        )
    conn.execute(delete(activities).where(activities.c.contact_id == contact_id))
    conn.execute(delete(contacts).where(contacts.c.id == contact_id))


def created_at(conn: Connection, contact_id: int):
    return iso(conn.execute(select(contacts.c.created_at).where(contacts.c.id == contact_id)).scalar())

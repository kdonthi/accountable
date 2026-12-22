"""What a delete would do, so the dialog can say so before anything happens (DEL-1)."""

from sqlalchemy import Connection, func, select

from ..db import activities, contacts, deals
from ..errors import FieldErrors
from . import contacts as contacts_repo
from . import deals as deals_repo
from . import organizations as organizations_repo
from .activities import find as find_activity
from .common import contact_name


def _count(conn, table, *where):
    return conn.execute(select(func.count()).select_from(table).where(*where)).scalar()


def delete_preview(conn: Connection, kind: str, record_id: int) -> dict:
    if kind == "organization":
        org = organizations_repo.find(conn, record_id)
        open_deals = organizations_repo.open_deals_of(conn, record_id)
        return {
            "kind": kind,
            "name": org["name"],
            "contacts": _count(conn, contacts, contacts.c.organization_id == record_id),
            "deals": _count(conn, deals, deals.c.organization_id == record_id),
            "open_deals": len(open_deals),
            "open_value_cents": sum(d["value_cents"] for d in open_deals),
        }
    if kind == "contact":
        contact = contacts_repo.find(conn, record_id)
        return {
            "kind": kind,
            "name": contact_name(contact["first_name"], contact["last_name"]),
            "activities": _count(conn, activities, activities.c.contact_id == record_id),
            "blocking_deals": [dict(d) for d in contacts_repo.deals_led_by(conn, record_id)],
        }
    if kind == "deal":
        deal = deals_repo.find(conn, record_id)
        return {
            "kind": kind,
            "name": deal["name"],
            "activities": _count(
                conn, activities, activities.c.deal_id == record_id, activities.c.type != "stage_change"
            ),
        }
    if kind == "activity":
        activity = find_activity(conn, record_id)
        return {"kind": kind, "name": activity["type"], "editable": activity["type"] != "stage_change"}
    raise FieldErrors({"kind": "Choose organization, contact, deal or activity."})

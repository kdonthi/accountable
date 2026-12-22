"""Activities: logging, editing, deleting, follow-ups and timelines."""

from sqlalchemy import Connection, delete, or_, select, update

from .. import config
from ..db import activities, contacts, deals
from ..errors import Conflict, FieldErrors, NotFound
from .common import contact_name, iso


def _select():
    return (
        select(
            activities,
            deals.c.name.label("deal_name"),
            contacts.c.first_name.label("contact_first_name"),
            contacts.c.last_name.label("contact_last_name"),
        )
        .select_from(
            activities.outerjoin(deals, deals.c.id == activities.c.deal_id).outerjoin(
                contacts, contacts.c.id == activities.c.contact_id
            )
        )
        .order_by(activities.c.occurred_at.desc(), activities.c.id.desc())
    )


def activity_json(row) -> dict:
    follow_up = row["follow_up_date"]
    contact = (
        contact_name(row["contact_first_name"], row["contact_last_name"])
        if row["contact_first_name"] is not None
        else None
    )
    return {
        "id": row["id"],
        "type": row["type"],
        "contact_id": row["contact_id"],
        "deal_id": row["deal_id"],
        "contact_name": contact,
        "deal_name": row["deal_name"],
        "description": row["description"],
        "occurred_at": iso(row["occurred_at"]),
        "follow_up_date": follow_up.isoformat() if follow_up else None,
        "follow_up_done": bool(row["follow_up_done"]),
        "from_stage": row["from_stage"],
        "to_stage": row["to_stage"],
        "editable": row["type"] != "stage_change",
    }


def timeline_for_deal(conn: Connection, deal_id: int) -> list[dict]:
    rows = conn.execute(_select().where(activities.c.deal_id == deal_id)).mappings()
    return [activity_json(r) for r in rows]


def timeline_for_contact(conn: Connection, contact_id: int) -> list[dict]:
    """The contact's own activities, plus those of the deals they're main contact on (ACT-3)."""
    their_deals = select(deals.c.id).where(deals.c.contact_id == contact_id)
    rows = conn.execute(
        _select().where(or_(activities.c.contact_id == contact_id, activities.c.deal_id.in_(their_deals)))
    ).mappings()
    return [activity_json(r) for r in rows]


def find(conn: Connection, activity_id: int):
    row = conn.execute(_select().where(activities.c.id == activity_id)).mappings().first()
    if row is None:
        raise NotFound("That activity doesn't exist.")
    return row


def create_activity(conn: Connection, data: dict) -> int:
    contact_id, deal_id = data.get("contact_id"), data.get("deal_id")
    if (contact_id is None) == (deal_id is None):
        raise FieldErrors({"contact_id": "Log an activity on one contact or one deal."})
    if contact_id is not None and conn.execute(select(contacts.c.id).where(contacts.c.id == contact_id)).first() is None:
        raise FieldErrors({"contact_id": "That contact doesn't exist."})
    if deal_id is not None and conn.execute(select(deals.c.id).where(deals.c.id == deal_id)).first() is None:
        raise FieldErrors({"deal_id": "That deal doesn't exist."})
    values = dict(data)
    values["occurred_at"] = _as_utc(values.get("occurred_at")) or config.now()
    return conn.execute(activities.insert().values(**values)).inserted_primary_key[0]


def update_activity(conn: Connection, activity_id: int, data: dict) -> None:
    current = find(conn, activity_id)
    if current["type"] == "stage_change":
        raise Conflict("Stage changes are a record of what happened, so they can't be edited.")
    if "occurred_at" in data:
        data["occurred_at"] = _as_utc(data["occurred_at"]) or current["occurred_at"]
    if data:
        conn.execute(update(activities).where(activities.c.id == activity_id).values(**data))


def delete_activity(conn: Connection, activity_id: int) -> None:
    current = find(conn, activity_id)
    if current["type"] == "stage_change":
        raise Conflict("Stage changes are a record of what happened, so they can't be deleted on their own.")
    conn.execute(delete(activities).where(activities.c.id == activity_id))


def _as_utc(value):
    if value is None:
        return None
    if value.tzinfo is not None:
        from datetime import timezone

        value = value.astimezone(timezone.utc).replace(tzinfo=None)
    return value

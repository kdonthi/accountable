"""Deals: listing, reading, saving, moving on the pipeline and deleting."""

from sqlalchemy import Connection, delete, func, or_, select, update

from ..db import activities, contacts, deals, organizations
from ..errors import FieldErrors, NotFound
from ..rules import change_stage, place_between, record_stage_change, top_position
from ..stages import OPEN_STAGES, STAGES, USUAL_PROBABILITY
from .activities import timeline_for_deal
from .common import Page, deal_json, deal_select, like, paginate
from .organizations import require_live


def list_deals(conn: Connection, page: Page, stage: str | None = None) -> dict:
    """The Deals table, with each deal's stage, value, probability and close date (DEAL-1)."""
    query = deal_select()
    if stage:
        query = query.where(deals.c.stage == stage)
    if page.q:
        pattern = like(page.q)
        query = query.where(
            or_(
                deals.c.name.ilike(pattern, escape="\\"),
                organizations.c.name.ilike(pattern, escape="\\"),
                (contacts.c.first_name + " " + contacts.c.last_name).ilike(pattern, escape="\\"),
            )
        )
    stage_order = func.instr("|" + "|".join(STAGES) + "|", "|" + deals.c.stage + "|")
    sorts = {
        "name": func.lower(deals.c.name),
        "organization": func.lower(organizations.c.name),
        "contact": func.lower(contacts.c.first_name + " " + contacts.c.last_name),
        "stage": stage_order,
        "value": deals.c.value_cents,
        "probability": deals.c.probability,
        "close_date": deals.c.close_date,
    }
    result = paginate(conn, query, sorts, "close_date", page)
    result["items"] = [deal_json(r) for r in result["items"]]
    return result


def find(conn: Connection, deal_id: int):
    row = conn.execute(deal_select().where(deals.c.id == deal_id)).mappings().first()
    if row is None:
        raise NotFound("That deal doesn't exist.")
    return row


def get_deal(conn: Connection, deal_id: int) -> dict:
    """A deal's page: details, organization, main contact and timeline (DEAL-3)."""
    deal = deal_json(find(conn, deal_id))
    deal["timeline"] = timeline_for_deal(conn, deal_id)
    return deal


def _require_contact(conn, contact_id):
    if conn.execute(select(contacts.c.id).where(contacts.c.id == contact_id)).first() is None:
        raise FieldErrors({"contact_id": "Choose a main contact."})


def create_deal(conn: Connection, data: dict) -> int:
    """Add a deal, at the top of its stage's column (PIPE-4)."""
    require_live(conn, data["organization_id"])
    _require_contact(conn, data["contact_id"])
    stage = data.get("stage") or "new"
    typed = data.pop("probability", None)
    values = {
        **data,
        "stage": stage,
        "probability": USUAL_PROBABILITY[stage] if typed is None else typed,
        "probability_overridden": typed is not None,
        "position": top_position(conn, stage),
    }
    deal_id = conn.execute(deals.insert().values(**values)).inserted_primary_key[0]
    record_stage_change(conn, deal_id, None, stage)
    if stage == "won":
        conn.execute(update(contacts).where(contacts.c.id == data["contact_id"]).values(status="customer"))
    return deal_id


def update_deal(conn: Connection, deal_id: int, data: dict) -> None:
    """Save a deal from its form. A new stage goes through the stage-change rules."""
    current = find(conn, deal_id)
    if "name" in data and not data["name"]:
        raise FieldErrors({"name": "Name is required."})
    if data.get("organization_id") not in (None, current["organization_id"]):
        require_live(conn, data["organization_id"])
    if data.get("contact_id") not in (None, current["contact_id"]):
        _require_contact(conn, data["contact_id"])
    new_stage = data.pop("stage", None)
    typed = data.pop("probability", None)
    if data:
        conn.execute(update(deals).where(deals.c.id == deal_id).values(**data))
    if new_stage and new_stage != current["stage"]:
        conn.execute(update(deals).where(deals.c.id == deal_id).values(position=top_position(conn, new_stage)))
        change_stage(conn, deal_id, new_stage, typed_probability=typed)
        # A close date changed by hand in the same save wins over "today" (DEAL-7).
        typed_close = data.get("close_date")
        if typed_close is not None and typed_close != current["close_date"]:
            conn.execute(update(deals).where(deals.c.id == deal_id).values(close_date=typed_close))
    elif typed is not None and typed != current["probability"]:
        conn.execute(
            update(deals).where(deals.c.id == deal_id).values(probability=typed, probability_overridden=True)
        )


def move_deal(conn: Connection, deal_id: int, stage: str, before_id: int | None, after_id: int | None) -> None:
    """Drag a card on the pipeline: change its stage and/or its place (PIPE-2, PIPE-3)."""
    current = find(conn, deal_id)
    if stage != current["stage"]:
        change_stage(conn, deal_id, stage)
    place_between(conn, deal_id, stage, before_id, after_id)


def delete_deal(conn: Connection, deal_id: int) -> None:
    """Delete a deal and its activities and follow-ups (DEL-5)."""
    find(conn, deal_id)
    conn.execute(delete(activities).where(activities.c.deal_id == deal_id))
    conn.execute(delete(deals).where(deals.c.id == deal_id))


def pipeline(conn: Connection) -> dict:
    """Every deal by stage, in board order, with column and board totals (PIPE-1, PIPE-6)."""
    rows = conn.execute(deal_select().order_by(deals.c.position, deals.c.id)).mappings()
    by_stage = {stage: [] for stage in STAGES}
    for row in rows:
        by_stage[row["stage"]].append(deal_json(row))
    columns = []
    for stage in STAGES:
        cards = by_stage[stage]
        value = sum(d["value_cents"] for d in cards)
        expected = sum(d["value_cents"] * d["probability"] for d in cards) // 100
        columns.append(
            {"stage": stage, "count": len(cards), "value_cents": value, "expected_cents": expected, "deals": cards}
        )
    open_columns = [c for c in columns if c["stage"] in OPEN_STAGES]
    return {
        "columns": columns,
        "open_value_cents": sum(c["value_cents"] for c in open_columns),
        "expected_cents": sum(c["expected_cents"] for c in open_columns),
        "late_count": sum(1 for c in open_columns for d in c["deals"] if d["is_late"]),
    }

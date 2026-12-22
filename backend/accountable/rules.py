"""Business rules that change several records at once (spec Part 2 §3).

Every function takes an open connection inside a transaction, so a rule either
happens completely or not at all.
"""

from datetime import datetime

from sqlalchemy import Connection, func, select, update

from . import config
from .db import activities, contacts, deals
from .stages import CLOSED_STAGES, USUAL_PROBABILITY, label

# Positions closer than this are renumbered 1, 2, 3 ...
MIN_GAP = 0.000001


# ---------------------------------------------------------------- stage changes


def change_stage(
    conn: Connection,
    deal_id: int,
    new_stage: str,
    *,
    typed_probability: int | None = None,
    occurred_at: datetime | None = None,
) -> None:
    """Move a deal to another stage, with everything that goes with it (DEAL-6 to DEAL-9)."""
    deal = conn.execute(select(deals).where(deals.c.id == deal_id)).one()
    old_stage = deal.stage
    if new_stage == old_stage:
        return
    _set_stage_and_probability(conn, deal_id, new_stage, typed_probability)
    record_stage_change(conn, deal_id, old_stage, new_stage, occurred_at)
    _close_if_final(conn, deal_id, new_stage)
    _mark_contact_customer_if_won(conn, deal.contact_id, new_stage)


def _set_stage_and_probability(conn, deal_id, new_stage, typed_probability):
    if typed_probability is None:
        values = {"probability": USUAL_PROBABILITY[new_stage], "probability_overridden": False}
    else:
        values = {"probability": typed_probability, "probability_overridden": True}
    conn.execute(update(deals).where(deals.c.id == deal_id).values(stage=new_stage, **values))


def record_stage_change(conn, deal_id, old_stage, new_stage, occurred_at=None) -> None:
    """Add the "Moved from X to Y" entry to the deal's timeline (ACT-5)."""
    if old_stage is None:
        text = f"Created in {label(new_stage)}"
    else:
        text = f"Moved from {label(old_stage)} to {label(new_stage)}"
    conn.execute(
        activities.insert().values(
            type="stage_change",
            deal_id=deal_id,
            description=text,
            occurred_at=occurred_at or config.now(),
            from_stage=old_stage,
            to_stage=new_stage,
        )
    )


def _close_if_final(conn, deal_id, new_stage):
    if new_stage in CLOSED_STAGES:
        conn.execute(update(deals).where(deals.c.id == deal_id).values(close_date=config.today()))


def _mark_contact_customer_if_won(conn, contact_id, new_stage):
    if new_stage == "won":
        conn.execute(update(contacts).where(contacts.c.id == contact_id).values(status="customer"))


# ---------------------------------------------------------------- positions


def column_ids(conn: Connection, stage: str, exclude: int | None = None) -> list[int]:
    query = select(deals.c.id).where(deals.c.stage == stage).order_by(deals.c.position, deals.c.id)
    return [i for i in conn.execute(query).scalars() if i != exclude]


def top_position(conn: Connection, stage: str) -> float:
    lowest = conn.execute(select(func.min(deals.c.position)).where(deals.c.stage == stage)).scalar()
    return 1.0 if lowest is None else lowest - 1.0


def place_between(
    conn: Connection, deal_id: int, stage: str, before_id: int | None, after_id: int | None
) -> None:
    """Put a deal between two cards of a column (PIPE-3).

    before_id is the card that ends up just above it, after_id the one just below.
    Either can be None for the top or the bottom of the column.
    """
    order = column_ids(conn, stage, exclude=deal_id)
    if before_id is not None and before_id in order:
        index = order.index(before_id) + 1
    elif after_id is not None and after_id in order:
        index = order.index(after_id)
    else:
        index = 0 if after_id is not None or not order else len(order)
    order.insert(index, deal_id)

    positions = _positions(conn, order)
    above = positions.get(order[index - 1]) if index > 0 else None
    below = positions.get(order[index + 1]) if index + 1 < len(order) else None
    new_position = _between(above, below)
    if new_position is None:
        _renumber(conn, order)
    else:
        conn.execute(update(deals).where(deals.c.id == deal_id).values(position=new_position))


def _positions(conn, ids):
    rows = conn.execute(select(deals.c.id, deals.c.position).where(deals.c.id.in_(ids)))
    return {row.id: row.position for row in rows}


def _between(above: float | None, below: float | None) -> float | None:
    if above is None and below is None:
        return 1.0
    if above is None:
        return below - 1.0
    if below is None:
        return above + 1.0
    if below - above < MIN_GAP * 2:
        return None
    return (above + below) / 2


def _renumber(conn, ordered_ids):
    for number, deal_id in enumerate(ordered_ids, start=1):
        conn.execute(update(deals).where(deals.c.id == deal_id).values(position=float(number)))

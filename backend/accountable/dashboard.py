"""Every figure on the dashboard, for a period of 3, 6 or 12 months (DASH-2 to DASH-9)."""

from datetime import date

from sqlalchemy import Connection, and_, select

from . import config
from .db import activities, contacts, deals, organizations
from .repo.activities import _select as activity_select
from .repo.activities import activity_json
from .stages import FUNNEL_STAGES, OPEN_STAGES

PERIODS = (3, 6, 12)
RECENT_ACTIVITY = 10


def month_starts(months: int, today: date) -> list[date]:
    """The first day of each month in the period, oldest first, ending with this month."""
    starts = []
    year, month = today.year, today.month
    for _ in range(months):
        starts.append(date(year, month, 1))
        year, month = (year - 1, 12) if month == 1 else (year, month - 1)
    return list(reversed(starts))


def _month_key(d: date) -> str:
    return f"{d.year:04d}-{d.month:02d}"


def figures(conn: Connection, months: int) -> dict:
    today = config.today()
    all_deals = list(conn.execute(select(deals)).mappings())
    open_deals = [d for d in all_deals if d["stage"] in OPEN_STAGES]
    starts = month_starts(months, today)
    first_day = starts[0]

    by_month = {_month_key(s): {"month": _month_key(s), "revenue_won_cents": 0, "deals_won": 0, "deals_lost": 0} for s in starts}
    for deal in all_deals:
        if deal["stage"] in ("won", "lost") and first_day <= deal["close_date"] <= today:
            bucket = by_month.get(_month_key(deal["close_date"]))
            if bucket is None:
                continue
            if deal["stage"] == "won":
                bucket["revenue_won_cents"] += deal["value_cents"]
                bucket["deals_won"] += 1
            else:
                bucket["deals_lost"] += 1
    monthly = list(by_month.values())

    return {
        "months": months,
        "today": today.isoformat(),
        "open_value_cents": sum(d["value_cents"] for d in open_deals),
        "expected_cents": sum(d["value_cents"] * d["probability"] for d in open_deals) // 100,
        "open_deal_count": len(open_deals),
        "late_count": sum(1 for d in open_deals if d["close_date"] < today),
        "revenue_won_cents": sum(m["revenue_won_cents"] for m in monthly),
        "deals_won": sum(m["deals_won"] for m in monthly),
        "monthly": monthly,
        "open_by_stage": _open_by_stage(open_deals),
        "funnel": funnel(conn, all_deals),
        "recent_activity": recent_activity(conn),
        "follow_ups": follow_ups(conn, today),
    }


def _open_by_stage(open_deals) -> list[dict]:
    result = []
    for stage in OPEN_STAGES:
        here = [d for d in open_deals if d["stage"] == stage]
        result.append(
            {
                "stage": stage,
                "count": len(here),
                "value_cents": sum(d["value_cents"] for d in here),
                "expected_cents": sum(d["value_cents"] * d["probability"] for d in here) // 100,
            }
        )
    return result


def furthest_stage(current: str, history: list[tuple[str | None, str]]) -> int:
    """How far along the funnel a deal got, as an index into FUNNEL_STAGES.

    Stages it skipped count as passed, so only the furthest one matters (spec §5, Funnel).
    """
    reached = [current] + [s for pair in history for s in pair if s]
    indexes = [FUNNEL_STAGES.index(s) for s in reached if s in FUNNEL_STAGES]
    return max(indexes, default=0)


def funnel(conn: Connection, all_deals) -> list[dict]:
    """Value that reached each stage, New to Won, over every deal (DASH-5)."""
    history: dict[int, list] = {}
    rows = conn.execute(
        select(activities.c.deal_id, activities.c.from_stage, activities.c.to_stage).where(
            activities.c.type == "stage_change"
        )
    )
    for row in rows:
        history.setdefault(row.deal_id, []).append((row.from_stage, row.to_stage))
    totals = [0] * len(FUNNEL_STAGES)
    counts = [0] * len(FUNNEL_STAGES)
    for deal in all_deals:
        reached = furthest_stage(deal["stage"], history.get(deal["id"], []))
        for index in range(reached + 1):
            totals[index] += deal["value_cents"]
            counts[index] += 1
    return [
        {"stage": stage, "value_cents": totals[i], "count": counts[i]} for i, stage in enumerate(FUNNEL_STAGES)
    ]


def recent_activity(conn: Connection) -> list[dict]:
    """The latest activities, stage changes included, each with its contact or deal (DASH-6)."""
    rows = conn.execute(activity_select().limit(RECENT_ACTIVITY)).mappings()
    items = [activity_json(r) for r in rows]
    return _with_organizations(conn, items)


def follow_ups(conn: Connection, today: date) -> list[dict]:
    """Follow-ups not yet done, overdue first, then by date (DASH-7)."""
    rows = conn.execute(
        activity_select()
        .where(and_(activities.c.follow_up_date.is_not(None), activities.c.follow_up_done.is_(False)))
        .order_by(None)
        .order_by(activities.c.follow_up_date, activities.c.id)
    ).mappings()
    items = []
    for row in rows:
        item = activity_json(row)
        due = row["follow_up_date"]
        item["overdue"] = due < today
        item["days"] = (due - today).days
        items.append(item)
    return _with_organizations(conn, items)


def _with_organizations(conn, items):
    """Add the organization each activity belongs to, for the dashboard's second line."""
    deal_orgs = dict(
        conn.execute(
            select(deals.c.id, organizations.c.name).join(organizations, organizations.c.id == deals.c.organization_id)
        ).all()
    )
    contact_orgs = dict(
        conn.execute(
            select(contacts.c.id, organizations.c.name).join(
                organizations, organizations.c.id == contacts.c.organization_id
            )
        ).all()
    )
    for item in items:
        item["organization_name"] = (
            deal_orgs.get(item["deal_id"]) if item["deal_id"] else contact_orgs.get(item["contact_id"])
        )
    return items


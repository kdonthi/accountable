"""The sample data, with dates counted from the day it's loaded (spec Part 2 §7, SEED-1 to SEED-4).

The same data comes out every time; only the dates move with "today".
"""

import random
from datetime import date, datetime, time, timedelta

from sqlalchemy import Connection, select, update

from . import config
from .db import activities, contacts, deals, organizations
from .rules import record_stage_change
from .stages import OPEN_STAGES, USUAL_PROBABILITY

ORGANIZATIONS = [
    ("Acme Ltd", "acme.example.com", "Manufacturing"),
    ("Globex", "globex.example.com", "Energy"),
    ("Initech", "initech.example.com", "Software"),
    ("Brightwater Foods", "brightwater.example.com", "Food and drink"),
    ("Cedar Health", "cedarhealth.example.com", "Healthcare"),
    ("Summit Finance", "summitfinance.example.com", "Finance"),
    ("Orchard Logistics", "orchardlogistics.example.com", "Logistics"),
    ("Maple Street Retail", "maplestreet.example.com", "Retail"),
    ("Kestrel Software", "kestrel.example.com", "Software"),
    ("Granite Build", "granitebuild.example.com", "Construction"),
    ("Lumen Labs", "lumenlabs.example.com", "Technology"),
    ("Bayside Logistics", "bayside.example.com", "Logistics"),
]
GHOST = ("Northwind Traders", "northwind.example.com", "Retail")

# first name, last name, job title, organization index (12 = the ghost)
CONTACTS = [
    ("Jane", "Doe", "Head of Operations", 0), ("Tom", "Reyes", "Purchasing Manager", 0),
    ("Priya", "Shah", "Finance Director", 0), ("Ann", "Wu", "Chief Operating Officer", 1),
    ("Marcus", "Bell", "Energy Analyst", 1), ("Bo", "Li", "IT Director", 2),
    ("Sara", "Okafor", "Product Manager", 2), ("Leo", "Hart", "CTO", 2),
    ("Nina", "Park", "Owner", 3), ("Dev", "Malik", "Operations Lead", 3),
    ("Grace", "Lund", "Practice Manager", 4), ("Omar", "Haddad", "IT Manager", 4),
    ("Chloe", "Martin", "Head of Compliance", 5), ("Raj", "Iyer", "VP Engineering", 5),
    ("Elena", "Costa", "Fleet Manager", 6), ("Sam", "Fox", "Warehouse Manager", 6),
    ("Ivy", "Chen", "Store Operations Manager", 7), ("Ben", "Adler", "Merchandising Lead", 7),
    ("Mia", "Novak", "Engineering Manager", 8), ("Luis", "Ortega", "Founder", 8),
    ("Hannah", "Kim", "Project Director", 9), ("Felix", "Wagner", "Site Manager", 9),
    ("Zara", "Ali", "Research Lead", 10), ("Noah", "Becker", "Lab Manager", 10),
    ("Ruth", "Evans", "Logistics Director", 11), ("Kofi", "Mensah", "Operations Analyst", 11),
    ("Lena", "Vogel", "Procurement Officer", 0), ("Arjun", "Rao", "Data Engineer", 2),
    ("Emma", "Ross", "Marketing Manager", 3), ("Yusuf", "Demir", "Clinic Director", 4),
    ("Olivia", "Grant", "Controller", 5), ("Jonas", "Berg", "Transport Planner", 6),
    ("Maya", "Singh", "Buyer", 7), ("Theo", "Laurent", "Product Owner", 8),
    ("Aisha", "Bello", "Estimator", 9), ("Ken", "Sato", "Hardware Lead", 10),
    ("Rosa", "Diaz", "Customer Success Lead", 11), ("Paul", "Meyer", "Office Manager", 1),
    ("Alex", "Turner", "Store Manager", 12), ("Kim", "Nguyen", "Operations Manager", 12),
]

# The deals at each stage. Close dates are set from today when the data is loaded.
DEALS_BY_STAGE = {
    "won": [
        "Annual support", "Network upgrade", "Audit", "Onboarding", "Support contract", "Reporting suite",
        "Energy dashboard", "Clinic scheduling", "Store Wi-Fi", "Email migration", "Laptop refresh",
        "Backup service", "Billing system", "Consulting days",
    ],
    "lost": ["Data lake", "Legacy CRM", "Ops tool", "Kiosk pilot", "Route planner", "Lab equipment", "Pricing tool"],
    "new": [
        "Audit pilot", "Warehouse sensors", "Payroll migration", "Field app", "Analytics seats", "Sensor pilot",
        "Booking system",
    ],
    "qualified": ["Security review", "ERP connector", "Fleet tracking", "Data move", "Training programme", "Supplier portal"],
    "proposal": ["Licence renewal", "Website redo", "POS refresh", "Cloud backup", "Customer portal", "Mobile app"],
    "negotiation": ["CRM rollout", "Helpdesk", "Inventory app", "Order tracking", "Compliance review"],
}
# Deals with a fixed main contact (index into CONTACTS) and value, so examples in the docs hold.
FIXED = {
    "Website redo": (0, 1_250_000),  # Jane Doe, Acme Ltd, $12,500
    "CRM rollout": (5, 4_800_000),  # Bo Li, Initech, $48,000
    "Ops tool": (38, 1_500_000),  # Alex Turner, Northwind Traders (deleted), $15,000
}
LATE = {"Audit pilot", "Security review", "Licence renewal", "CRM rollout", "Helpdesk"}

NOTES = [
    "Budget confirmed for next quarter.", "Asked for a reference customer.", "Prefers email over calls.",
    "Decision expected after their board meeting.", "Wants a phased rollout.", "Competitor quote is lower.",
    "Legal is reviewing the terms.", "Keen on the reporting features.",
]
CALLS = [
    "Agreed the scope.", "Walked through pricing.", "Discussed timelines.", "Intro call, good fit.",
    "Follow-up on the proposal.", "Checked in after the demo.",
]
EMAILS = [
    "Sent the proposal.", "Sent contract for signature.", "Shared case studies.", "Sent revised quote.",
    "Confirmed meeting time.", "Sent onboarding plan.",
]


def at(day: date, hour: int) -> datetime:
    return datetime.combine(day, time(hour, 0))


def load(conn: Connection) -> None:
    """Fill an empty database with the sample data."""
    rng = random.Random(20261220)
    today = config.today()

    org_ids = [_add_org(conn, *o) for o in ORGANIZATIONS]
    ghost_id = _add_org(conn, *GHOST)
    org_ids.append(ghost_id)

    contact_ids = []
    for index, (first, last, title, org) in enumerate(CONTACTS):
        email = f"{first.lower()}.{last.lower()}@{ORGANIZATIONS[org][1] if org < 12 else GHOST[1]}"
        contact_ids.append(
            conn.execute(
                contacts.insert().values(
                    first_name=first,
                    last_name=last,
                    job_title=title,
                    email=email,
                    phone=f"+1 555 01{index:02d}",
                    organization_id=org_ids[org],
                    status="lead",
                )
            ).inserted_primary_key[0]
        )

    _add_deals(conn, rng, today, org_ids, contact_ids)
    _set_statuses(conn, contact_ids)
    _add_activities(conn, rng, today, contact_ids)
    conn.execute(update(organizations).where(organizations.c.id == ghost_id).values(deleted_at=at(today - timedelta(days=20), 9)))


def _add_org(conn, name, site, industry) -> int:
    return conn.execute(
        organizations.insert().values(name=name, website=f"https://{site}", industry=industry, notes="")
    ).inserted_primary_key[0]


def _add_deals(conn, rng, today, org_ids, contact_ids):
    columns: dict[str, list] = {}
    for stage, names in DEALS_BY_STAGE.items():
        for n, name in enumerate(names):
            contact_index, value_cents = FIXED.get(name, (rng.randrange(0, 38), rng.randrange(4, 500) * 50_000))
            org_index = CONTACTS[contact_index][3]
            if stage == "won":
                close = today - timedelta(days=5 + n * 25 + rng.randrange(0, 10))
            elif stage == "lost":
                close = today - timedelta(days=10 + n * 45 + rng.randrange(0, 10))
            elif name in LATE:
                close = today - timedelta(days=rng.randrange(3, 20))
            else:
                close = today + timedelta(days=rng.randrange(7, 120))
            deal_id = conn.execute(
                deals.insert().values(
                    name=name,
                    organization_id=org_ids[org_index],
                    contact_id=contact_ids[contact_index],
                    stage=stage,
                    value_cents=value_cents,
                    probability=USUAL_PROBABILITY[stage],
                    close_date=close,
                    position=0,
                )
            ).inserted_primary_key[0]
            columns.setdefault(stage, []).append((close, deal_id))
            _add_history(conn, rng, deal_id, stage, close, today)
    for stage, cards in columns.items():
        ordered = sorted(cards, reverse=stage in ("won", "lost"))
        for number, (_, deal_id) in enumerate(ordered, start=1):
            conn.execute(update(deals).where(deals.c.id == deal_id).values(position=float(number)))


def _add_history(conn, rng, deal_id, stage, close, today):
    """Stage changes leading to where the deal is now, so the funnel and timelines are filled."""
    path = ["new"]
    if stage in OPEN_STAGES:
        path = list(OPEN_STAGES[: OPEN_STAGES.index(stage) + 1])
    elif stage == "won":
        path = list(OPEN_STAGES) + ["won"]
    else:
        reached = rng.randrange(1, 5)
        path = list(OPEN_STAGES[:reached]) + ["lost"]
    end = min(close, today) if stage in ("won", "lost") else today - timedelta(days=rng.randrange(1, 6))
    step = rng.randrange(6, 15)
    start = end - timedelta(days=step * (len(path) - 1))
    record_stage_change(conn, deal_id, None, path[0], at(start, 9))
    for i in range(1, len(path)):
        record_stage_change(conn, deal_id, path[i - 1], path[i], at(start + timedelta(days=step * i), 10 + i))


def _set_statuses(conn, contact_ids):
    won_contacts = set(
        conn.execute(select(deals.c.contact_id).where(deals.c.stage == "won")).scalars()
    )
    for index, contact_id in enumerate(contact_ids):
        if contact_id in won_contacts:
            status = "customer"
        elif index % 4 == 1:
            status = "qualified"
        elif index % 4 == 3 and index < 20:
            status = "customer"
        else:
            status = "lead"
        conn.execute(update(contacts).where(contacts.c.id == contact_id).values(status=status))


def _add_activities(conn, rng, today, contact_ids):
    deal_rows = list(conn.execute(select(deals.c.id, deals.c.contact_id, deals.c.stage)).mappings())
    open_deals = [d for d in deal_rows if d["stage"] in OPEN_STAGES]
    follow_ups = (
        [today - timedelta(days=d) for d in (3, 1, 6)]
        + [today + timedelta(days=d) for d in (2, 3, 5, 12, 20)]
    )
    for i in range(80):
        kind = ("note", "call", "email")[i % 3]
        text = rng.choice({"note": NOTES, "call": CALLS, "email": EMAILS}[kind])
        when = at(today - timedelta(days=rng.randrange(0, 60)), rng.randrange(8, 18))
        values = {"type": kind, "description": text, "occurred_at": when}
        if i < len(follow_ups):
            deal = open_deals[i % len(open_deals)]
            values.update(deal_id=deal["id"], follow_up_date=follow_ups[i], occurred_at=at(today - timedelta(days=7 + i), 11))
        elif i < len(follow_ups) + 4:
            values.update(
                contact_id=rng.choice(contact_ids[:38]),
                follow_up_date=today - timedelta(days=rng.randrange(5, 30)),
                follow_up_done=True,
            )
        elif i % 2 == 0:
            values["deal_id"] = rng.choice(deal_rows)["id"]
        else:
            values["contact_id"] = rng.choice(contact_ids)
        conn.execute(activities.insert().values(**values))
    # The newest entry on the dashboard is always a call with Jane Doe.
    conn.execute(
        activities.insert().values(
            type="call", contact_id=contact_ids[0], description="Call with Jane Doe: agreed the scope.",
            occurred_at=config.now() - timedelta(hours=2),
        )
    )

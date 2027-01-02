from datetime import datetime, timezone
from hashlib import sha256
import os
from pathlib import Path
from uuid import uuid4

import sqlalchemy as sa
from fastapi import HTTPException

from .catalog import ROOT
from .dsl import parse, revise
from .spaces import validate_room_edit

metadata = sa.MetaData()
houses = sa.Table(
    "houses",
    metadata,
    sa.Column("id", sa.String, primary_key=True),
    sa.Column("name", sa.String, nullable=False),
    sa.Column("base", sa.Integer, nullable=False),
    sa.Column("head", sa.Integer, nullable=False),
    sa.Column("resources", sa.JSON, nullable=False),
    sa.Column("working", sa.Text, nullable=False),
    sa.Column("past", sa.JSON, nullable=False),
    sa.Column("future", sa.JSON, nullable=False),
)
commits = sa.Table(
    "commits",
    metadata,
    sa.Column("house", sa.String, sa.ForeignKey("houses.id"), primary_key=True),
    sa.Column("number", sa.Integer, primary_key=True),
    sa.Column("summary", sa.String, nullable=False),
    sa.Column("source", sa.Text, nullable=False),
    sa.Column("created", sa.String, nullable=False),
)


def database_path():
    return Path(os.getenv("HOUSEFORM_DB", "houseform.db")).resolve()


def add_commit(db, house, number, summary, source):
    db.execute(
        commits.insert().values(
            house=house,
            number=number,
            summary=summary,
            source=source,
            created=datetime.now(timezone.utc).isoformat(),
        )
    )


def create(db, name, source=None, resources=None, summary="Empty container"):
    if source is None:
        source = (ROOT / "Empty.home").read_text()
    if resources is None:
        resources = {
            "Demo@1": (ROOT / "Demo.catalog").read_text(),
            "Studio@1": (ROOT / "Studio.json").read_text(),
        }
    parse(source, resources)
    key = uuid4().hex
    db.execute(
        houses.insert().values(
            id=key,
            name=name,
            base=1,
            head=1,
            resources=resources,
            working=source,
            past=[],
            future=[],
        )
    )
    add_commit(db, key, 1, summary, source)
    return key


def initialize(path):
    engine = sa.create_engine(sa.URL.create("sqlite", database=str(path)))
    fresh = not sa.inspect(engine).has_table("houses")
    metadata.create_all(engine)
    if fresh:
        with engine.begin() as db:
            create(
                db,
                "Drift / 01",
                (ROOT / "Drift.home").read_text(),
                summary="Sample layout",
            )
    return engine


def get(db, key):
    row = db.execute(houses.select().where(houses.c.id == key)).mappings().first()
    if not row:
        raise HTTPException(404, "Design not found")
    return row


def revision(db, key, number):
    row = (
        db.execute(
            commits.select().where(commits.c.house == key, commits.c.number == number)
        )
        .mappings()
        .first()
    )
    if not row:
        raise HTTPException(404, "Revision not found")
    return row


def state(db, key):
    house = get(db, key)
    history = (
        db.execute(
            sa.select(commits.c.number, commits.c.created, commits.c.summary)
            .where(commits.c.house == key)
            .order_by(commits.c.number.desc())
        )
        .mappings()
        .all()
    )
    return {k: house[k] for k in ("id", "name", "base", "head", "working")} | {
        "undo": bool(house["past"]),
        "redo": bool(house["future"]),
        "history": history,
        "dirty": house["working"] != revision(db, key, house["head"])["source"],
        "model": parse(house["working"], house["resources"]),
    }


def project_edit(house, source):
    updated = parse(source, house["resources"])
    rooms = [o for o in updated["objects"] if o["kind"] == "room"]
    if any("parentRoom" in o["fields"] or "from" not in o["fields"] for o in rooms):
        validate_room_edit(rooms, parse(house["working"], house["resources"]))
    return updated


def change(db, key, request):
    if request.action == "copy":
        h = get(db, key)
        if h["base"] != request.base:
            raise HTTPException(409, "Reopen the latest version before copying")
        return create(
            db,
            request.name or h["name"][:155] + " copy",
            h["working"],
            h["resources"],
            f"Copied working plan from {h['name']} at revision {h['head']}",
        )
    # Claim this version with the first write. Any error rolls the entire transaction back.
    result = db.execute(
        houses.update()
        .where(houses.c.id == key, houses.c.base == request.base)
        .values(base=houses.c.base + 1)
    )
    if not result.rowcount:
        raise HTTPException(
            409,
            "A newer version exists. Keep your text and reopen the design before applying.",
        )
    h = get(db, key)
    source, past, future, head = h["working"], h["past"], h["future"], h["head"]
    if request.action == "catalog":
        updated, resources, _ = revise(source, h["resources"], request.source, key)
        db.execute(
            houses.update().where(houses.c.id == key).values(resources=resources)
        )
        past, source, future = [*past, source], updated, []
    elif request.action in ("apply", "approve"):
        project_edit(h, request.source)
        if request.action == "approve":
            if source == request.source or not request.summary.strip():
                raise ValueError("Review a changed proposal before approval")
            if revision(db, key, head)["source"] != source:
                head += 1
                add_commit(db, key, head, "Manual edits before proposal", source)
            head += 1
            add_commit(db, key, head, "Approved · " + request.summary, request.source)
            past, source, future = [], request.source, []
        elif source != request.source:
            past, source, future = [*past, source], request.source, []
    elif request.action == "undo" and past:
        past, source, future = past[:-1], past[-1], [*future, source]
    elif request.action == "redo" and future:
        future, source, past = future[:-1], future[-1], [*past, source]
    elif request.action in ("save", "restore"):
        saved = revision(db, key, head)["source"]
        if request.action == "restore":
            if source != saved:
                raise ValueError("Save working edits before restoring")
            source = revision(db, key, request.number)["source"]
            summary = f"Restored revision {request.number}"
        else:
            if saved == source:
                raise ValueError("No changes to save")
            summary = request.summary.strip()
            if not summary:
                raise ValueError("Describe this change before saving")
        head += 1
        add_commit(db, key, head, summary, source)
        past, future = [], []
    else:
        raise ValueError("Nothing to undo or redo")
    db.execute(
        houses.update()
        .where(houses.c.id == key)
        .values(working=source, past=past, future=future, head=head)
    )
    return key


def fingerprints(resources):
    return {pin: sha256(data.encode()).hexdigest() for pin, data in resources.items()}

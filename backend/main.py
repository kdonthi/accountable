from contextlib import asynccontextmanager
from typing import Annotated, Literal

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from sqlalchemy import select

from . import store
from .catalog import PIN
from .dsl import parse


@asynccontextmanager
async def lifespan(app):
    engine = store.initialize(store.database_path())
    app.state.engine = engine
    try:
        yield
    finally:
        engine.dispose()


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"]
)


@app.exception_handler(ValueError)
async def invalid(request: Request, error: ValueError):
    return JSONResponse({"detail": str(error)}, status_code=422)


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)
]
Pin = Annotated[str, StringConstraints(pattern=f"^{PIN}$")]


class Bundle(Input):
    version: Literal[1]
    house: str
    revision: int = Field(ge=1)
    name: Name
    source: str
    resources: dict[Pin, str]
    fingerprints: dict[Pin, str]


class New(Input):
    name: Name
    bundle: Bundle | None = None


class Edit(Input):
    action: Literal["copy", "apply", "undo", "redo", "save", "restore"]
    base: int = Field(ge=1)
    name: Name | None = None
    source: str = ""
    summary: str = Field(default="", max_length=500)
    number: int = Field(default=0, ge=0)


@app.get("/api/houses")
def library():
    h = store.houses.c
    with app.state.engine.connect() as db:
        return (
            db.execute(select(h.id, h.name, h.head).order_by(h.name, h.id))
            .mappings()
            .all()
        )


@app.post("/api/houses", status_code=201)
def new(request: New):
    with app.state.engine.begin() as db:
        b = request.bundle
        if b:
            for pin in b.fingerprints:
                if pin not in b.resources:
                    raise ValueError(
                        f"Missing pinned resource {pin}. Cannot reopen this revision."
                    )
            if b.fingerprints != store.fingerprints(b.resources):
                raise ValueError("Pinned resource content changed")
            key = store.create(
                db,
                request.name,
                b.source,
                b.resources,
                f"Imported {b.name} · revision {b.revision}",
            )
        else:
            key = store.create(db, request.name)
        return store.state(db, key)


@app.get("/api/houses/{key}")
def open_house(key: str):
    with app.state.engine.connect() as db:
        return store.state(db, key)


@app.post("/api/houses/{key}")
def edit(key: str, request: Edit):
    with app.state.engine.begin() as db:
        return store.state(db, store.change(db, key, request))


@app.get("/api/houses/{key}/revisions/{number}")
def snapshot(key: str, number: int):
    with app.state.engine.connect() as db:
        source = store.revision(db, key, number)["source"]
        return {
            "source": source,
            "model": parse(source, store.get(db, key)["resources"]),
        }


@app.get("/api/houses/{key}/revisions/{number}/export")
def export(key: str, number: int):
    with app.state.engine.connect() as db:
        h = store.get(db, key)
        return Bundle(
            version=1,
            house=key,
            revision=number,
            name=h["name"],
            source=store.revision(db, key, number)["source"],
            resources=h["resources"],
            fingerprints=store.fingerprints(h["resources"]),
        )

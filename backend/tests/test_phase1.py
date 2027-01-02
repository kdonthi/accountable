import pytest
from fastapi.testclient import TestClient

from backend import store
from backend.dsl import parse, length
from backend.main import app


@pytest.fixture
def library(tmp_path, monkeypatch):
    monkeypatch.setenv("HOUSEFORM_DB", str(tmp_path / "test.db"))
    with TestClient(app) as client:
        yield client


def sample(client):
    key = client.get("/api/houses").json()[0]["id"]
    return client.get(f"/api/houses/{key}/revisions/1/export").json()


def test_exact_units_and_model(library):
    b = sample(library)
    assert length("30in") == length("2.5ft") == length("762mm") == 762000
    with pytest.raises(ValueError):
        length("0.0001mm")
    model = parse(b["source"], b["resources"])
    items = {o["id"]: o for o in model["objects"]}
    assert items["Tap1"]["fields"] == dict(part="Faucet", host="Sink1", room="Kitchen")
    assert "parentRoom" not in items["Kitchen"]["fields"]
    assert items["KitchenView"]["fields"]["room"] == "Kitchen"
    assert (
        model["materials"][items["Rug1"]["materials"]["material.surface"]] == "Cotton"
    )
    assert model["header"]["datum"] == "SW finished floor"


@pytest.mark.parametrize(
    "line",
    [
        "room Kitchen use=kitchen at=(5mm,5mm)",
        "room Study use=study parentRoom=Kitchen at=(3m,1m)",
        "room Study use=study at=(8400mm,500mm)",
        "room R2 use=study parentRoom=R2 at=(5mm,5mm)",
        "fitting Tap2 part=Faucet host=Missing",
        "fitting Loop part=Tap host=Loop",
        "room R2 use=kitchen at=(9mm,2mm) level=L2",
        "view V kind=plan room=Sink1",
        "fixture R2 part=Rug at=(0mm,0mm) size=(1m,1m) material.surface=Steel",
        "window W6 wall=South offset=3200mm width=100mm height=100mm sill=850mm",
        "room Study use=office use=bedroom at=(10mm,10mm)",
        "room Study use=office at=(10mm,10mm) approved=yes",
    ],
)
def test_bad_edits_leave_valid_state_untouched(library, line):
    b = sample(library)
    url = "/api/houses/" + b["house"]
    before = library.get(url).json()
    response = library.post(
        url, json=dict(action="apply", base=1, source=b["source"] + line)
    )
    assert response.status_code == 422 and "Line" in response.json()["detail"]
    assert library.get(url).json() == before


def test_rollback_and_stale_write(library, monkeypatch):
    b = sample(library)
    url = "/api/houses/" + b["house"]
    edit = dict(action="apply", base=1, source=b["source"] + "# keep\n")
    state = library.post(url, json=edit).json()
    assert library.post(url, json=edit).status_code == 409
    original = store.add_commit

    def fail(*args):
        original(*args)
        raise RuntimeError("disk fault")

    monkeypatch.setattr(store, "add_commit", fail)
    with pytest.raises(RuntimeError):
        library.post(url, json=dict(action="save", base=state["base"], summary="Test"))
    assert library.get(url).json() == state


def test_export_after_restart_and_import_without_defaults(
    library, tmp_path, monkeypatch
):
    b = sample(library)
    source = (
        b["source"]
        + 'assumption A1 item=Sink1 text="Verify #2"\nsite Lot record=Survey@3\n'
    )
    url = "/api/houses/" + b["house"]
    library.post(
        url, json=dict(action="apply", base=1, source=source)
    ).raise_for_status()
    saved = library.post(
        url, json=dict(action="save", base=2, summary="Link site")
    ).json()
    assert saved["model"]["gaps"] == [
        "Lot · Missing Survey@3 for site",
        *parse(b["source"], b["resources"])["gaps"],
    ]
    bundle = library.get(url + "/revisions/2/export").json()
    engine = store.initialize(store.database_path())
    with engine.connect() as db:
        assert store.state(db, b["house"]) == saved
    engine.dispose()
    # No bundled demo files can be consulted during import.
    monkeypatch.setattr(store, "ROOT", tmp_path)
    created = library.post(
        "/api/houses", json=dict(name="Opened", bundle=bundle)
    ).json()
    assert created["id"] != saved["id"]
    assert created["model"] == saved["model"] and created["working"] == source
    bundle["resources"]["Demo@1"] += "wrong"
    assert (
        library.post("/api/houses", json=dict(name="Bad", bundle=bundle)).status_code
        == 422
    )
    del bundle["resources"]["Demo@1"]
    assert (
        "Demo@1"
        in library.post("/api/houses", json=dict(name="Bad", bundle=bundle)).text
    )
    assert len(library.get("/api/houses").json()) == 2


def test_restart_and_restore_window_in_copy(tmp_path, monkeypatch):
    monkeypatch.setenv("HOUSEFORM_DB", str(tmp_path / "restart.db"))
    with TestClient(app) as client:
        original = "/api/houses/" + sample(client)["house"]
        before = client.get(original).json()
        copy = client.post(original, json=dict(action="copy", base=1)).json()
        url = "/api/houses/" + copy["id"]
        source = copy["working"].replace("width=1450mm", "width=1250mm")
        client.post(
            url, json=dict(action="apply", base=1, source=source)
        ).raise_for_status()
        saved = client.post(
            url, json=dict(action="save", base=2, summary="Narrow W1")
        ).json()

    with TestClient(app) as client:
        assert client.get(url).json() == saved
        bundle = client.get(url + "/revisions/2/export").json()
        imported = client.post(
            "/api/houses", json=dict(name="Reopened", bundle=bundle)
        ).json()
        assert imported["model"] == saved["model"]
        restored = client.post(
            url, json=dict(action="restore", base=3, number=1)
        ).json()
        assert restored["head"] == 3 and restored["model"] == before["model"]
        assert client.get(url + "/revisions/2/export").json() == bundle
        assert client.get(original).json() == before


def test_object_name_and_preview_preserve_identity(library):
    key = library.get("/api/houses").json()[0]["id"]
    url = f"/api/houses/{key}"
    before = library.get(url).json()
    source = before["working"].replace("fixture Sink1 ", 'fixture Sink1 name="Prep sink" ')
    body = dict(action="apply", base=before["base"], source=source)
    preview = library.post(url + "/preview", json=body).json()
    assert library.get(url).json() == before
    sink = next(o for o in preview["objects"] if o["id"] == "Sink1")
    assert sink["fields"]["name"] == "Prep sink"
    assert preview["systems"]["links"] == before["model"]["systems"]["links"]
    assert library.post(url, json=body).json()["model"] == preview

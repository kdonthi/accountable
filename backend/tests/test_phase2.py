import pytest

from backend import store
from backend.dsl import parse, revise


@pytest.fixture
def design():
    return (store.ROOT / "Drift.home").read_text(), {
        "Studio@1": (store.ROOT / "Studio.json").read_text(),
        "Demo@1": (store.ROOT / "Demo.catalog").read_text(),
    }


def test_inherited_changes_only_and_height_preserved(design):
    source, resources = design
    source += "fixture Rug2 part=Rug at=(0m,0m) size=(1m,1m) # Keep text\n"
    body = (
        resources["Demo@1"]
        .split("\n", 1)[1]
        .replace("WovenWool,Cotton", "Cotton,WovenWool")
        .replace("height=10mm", "height=19mm")
    )
    updated, pins, affected = revise(source, resources, body, "test")
    assert affected == ["Rug2"]
    assert "# Keep text" in updated
    assert parse(source, resources) == parse(source, pins)
    rugs = [
        o for o in parse(updated, pins)["objects"] if o["fields"].get("part") == "Rug"
    ]
    assert [o["height"] for o in rugs] == [10000, 10000]
    assert all(o["materials"]["material.surface"] == "Cotton" for o in rugs)
    assert "material.surface" not in rugs[1]["fields"]
    with pytest.raises(ValueError, match="Rug1"):
        revise(updated, pins, body.replace("Cotton,WovenWool", "WovenWool"), "test")


@pytest.mark.parametrize(
    "line",
    [
        "class Door width=1mm depth=1mm height=1mm material.surface=Oak",
        "class Bed width=1mm depth=1mm height=1mm material.surface=Oak",
        "class Desk width=0mm depth=1mm height=1mm material.surface=Oak",
        "class Desk width=1mm depth=1mm height=1mm material.surface=Unknown",
    ],
)
def test_catalog_rejects_invalid_batch(design, line):
    source, resources = design
    with pytest.raises(ValueError):
        revise(source, resources, resources["Demo@1"].split("\n", 1)[1] + line, "test")


@pytest.mark.parametrize(
    "line",
    [
        "deck D wall=P1 offset=0mm width=1000mm depth=1200mm",
        "deck D wall=South offset=11m width=1000mm depth=1200mm",
        "wall P2 from=(9560mm,2200mm) to=(9560mm,0mm) part=PartitionA",
        "room Addition use=living at=(12m,1m)",
        "fixture F part=Rug at=(0m,0m) size=(1m,1m) height=2500mm",
        "node N part=Tee at=(1m,1m) cold.Unknown=direct",
    ],
)
def test_geometry_and_references(design, line):
    source, resources = design
    with pytest.raises(ValueError):
        parse(source + line, resources)


def test_enclosures_and_open_plan_rebuild_from_centerlines(design):
    _, resources = design
    shell = (store.ROOT / "Empty.home").read_text()
    labels = "room Living use=Living at=(1m,1m)\nroom Kitchen use=Kitchen at=(6m,1m)\n"
    partial = "wall A from=(2m,0mm) to=(2m,1.5m) part=PartitionA\n"
    close = "wall B from=(2m,1.5m) to=(0mm,1.5m) part=PartitionA\n"
    shared = parse(shell + labels + partial, resources)["spaces"]
    assert len(shared) == 1 and shared[0]["rooms"] == ["Living", "Kitchen"]
    enclosed = parse(shell + labels + partial + close, resources)["spaces"]
    assert sorted(s["area"] for s in enclosed) == [3, 22.96]
    assert all(s["walls"] == ["A", "B"] for s in enclosed)
    assert sum(s["area"] for s in enclosed) == shared[0]["area"]
    diagonal = "wall C from=(2m,0mm) to=(4m,2.2m) part=PartitionA\n"
    assert sorted(
        s["area"] for s in parse(shell + labels + diagonal, resources)["spaces"]
    ) == [6.6, 19.36]
    for extra in [
        "wall D from=(2m,1m) to=(2m,2m) part=PartitionA",
        "room Study use=Study at=(2m,1m)",
    ]:
        with pytest.raises(ValueError, match="overlaps|off the wall"):
            parse(shell + labels + partial + extra, resources)


def test_dotted_room_bounds_allow_shared_edges_but_no_nesting(design):
    _, resources = design
    shell = (store.ROOT / "Empty.home").read_text()
    source = shell + "room Living use=living at=(1m,1m) from=(0m,0m) to=(3m,2m)\n"
    adjacent = "room Study use=study at=(4m,1m) from=(3m,0m) to=(5m,2m)"
    model = parse(source + adjacent, resources)
    assert [o["zone"]["area"] for o in model["objects"] if o["kind"] == "room"] == [
        6,
        4,
    ]
    assert len(model["spaces"]) == 1 and model["spaces"][0]["area"] == 25.96
    for addition in [
        adjacent.replace("from=(3m", "from=(2m"),
        "room Nested use=study at=(1m,1m) from=(0m,0m) to=(2m,2m)",
        "room Nested use=study at=(1m,1m)",
        "room Broken use=study at=(4m,1m) from=(3m,0m)",
    ]:
        with pytest.raises(ValueError, match="overlaps|both corners"):
            parse(source + addition, resources)


def test_marks_keep_their_view_and_do_not_change_floor_or_services(design):
    source, pins = design
    before = parse(source, pins)
    note = 'mark Note view=Plan style=Callout label="Verify bearing" at=(3m,1m) from=(2m,1m) start=P1 startEdge=span startRatio=0.5\n'
    source += (
        note
        + 'mark Wet view=Plan style=Zone at=(9m,1m) from=(8m,0m) to=(10m,2m) label="Wet"\n'
    )
    source += "mark Dim view=Plan style=Dimension at=(3m,2m) from=(1m,1m) to=(2m,1m) end=P1 endEdge=span endRatio=0.5\n"
    after = parse(source, pins)
    assert after["spaces"] == before["spaces"]
    assert after["objects"][:-3] == before["objects"]
    assert after["objects"][-1]["fields"]["end"] == "P1"
    assert after["gaps"] == before["gaps"]
    assert any(
        "Missing target" in g
        for g in parse(source.replace("start=P1", "start=Gone"), pins)["gaps"]
    )
    for bad in [
        note.replace("0.5", "2"),
        note.replace("view=Plan", "view=R1"),
        note.replace("start=P1 ", ""),
    ]:
        with pytest.raises(ValueError):
            parse(source.replace(note, bad), pins)


def test_swing_sector_intersects_wall_fixture_and_second_leaf(design):
    _, pins = design
    source = (
        (store.ROOT / "Empty.home").read_text()
        + """door A wall=South offset=0mm width=1m height=2m hinge=start swing=right
door B wall=West offset=0mm width=1m height=2m hinge=start swing=left
wall Wall from=(500mm,400mm) to=(500mm,1200mm) part=PartitionA
fixture Stool1 part=Stool at=(200mm,200mm) size=(200mm,200mm)
fixture Clear part=Stool at=(900mm,900mm) size=(100mm,100mm)
"""
    )
    model = parse(source, pins)
    a, b = [o for o in model["objects"] if o["kind"] == "door"]
    assert set(a["collisions"]) == {"Wall", "Stool1", "B"}
    assert "A" in b["collisions"]
    assert model["objects"][-2]["clearance"]["distance"] == 100000
    assert any("unverified" in g for g in model["gaps"])


def test_egress_example_coordinates_and_references(design):
    from shapely import LineString, Point, box

    _, resources = design
    source = (store.ROOT / "Egress.home").read_text()
    model = parse(source, resources)
    fields = {o["id"]: o["fields"] for o in model["objects"]}
    door = fields["Entry"]
    exit_point = [door["offset"] + door["width"] / 2, 0]
    assert fields["Outside"]["from"] == exit_point
    for name in ["FromSleep", "FromBath"]:
        path = fields[name]
        assert path["to"] == exit_point and path["end"] == "Entry"
        line = LineString([path["from"], path["at"], path["to"]])
        for o in model["objects"]:
            if o["kind"] == "fixture":
                x, y = o["fields"]["at"]
                w, h = o["fields"]["size"]
                assert line.disjoint(box(x, y, x + w, y + h))
    f = fields["FromBath"]
    crossing = LineString([f["from"], f["at"]]).intersection(
        LineString([fields["Divider"]["from"], fields["Divider"]["to"]])
    )
    inside = fields["Inside"]
    assert crossing == Point(
        fields["Divider"]["from"][0], inside["offset"] + inside["width"] / 2
    )
    with pytest.raises(ValueError, match="exterior door"):
        parse(source.replace("end=Entry", "end=Inside"), resources)


def test_member_supports_and_drawing_references(design):
    source, resources = design
    source += """member Base part=Support at=(1m,1m) size=(400mm,400mm) height=500mm elevation=-500mm
member Post part=Column shape=Round at=(1m,1m) size=(200mm,200mm) height=2m elevation=0m seat=(100mm,100mm) host=Base
member Girder part=Beam at=(1m,1m) size=(3m,200mm) height=200mm elevation=2m seat=(100mm,100mm) host=Post seatEnd=(2900mm,100mm) endHost=Base
axis Grid1 plan=Plan direction=Horizontal offset=1m label="1"
view Cut kind=section plan=Plan direction=East offset=2m label="A"
"""
    model = parse(source, resources)
    assert any("Girder · Check bearing alignment with Base" in g for g in model["gaps"])
    assert not any("Post · Check bearing alignment" in g for g in model["gaps"])
    for old, new in [
        ("plan=Plan", "plan=Post"),
        ("direction=East", "direction=Down"),
        ("offset=1m", "offset=4m"),
        ("host=Base", "host=Missing"),
        ("seatEnd=(2900mm", "seatEnd=(4m"),
        ("endHost=Base", "endHost=Girder"),
        ("height=2m", "height=0m"),
        ("host=Base", "host=Girder"),
    ]:
        with pytest.raises(ValueError):
            parse(source.replace(old, new), resources)

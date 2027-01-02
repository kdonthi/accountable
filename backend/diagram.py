"""Floor-plan checks in model units. A swing is a geometric draft, never a clearance approval."""

from math import pi, cos, sin, hypot
from shapely import Point, LineString, Polygon, box
from shapely.ops import nearest_points

EDGES = {
    "shell": {"South", "North", "West", "East"},
    "room": {"South", "North", "West", "East"},
    "fixture": {"South", "North", "West", "East"},
    "wall": {"span"},
    "window": {"span"},
    "door": {"span"},
}


def check_mark(f, objects, require, gaps, key):
    view = objects.get(f["view"])
    require(
        view and view["kind"] == "view" and view["fields"]["kind"] == "plan",
        "Choose a plan view",
    )
    style = f["style"]
    require(
        style in ("Dimension", "Label", "Zone", "Flow", "Callout"),
        "Unknown diagram tool",
    )
    if style != "Dimension":
        require(bool(f.get("label", "").strip()), "Name this mark")
    if style in ("Zone", "Flow", "Dimension"):
        require(
            "from" in f and "to" in f and f["from"] != f["to"],
            "Choose two different points",
        )
    if style == "Zone":
        require(all(a != b for a, b in zip(f["from"], f["to"])), "Zone must have area")
    if style == "Callout":
        require("start" in f and "from" in f, "Pin the note to a feature")
    route = f.get("route")
    anchor = "end" if route == "egress" else "start"
    if route:
        require(
            style == "Flow" and anchor in f, "Connect the route to an exterior door"
        )
        door = objects.get(f[anchor])
        if door:
            require(
                door["kind"] == "door"
                and door["fields"]["wall"] in EDGES["shell"]
                and f.get(anchor + "Edge") == "span",
                "Choose an exterior door",
            )
    for end in ["start", "end"]:
        if end not in f:
            continue
        require(
            style == "Dimension"
            or (style == "Callout" and end == "start")
            or (route and end == anchor),
            "Unexpected reference",
        )
        target = objects.get(f[end])
        require(end + "Edge" in f and end + "Ratio" in f, "Missing anchor detail")
        if not target or f[end + "Edge"] not in EDGES.get(target["kind"], set()):
            gaps.append(
                f"{key} · Missing target {f[end]}. Reattach or remove this mark."
            )


def floor_checks(objects, width, depth, gaps):
    walls = {
        "North": [(0, depth), (width, depth)],
        "South": [(0, 0), (width, 0)],
        "East": [(width, 0), (width, depth)],
        "West": [(0, 0), (0, depth)],
    }
    shapes = {}
    for key, o in objects.items():
        f = o["fields"]
        if o["kind"] == "wall":
            walls[key] = [f["from"], f["to"]]
        elif (o["kind"] == "fixture" and f["part"] != "Rug") or (
            o["kind"] == "member" and f["part"] == "Column"
        ):
            x, y = f["at"]
            w, h = f["size"]
            shapes[key] = (
                Point(x + w / 2, y + h / 2).buffer(w / 2)
                if f.get("shape") == "Round"
                else box(x, y, x + w, y + h)
            )
    shapes.update({k: LineString(v) for k, v in walls.items()})
    for key, o in objects.items():
        if o["kind"] != "fixture" or key not in shapes:
            continue
        others = [
            (shape.distance(shapes[key]), k) for k, shape in shapes.items() if k != key
        ]
        distance, other = min(others)
        ends = nearest_points(shapes[key], shapes[other])
        o["clearance"] = {
            "target": other,
            "distance": distance,
            "points": [list(p.coords[0]) for p in ends],
        }
    swings = {}
    for key, o in objects.items():
        if o["kind"] != "door":
            continue
        f = o["fields"]
        (x, y), (u, v) = walls[f["wall"]]
        span = hypot(u - x, v - y)
        dx, dy = (u - x) / span, (v - y) / span
        radius = f["width"]
        reverse = f["hinge"] == "end"
        offset = f["offset"] + (radius if reverse else 0)
        x, y = x + dx * offset, y + dy * offset
        arc = []
        for i in range(91):
            angle = i * pi / 180
            a = cos(angle) * radius * (-1 if reverse else 1)
            b = sin(angle) * radius * (-1 if f["swing"] == "left" else 1)
            arc.append([x + dx * a - dy * b, y + dy * a + dx * b])
        swings[key] = Polygon([(x, y), *arc])
        o["sweep"] = [[x, y], *arc]
    for key, sector in swings.items():
        door = objects[key]
        hits = []
        for other, shape in {**shapes, **swings}.items():
            if other in (key, door["fields"]["wall"]):
                continue
            if sector.intersection(shape).area > 1 or (
                other in walls and sector.buffer(-1).intersects(shape)
            ):
                hits.append(other)
        door["collisions"] = hits
        if hits:
            gaps.append(f"{key} · Swing intersects {', '.join(hits)}")
        gaps.append(f"{key} · Clearance rule and finished faces unverified")

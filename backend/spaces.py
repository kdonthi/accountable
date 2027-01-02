"""Reconstruct floor regions from the shell and measured partition centerlines."""

from shapely import LineString, Point, Polygon, box
from shapely.ops import polygonize, unary_union


def floor_spaces(objects, width, depth):
    shell = box(0, 0, width, depth).boundary
    partitions = {}
    labels = {}
    for key, obj in objects.items():
        f = obj["fields"]
        if obj["kind"] == "wall":
            segment = LineString([f["from"], f["to"]])
            for other in [shell, *partitions.values()]:
                if segment.intersection(other).length:
                    raise ValueError(
                        f"Line {obj['line']} · {key} overlaps an existing wall. Reuse that boundary."
                    )
            partitions[key] = segment
        if obj["kind"] == "room":
            labels[key] = Point(f["at"])
    network = unary_union([shell, *partitions.values()])
    for key, point in labels.items():
        if network.covers(point):
            raise ValueError(
                f"Line {objects[key]['line']} · Move {key} off the wall to identify its space."
            )
    spaces = []
    for face in polygonize(network):
        keys = [key for key, point in labels.items() if face.contains(point)]
        room_areas(face, keys, objects)
        spaces.append(
            {
                "rings": [
                    [list(p) for p in ring.coords]
                    for ring in [face.exterior, *face.interiors]
                ],
                "bounds": list(face.bounds),
                "area": face.area / 1e12,
                "walls": [
                    key
                    for key, line in partitions.items()
                    if face.boundary.intersection(line).length
                ],
                "rooms": keys,
            }
        )
    return spaces


def room_areas(face, keys, objects):
    """Clip use boundaries to their physical space. Shared edges have no area."""
    used = {}
    for key in keys:
        obj = objects[key]
        f = obj["fields"]
        x, y = f["at"]
        if "from" in f:
            bounds = [*f["from"], *f["to"]]
        else:
            # Older plans only stored labels. Divide their footprints at midpoints.
            bounds = [x - 1200000, face.bounds[1], x + 1200000, face.bounds[3]]
            for other in keys:
                if key == other or "from" in objects[other]["fields"]:
                    continue
                u, v = objects[other]["fields"]["at"]
                if (u, v) == (x, y):
                    raise ValueError(f"Line {obj['line']} · {key} overlaps {other}")
                axis = int(abs(y - v) > abs(x - u))
                a, b = (y, v) if axis else (x, u)
                i = axis if a > b else axis + 2
                bounds[i] = (max if a > b else min)(bounds[i], (a + b) / 2)
        shape = face.intersection(box(*bounds))
        if shape.geom_type != "Polygon":
            shape = next(p for p in shape.geoms if p.contains(Point(x, y)))
        for other, prior in used.items():
            if shape.intersection(prior).area > 0:
                raise ValueError(
                    f"Line {obj['line']} · {key} overlaps {other}. Choose an unassigned area or resize the room."
                )
        used[key] = shape
        obj["zone"] = {
            "bounds": list(shape.bounds),
            "area": shape.area / 1e12,
            "rings": [
                [list(p) for p in ring.coords]
                for ring in [shape.exterior, *shape.interiors]
            ],
        }


def inside_room(room, at):
    exterior, *holes = room["zone"]["rings"]
    return Polygon(exterior, holes).contains(Point(at))


def validate_room_edit(rooms, previous_model):
    old = {o["id"]: o for o in previous_model["objects"] if o["kind"] == "room"}
    for room in rooms:
        f = room["fields"]
        previous = old.get(room["id"], {}).get("fields", {})
        if "parentRoom" in f and f["parentRoom"] != previous.get("parentRoom"):
            raise ValueError(
                f"Line {room['line']} · Rooms cannot have a parent room. Choose an unassigned area."
            )
        if "from" not in f and f["at"] != previous.get("at"):
            # An implicit label must not shrink an unchanged neighbor to make space.
            for other in rooms:
                prior = old.get(other["id"])
                if (
                    other is not room
                    and prior
                    and prior["fields"] == other["fields"]
                    and inside_room(prior, f["at"])
                ):
                    raise ValueError(
                        f"Line {room['line']} · {room['id']} overlaps {other['id']}. Choose an unassigned area."
                    )

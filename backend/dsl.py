"""Keep the original text. Resolve a fresh, read-only projection for each revision."""

import json
import re
from fractions import Fraction
from graphlib import TopologicalSorter

from .catalog import ID, PIN, Template, catalog
from .diagram import check_mark, floor_checks
from .spaces import floor_spaces
from .systems import NODE_PARTS, inspect

FIELDS = {
    "home": ("version template catalog", "units datum level"),
    "shell": ("part lining", "systems"),
    "room": ("use at", "label parentRoom level from to"),
    "view": (
        "kind",
        "level room item system scale plan direction offset label cutHeight",
    ),
    "axis": ("plan direction offset label", ""),
    "member": ("part at size elevation height", "shape seat seatEnd host endHost room"),
    "wall": ("from to part", "level bearing"),
    "mark": (
        "view style at",
        "from to label route start startEdge startRatio end endEdge endRatio",
    ),
    "door": ("wall offset width height hinge swing", "part room"),
    "window": ("wall offset width height sill", "part room"),
    "fixture": ("part at size", "room wall level height"),
    "fitting": ("part host", "room"),
    "roof": ("assembly", "evidence rise"),
    "deck": ("wall offset width depth", ""),
    "node": ("part at", "room fuel circuits spec"),
    "site": ("record", ""),
    "supports": ("schedule", ""),
    "assumption": ("text", "item"),
}
UNITS = {"mm": 1000, "cm": 10000, "m": 1000000, "in": 25400, "ft": 304800}
SIDES = {"North", "South", "East", "West"}
TOKEN = re.compile(r'([A-Za-z][A-Za-z0-9_.]*)=("(?:[^"\\]|\\.)*"|[^\s"#]+)(?=\s|#|$)')


def length(value):
    match = re.fullmatch(r"(-?[0-9]+(?:\.[0-9]+)?)(mm|cm|m|in|ft)", value)
    if not match:
        raise ValueError(f"Expected a length with units, got {value}")
    number, unit = match.groups()
    exact = Fraction(number) * UNITS[unit]
    if exact.denominator != 1 or abs(exact) > 2**53 - 1:
        raise ValueError("Length must fit exact whole micrometres")
    return int(exact)


def convert(key, value):
    if key in ("startRatio", "endRatio"):
        if not re.fullmatch(r"0(?:\.[0-9]+)?|1(?:\.0+)?", value):
            raise ValueError("Anchor ratio must be between zero and one")
        return value
    if key.startswith("cold."):
        if value == "direct":
            return value
        key = "at"
    if key in ("at", "size", "from", "to", "seat", "seatEnd"):
        if not re.fullmatch(r"\([^,]+,[^,]+\)", value):
            raise ValueError(f"Expected a pair for {key}")
        result = [length(v) for v in value[1:-1].split(",")]
        if key == "size" and min(result) <= 0:
            raise ValueError("Size must be positive")
        return result
    if key in (
        "offset",
        "width",
        "height",
        "sill",
        "rise",
        "depth",
        "elevation",
        "cutHeight",
    ):
        return length(value)
    if key in ("name", "label", "datum", "text", "systems", "spec") or key.startswith("link."):
        if not value.startswith('"'):
            raise ValueError(f"Quote {key}")
        decoded = json.loads(value)
        if key == "name" and (
            not decoded.strip() or not decoded.isprintable() or len(decoded) > 60
        ):
            raise ValueError("Use a name of 1 to 60 printable characters")
        decoded.encode()
        return decoded
    choices = {
        "route": ["egress", "evacuation"],
        "bearing": ["proposed"],
        "version": ["1"],
        "circuits": [str(i) for i in range(1, 100)],
        "hinge": ["start", "end"],
        "swing": ["left", "right"],
        "units": UNITS,
    }
    if key in choices:
        if value not in choices[key]:
            raise ValueError(f"Unsupported {key} {value}")
    elif not re.fullmatch(
        PIN if key in ("template", "catalog", "record", "schedule", "evidence") else ID,
        value,
    ):
        raise ValueError(f"Invalid {key} {value}")
    return value


def declaration(line):
    kind, tail = line.split(maxsplit=1)
    if kind not in FIELDS:
        raise ValueError(f"Unknown declaration {kind}")
    key = None
    if kind != "home":
        key, tail = tail.split(maxsplit=1)
        if not re.fullmatch(ID, key) or key in SIDES:
            raise ValueError(f"Invalid ID {key}")
    required, optional = (set(s.split()) for s in FIELDS[kind])
    if kind in (
        "shell", "member", "wall", "door", "window", "fixture",
        "fitting", "roof", "deck", "node",
    ):
        optional.add("name")
    fields = {}
    while tail and not tail.startswith("#"):
        match = TOKEN.match(tail)
        if not match:
            raise ValueError(f"Invalid field near {tail[:32]}")
        name, value = match.groups()
        if name in fields or (
            name not in required | optional
            and not (
                kind in ("fixture", "node")
                and re.fullmatch(r"(?:cold|link)\." + ID, name)
            )
            and not (kind == "fixture" and re.fullmatch(r"material\." + ID, name))
        ):
            raise ValueError(f"Unknown or repeated field {name}")
        fields[name] = convert(name, value)
        tail = tail[match.end() :].lstrip()
    if missing := required - fields.keys():
        raise ValueError("Missing " + ", ".join(sorted(missing)))
    return kind, key, fields


def parse(source: str, resources: dict[str, str]):
    header, objects = {}, {}
    for line_no, raw in enumerate(source.splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        try:
            kind, key, fields = declaration(line)
            if not header:
                if kind != "home":
                    raise ValueError("Start with home")
                header = fields
                continue
            if kind == "home" or (kind == "shell") != (not objects):
                raise ValueError("Expected one home followed by one shell")
            if key in objects:
                raise ValueError(f"Duplicate ID {key}")
            objects[key] = {"id": key, "kind": kind, "line": line_no, "fields": fields}
        except ValueError as error:
            raise ValueError(f"Line {line_no} · {error}") from error
    if not objects:
        raise ValueError("Missing home or shell")
    for key in ("catalog", "template"):
        if not resources.get(header[key]):
            raise ValueError(
                f"Missing {header[key]} for {key}. Cannot reconstruct the plan."
            )
    template = Template.model_validate_json(resources[header["template"]])
    materials, classes = catalog(resources[header["catalog"]], header["catalog"])
    width, depth, height = map(length, template.inside)
    if min(width, depth, height) <= 0:
        raise ValueError("Invalid template dimensions")
    gaps = []
    openings = {}
    bearings = TopologicalSorter()
    roof_seen = False
    for key, record in objects.items():
        f, kind = record["fields"], record["kind"]

        def require(condition, message):
            if not condition:
                raise ValueError(f"Line {record['line']} · {key} · {message}")

        if kind == "member":
            part = f["part"]
            require(
                part in ("Column", "Support", "Beam", "Skylight", "Soffit", "Void"),
                "Unknown member",
            )
            x, y = f["at"]
            w, d = f["size"]
            require(
                0 <= x <= width - w and 0 <= y <= depth - d and f["height"] > 0,
                "Check member footprint and height",
            )
            record["height"] = f["height"]
            if part == "Column":
                require(
                    f.get("shape") in ("Square", "Round") and w == d,
                    "Column width and depth must match",
                )
            else:
                require("shape" not in f, "Only columns have a shape")
            for seat, host in (("seat", "host"), ("seatEnd", "endHost")):
                if seat in f:
                    a, b = f[seat]
                    require(0 <= a <= w and 0 <= b <= d, "Bearing outside member")
                if seat == "seatEnd":
                    require(
                        part == "Beam" or not (seat in f or host in f),
                        "Second bearing only for beams",
                    )
                    if part != "Beam":
                        continue
                if host in f:
                    bearings.add(key, f[host])
                    target = objects.get(f[host], {})
                    require(
                        target.get("kind")
                        in ("shell", "wall", "roof", "deck", "member")
                        and f[host] != key,
                        "Invalid structural host",
                    )
                    if target.get("kind") == "member":
                        tf = target["fields"]
                        require(
                            tf["part"] in ("Support", "Column", "Beam"),
                            "Invalid bearing host",
                        )
                        if seat in f:
                            u, v = tf["at"]
                            p, q = tf["size"]
                            if not (
                                u <= x + a <= u + p
                                and v <= y + b <= v + q
                                and tf["elevation"] + tf["height"] == f["elevation"]
                            ):
                                gaps.append(
                                    f"{key} · Check bearing alignment with {f[host]}"
                                )
                if part in ("Column", "Support", "Beam") and (
                    seat not in f or host not in f
                ):
                    gaps.append(f"{key} · Missing bearing point or {host}")
            gaps.append(f"{key} · Verify loads, connections and engineering evidence")
        if kind in ("view", "axis"):
            if kind == "axis" or f.get("kind") in ("section", "elevation"):
                plan = objects.get(f.get("plan"), {})
                require(
                    plan.get("kind") == "view" and plan["fields"]["kind"] == "plan",
                    "Missing source plan",
                )
                directions = ("Vertical", "Horizontal") if kind == "axis" else SIDES
                require(
                    f.get("direction") in directions and f.get("label", "").strip(),
                    "Choose direction and label",
                )
                limit = (
                    width if f["direction"] in ("Vertical", "East", "West") else depth
                )
                require(0 <= f.get("offset", -1) <= limit, "Reference outside plan")
            else:
                require(
                    not any(k in f for k in ("plan", "direction", "offset")),
                    "Expected a section or elevation",
                )
            if "cutHeight" in f:
                require(
                    f.get("kind") == "plan" and f["cutHeight"] >= 0,
                    "Check plan cut height",
                )
        if kind == "mark":
            check_mark(f, objects, require, gaps, key)
        if f.get("bearing"):
            gaps.append(
                f"{key} · Proposed load-bearing wall needs structural verification"
            )
        if kind == "shell":
            require(
                (f["part"], f["lining"]) == (template.shell, template.lining),
                "Unknown shell or lining",
            )
        require(
            f.get("level", header.get("level", "L1")) == header.get("level", "L1"),
            "Unknown level",
        )
        for field in ("room", "parentRoom", "host", "item"):
            if field in f:
                target = objects.get(f[field])
                allowed = (
                    {"room"}
                    if field in ("room", "parentRoom")
                    else set(FIELDS) - {"room", "view", "assumption"}
                )
                require(
                    target and target["kind"] in allowed, f"Invalid {field} {f[field]}"
                )
        for field in ("parentRoom", "host"):
            seen, node = set(), record
            while field in node["fields"]:
                require(node["id"] not in seen, f"{field} cycle")
                seen.add(node["id"])
                node = objects.get(node["fields"][field])
                require(node, f"Missing {field}")
        for field in ("record", "schedule", "evidence"):
            if field in f and not resources.get(f[field]):
                gaps.append(f"{key} · Missing {f[field]} for {kind}")
        if "wall" in f:
            require(
                f["wall"] in SIDES or objects.get(f["wall"], {}).get("kind") == "wall",
                "Missing host wall",
            )
        wet = {
            "Sink",
            "KitchenSink",
            "Vanity",
            "Toilet",
            "Shower",
            "Inlet",
            "Tee",
            "Heater",
        }
        if kind == "node":
            require(f["part"] in NODE_PARTS, "Unknown system device")
            x, y = f["at"]
            require(0 <= x <= width and 0 <= y <= depth, "Node outside shell")
        for name, via in f.items():
            if name.startswith("cold."):
                dest = name[5:]
                require(
                    dest != key
                    and dest in objects
                    and objects[dest]["kind"] in ("fixture", "node")
                    and objects[dest]["fields"]["part"] in wet
                    and f["part"] in wet,
                    "Invalid water endpoint",
                )
                if via != "direct":
                    require(
                        0 <= via[0] <= width and 0 <= via[1] <= depth,
                        "Bend outside shell",
                    )
        if kind == "deck":
            span = width if f["wall"] in ("North", "South") else depth
            require(
                f["wall"] in SIDES
                and f["width"] > 0
                and f["depth"] > 0
                and 0 <= f["offset"] <= span - f["width"],
                "Deck must attach to an exterior wall",
            )
            gaps.append(f"{key} · Verify deck supports, attachment and drainage")
        if kind in ("room", "fixture"):
            x, y = f["at"]
            w, d = f.get("size", (0, 0))
            require(0 <= x <= width - w and 0 <= y <= depth - d, "Outside shell")
            if kind == "room":
                require(0 < x < width and 0 < y < depth, "Place label inside shell")
                if "from" in f or "to" in f:
                    require(
                        "from" in f and "to" in f, "Room boundaries need both corners"
                    )
                    l, b = f["from"]
                    r, t = f["to"]
                    require(
                        0 <= l < x < r <= width and 0 <= b < y < t <= depth,
                        "Keep the label inside its room and the room inside the shell",
                    )
            else:
                cls = classes.get(f["part"])
                require(cls, f"Missing class {f['part']}")
                record["height"] = f.get("height", length(cls["height"]))
                require(0 < record["height"] <= height, "Fixture height outside shell")
                for name, value in f.items():
                    if name.startswith("material."):
                        require(value in cls.get(name, []), f"Invalid {name} {value}")
                record["materials"] = {
                    name: f.get(name, values[0])
                    for name, values in cls.items()
                    if name.startswith("material.")
                }
        elif kind == "wall":
            require(
                f["part"] in template.walls and f["from"] != f["to"],
                "Invalid partition",
            )
            for x, y in (f["from"], f["to"]):
                require(0 <= x <= width and 0 <= y <= depth, "Wall outside shell")
        elif kind in ("window", "door"):
            wall = f["wall"]
            require(
                f.get("part", getattr(template, kind)) == getattr(template, kind),
                "Unknown opening type",
            )
            if wall in SIDES:
                span2 = (width if wall in ("North", "South") else depth) ** 2
            else:
                host = objects[wall]["fields"]
                span2 = sum((a - b) ** 2 for a, b in zip(host["from"], host["to"]))
            x, z = f["offset"], f.get("sill", 0)
            right, top = x + f["width"], z + f["height"]
            require(
                0 <= x < right and right**2 <= span2 and 0 <= z < top <= height,
                "Opening outside wall",
            )
            for a, b, c, d in openings.setdefault(wall, []):
                require(
                    right <= a or x >= b or top <= c or z >= d, "Overlapping openings"
                )
            openings[wall].append((x, right, z, top))
        elif kind == "fitting":
            parent = objects[f["host"]]["fields"]
            require(
                parent.get("part") in template.hosts.get(f["part"], []),
                "Incompatible host",
            )
        elif kind == "roof":
            require(not roof_seen, "Only one roof per shell")
            roof_seen = True
            require(f.get("rise", 0) >= 0, "Roof rise must be nonnegative")
            if f.get("rise"):
                gaps.append(f"{key} · Review roof support, drainage and penetrations")
            require(f["assembly"] in template.roofs, "Unknown roof assembly")
    bearings.prepare()
    floor_checks(objects, width, depth, gaps)
    return {
        "header": header,
        "systems": inspect(
            objects, next(iter(objects.values())), gaps, [width, depth, height]
        ),
        "spaces": floor_spaces(objects, width, depth),
        "objects": list(objects.values()),
        "materials": materials,
        "classes": classes,
        "catalog": resources[header["catalog"]],
        "hosts": template.hosts,
        "wallType": template.walls[0] if template.walls else None,
        "inside": [width, depth, height],
        "gaps": gaps,
        "assumption": template.assumption,
    }


def revise(source, resources, body, house):
    """Pin an immutable catalog and freeze heights previously implicit in the class."""

    before = parse(source, resources)
    old = before["header"]["catalog"]
    prefix = f"House{house}@"
    version = (
        max(
            (int(k.split("@")[1]) for k in resources if k.startswith(prefix)), default=0
        )
        + 1
    )
    pin = prefix + str(version)
    text = f"catalog {pin}\n{body.strip()}\n"
    materials, classes = catalog(text, pin)
    if not before["classes"].keys() <= classes.keys() or any(
        materials.get(k) != v for k, v in before["materials"].items()
    ):
        raise ValueError("Keep existing class IDs and material definitions")
    if resources[old].split("\n", 1)[-1].strip() == body.strip():
        raise ValueError("No catalog changes")
    lines = source.splitlines(keepends=True)
    for i, line in enumerate(lines):
        if line.lstrip().startswith("home"):
            lines[i] = re.sub(
                r'("(?:[^"\\]|\\.)*")|(?<=\s)catalog=' + re.escape(old) + r"(?=\s|#|$)",
                lambda m: m[1] or "catalog=" + pin,
                line,
            )
            break
    for obj in before["objects"]:
        f = obj["fields"]
        if (
            obj["kind"] == "fixture"
            and "height" not in f
            and classes[f["part"]]["height"] != before["classes"][f["part"]]["height"]
        ):
            i = obj["line"] - 1
            lines[i] = re.sub(
                r"^(\s*fixture\s+\w+)",
                lambda m: m[0] + " height=" + before["classes"][f["part"]]["height"],
                lines[i],
            )
    source = "".join(lines)
    resources = {**resources, pin: text}
    after = parse(source, resources)
    affected = [
        a["id"]
        for a, b in zip(before["objects"], after["objects"])
        if a.get("materials") != b.get("materials")
    ]
    return source, resources, affected

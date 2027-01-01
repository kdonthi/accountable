"""Keep the original text. Resolve a fresh, read-only projection for each revision."""

import json
import re
from fractions import Fraction

from .catalog import ID, PIN, Template, catalog

FIELDS = {
    "home": ("version template catalog", "units datum level"),
    "shell": ("part lining", ""),
    "room": ("use at", "label parentRoom level"),
    "view": ("kind", "level room item system scale"),
    "wall": ("from to part", "level"),
    "door": ("wall offset width height hinge swing", "part room"),
    "window": ("wall offset width height sill", "part room"),
    "fixture": ("part at size", "room wall level"),
    "fitting": ("part host", "room"),
    "roof": ("assembly", "evidence"),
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
    if key in ("at", "size", "from", "to"):
        if not re.fullmatch(r"\([^,]+,[^,]+\)", value):
            raise ValueError(f"Expected a pair for {key}")
        result = [length(v) for v in value[1:-1].split(",")]
        if key == "size" and min(result) <= 0:
            raise ValueError("Size must be positive")
        return result
    if key in ("offset", "width", "height", "sill"):
        return length(value)
    if key in ("label", "datum", "text"):
        if not value.startswith('"'):
            raise ValueError(f"Quote {key}")
        decoded = json.loads(value)
        decoded.encode()
        return decoded
    choices = {
        "version": ["1"],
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
    fields = {}
    while tail and not tail.startswith("#"):
        match = TOKEN.match(tail)
        if not match:
            raise ValueError(f"Invalid field near {tail[:32]}")
        name, value = match.groups()
        if name in fields or (
            name not in required | optional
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
    for key, record in objects.items():
        f, kind = record["fields"], record["kind"]

        def require(condition, message):
            if not condition:
                raise ValueError(f"Line {record['line']} · {key} · {message}")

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
        if kind in ("room", "fixture"):
            x, y = f["at"]
            w, d = f.get("size", (0, 0))
            require(0 <= x <= width - w and 0 <= y <= depth - d, "Outside shell")
            if kind == "room":
                require(0 < x < width and 0 < y < depth, "Place label inside shell")
            else:
                cls = classes.get(f["part"])
                require(cls, f"Missing class {f['part']}")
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
            require(f["assembly"] in template.roofs, "Unknown roof assembly")
    return {
        "header": header,
        "objects": list(objects.values()),
        "materials": materials,
        "inside": [width, depth, height],
        "gaps": gaps,
        "assumption": template.assumption,
    }

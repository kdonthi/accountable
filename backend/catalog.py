import json
import re
from pathlib import Path

from pydantic import BaseModel, ConfigDict

ROOT = Path(__file__).parent / "resources"
ID = r"[A-Za-z][A-Za-z0-9_]*"
PIN = ID + r"@[1-9][0-9]*"


class Template(BaseModel):
    model_config = ConfigDict(extra="forbid")
    shell: str
    lining: str
    inside: tuple[str, str, str]
    walls: list[str]
    roofs: list[str]
    window: str
    door: str
    hosts: dict[str, list[str]]
    scope: str
    assumption: str


def catalog(text, pin):
    lines = [s.strip() for s in text.splitlines() if s.strip()]
    if not lines or lines[0] != f"catalog {pin}":
        raise ValueError(f"Expected catalog {pin}")
    materials, classes = {}, {}
    for line in lines[1:]:
        kind, key, fields = line.split(maxsplit=2)
        if not re.fullmatch(ID, key) or key in materials or key in classes:
            raise ValueError(f"Invalid or duplicate catalog ID {key}")
        if kind == "material":
            name = json.loads(fields)
            if not isinstance(name, str) or not name.strip():
                raise ValueError(f"Missing material name for {key}")
            materials[key] = name
            continue
        if kind != "class":
            raise ValueError(f"Unknown catalog declaration {kind}")
        if key.lower() in {
            "wall",
            "shell",
            "room",
            "door",
            "window",
            "deck",
            "roof",
            "view",
            "node",
            "fixture",
            "fitting",
            "faucet",
            "trap",
            "aerator",
            "site",
            "supports",
            "assumption",
            "house",
            "north",
            "south",
            "east",
            "west",
        }:
            raise ValueError(f"Reserved item type {key}")
        properties = {}
        for field in fields.split():
            name, value = field.split("=", 1)
            if name in properties:
                raise ValueError(f"Repeated {name} in {key}")
            if name in ("width", "depth", "height") and re.fullmatch(
                "[1-9][0-9]*mm", value
            ):
                if int(value[:-2]) > (2**53 - 1) // 1000:
                    raise ValueError("Dimension too large")
                properties[name] = value
            elif re.fullmatch(r"material\." + ID, name):
                properties[name] = value.split(",")
            else:
                raise ValueError(f"Invalid {key} field {field}")
        if not {"width", "depth", "height"} <= properties.keys() or len(properties) < 4:
            raise ValueError(f"Incomplete class {key}")
        classes[key] = properties
    for key, properties in classes.items():
        for name, choices in properties.items():
            if name.startswith("material.") and (
                len(set(choices)) != len(choices)
                or not set(choices) <= materials.keys()
            ):
                raise ValueError(f"Invalid material choices for {key} {name}")
    return materials, classes

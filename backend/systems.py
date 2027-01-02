"""Versioned service vocabulary. Geometry on a physical path is in mm."""

import itertools
import json
import math
import re

from pydantic import BaseModel, ConfigDict, Field

PIN = "Systems@1"
WET = ["Sink", "KitchenSink", "Shower", "Vanity"]
OUT = [*WET, "Toilet"]
PIPE = {"Diameter (mm)": [], "Material": ["PEX", "Copper", "PVC"]}
NAMES = [
    "Plumbing",
    "Electrical",
    "HVAC",
    "Communications",
    "Fire and safety",
    "Gas",
    "Site utilities",
    "Energy",
]


def rule(index, verb, pairs, fields, physical=True):
    return {
        "system": NAMES[index],
        "verb": verb,
        "pairs": pairs,
        "fields": fields,
        "physical": physical,
        "unique": "source"
        if verb == "drains to"
        else None
        if index == 4 or verb == "controls"
        else "target",
    }


def supply(source, fixtures):
    return {
        source: ["Tee", "Valve", *fixtures],
        "Tee": ["Valve", "Tee", *fixtures],
        "Valve": ["Tee", *fixtures],
    }


RULES = {
    "Cold water": rule(0, "supplies", supply("Inlet", OUT + ["Heater"]), PIPE),
    "Hot water": rule(0, "supplies", supply("Heater", WET), PIPE),
    "Waste": rule(
        0,
        "drains to",
        {**{k: ["Tee", "Drain"] for k in OUT}, "Tee": ["Drain", "Tee"]},
        {**PIPE, "Slope (%)": []},
    ),
    "Vent": rule(0, "vents to", {k: ["Vent"] for k in [*OUT, "Tee", "Drain"]}, PIPE),
    "Power": rule(
        1,
        "powers",
        {
            "Panel": [
                "Outlet",
                "Light",
                "Switch",
                "AirHandler",
                "Heater",
                "Fridge",
                "Hob",
            ]
        },
        {"Circuit": []},
    ),
    "Lighting control": rule(
        1,
        "controls",
        {"Switch": ["Light"]},
        {"Mode": ["On / off", "Dimmer", "Scene"]},
        False,
    ),
    "Supply air": rule(
        2,
        "delivers air to",
        {"AirHandler": ["Branch", "Diffuser"], "Branch": ["Branch", "Diffuser"]},
        {"Airflow (L/s)": [], "Shape": ["Round", "Rectangular"]},
    ),
    "Data network": rule(
        3,
        "links to",
        {"Router": ["NetworkSwitch"], "NetworkSwitch": ["DataJack", "AccessPoint"]},
        {"Medium": ["Copper", "Fiber", "Wireless"], "Speed (Mbps)": []},
    ),
    "Alarm interconnect": rule(
        4,
        "interconnects with",
        {"Smoke": ["Smoke", "COAlarm"], "COAlarm": ["Smoke", "COAlarm"]},
        {"Interconnect": ["Wired", "Wireless"], "Group": []},
    ),
    "Fuel supply": rule(
        5,
        "feeds",
        {"Meter": ["GasValve"], "GasValve": ["Appliance", "Hob"]},
        {
            "Fuel": ["Natural gas", "Propane"],
            "Pipe": ["Steel", "Copper"],
            "Diameter (mm)": [],
        },
    ),
    "Service entry": rule(
        6,
        "serves",
        {"Main": ["Boundary"], "Boundary": ["Entry"]},
        {"Utility": ["Water", "Power", "Data"], "Route": ["Underground", "Overhead"]},
        False,
    ),
    "Solar and storage": rule(
        7,
        "exchanges power with",
        {"Solar": ["Inverter"], "Inverter": ["Battery", "Panel"]},
        {"Interface": ["AC", "DC"], "Rating (kW)": []},
        False,
    ),
}
PARTS = {p for r in RULES.values() for k, v in r["pairs"].items() for p in [k, *v]}
OBJECT_FIELDS = {
    "Panel": {"Capacity (A)": [], "Voltage (V)": []},
    "Light": {"Load (W)": [], "Lamp": ["LED", "Other"]},
    "Outlet": {"Protection": ["GFCI", "AFCI", "Other"]},
    "AirHandler": {"Capacity (kW)": []},
    "Diffuser": {"Design airflow (L/s)": []},
    "NetworkSwitch": {"Ports": []},
    "Router": {"Ports": []},
    "Smoke": {"Power": ["Battery", "Wired"]},
    "COAlarm": {"Power": ["Battery", "Wired"]},
    "Appliance": {"Demand (kW)": []},
    "Main": {"Survey": ["Assumed", "Pending"]},
    "Entry": {"Survey": ["Assumed", "Pending"]},
    "Solar": {"Capacity (kW)": []},
    "Battery": {"Capacity (kWh)": []},
    "Inverter": {"Rating (kW)": []},
    "Heater": {"Volume (L)": []},
}
NODE_PARTS = PARTS - set(OUT + ["Fridge", "Hob"])


class Link(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)
    service: str
    target: str
    values: dict[str, str] = Field(default_factory=dict)
    path: list[list[float]] = Field(default_factory=list)


def center(obj):
    f = obj["fields"]
    return [(x + w / 2) / 1000 for x, w in zip(f["at"], f.get("size", [0, 0]))]


def logical(service, values):
    return not RULES[service]["physical"] or "Wireless" in values.values()


def check_values(fields, values, key):
    if not isinstance(values, dict):
        raise ValueError("Expected a property map")  # noqa: TRY004 - DSL errors are HTTP 422
    for label, x in values.items():
        options = fields.get(label)
        if (
            not isinstance(x, str)
            or options is None
            or (options and x not in options)
            or (
                not options
                and not (re.fullmatch(r"[0-9]+(?:\.[0-9]+)?", x) and 0 < float(x) < 1e9)
            )
        ):
            raise ValueError(f"{key} · Invalid {label}")


def inspect(objects, shell, gaps, inside):
    raw = shell["fields"].get("systems", "")
    names = raw.split(":")[1:] if raw else []
    if raw and (
        raw.split(":")[0] != PIN
        or not names
        or len(set(names)) != len(names)
        or set(names) - set(NAMES)
    ):
        raise ValueError("Unknown or duplicate system or definition version")
    links = []
    ids = set()
    pairs = set()
    feeds = set()
    total = {}
    for key, o in objects.items():
        f = o["fields"]
        if o["kind"] == "node":
            if "spec" in f:
                check_values(
                    OBJECT_FIELDS.get(f["part"], {}), json.loads(f["spec"]), key
                )
            if "fuel" in f and (
                f["part"] not in ("GasValve", "Appliance", "Meter")
                or f["fuel"] not in ("Propane", "NaturalGas")
            ):
                raise ValueError("Invalid fuel")
            if "circuits" in f and (
                f["part"] != "Panel" or not re.fullmatch(r"[1-9][0-9]?", f["circuits"])
            ):
                raise ValueError("Invalid circuit count")
        for field, value in f.items():
            legacy = field.startswith("cold.")
            if not (legacy or field.startswith("link.")):
                continue
            if legacy:
                target = field[5:]
                lid = key + ">" + target
                link = Link(target=target, service="Cold water")
                if NAMES[0] not in names:
                    names.append(NAMES[0])
            else:
                if not raw:
                    raise ValueError("Pin a system definition before adding links")
                lid = field[5:]
                link = Link.model_validate_json(value)
            service = link.service
            dest = objects.get(link.target)
            r = RULES.get(service)
            if (
                lid in ids
                or lid in objects
                or not dest
                or not r
                or r["system"] not in names
            ):
                raise ValueError(
                    f"{lid} · Duplicate ID or unknown service, system or endpoint"
                )
            ids.add(lid)
            v = link.values
            part = dest["fields"].get("part")
            if not legacy and (
                key == link.target
                or dest["kind"] not in ("node", "fixture")
                or part not in r["pairs"].get(f["part"], [])
            ):
                raise ValueError(f"{lid} · Incompatible {service} ports or direction")
            pair = (service, *sorted([key, link.target]))
            if pair in pairs:
                raise ValueError(f"{lid} · Duplicate relationship")
            pairs.add(pair)
            if not legacy and r["unique"]:
                port = (service, key if r["unique"] == "source" else link.target)
                if port in feeds:
                    raise ValueError(f"{lid} · Port already connected")
                feeds.add(port)
            check_values(r["fields"], v, lid)
            if service == "Power" and (
                not re.fullmatch(r"[1-9][0-9]?", v.get("Circuit", ""))
                or int(v["Circuit"]) > int(f.get("circuits", 1))
            ):
                raise ValueError("Choose an existing circuit on the panel")
            if service == "Solar and storage" and v.get("Interface") not in (
                None,
                "AC" if part == "Panel" else "DC",
            ):
                raise ValueError("Interface mismatch · Show conversion at the inverter")
            if (
                service == "Fuel supply"
                and len(
                    {
                        x.replace(" ", "").lower()
                        for x in [
                            f.get("fuel"),
                            dest["fields"].get("fuel"),
                            v.get("Fuel"),
                        ]
                        if x
                    }
                )
                > 1
            ):
                raise ValueError("Incompatible fuel types")
            path = link.path
            stale = False
            if path:
                if (
                    logical(service, v)
                    or len(path) < 2
                    or any(
                        len(p) != 3
                        or any(
                            not 0 <= x <= bound / 1000 for x, bound in zip(p, inside)
                        )
                        for p in path
                    )
                ):
                    raise ValueError(
                        f"{lid} · Expected a physical path of XYZ points inside the shell"
                    )
                stale = path[0][:2] != center(o) or path[-1][:2] != center(dest)
                for a, b in itertools.pairwise(path):
                    if a == b:
                        raise ValueError("Zero length segment")
                    if not stale:
                        segment = (service, *sorted([tuple(a), tuple(b)]))
                        if segment in total and total[segment][1] != v:
                            raise ValueError(
                                "Conflicting specifications on a shared segment"
                            )
                        total[segment] = (math.dist(a, b), v)
            if service == "Waste" and path:
                slope = v.get("Slope (%)")
                horizontal = sum(
                    math.dist(a[:2], b[:2]) for a, b in itertools.pairwise(path)
                )
                if slope and (
                    not horizontal
                    or not math.isclose(
                        100 * (path[0][2] - path[-1][2]) / horizontal,
                        float(slope),
                        abs_tol=0.01,
                    )
                    or any(b[2] > a[2] for a, b in itertools.pairwise(path))
                ):
                    gaps.append(f"{lid} · Waste slope conflicts with elevations")
            if stale or (not path and not logical(service, v)):
                gaps.append(
                    f"{lid} · {service} path {'stale after move' if stale else 'missing'}"
                )
            missing = r["fields"].keys() - v.keys()
            if missing:
                gaps.append(f"{lid} · Missing {', '.join(sorted(missing))}")
            ports = (
                ["peer", "peer"] if service == "Alarm interconnect" else ["out", "in"]
            )
            links.append(
                dict(
                    **link.model_dump(),
                    id=lid,
                    source=key,
                    field=field,
                    stale=stale,
                    ports=[
                        f"{item}/{service}/{port}"
                        for item, port in zip([key, link.target], ports)
                    ],
                    via=[x / 1000 for x in value]
                    if legacy and value != "direct"
                    else None,
                )
            )
    for name in names:
        if not any(RULES[l["service"]]["system"] == name for l in links):
            gaps.append(f"{name} · No relationships yet")
    check_networks(objects, links, names, gaps)
    lengths = {}
    for (service, *_), (distance, _) in total.items():
        lengths[service] = lengths.get(service, 0) + distance
    return {
        "names": names,
        "specs": OBJECT_FIELDS,
        "rules": RULES,
        "links": links,
        "lengths": lengths,
        "parts": sorted(NODE_PARTS),
        "available": NAMES,
        "pin": PIN,
    }


def check_networks(objects, links, names, gaps):
    for service, root in [
        ("Cold water", "Inlet"),
        ("Hot water", "Heater"),
        ("Supply air", "AirHandler"),
        ("Fuel supply", "Meter"),
        ("Service entry", "Main"),
        ("Data network", "Router"),
        ("Waste", "Drain"),
    ]:
        if RULES[service]["system"] not in names:
            continue
        reached = {i for i, o in objects.items() if o["fields"].get("part") == root}
        edges = [(l["source"], l["target"]) for l in links if l["service"] == service]
        if service == "Waste":
            edges = [(b, a) for a, b in edges]
        for _ in edges:
            reached.update(b for a, b in edges if a in reached)
        for i, o in objects.items():
            part = o["fields"].get("part")
            if i not in reached and (
                any(b == i for a, b in edges)
                or (part in WET and service == "Hot water")
                or (part == "Diffuser" and service == "Supply air")
                or (part in OUT and service in ["Cold water", "Waste"])
            ):
                gaps.append(f"{i} · {service} has no continuous link to {root}")
    for i, o in objects.items():
        part = o["fields"].get("part")
        if (
            "Plumbing" in names
            and part in OUT
            and not any(l["source"] == i and l["service"] == "Vent" for l in links)
        ):
            gaps.append(f"{i} · P01 vent path unverified")
        if (
            "Electrical" in names
            and part in ("Outlet", "Switch", "Light")
            and not any(l["target"] == i and l["service"] == "Power" for l in links)
        ):
            gaps.append(f"{i} · E01 missing circuit")
    for key in objects:
        for service, field in [("Service entry", "Utility"), ("Fuel supply", "Fuel")]:
            types = {
                l["values"][field]
                for l in links
                if l["service"] == service
                and key in (l["target"], l["source"])
                and field in l["values"]
            }
            if len(types) > 1:
                raise ValueError(f"{key} · Incompatible {field} types")
    for name, note in zip(
        NAMES,
        [
            "P01 · Verify sizing and slopes",
            "E01 · Verify loads, protection and sizing",
            "M01 · Verify airflow and capacity",
            "Verify physical data paths",
            "Alarm coverage unverified",
            "Verify fuel loads and sizing",
            "Missing survey evidence",
            "EN01 · Equipment links do not establish energy performance",
        ],
    ):
        if name in names:
            gaps.append(note)

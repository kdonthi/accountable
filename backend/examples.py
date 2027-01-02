"""Editable studies. Coordinates and specifications are illustrative."""

import json

from .catalog import ROOT
from .systems import NAMES, PIN

STUDIES = {
    "Plumbing": (
        "Inlet:9640:200 Tee:9640:1160 Heater:6000:400 Drain:10500:300 Valve:8200:500",
        [
            ("Cold water", "Inlet", "Tee"),
            ("Cold water", "Tee", "Sink1"),
            ("Cold water", "Tee", "WC1"),
            ("Hot water", "Heater", "Bath1"),
            ("Waste", "WC1", "Drain"),
        ],
    ),
    "Electrical": (
        "Panel:5500:330 Outlet:7700:1700 Switch:3350:400 Light:3000:1400 Light2:10100:950 Outlet2:900:500 Outlet3:4300:1800",
        [
            ("Power", "Panel", p)
            for p in ["Outlet", "Outlet2", "Light", "Light2", "Switch"]
        ]
        + [("Lighting control", "Switch", "Light")],
    ),
    "HVAC": (
        "AirHandler:8800:450 Branch:4800:450 Diffuser:1200:1600 Diffuser2:6400:1600 Diffuser3:10400:800",
        [
            ("Supply air", "AirHandler", "Branch"),
            ("Supply air", "Branch", "Diffuser"),
            ("Supply air", "Branch", "Diffuser2"),
        ],
    ),
    "Communications": (
        "Router:4600:500 NetworkSwitch:2600:900 AccessPoint:3550:1650 DataJack:7800:1600 DataJack2:800:450",
        [
            ("Data network", "Router", "NetworkSwitch"),
            ("Data network", "NetworkSwitch", "AccessPoint"),
            ("Data network", "NetworkSwitch", "DataJack"),
        ],
    ),
    "Fire and safety": (
        "Smoke:1200:1300 Smoke2:4400:950 COAlarm:7600:900 Smoke3:10600:1100",
        [
            ("Alarm interconnect", "Smoke", "Smoke2"),
            ("Alarm interconnect", "Smoke2", "COAlarm"),
        ],
    ),
    "Gas": (
        "Meter:2500:300 GasValve:5700:700 Appliance:8400:1700 Appliance2:6000:1700",
        [
            ("Fuel supply", "Meter", "GasValve"),
            ("Fuel supply", "GasValve", "Appliance"),
        ],
    ),
    "Site utilities": (
        "Main:800:500 Boundary:2100:500 Entry:6200:1350 Entry2:8800:600",
        [("Service entry", "Main", "Boundary"), ("Service entry", "Boundary", "Entry")],
    ),
    "Energy": (
        "Solar:1100:1500 Inverter:5200:1500 Battery:5200:350 Panel:10200:1500 Battery2:8200:350",
        [
            ("Solar and storage", "Solar", "Inverter"),
            ("Solar and storage", "Inverter", "Battery"),
            ("Solar and storage", "Inverter", "Panel"),
        ],
    ),
}


def study(name):
    source = (ROOT / "Drift.home").read_text().split("node Node1 ")[0]
    names = [name] + ([n for n in NAMES[:3] if n != name] if name in NAMES[:3] else [])
    source = source.replace(
        "lining=InteriorA", f'lining=InteriorA systems="{PIN}:{":".join(names)}"'
    )
    for system in names:
        nodes, edges = STUDIES[system]
        for token in nodes.split():
            key, x, y = token.split(":")
            part = key.rstrip("0123456789")
            extra = {
                "Panel": " circuits=2",
                "Meter": " fuel=NaturalGas",
                "Appliance": " fuel=NaturalGas",
            }.get(part, "")
            if system in NAMES[:3]:
                extra += " room=" + (
                    "Sleep"
                    if int(x) < 2500
                    else "Living"
                    if int(x) < 5500
                    else "Kitchen"
                    if int(x) < 9560
                    else "Bath"
                )
            if part in ("Panel", "Light"):
                values = (
                    {"Capacity (A)": "100", "Voltage (V)": "240"}
                    if part == "Panel"
                    else {"Load (W)": "12", "Lamp": "LED"}
                )
                extra += " spec=" + json.dumps(json.dumps(values))
            source += f"node {key} part={part} at=({x}mm,{y}mm){extra}\n"
        for j, (service, a, b) in enumerate(edges):
            values = {
                "Power": {"Circuit": "2" if b.startswith("Outlet") else "1"},
                "Lighting control": {"Mode": "On / off"},
                "Cold water": {"Material": "PEX", "Diameter (mm)": "15"},
                "Supply air": {"Shape": "Round"},
                "Alarm interconnect": {"Group": "1"},
                "Service entry": {"Utility": "Water"},
                "Fuel supply": {"Fuel": "Natural gas"},
                "Solar and storage": {"Interface": "AC" if b == "Panel" else "DC"},
            }.get(service, {})
            link = {"service": service, "target": b, "values": values}
            if (a, b) == ("Tee", "Sink1"):
                link["path"] = [[9640, 1160, 450], [7755, 1160, 450], [7755, 1895, 450]]
            text = json.dumps(json.dumps(link, separators=(",", ":")))
            source = source.replace(
                f"node {a} ", f"node {a} link.L{NAMES.index(system)}_{j}={text} "
            )
    return source

import json

import pytest
from fastapi.testclient import TestClient

from backend.catalog import ROOT
from backend.dsl import parse
from backend.examples import STUDIES, study
from backend.main import app
from backend.systems import RULES

PINS = {
    "Studio@1": (ROOT / "Studio.json").read_text(),
    "Demo@1": (ROOT / "Demo.catalog").read_text(),
}


def attach(source, key, **fields):
    value = json.dumps(json.dumps(fields))
    return source.replace(f"node {key} ", f"node {key} link.Test={value} ")


@pytest.mark.parametrize("system", STUDIES)
def test_example_roundtrip_and_reject_incompatible_pair(system):
    source = study(system)
    model = parse(source, PINS)
    links = [
        l for l in model["systems"]["links"] if RULES[l["service"]]["system"] == system
    ]
    assert links and model == parse(source, json.loads(json.dumps(PINS)))
    first = links[0]
    with pytest.raises(ValueError, match="Incompatible"):
        parse(
            attach(
                source,
                first["source"],
                service=first["service"],
                target=first["source"],
            ),
            PINS,
        )


def test_mutual_links_rejected_in_reverse_and_controls_do_not_power():
    with pytest.raises(ValueError, match="Duplicate"):
        parse(
            attach(
                study("Fire and safety"),
                "Smoke2",
                service="Alarm interconnect",
                target="Smoke",
            ),
            PINS,
        )
    source = study("Electrical")
    model = parse(source, PINS)
    power = next(
        l
        for l in model["systems"]["links"]
        if l["service"] == "Power" and l["target"] == "Light"
    )
    import re

    source = re.sub(r" " + power["field"] + r'="(?:[^"\\]|\\.)*"', "", source)
    m = parse(source, PINS)
    assert "Light · E01 missing circuit" in m["gaps"]
    assert any(
        l["service"] == "Lighting control" and l["target"] == "Light"
        for l in m["systems"]["links"]
    )


def test_physical_quantities_shared_segments_and_stale_routes():
    source = study("Plumbing")
    src = attach(
        source,
        "Tee",
        service="Cold water",
        target="Valve",
        values={"Material": "PEX", "Diameter (mm)": "15"},
        path=[[9640, 1160, 450], [7755, 1160, 450], [8200, 500, 450]],
    )
    m = parse(src, PINS)
    assert m["systems"]["lengths"]["Cold water"] == pytest.approx(
        2620 + (445**2 + 660**2) ** 0.5
    )
    moved = parse(source.replace("7330mm", "7130mm"), PINS)
    assert any("path stale" in g for g in moved["gaps"])
    assert "Cold water" not in moved["systems"]["lengths"]
    assert any("Diffuser3 · Supply air" in g for g in moved["gaps"])
    assert any("Sink1 · P01 vent" in g for g in moved["gaps"])


def test_validation_for_utility_gas_energy_and_air():
    with pytest.raises(ValueError, match="Incompatible fuel"):
        parse(study("Gas").replace("NaturalGas", "Propane"), PINS)
    with pytest.raises(ValueError, match="Interface mismatch"):
        parse(study("Energy").replace("DC", "AC"), PINS)
    with pytest.raises(ValueError, match="Incompatible Utility"):
        parse(
            attach(
                study("Site utilities"),
                "Boundary",
                service="Service entry",
                target="Entry2",
                values={"Utility": "Power"},
            ),
            PINS,
        )
    with pytest.raises(ValueError, match="Invalid Airflow"):
        parse(
            attach(
                study("HVAC"),
                "Branch",
                service="Supply air",
                target="Diffuser3",
                values={"Airflow (L/s)": "-1"},
            ),
            PINS,
        )
    with pytest.raises(ValueError, match="physical path"):
        parse(
            attach(
                study("Communications"),
                "NetworkSwitch",
                service="Data network",
                target="DataJack2",
                values={"Medium": "Wireless"},
                path=[[1, 2, 3], [4, 5, 6]],
            ),
            PINS,
        )
    with pytest.raises(ValueError, match="definition version"):
        parse(study("Gas").replace("Systems@1", "Systems@2"), PINS)


def test_partial_approval_version_guard_rollback_and_export(tmp_path, monkeypatch):
    monkeypatch.setenv("HOUSEFORM_DB", str(tmp_path / "phase3.db"))
    with TestClient(app) as c:
        d = c.post("/api/houses", json={"name": "Proof", "example": "Plumbing"}).json()
        url = "/api/houses/" + d["id"]
        manual = d["working"].replace("7330mm", "7130mm")
        c.post(
            url, json={"action": "apply", "base": 1, "source": manual}
        ).raise_for_status()
        proposal = {
            "action": "approve",
            "source": manual.replace("7755,1895", "7555,1895"),
            "base": 1,
            "summary": "Route",
        }
        assert c.post(url, json=proposal).status_code == 409
        proposal["base"] = 2
        assert (
            c.post(url, json={**proposal, "source": manual + "invalid"}).status_code
            == 422
        )
        assert c.get(url).json()["head"] == 1
        result = c.post(url, json=proposal).json()
        assert result["head"] == 3
        assert c.post(url, json=proposal).status_code == 409
        assert c.get(url + "/revisions/2").json()["source"] == manual
        bundle = c.get(url + "/revisions/3/export").json()
        reopened = c.post(
            "/api/houses", json={"name": "Reopened", "bundle": bundle}
        ).json()
        assert reopened["model"]["systems"] == result["model"]["systems"]

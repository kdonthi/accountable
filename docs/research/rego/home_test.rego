package home_test

import data.home.report
import rego.v1

pair(id, x, y) := {
	"a": {"id": "D1", "start": 600, "end": 1500, "bottom": 0, "top": 2100},
	"b": {"id": id, "start": x, "end": x + 900, "bottom": y, "top": y + 1000},
}

test_two_blocks_skip_roof if {
	r := report with input as {"pairs": [pair("W2", 1499, 850), pair("W1", 1000, 850)]}
	r.decision == "reject"
	count(r.results) == 2
	r.results[0].objects == ["D1", "W1"]
	r.results[1].objects == ["D1", "W2"]
	every f in r.results { f.status == "block" }
}

test_touching_edges_and_no_site if {
	r := report with input as {"pairs": [pair("W1", 1500, 850), pair("W2", 600, 2100)]}
	r.decision == "accept"
	[f.status | some f in r.results] == ["pass", "pass", "unresolved"]
	r.results[2].missing == ["site.requiredClass"]
}

test_missing_rating if {
	r := report with input as {"pairs": [], "site": {"requiredClass": "A"}}
	r.results[0].missing == ["roof.rating"]
}

test_mismatch if {
	r := report with input as {"pairs": [], "site": {"requiredClass": "A"}, "roof": {"rating": "B"}}
	r.decision == "accept"
	r.results[0].status == "warning"
	r.results[0].verified == false
}

test_provisional_match if {
	r := report with input as {"pairs": [], "site": {"requiredClass": "A"}, "roof": {"rating": "A"}}
	r.results[0].status == "unresolved"
}

test_missing_pairs if {
	not report with input as {}
}

test_incomplete_geometry if {
	p := pair("W1", 1000, 850)
	not report with input as {"pairs": [{"a": p.a, "b": object.remove(p.b, {"end"})}]}
}

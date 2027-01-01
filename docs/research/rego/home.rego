package home

import rego.v1

# Synthetic MC04 slice. Geometry supplies valid same-wall pairs once each.
blocked(p) if {
	p.a.start < p.b.end
	p.b.start < p.a.end
	p.a.bottom < p.b.top
	p.b.bottom < p.a.top
}

pair_status(p) := "block" if blocked(p)

else := "pass"

geometry contains finding if {
	some p in input.pairs
	finding := {"ruleId": "MC04", "objects": sort([p.a.id, p.b.id]), "status": pair_status(p)}
}

decision := "reject" if {
	some result in geometry
	result.status == "block"
}

else := "accept"

# Synthetic MC08 slice. Only a provisional Class A requirement is modeled.
roof := {"status": "unresolved", "missing": ["site.requiredClass"]} if {
	object.get(input, ["site", "requiredClass"], null) == null
} else := {"status": "unresolved", "missing": ["roof.rating"]} if {
	object.get(input, ["roof", "rating"], null) == null
} else := {"status": "warning", "observed": input.roof.rating, "required": "A"} if {
	input.site.requiredClass == "A"
	input.roof.rating in {"B", "C"}
} else := {"status": "unresolved", "missing": ["verified applicable rule"]}

results := sort(geometry) if decision == "reject"

else := array.concat(sort(geometry), [object.union(roof, {"ruleId": "MC08", "verified": false})])

valid(o) if {
	is_string(o.id)
	is_number(o.start)
	is_number(o.end)
	is_number(o.bottom)
	is_number(o.top)
	o.start < o.end
	o.bottom < o.top
}

report := {"decision": decision, "results": results} if {
	is_array(input.pairs)
	every p in input.pairs {
		valid(p.a)
		valid(p.b)
		p.a.id != p.b.id
	}
}

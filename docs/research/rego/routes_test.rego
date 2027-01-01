package routes_test

import data.routes
import rego.v1

small := {"path": "MN-equation", "conditioned_ft2": 300, "bedrooms": 1}
grade := {"width_in": 20, "height_in": 36, "bottom_in": 44, "net_in2": 720, "grade_floor": true}
upper := object.union(grade, {"grade_floor": false})

test_floor if {
	routes.targets == {"total": 36, "continuous": 40} with input as small
	routes.hourly == "shortfall" with input as object.union(small, {"hourly_continuous_cfm": 39})
	routes.hourly == "meets_hourly_minimum" with input as object.union(small, {"hourly_continuous_cfm": 40})
}

test_larger_dwelling if {
	routes.targets.continuous == 50 with input as {"path": "MN-equation", "conditioned_ft2": 2000, "bedrooms": 3}
}

test_no_measurement if {
	routes.hourly == "unresolved" with input as object.union(small, {"fan_capacity": 100})
}

test_unknown_path if {
	routes.hourly == "unresolved" with input as {"hourly_continuous_cfm": 80, "bedrooms": 1, "conditioned_ft2": 300}
}

test_grade_exception if {
	routes.dimensions == "candidate_found" with input as {"windows": [grade]}
	routes.dimensions == "no_listed_window_meets_dimensions" with input as {"windows": [upper], "inventory_complete": true}
}

test_no_mixing if {
	narrow := {"width_in": 19, "height_in": 48, "bottom_in": 40, "net_in2": 912, "grade_floor": false}
	routes.dimensions == "no_listed_window_meets_dimensions" with input as {"windows": [narrow, upper], "inventory_complete": true}
}

test_incomplete if {
	routes.dimensions == "unresolved" with input as {"windows": [upper]}
	routes.dimensions == "unresolved" with input as {"windows": [upper, {}], "inventory_complete": true}
	routes.dimensions == "candidate_found" with input as {"windows": [{}, grade]}
}

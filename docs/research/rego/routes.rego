package routes

import rego.v1

# Research only. Inputs are typed, normalized facts for one reviewed code path.
# Minnesota R403.5.2-3, equation option. One hour only.
targets := {"total": total, "continuous": max([40, total / 2])} if {
	input.path == "MN-equation"
	is_number(input.conditioned_ft2)
	input.conditioned_ft2 > 0
	is_number(input.bedrooms)
	input.bedrooms >= 0
	floor(input.bedrooms) == input.bedrooms
	total := (0.02 * input.conditioned_ft2) + (15 * (input.bedrooms + 1))
}

default hourly := "unresolved"

hourly := "shortfall" if {
	is_number(input.hourly_continuous_cfm)
	input.hourly_continuous_cfm >= 0
	input.hourly_continuous_cfm < targets.continuous
} else := "meets_hourly_minimum" if {
	is_number(input.hourly_continuous_cfm)
	input.hourly_continuous_cfm >= targets.continuous
}

# Seattle R310.2 window dimensions only. One room with reviewed candidates.
minimum_in2(true) := 720
minimum_in2(false) := 820.8

known(w) if {
	is_boolean(w.grade_floor)
	every n in [w.width_in, w.height_in, w.bottom_in, w.net_in2] {
		is_number(n)
		n >= 0
	}
}

qualifies(w) if {
	known(w)
	w.width_in >= 20
	w.height_in >= 24
	w.bottom_in <= 44
	w.net_in2 >= minimum_in2(w.grade_floor)
}

default dimensions := "unresolved"

dimensions := "candidate_found" if {
	some w in input.windows
	qualifies(w)
} else := "no_listed_window_meets_dimensions" if {
	input.inventory_complete == true
	is_array(input.windows)
	every w in input.windows { known(w) }
}

# Rego feasibility test

**Recommendation.** Keep the five [MVP checks](../../rule-engine-spec.md) in Python initially. Use a separate function for each policy with explicit facts in and structured findings out. Revisit OPA when a second jurisdiction needs independent policy releases. Rego makes collecting findings convenient, but a second runtime adds packaging, startup and failure handling to our local FastAPI app.

## Ten jurisdictions, ten different tests

These are independent examples from state, county, city and service-area sources. Follow each linked study for exact provisions, applicability and exceptions. They do not form a combined code for one home.

| Jurisdiction | Question for the policy | What has to come from elsewhere |
| --- | --- | --- |
| [Minnesota](systems.md) | Does continuous airflow meet both the equation and the floor? | Conditioned area and supported hourly flow |
| [Washington State](systems.md) | Does the shower meet area and circle-clearance tests? | Finished 3D clearance at relevant heights |
| [Oregon](systems.md) | Which platforms need a reachable outlet? | Grade, dimensions and accessibility |
| [Seattle](envelope.md) | Does one rescue window satisfy every dimension? | Product clear opening, route and grade |
| [New York City](envelope.md) | Are alarm placement, listing and wiring compatible? | Flow path, circuit topology and device evidence |
| [Boulder County](envelope.md) | Is the whole wildfire perimeter protected? | Hazard map and uncovered surface geometry |
| [Maricopa County](containers.md) | Do service cuts fit the simplified structural path? | Engineer-designated resisting walls and segmentation |
| [San Diego](containers.md) | Does each new opening have compatible framing and review? | Current detail sheets and engineering verification |
| [Central Mat-Su Fire Service Area](containers.md) | Is structural evidence present for covered multifamily work? | Jurisdiction determination and material analysis |
| [Unincorporated Monterey County](../../monterey-checks.md) | Does the documented roof assembly meet the applicable fire class? | Code path, zone, exceptions and assembly listing |

For the tenth case, [Ordinance 5442, p. 23, amended CBC §§1505.1–1505.1.4](https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/16111/1403004/pdf#page=23) sets a Class B baseline for new work under that path. In very high fire hazard severity zones test Class A, subject to the ordinance exception and additional requirements. A Class B assembly may therefore change outcome when the site changes. Keep the distinct residential citation issue unresolved.

## What the expanded prototype proves

[Seven more tests](routes_test.rego) exercise [two policy fragments](routes.rego). All 14 tests passed on OPA 1.23.3. The other cases are design analysis. No professional reviewed these fixtures for use on a project.

- Minnesota distinguishes delivered flow from equipment capacity and preserves the 40 cfm floor. The example checks one hour on the equation path.
- Seattle requires one window to satisfy the entire dimensional test. Two partial matches cannot be combined. Incomplete inventory leaves a search unresolved unless a qualifying candidate is already known. A room can have other rescue options.
- [Rego](https://www.openpolicyagent.org/docs/policy-language) can search supplied candidates and combine predicates. Generating new layouts, choosing an appropriate calculation method and interpreting professional evidence remain separate tasks. See the [proposed goal workflow](../../rule-engine-spec.md#design-direction-beyond-the-mvp--from-a-goal-to-evidence).

## What worked

[Seven tests](home_test.rego) passed with OPA 1.23.3. The [sample policy](home.rego) uses synthetic data. It covers slices of two checks and returns a shortened report. It makes no county code determinations.

| Input | Expected result |
| --- | --- |
| Two overlapping pairs, provided out of order | Reject, return both conflicts in stable order, skip roof |
| Horizontal or vertical edges touch, site absent | Accept, pass both pairs, flag missing site information |
| Required class supplied, rating absent | Identify missing roof rating |
| Provisional A requirement, B rating | Accept with unverified warning |
| Provisional A requirement, A rating | Keep unresolved pending verification |
| Missing pair list or missing opening extent | Undefined report, caller must treat as evaluation failure |

Run from this directory with OPA on PATH.

```sh
opa check --strict .
opa test . -v
echo '{"pairs":[]}' | opa eval -I -d home.rego -f pretty data.home.report
```

## Where Rego would fit

FastAPI would validate typed facts, compute geometry and supply each eligible same-wall pair once. The example uses millimetres. Production would use integer micrometres. A reviewed policy would evaluate facts and [collect findings](https://www.openpolicyagent.org/docs/policy-reference/keywords/contains). The application would attach revision IDs, evidence and messages, validate completeness and decide whether to persist. Keep extracted drafts isolated.

For a trial integration, run one local OPA process and query `POST /v1/data/home/report` with the facts under `input`. Restrict policies to pure operations over versioned inputs. Measure end-to-end edit latency and test process failure before adoption. This experiment only ran the CLI.

**Watch for silent omissions.** [Missing values can make comparisons undefined](https://www.openpolicyagent.org/docs/policy-language). An absent site is an expected design state. An incomplete geometry record signals a broken input contract. The [OPA API](https://www.openpolicyagent.org/docs/rest-api) can return HTTP 200 without a result. On a missing or incomplete report, retain the last accepted revision and surface an error. Check expected object IDs as well as result counts.

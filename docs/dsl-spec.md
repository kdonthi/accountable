# Home design DSL — MVP proposal

[Home Design Engine](spec.md#design-language) · [Rule Engine](rule-engine-spec.md) · [Eraser design notes](eraser/dsl.md)

## Decision for review

The home design language describes the physical home and its selected parts. The Rule Engine evaluates that model. A design file cannot define or disable checks, certify a roof or mark a site approved.

**Recommendation — option B for the MVP.** Named fields make small edits easy to inspect. The visual editor can change a single value without regenerating the whole file. The three examples below are alternatives for discussion. Implement only one syntax.

## Three ways to describe the same window

All three examples use the same template, catalog and south wall. Window W1 starts 2,400 mm along the wall. Its opening measures 900 × 1,000 mm and its sill is 850 mm above the finished floor. The wall already exists.

### A. Guided sentences

```text
Add window W1 to the south wall.
Start 2400 mm from the west end.
Make it 900 mm wide and 1000 mm tall.
Place the sill 850 mm above the floor.
```

Good for someone reading a design for the first time. This would need fixed sentence patterns, a defined viewing direction and a rule that “it” means the preceding object. A parser must reject ambiguous phrasing. Repeating those sentences for many objects makes comparisons harder.

### B. One declaration per object

```text
window W1 wall=South offset=2400mm width=900mm height=1000mm sill=850mm
```

Good for frequent edits from either text or canvas. Move the window by changing one field. The ID is explicit and field order is irrelevant. Matching windows require repeated dimensions or a shared catalog reference.

### C. Reusable definitions and relative placement

```text
type StandardWindow = window(width=900mm, height=1000mm, sill=850mm)
let bay = 1500mm
place W1: StandardWindow on South at bay + 900mm
```

Good for families of related designs. A second window could reference the first with `place W2: StandardWindow on South at W1.end + 300mm`. Moving W1 would also move W2. Dragging W2 now requires a choice between changing the gap and breaking the relationship. This option needs dependency tracking, cycle detection and a defined policy for visual edits to formulas.

| Question | A · Sentences | B · Declarations | C · Relationships |
| --- | --- | --- | --- |
| Who can read it fastest? | Beginner | Regular editor user | Technical designer |
| What does a drag rewrite? | A phrase within a block | One named value | A value, expression or dependency |
| Can it preserve a relationship between windows? | No | Only their explicit positions | Yes |
| Implementation complexity | Moderate | Low | High |

## Proposed v1 contract for option B

### Complete example without a parcel

This is a synthetic language fixture. The versioned template and catalog names stand for test data, not actual products. For this fixture the finished space is 11,800 × 2,200 × 2,400 mm. The catalog supplies the physical shell and assemblies.

```text
home version=1 template=Studio@1 catalog=Demo@1
shell H1 part=HighCube40 lining=InteriorA

# Enclose the bathroom at the east end.
wall P1 from=(9600mm,0mm) to=(9600mm,2200mm) part=PartitionA
room Living use=studio at=(4500mm,1100mm) label="Main room"
room Bath use=bathroom at=(10800mm,1100mm)

door D1 wall=South offset=600mm width=900mm height=2100mm hinge=start swing=left
door D2 wall=P1 offset=200mm width=800mm height=2050mm hinge=start swing=right
window W1 wall=South offset=2400mm width=900mm height=1000mm sill=850mm

fixture Sink1 part=KitchenSink at=(5200mm,1650mm) size=(800mm,500mm)
fixture WC1 part=Toilet at=(10400mm,1200mm) size=(400mm,700mm)
fixture Shower1 part=Shower at=(11000mm,0mm) size=(800mm,800mm)
roof R1 assembly=RoofA
```

The example defines one partition, two room labels, two doors, one window, three fixtures and a roof. With no foundation plan or site fire designation, MC07 and MC08 remain unresolved. A valid file is enough to draw the design.

### Reading and writing a file

- Use UTF-8 text with a proposed `.home` extension. One declaration per line. Blank lines and `#` comments outside quoted strings are allowed.
- Start with exactly one header and one shell. The template supplies the initial layout when creating a file. The exported declarations fully describe the edited layout. Never reapply deleted template objects when reopening.
- Pin the template and catalog versions. Reject unsupported schema versions or unavailable required catalogs without replacing the open design. Missing optional engineering evidence produces an unresolved check.
- Each declaration after the header has a unique case-sensitive ID. IDs begin with an ASCII letter followed by letters, digits or underscores. Reserve `North`, `South`, `East` and `West` for the four shell walls. References may point forward. Resolve them after reading the complete document.
- Use explicit units on every length. Accept decimal `mm`, `cm`, `m`, `in` and `ft`. The UI can display feet and inches together. In text, write a single quantity such as `30in`. Convert exactly to integer micrometres. Reject rounding, unitless dimensions and nonpositive sizes.
- No expressions, executable code, imports or policy statements. Reject unknown declarations, duplicate fields and unknown keys. Omitted optional facts remain unknown.

```ebnf
file        = header, newline, shell, { newline, object }, [ newline ] ;
header      = "home", fields ;
shell       = "shell", space, id, fields ;
object      = kind, space, id, fields ;
kind        = "wall" | "room" | "window" | "door" | "fixture" | "fitting"
            | "deck" | "node" | "roof" | "supports" | "site" | "view" | "assumption" ;
fields      = space, field, { space, field } ;
field       = [ "material." | "cold." | "link." ], id, "=", value ;
value       = id | string | integer | versionRef | length | point ;
point       = "(", length, ",", length, ")" ;
versionRef  = id, "@", integer ;
length      = decimal, ( "mm" | "cm" | "m" | "in" | "ft" ) ;
```

The grammar describes logical lines after removing comments and blanks. Space means one or more spaces or tabs. Allow indentation and trailing whitespace. Strings use JSON double-quote escaping. Integers are unsigned base ten. Decimals allow an optional minus sign and an optional fractional part. Parse the whole token and check its expected type against the field table.

### Object fields

Physical objects accept an optional quoted display name, for example `fixture Sink1 name="Prep sink" part=Sink room=Kitchen at=(7330mm,1590mm) size=(850mm,610mm)`. This applies to shell, member, wall, door, window, fixture, fitting, roof, deck and node declarations. Use 1–60 printable characters with at least one non-space character. Omit `name` to generate a location-based name. References still use `Sink1`. Room and annotation labels keep their existing syntax.

Brackets indicate optional fields. A part or assembly is a key in the pinned catalog. A version reference identifies an immutable record.

| Declaration | Fields | Interpretation |
| --- | --- | --- |
| home | version, template, catalog, [units], [datum], [level] | Schema, pinned resources, display unit, quoted origin description and level ID |
| shell | part, lining, [systems] | One fixed 40-foot shell with its finished interior build-up and active system definitions |
| wall | from, to, part, [level], [bearing] | Directed centerline. Optional `bearing=proposed` flags an unverified structural decision. |
| mark | view, style, at, [label], [route], [from, to], [start, startEdge, startRatio], [end, endEdge, endRatio] | Authored annotation on a plan View. Never counted as an Item. |
| room | use, at, [label], [from, to], [level] | Use ID, interior point and optional display string. The point identifies the enclosed region. |
| window | wall, offset, width, height, sill, [part], [room] | Host ID and four lengths. Product evidence comes from the catalog. |
| door | wall, offset, width, height, hinge, swing, [part], [room] | Hinge at start or end of the cutout. Swing to the left or right of the directed wall. Sill is zero. |
| fixture | part, at, size, [height], [wall], [room], [level], [material.ROLE], [cold.ID], [link.ID] | Lower-left footprint point, width and depth pair, optional host ID. Furniture, appliances and fixtures share this representation. |
| fitting | part, host, [room] | Each added part references a compatible parent ID, which may itself be a fitting. Reject missing hosts, cycles and duplicate parts in the same catalog position. A parent can host distinct additions. |
| roof | assembly, [evidence], [rise] | Single assembly, optional evidence pin and rise from the south to north edge. Zero is flat. |
| deck | wall, offset, width, depth | Exterior side, offset along it, attached span and outward projection. Excluded from interior area. |
| node | part, at, [room], [spec], [circuits], [fuel], [cold.ID], [link.ID] | Service component. Position is a drawing coordinate in an unscaled schematic. Panel circuits are numbered from 1. |
| supports | schedule | Optional module support and anchor schedule version reference |
| site | record | Optional placement and site record version reference |
| member | part, at, size, elevation, height, [shape], [room], [seat], [host], [seatEnd], [endHost] | Physical Item. Column (Square or Round), Beam, Support, Skylight, Soffit or Void. Bearing points are offsets from the southwest footprint corner. A beam can reference a second host. Base elevations use finished floor as datum. |
| view | kind, [room], [item], [system], [level], [scale], [cutHeight], [plan, direction, offset, label] | Plan cut height defaults to 1,200 mm. Sections and elevations require a source plan, cardinal viewing direction, position and identifier. The view ID is the target of the derived marker. |
| axis | plan, direction, offset, label | Vertical axes and east/west views measure from the west edge. Horizontal axes and north/south views measure from the south edge. |
| assumption | text, [item] | Quoted assumption with an optional item reference |

Use `style=Label` for floating text, `Zone` for a rectangle, `Flow` for a directed path, `Callout` for a leader or `Dimension` for a measured span. Quote the label for all except dimensions. The point `at` locates the text and sets the flow bend. Zones, flows and dimensions require separate `from` and `to` points.

The [container example](../backend/resources/Egress.home) uses two kinds of Flow marks. A dashed `route=egress` ends on an exterior door span. Its displayed distance sums the two segments through `at` using the resolved door point. A solid `route=evacuation` starts on an exterior door span and ends at a proposed outdoor meeting location. A missing door suppresses the route and flags the reference. Moving a bend edits the sketch. No automatic pathfinding, site verification or code check is implied.

A callout requires a `from` point and a start anchor. Dimension endpoints may be free or anchored. Each anchor stores the object ID, an edge and a ratio from 0 to 1. Use `span` along a directed wall or opening, or a named side of a shell, room bounds or fixture footprint. Horizontal sides run west to east and vertical sides run south to north. Resolve references on every edit. A missing target leaves a warning at the fallback point until repaired. Automatic dimensions, swing conflicts and nearest gaps are derived.

```text
mark Dimension1 view=Plan style=Dimension at=(1200mm,1450mm) from=(0mm,1100mm) to=(2400mm,1100mm) start=H1 startEdge=West startRatio=0.5 end=P1 endEdge=span endRatio=0.5
```

Phase 1 supports one level. The header unit controls display preference. Every length still carries its own unit. Use `room` for item membership. Rooms belong directly to the house. Existing `parentRoom` links remain readable for compatibility. Reject new ones. A tap can belong to Kitchen while its physical host is Sink1. Changing one relationship does not rewrite the other.

### Phase 2 visual edits

A room declaration identifies a use and an interior anchor. Optional `label` holds the display name. Workbench saves southwest and northeast corners in `from` and `to`. Both must be present together, inside or on the shell, with the label strictly inside. Clip the dotted area to the physical region containing the label. Adjacent rooms may share edges. Reject overlaps. For older labels without corners, infer a 2400 mm strip centered on the label and divide competing strips at label midpoints. Resizing saves explicit corners. Placement writes only a room declaration. Confirming the enclosure adds only the missing wall segments. Removing a divider keeps all labels. Deleting a label clears references to that room and keeps its contents.

Rebuild polygons from the shell and the union of all measured wall segments. Split intersections for the calculation without changing saved wall IDs. Each physical region contributes area once, even when it contains several labels. Partial walls form a room only when they complete a boundary. Reject overlapping spans and labels on boundaries. The Phase 2 projection uses centerlines. Finished-face areas require assembly thicknesses.

### System relationships

The shell lists the built-in vocabulary version and chosen systems, for example `systems="Systems@1:Electrical:Plumbing"`. An absent list means an empty selection, except for older cold-water sketches. The application rejects unknown versions. The rules for this version live in `backend/systems.py`.

Each `link.ID` appears once on its source. Its value is a quoted JSON object with a service, target ID, property map and optional ordered XYZ points in millimetres at the house level. The ID survives changing either endpoint. The service and direction identify the ports, including peer ports for alarms. The editor derives incoming relationships. Component properties live in `spec` using the same quoted property map format.

```text
node Switch1 part=Switch at=(2m,1m) link.Control1="{\"service\":\"Lighting control\",\"target\":\"Light1\",\"values\":{\"Mode\":\"Dimmer\"}}"
node Light1 part=Light at=(3m,1m)
```

An empty path contributes no length. A logical control link does not establish a power feed. The draft takeoff counts identical segments once per service. Crossings do not join branches. A moved endpoint invalidates the old length until the path is replaced. Older `cold.Sink1=direct` and `cold.Sink1=(7755mm,1160mm)` forms remain readable as sketches without measured height.

When a door or window omits its part, the template must provide an unambiguous default for that kind. Reject unavailable choices. Count by resolved part and dimensions. Catalog selection alone never proves engineering suitability.

### Catalog classes

A versioned catalog defines reusable fixture classes. A home selects a class with `part` and gives each placed Item its own ID. Keep class definitions in the catalog so two houses using the same catalog version resolve the same defaults.

Example catalog fragment from [Workbench](mockups/components.js). The first material in each role is the default.

```text
catalog Demo@1
material WovenWool "Woven wool"
material Cotton "Cotton"
class Rug width=2000mm depth=1300mm height=10mm material.surface=WovenWool,Cotton
```

Corresponding lines in a home using `catalog=Demo@1`.

```text
fixture Rug1 part=Rug at=(3570mm,580mm) size=(2250mm,1520mm)
fixture Rug2 part=Rug at=(6800mm,100mm) size=(2000mm,1300mm) material.surface=Cotton
```

Both are rugs. The first inherits woven wool and has a custom footprint. The second uses cotton. The names are display labels. Fiber percentages and performance claims require separate specification evidence.

```ebnf
catalogFile = "catalog", space, versionRef, newline, entry, { newline, entry }, [ newline ] ;
entry       = "material", space, id, space, string
            | "class", space, id, space, property, { space, property } ;
property    = ( "width" | "depth" | "height" ), "=", integer, "mm"
            | "material.", id, "=", id, { ",", id } ;
```

- Use one declaration per line, positive catalog versions, unique case-sensitive IDs and nonempty material labels. Resolve references after reading the catalog. Catalog content is data only.
- Require width, depth and height exactly once as positive whole millimetres and at least one material role. Each role names an ordered list of distinct material IDs. Reject unknown fields, duplicate roles and missing references.
- On placement, initialize the footprint from width and depth. The saved `size` is authoritative for that instance. Class height supplies the default vertical dimension, including thickness for a rug. Preserve explicit instance dimensions where provided by the design.
- A fixture can set one `material.ROLE=ID` per declared role. Validate the choice against that role. An omitted role inherits its default. An explicit choice stays explicit even if it matches the default. Reset removes that field. Never mutate the class through an instance edit.
- Resolve materials by role for Properties, schedules, takeoffs and export. Group quantities by class, dimensions and resolved materials. Reopening must use the pinned catalog. A change to a class or its defaults requires a new catalog version.
- Reject invalid edits without replacing the last valid design. Test two rugs through save, reopen and reset. Check that the second rug’s override does not affect the first. Reject unknown roles, disallowed material IDs and duplicate overrides.

The class editor validates the batch against the current working revision before applying. A new design-specific catalog pin and any newly explicit heights enter undo history together. If a class height changes, existing instances without a height keep their previous height in the text. Old saved revisions resolve their original pins. The revision bundle includes the catalog selected by that revision.

This grammar covers generic fixtures, including furniture and appliances. Shell assemblies, openings and hosted fittings retain their existing catalog references.

### Geometry and linked records

The origin is the southwest inside corner of the finished shell. X increases east, Y north and elevation upward from the finished floor. These are local plan directions. The site record determines geographic orientation. South and North run west to east. West and East run south to north. Interior walls run from `from` to `to`.

Measure opening offset from the host start to the first cut edge. A window occupies the horizontal interval from offset through offset plus width. Vertically it extends from sill through sill plus height. A host move carries its openings. Show the start marker when a wall is selected.

Derive room boundaries from finished wall faces, treating openings as part of the room boundary. A room point must lie strictly inside one region. Multiple room points can share one region. Compute its physical area once. Keep each use and ID separate. Moving a point across a partition changes which space has that use. A point on the boundary is ambiguous. Request a corrected point. Do not store a second set of editable room dimensions.

For example, these declarations add a study on unassigned floor in the complete example and attach a faucet to the existing sink. Room use alone has no effect on the sink or its location.

```text
room Study use=study at=(3m,1m) from=(2.5m,0m) to=(3.5m,2m)
fitting Tap1 part=Faucet host=Sink1
fitting Trap1 part=Trap host=Sink1
fitting Aerator1 part=Aerator host=Tap1
```

The sink owns the faucet and trap. The faucet owns the aerator. Resolve parent references before inferring placement. A catalog link alone supplies no clearance measurement. Included subcomponents come from the versioned catalog and do not receive duplicate fitting declarations.

Optional example additions to the file above, replacing its roof line.

```text
roof R1 assembly=RoofA evidence=ListingA@2
supports Base1 schedule=ModuleSupports@3
site Lot1 record=SitePlan@5
```

The catalog resolves roof layers and product details. The support schedule records module connection IDs and positions. The site record holds parcel, placement, fire and foundation facts. See [evidence fields](monterey-checks.md). A panel edit creates a new linked version and updates the reference. Keep old records available for earlier designs.

The exported text carries references. Reconstructing the same design requires access to the referenced catalog and records. If a record is missing, identify it explicitly. Never substitute the newest version.

### Phase 1 revision bundle

Export a saved revision as `.house.json` to reopen it independently. Version 1 stores `version`, the original `house` ID, `name`, `revision`, exact UTF-8 design text in `source`, and two maps keyed by version reference. `resources` contains the pinned texts and `fingerprints` contains their SHA-256 checksums. Checksums detect data mismatches. They cannot certify engineering evidence.

Import creates a new house at revision 1 with the original internal IDs. It reads only bundled resources. Missing required pins or mismatched checksums block import. Missing optional evidence remains visible in Review. Copies and restores retain the same resource versions. Invalid drafts stay in the browser tab and never enter a revision.

### Editor and Rule Engine handoff

```mermaid
flowchart TD
    A[Visual edit] --> B[Patch the matching ID and fields]
    B --> D[Parse candidate text]
    C[Text edit] --> D
    D -->|Syntax or model error| E[Keep prior design and show the error]
    D -->|Model ready| F[Rule Engine]
    F -->|Geometry blocked| E
    F -->|Accepted with check results| G[Update both editors and outputs together]
```

Keep a source range for each ID and field. A visual drag changes the affected tokens while preserving unrelated text, comments and IDs. Group a completed drag or applied text batch into one undo step. Block visual writes and export while unapplied invalid text is present. Let the user correct or discard it.

Show line, column, affected ID and an actionable message. Syntax, duplicate IDs, invalid dimensions and missing catalog keys are model errors. Preserve lost fixture and opening hosts for MC02 and MC03 to diagnose. The [Rule Engine](rule-engine-spec.md) decides geometry conflicts and returns advisory results separately. Store the accepted text in SQLite. Keep validation results, camera state, revision history and generated quantities outside the DSL.

### Acceptance examples

1. Parse all three templates, serialize and reparse. Compare IDs, geometry, site facts, material assignments and catalog versions.
2. Change W1 from `2400mm` to `2700mm` in the example. Dragging the same window there produces equivalent text and geometry. Preserve the comment and other IDs. Undo restores the original.
3. Set the offset of W1 to `1000mm`. It overlaps D1. MC04 identifies both objects. The last accepted plan remains visible.
4. Set the offset of W1 to `1500mm`. The edges touch and MC04 allows it. Delete P1 with D2 still attached and expect MC03.
5. Verify `30in`, `2.5ft` and `762mm` resolve identically. Reject `0.0001mm`, missing units and duplicate IDs with source locations.
6. Reopen without a parcel, then attach and remove a site. Geometry stays identical. Only site-dependent checks and related documents change.
7. A draft regulation cannot add a rule or alter the home by inserting text into the design file. Reject unknown statements and preserve the previous revision.

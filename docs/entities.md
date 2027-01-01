# House data model

**One house, five ways to explore it.** The saved first-level housing plan is the source of truth. It must contain or identify everything needed to regenerate the selected construction package. A view can change how something looks on paper without creating a second copy of it.

The [housing document](mockups/workbench.html) exports a [single-level subset for Agent B](../agents/generation/AGENTS.md). [House Safari](research/entities.html#house) tests navigation with a small illustrative house. The editor and file format do not yet implement the full proposal.

[Entity relationship diagram](#entity-relationship-diagram) · [Go structs](#go-structs) · [Example JSON](#a-small-worked-example) · [Edit tests](#changes)

## Start here

| Concept | Question | Example | Store once |
| --- | --- | --- | --- |
| [House](research/entities.html#house) | What are we designing? | Cypress 40 | Identity, revision, units, coordinate system, levels, site, scope and versioned resources |
| [Room](research/entities.html#rooms) | What happens here? | Kitchen | ID, name or use, level and position of its label |
| [View](research/entities.html#views) | What do I want to see? | Water supply | ID, projection, extent, selection rules and drawing settings |
| [Item](research/entities.html#items) | Which particular thing is this? | Sink-01 | ID, type reference, placement, host, choices and relationships |
| [Material](research/entities.html#materials) | What is it made of? | Stainless steel | ID, name, specification and source revision |

These are navigation choices. They do not form five nested levels. Try [Kitchen](research/entities.html#room) → [Sink-01](research/entities.html#sink) → [Stainless steel](research/entities.html#material) → [Drain](research/entities.html#drain). The material connects two different items.

## Entity relationship diagram

![House owns Rooms, Views, Items and Materials. Items can host one another, share materials and hold directed connections.](house-erd.svg)

[Open the full-size diagram](house-erd.svg)

Read the number at each end as the number of records allowed there for one record at the opposite end. For example, an item can have at most one host and can host many children. Each connection belongs to one source item and points to one target item. Its route can reference several physical segments.

Follow [Sink-01](research/entities.html#sink) through the diagram. It belongs to Kitchen, mounts in Counter-01, uses stainless steel for the basin and drains to Drain-01. A view can show the sink by filtering for its level or type without storing its ID. The dashed lines show optional explicit selections.

## Go structs

Read these declarations together as one Go package. The five structs describe saved design data. A small supporting value, `Connection`, describes a link. Separate ID types help catch mistakes such as passing a room ID where a material ID belongs.

```go
package housing

type RoomID string
type ViewID string
type ItemID string
type MaterialID string

type House struct {
    ID        string            `json:"id"`
    Revision  int               `json:"revision"`
    Units     string            `json:"units"`  // "mm" in this example
    Origin    string            `json:"origin"`
    Levels    map[string]int64  `json:"levels"` // level name → elevation
    Catalog   string            `json:"catalog"` // immutable version
    Resources map[string]string `json:"resources,omitempty"` // role → pinned reference
    Rooms     []Room            `json:"rooms"`
    Views     []View            `json:"views"`
    Items     []Item            `json:"items"`
    Materials []Material        `json:"materials"`
}
```

**Room** records where a use is labeled. Walls determine physical boundaries, so the room has no second editable width, length or area.

```go
type Room struct {
    ID    RoomID   `json:"id"`
    ParentRoom RoomID `json:"parentRoom,omitempty"`
    Use   string   `json:"use"` // e.g. Kitchen
    Label string   `json:"label,omitempty"` // defaults to Use
    Level string   `json:"level"`
    At    [2]int64 `json:"at"` // local X, Y of the label
}
```

**View** holds instructions for producing a drawing or table. Within each list, match any ID. Across populated filters, require all conditions. An omitted filter imposes no restriction. A room filter includes its nested rooms and their items. Use geometry for surrounding context. Shared open spaces can make two room views overlap.

```go
type View struct {
    ID          ViewID      `json:"id"`
    Kind        string      `json:"kind"` // plan, elevation, section, schedule…
    Level       string      `json:"level,omitempty"`
    Rooms       []RoomID    `json:"rooms,omitempty"`
    Items       []ItemID    `json:"items,omitempty"` // explicit selection only
    ItemType    string      `json:"itemType,omitempty"`
    System      string      `json:"system,omitempty"`
    LookToward  string      `json:"lookToward,omitempty"`
    Cut         *[2][2]int64 `json:"cut,omitempty"`  // two XY points
    Crop        *[2][2]int64 `json:"crop,omitempty"` // opposite corners in view coordinates
    Scale       string      `json:"scale,omitempty"`
}
```

**Item** is a placed occurrence. A point item uses `At`. A wall or pipe segment uses `Path` instead. For hosted objects, `At` is still in house coordinates. The editor moves dependent positions when their host moves. A catalog type supplies default geometry and port definitions.

```go
type Item struct {
    ID          ItemID                `json:"id"`
    Type        string                `json:"type"` // key in House.Catalog
    Level       string                `json:"level"`
    At          *[2]int64             `json:"at,omitempty"`
    Width       *int64                `json:"width,omitempty"` // local dimensions in house units
    Depth       *int64                `json:"depth,omitempty"`
    Height      *int64                `json:"height,omitempty"`
    HeightAbove *int64                `json:"heightAbove,omitempty"` // above level
    RotationDeg float64               `json:"rotationDeg"` // counterclockwise
    Path        [][3]int64            `json:"path,omitempty"` // X, Y, Z relative to level
    ParentRoom  RoomID                `json:"parentRoom,omitempty"`
    Host        ItemID                `json:"host,omitempty"`
    Materials   map[string]MaterialID `json:"materials,omitempty"` // role → selection
    Connections []Connection          `json:"connections,omitempty"`
}

type Connection struct {
    Relation string   `json:"relation"` // supplies, drainsTo, controls…
    System   string   `json:"system"`
    FromPort string   `json:"fromPort,omitempty"` // on the item holding this link
    To       ItemID   `json:"to"`
    ToPort   string   `json:"toPort,omitempty"`
    Route    []ItemID `json:"route,omitempty"` // ordered physical segments, if known
}
```

**Material** holds a reusable specification. The item's material map assigns it to a particular part, such as the sink basin. A missing grade stays unknown.

```go
type Material struct {
    ID      MaterialID `json:"id"`
    Name    string     `json:"name"`
    Grade   *string    `json:"grade"`
    SpecRef string     `json:"specRef,omitempty"` // pinned specification
}
```

### Reading and validating a revision

- Resolve IDs within the same house revision. Reject duplicate IDs within a collection, broken references, unknown levels and cycles in the host chain. Do not infer a completed physical route from a logical link.
- The example uses integer millimetres. Preserve the editor's exact length precision when converting units. A missing optional measurement is unknown. Zero is a real value.
- Resolve type defaults and service ports against the pinned catalog before generating drawings. Derive reverse links, material quantities and view contents rather than saving a second authoritative copy.
- Use `Resources` to reference versioned site records, issue settings, review decisions and calculations. These declarations cover the shared core. Detailed trade data, approval workflows and the editor’s serialization format remain open.

## House

Save one revision with its rooms, items, view definitions and material references. House-wide facts belong here even when no room owns them. Examples include parcel orientation, a shared electrical circuit, the level datum and the drawing index.

A project can begin without a parcel. Track unresolved survey, utility, structural, energy and professional decisions alongside the outputs they affect. Link external records to a specific version. A missing reference leaves a visible gap. Keep the accepted revision intact while editing a draft.

## Rooms

Use **Add room** anywhere. Kitchen and Living can share the same open floor. The label identifies the use. Finished wall faces determine enclosed area. Count the shared area once. Without an explicit division, kitchen-only square footage is unknown.

When a wall would close a room, preview the split and ask the user to choose or confirm the room use. This also applies to one partition spanning an existing shell. Removing the partition preserves the labels. See the [room interaction](spec.md#room-and-object-catalog).

**Rooms are folders. Items are leaves.** Each room or item stores one optional `parentRoom` ID. Omit it for direct house membership. Reject missing parents, self-parenting and loops. A physical host stays a separate link. A shared partition can stay at the house level and appear in multiple views.

In the [editor](mockups/workbench.html), the example sink belongs to Kitchen and Kitchen belongs to Living. Following parents gives the Eraser-style inner-to-outer group path. Display it as **House → Living → Kitchen → Sink**. Drag a row onto a room or change **Parent room**. Moving a branch preserves all coordinates. Dragging a label in the drawing changes only its position. Removing a room promotes its direct children one level. Earlier saves without parents start at house level.

## Items

An item is one identifiable part of the design. Walls, fittings, fixtures, plants, pipes and equipment can all be items. Keep a component inside its product definition until the design needs to place, connect, replace or track that component independently.

### Type and instance

A **type** names reusable defaults. A **product** can refine those defaults. An **instance** identifies the particular item in this house. A versioned catalog can supply dimensions, included components, compatible hosts, material roles, service ports and drawing symbols. The placement and any allowed overrides belong to the instance.

Two sinks may use the same product. Give them different IDs. Moving one preserves its ID. Never silently upgrade a pinned product, material or assembly revision.

### Relationships

Store each fact in one direction and derive its inverse. For example, store which counter hosts Sink-01. Ask the app for everything hosted by that counter. Avoid maintaining a second editable list.

| Relationship | How many? | Example |
| --- | --- | --- |
| Room ↔ View | Many to many, sometimes none | One floor plan shows three rooms. A kitchen also appears in a plumbing drawing. A site diagram can cover no rooms. |
| Room → Room | Zero or more children, at most one parent | Kitchen inside Living |
| Room → Item | Zero or more leaves, at most one parent | Kitchen owns Sink. |
| Item ↔ View | Many to many | The same sink appears in plan, elevation and schedule. |
| Item ↔ Material | Many to many | A window can contain glass and metal. Several windows can share glass specifications. |
| Item ↔ Item | Named links between IDs or ports | A counter hosts a sink. A switch controls a light. |

Systems can filter items by service. They also need actual connections. A hot supply connects to the sink inlet even while its pipe route is unknown. Represent an approved route with physical segments, positions, levels, sizes and crossings. Count a shared segment once. A control relationship alone cannot determine cable length.

## Materials

A material describes a substance or specified product layer. The item or catalog assembly identifies its application, such as the basin, screen or finish. Derive quantities from instances, geometry and assembly rules with explicit units. Keep procurement allowances separate. Three views of a sink still produce one sink. An unknown pipe length is not zero.

## Views

### Representations

A view selects a scope and shows it through a projection, a diagram or a table. Define filters by level, discipline, room, item or explicit selection. A kitchen view can include a nearby pipe that serves it even if the pipe lies outside the room. Select a camera direction for an elevation or a cut for a section. Store view-specific annotations, scale and cropping separately.

| Open Sink-01 in… | What appears | What it reads |
| --- | --- | --- |
| [Floor plan](research/entities.html#sink/f) | Footprint | Position, rotation and product dimensions |
| [Elevation](research/entities.html#sink/i) | Basin in the counter | Mounting elevation, host and vertical geometry |
| [Water supply](research/entities.html#sink/p) | Hot and cold connections | Ports and service links |
| [Drainage](research/entities.html#sink/w) | Outlet and trap | Waste links and reviewed path, where known |
| [Schedule](research/entities.html#sink/t) | One product row | Instance ID, type, material and specification |

The item owns physical placement. A view owns presentation. Dragging the basin changes the design. Dragging its annotation changes only that view. Deleting a drawing preserves its items. A sheet groups views, notes and references for publication. Keep the sheet list with the house’s issue settings.

## A small worked example

The value under `house` corresponds to the Go `House` struct. Sink-01 references its counter, room, material and drain fitting. Its waste route is still open. Dimensions are illustrative millimetres. It omits other rooms, actual product evidence, site records and engineered routes. It is a discussion example, not a replacement DSL.

```json
{
  "house": {
    "id": "Cypress40",
    "revision": 3,
    "units": "mm",
    "origin": "Southwest finished corner at ground floor",
    "catalog": "Demo@1",
    "levels": {"Ground": 0},
    "rooms": [
      {"id": "R1", "use": "Kitchen", "level": "Ground", "at": [5400, 1200]},
      {"id": "R2", "use": "Living", "level": "Ground", "at": [2200, 1200]}
    ],
    "items": [
      {"id": "Counter-01", "type": "Counter", "level": "Ground", "rotationDeg": 0, "parentRoom": "R1", "at": [4800, 1600]},
      {"id": "Sink-01", "type": "KitchenSink", "level": "Ground", "parentRoom": "R1", "host": "Counter-01",
       "at": [5200, 1650], "rotationDeg": 0, "materials": {"basin": "M1"},
       "connections": [
         {"relation": "drainsTo", "system": "waste", "fromPort": "outlet",
          "to": "Drain-01", "toPort": "inlet"}
       ]},
      {"id": "Drain-01", "type": "DrainFitting", "level": "Ground", "host": "Sink-01",
       "at": [5600, 1900], "rotationDeg": 0, "materials": {"body": "M1"}}
    ],
    "materials": [{"id": "M1", "name": "Stainless steel", "grade": null}],
    "views": [
      {"id": "V1", "kind": "plan", "level": "Ground"},
      {"id": "V2", "kind": "elevation", "rooms": ["R1"], "lookToward": "local north"},
      {"id": "V3", "kind": "schedule", "itemType": "KitchenSink"}
    ]
  }
}
```

## Changes

1. Move Sink-01. Keep its ID and move attached ports. Update affected drawings and reopen cabinet fit, routing and clearance decisions. Preserve unrelated choices.
2. Add a second sink using the same type. Check that the schedule counts two. Change one material override and ensure the other basin stays unchanged.
3. Remove the kitchen view. Keep the kitchen, its items and their material references. Flag any sheet pointing to the removed view.
4. Reopen the saved revision with its pinned inputs. Regenerate the package without the old PDF, chat history or project-specific drawing code. Record missing decisions against affected drawings.

## What the five concepts leave open

The [explorer](research/entities.html#house) maps all 105 earlier terms under “Do all 105 original terms fit?” A browsing home does not make every term a standalone record. Dimensions are view annotations. Loads require engineering facts. Network connections can span rooms. A sheet belongs to an issue. If these need independent versions, identifiers or review, add the smallest supporting structure that preserves them.

Agent A prepares the editable design. The user chooses the revision. Agent B generates drawings. Agent C evaluates against the [requirements library](requirements/index.html) and the same approved revision. See the [product intent](intent.md), [regeneration test](spec.md#test-the-first-level-housing-plan-for-completeness) and [earlier sheet research](research/minimum-building-model.md).

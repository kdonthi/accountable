# From one house to five coordinated drawing sets

[University of Maryland’s reACT house](https://drum.lib.umd.edu/items/db53233b-c4a9-4cde-b7d0-67c47d069d83) has an [88-page as-built PDF](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content) for the 2017 Solar Decathlon. Use it to study how one design produces multiple views. This competition prototype has a different scope from [805 Filmore’s architectural review](filmore/sheet-inventory.md). Neither establishes Monterey permit requirements.

## Follow one fixture

Open the [bathroom on p. 40](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=40). Find the sink. Switch between [cold water](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=53), [hot water](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=54), [sanitary drainage](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=55) and [greywater](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=56). Compare the [vertical section](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=58) and [3D sanitary view](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=66).

The user should place a sink **once**. Its product definition supplies the connection points. The design must still say where the waste goes. A floor symbol alone cannot tell us which drain network serves it or where the pipe fits.

## What each view needs

PDF links use file page numbers. The last three columns propose how to extend our [minimum building model](minimum-building-model.md) for the 40-foot home.

| Verified example | User confirms | Template or software supplies | Professional resolves |
|---|---|---|---|
| Architecture · [floor plan 29](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=29), [section 35](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=35), [opening schedule 50](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=50) | Room uses, openings, fixtures | Shared wall geometry, dimensions, tags, counts | Site fit, assemblies, clearances |
| Structure · [foundation 14](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=14), [floor framing 15](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=15), [core section 20](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=20) | Site, shell, cuts and additions | Overlay openings and proposed penetrations on supports | Soil assumptions, load paths, reinforcement and connections |
| Plumbing · [supply 52](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=52), [system diagram 62](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=62), [3D views 63–67](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=63) | Fixtures, known hookups, reuse intent | Product ports, proposed links, projections of selected routes | Supply sizing, waste destination, slopes, vents and conflicts |
| Mechanical · [distribution 69](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=69), [elevations 70](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=70), [equipment 71](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=71) | Comfort zones, equipment preferences, restricted locations | Equipment footprints, candidate duct paths, linked equipment list | Loads, airflow, equipment capacity, terminations and access |
| Electrical · [lighting 73](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=73), [power 74](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=74), [hardwired equipment 75](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=75), [loads 79](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=79), [panel 80](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=80) | Appliances, preferred lights, controls and outlets | Device symbols, switch links, connected loads from product records | Service, circuits, protection, demand and panel assignment |

## Smallest useful editor change

Keep one layout. Add selectable plumbing, HVAC, electrical and safety layers. Let users edit exceptions. Generate schedules and sections from shared records.

| Record | Minimum fields |
|---|---|
| Object | ID, product, host, position and rotation |
| Port | ID, object ID, service type, local XYZ offset, demand if known |
| Connection | ID, system, endpoint port IDs, relationship such as supplies, drains to or controls |
| Physical route | Connection ID, ordered XYZ points, section size, penetrated assembly IDs. Allow unknown |
| Decision | Record and field, source, revision, status, reviewer if verified |

**Test by moving the sink.** Its ports move with it. Keep their logical connections. Flag affected routes and penetrations for review. Update every view and keep the fixture count unchanged. A switch controlling a light likewise tells us nothing about the cable’s physical path.

## Check the sheets themselves

- The [index on p. 2](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=2) lists fire protection sheets. The PDF jumps from A-601 to P-100 on pp. 51–52. [P-600 on p. 61](https://api.drum.lib.umd.edu/server/api/core/bitstreams/bfbd89ce-d52a-4db7-b45a-fdf590a9ba9c/content#page=61) has a title block and an empty drawing area. Count both as missing evidence.
- For a smaller California example, Lemoore’s 550 sq ft ADU shows [air-handler details on p. 11](https://www.lemoore.gov/DocumentCenter/View/1338/Accessory-Dwelling-ADU--Pre-Approved-Plan-550-sq-ft-ADU---CITY-OF-LEMOORE-2026?bidId=#page=11), [devices and panel schedule on p. 13](https://www.lemoore.gov/DocumentCenter/View/1338/Accessory-Dwelling-ADU--Pre-Approved-Plan-550-sq-ft-ADU---CITY-OF-LEMOORE-2026?bidId=#page=13) and [water supply and sizing tables on p. 14](https://www.lemoore.gov/DocumentCenter/View/1338/Accessory-Dwelling-ADU--Pre-Approved-Plan-550-sq-ft-ADU---CITY-OF-LEMOORE-2026?bidId=#page=14). The supply sheet leaves waste routing unresolved.
- [San Luis Obispo’s Manzanita 2A, p. 9](https://www.slocounty.ca.gov/departments/planning-building/forms-documents/pre-reviewed-adu-forms-and-documents/bid-sets/manzanita-plan-2a-bid-set#page=9) puts electrical, mechanical and finish views side by side. Use its alarm symbols and lighting controls as examples. The bid set is marked “Not for Construction.”

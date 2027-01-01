// Shared by the offline guide and Agent C. Conditions describe document scope, never technical compliance.
const Monterey = (() => {
  const county = 'https://www.countyofmonterey.gov/government/departments-a-h/housing-community-development/'
  const forms = county + 'permit-center/forms-applications/'
  const sources = {
    intake: ['Minimum plan-check checklist', forms+'minimum-plan-check-submittal-checklist-13240'],
    permit: ['Building permit submittal', forms+'building-permit-submittal-requirements'],
    plans: ['Preparing building plans', forms+'preparing-building-plans'],
    site: ['Site plan items 1–21', forms+'site-plan-requirements-for-building-permit-applications'],
    land: ['Landscape submittal', county+'planning-services/current-planning/getting-started/landscape-plan-submittal'],
    electronic: ['Electronic delivery', forms+'standards-for-electronic-document-submittals'],
    code: ['County code cycle notice','https://www.countyofmonterey.gov/home/showpublisheddocument/143336/638986397388900000#page=1'],
    factory: ['CA HCD factory inspections','https://www.hcd.ca.gov/building-standards/fbh/inspections']
  }
  const questions = {
    single:'Single-family dwelling or accessory building confirmed?',
    stairs:'Any stairs?', discretionary:'Discretionary permit required?', calam:'In CalAm service area?',
    onsite:'On-site wastewater permit work?', utility:'Water or sewer purveyor involved?',
    district:'In Monterey Peninsula Water Management District?', fixtures:'Adding or changing water fixtures?',
    road:'Work within a county road?', owner:'Owner pulling the permit?', pool:'Pool or spa?',
    factory:'HCD factory-built housing program applies?', energy:'Energy compliance filing applies?',
    engineering:'Structural calculations required?', digital:'Submitting electronically?'
  }
  // Every row names the county evidence, suggested inputs, and an observable review test.
  const items=[]
  function group(section, rows) {
    for (const [id,title,basis,trigger,evidence,inputs,check] of rows)
      items.push({id,section,title,sources:basis.split(' '),trigger,evidence,inputs,check})
  }
  group('Application',[
    ['G01','Application and value','intake','always','Application, work description on plans and documented project estimate.','Owner, applicant, scope, construction method, valuation and estimate revision.','Match application, cover and estimate to the same scope.'],
    ['G02','Project identity','permit intake','always','Job address on the first sheet and project information on the cover.','Site address, parcel number, owner and preparer contacts, use before and after, occupancy, construction type, area definitions.','Check cover against parcel and application. A template without a parcel remains a draft.'],
    ['G03','Applicable codes','code permit','always','Use the governing code cycle and county amendments. The county notice specifies 2025 standards from January 1, 2026.','Filing date, jurisdiction, classification, applicable editions, amendments and decisions on exceptions.','Confirm the filing path with the county. Do not infer ADU status from size.'],
    ['G04','Presentation and signatures','permit plans','always','Legible scaled drawings. First-sheet address and preparer signatures and dates by issuance. Check licensed signature and stamp requirements for calculations or specifications.','Sheet size, view scale, issue date, revision, preparer and links to authentic signed files.','Check printed scale and readability. The building guide lists 18 × 24 in minimum and prefers a 24 × 36 in maximum. Verify the stage and authentic signatures.'],
    ['G05','Electronic submission','electronic','digital','County file naming, format and professional signature requirements.','Submission channel, file manifest, revision, approved signature files.','Compare the actual files against the current electronic standard. Never generate a seal.'],
    ['G06','Address request','intake','confirm','The county lists an address request form. Confirm use for this parcel.','Existing address, assignment status and county record.','Resolve with addressing staff before publishing a final address.'],
    ['G07','Owner-builder paperwork','intake','owner','Owner-builder verification.','Permit applicant role, ownership evidence and signed verification reference.','Match applicant to the filing role.'],
    ['G08','Deferred work and inspections','intake','always','Cover entries for deferred submissions and special inspections. Confirm which apply.','Items, scope, reviewer, responsible party, due stage and approved exclusions.','Account for every deferred item. An empty note is ambiguous.']
  ])
  group('Site and landscape',[
    ['C01','Site plan and access','site intake permit','always','Scaled site plan with north, parcel lines, easements, roads and driveways.','Survey reference and orientation, parcel and lot IDs, dimensions, streets, access and utility easements.','Check boundaries close, north matches the survey and access is drawn. Site guide lists 1 in = 40 ft minimum scale.'],
    ['C02','Footprints and setbacks','site intake','always','Locate and dimension all structures and show separation, setbacks, lot coverage and applicable floor area ratio.','Lot area, existing and proposed footprints, placement, rotation, floor areas and counting rules.','Recalculate distances, coverage area and percentage. Explain differing area definitions.'],
    ['C03','Drainage and topography','site intake plans','always','Site elevations, drainage, floodplain context and grading information.','Contour data, datum, finished levels, flow directions, site disturbance and drainage features.','Compare foundation and entry heights to grade. Check the site guide’s contour interval.'],
    ['C04','Civil work and shoring','plans intake','confirm','Check the extent of separate grading, erosion control, excavation and shoring plans.','Cut and fill, excavation limits, erosion measures, temporary works and civil design references.','Obtain a scope determination for site work. Do not waive drainage information.'],
    ['C05','Site utilities','site intake','always','Map applicable water, wastewater and other utilities, meters and supply lines.','Tie-ins, lines, meters, wells on site or within 100 ft, septic tank and disposal area or sewer lateral.','Trace applicable connections to site services and document absent features.'],
    ['L01','Existing vegetation','site','always','Identify vegetation, sizes and retention or removal.','Plant and tree locations, types, size, disposition or verified absence.','Compare the inventory with footprints and disturbance. No proposed garden does not settle this check.'],
    ['L02','Planting and irrigation','land','discretionary|calam','Water-conservation landscape submission under either published trigger. Include a planting plan and irrigation design.','Plant locations, species, quantities, water needs, irrigation components and approval conditions.','Check both plans together and confirm approval before installation. Check other project conditions separately.'],
    ['C06','Wastewater application','intake','onsite','Separate application for applicable on-site wastewater work.','System type, new work or alteration, disposal area, permit application.','Compare proposed system location and scope with site utilities.'],
    ['C07','Service evidence','intake','utility','Availability documentation from the serving water or sewer provider.','Provider, affected services, address and dated will-serve evidence.','Verify service evidence covers this project and location.'],
    ['C08','District water form','intake','district&fixtures','District form when inside the water district and adding or changing fixtures.','District boundary evidence, existing and proposed fixture lists and form.','Compare net fixture changes to the submitted form.'],
    ['C09','Road encroachment','intake','road','Encroachment application for work in, above or below a county road.','Road limits, crossing locations, proposed objects and permit reference.','Compare limits with utilities, access and site work.'],
    ['C10','Pool or spa','intake','pool','Environmental Health plan check for pools or spas.','Location, type and review documentation.','Verify the project scope with Environmental Health.']
  ])
  group('Architecture',[
    ['A01','Floor plans','intake plans','always','Existing conditions where relevant and proposed plans with framing references.','Shell dimensions, finished wall faces, levels, room uses, openings, fixture locations and phase.','Trace overall and room dimensions to the same geometry. Distinguish existing and new work.'],
    ['A02','Exterior elevations','intake plans','always','All four sides, oriented and linked to building sections.','Site rotation, wall heights, grade, windows, doors, roof lines and finishes.','Project each face from the same openings and levels. Check section markers.'],
    ['A03','Sections and details','intake plans','always','Building cuts and referenced construction details.','Cut positions, floor, wall and roof layers, thicknesses, datums and assembly junctions.','Follow section references both ways. Compare finished heights and assemblies.'],
    ['A04','Stair details','intake','stairs','Stair plans and construction details.','Levels, rise and run, landings, guards and handrails.','Compare stair geometry across plans, sections and elevations.'],
    ['A05','Fire and life safety','intake','always','General and fire safety notes. Confirm project-specific evidence with the reviewer.','Use, sleeping zones, exits, alarms, site hazards, fire strategy and relevant decisions.','Trace notes to locations and flag unsupported assumptions about alarm or suppression scope.'],
    ['A06','Product specifications','intake','always','Manufacturer information for specified components.','Products, model numbers, ratings, dimensions and pinned specification documents.','Match product references and dimensions to schedules and details.']
  ])
  group('Structure',[
    ['S01','Soils evidence','intake plans','always','Soils investigation or the county modification request for a waiver. Confirm additional review letters.','Parcel, ground assumptions, report or waiver filing, determination and supporting letters.','A request alone does not establish a granted waiver. Link the design to verified assumptions.'],
    ['S02','Foundation and anchorage','intake plans','always','Foundation layout and referenced details.','Support coordinates, elevations, ground evidence, reactions, footings, anchors and reviewed connection details.','Trace the shell supports to foundation details and the same grade datum.'],
    ['S03','Framing and shell alterations','intake plans','always','Structural framing and connections, including floor support and framing details.','Verified container condition and dimensions, original members, cuts, additions, reinforcement, penetrations and engineer references.','Compare every cut with openings and service paths. The container mapping is a proposed way to document framing.'],
    ['S04','Roof construction','intake plans','always','Roof structure, material and connection details.','Roof geometry, slopes, bearing, drainage, covering assembly, equipment loads and penetrations.','Compare roof sections, framing and equipment locations. Verify material evidence.'],
    ['S05','Structural calculations','intake plans permit','engineering','Applicable calculations prepared and sealed by the responsible licensed professional.','Design loads, structural scheme, design revision and signed calculation reference.','Check coverage of actual supports and cutouts. Ask the engineer to verify calculations.'],
    ['S06','Factory approvals','factory','factory','If classified under California factory-built housing, track approved factory plans, insignia and local installation review.','Manufacture location, program determination, approvals, unit identity and local installation scope.','Distinguish factory approval from field work. Off-site work alone does not establish classification.']
  ])
  group('Services and energy',[
    ['P01','Plumbing isometric','intake','single','Three-dimensional plumbing schematic for a single-family dwelling or accessory building.','Fixtures and ports, supplies, hot water, waste destinations, vents, branch connections, elevations and reviewed sizes.','Trace a sink and each other fixture to its services. A fixture symbol cannot establish a drain path.'],
    ['M01','Mechanical isometric','intake','single','Three-dimensional mechanical schematic for a single-family dwelling or accessory building.','Equipment, zones, terminals, airflow, ducts or lines, terminations, elevations and design references.','Match diagram and equipment tags with schedules and electrical assignments. Confirm ductless scope.'],
    ['E01','Electrical information','plans intake','confirm','The building guide includes electrical plans. The minimum checklist expressly lists separate trade plans for commercial and multifamily work. Confirm single-home deliverables.','Service, panel, circuits, appliances, loads, receptacles, lights, controls and solar equipment if any.','Match circuit IDs and equipment loads. A switch link does not specify a physical wire route.'],
    ['T01','Additional trade drawings','plans intake','confirm','Confirm separate plumbing and mechanical plans, including any requirements beyond isometrics.','Building classification, utility design, equipment choices and written scope decisions.','Do not apply commercial or multifamily conditions automatically. Re-scope if the classification changes.'],
    ['EN01','Title 24 energy documents','intake plans','energy','Applicable energy calculations, compliance report and certificates incorporated into plans.','Climate and orientation, conditioned area, insulation, windows, equipment, report version and forms.','Compare glazing, envelope and equipment with the calculations. Confirm filing requirements before exclusion.']
  ])
  const labels={required:'Required',conditional:'Conditional',confirm:'Confirm scope',inactive:'Trigger absent'}
  function resolve(trigger,facts={}) {
    if(trigger==='always')return 'required'
    if(trigger==='confirm')return 'confirm'
    const any=trigger.includes('|')
    const vals=trigger.split(/[|&]/).map(key=>facts[key])
    if (any ? vals.includes(true) : vals.every(v=>v===true))return 'required'
    if (any ? vals.every(v=>v===false) : vals.includes(false))return 'inactive'
    return 'conditional'
  }
  function reason(t){
    if(t==='always')return 'Baseline for this new dwelling. Check the applicable filing stage.'
    if(t==='confirm')return 'Get a project-specific scope decision from the reviewer.'
    return t.split(/[|&]/).map(k=>questions[k]).join(t.includes('|')?' OR ':' AND ')
  }
  return {version:'1.0',scope:'New permanent single dwelling in unincorporated Monterey County · 2025 code cycle',sources,questions,items,labels,resolve,reason}
})()
if(typeof module!=='undefined')module.exports=Monterey

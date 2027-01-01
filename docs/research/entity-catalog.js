// Exploratory examples only. Each appearance names a drawing, a callout point in the sketch and a reading cue.
const catalog = new Map()
function family(group, rows) {
  for (const line of rows.trim().split('\n')) {
    const [key,name,description,properties,...views]=line.split('|')
    catalog.set(key,{key,group,name,description,properties,views:views.map(view=>{
      const [sheet,x,y,...cue]=view.split(' ')
      return {sheet,x:+x,y:+y,cue:cue.join(' ')}
    })})
  }
}
family('Shared',`
project|Project|The scope shared by the home, site and deliverables.|Name · stage · revision|d 369 42 Project title|s 205 121 Site context
site|Site|The land available for the project.|Parcel ID · orientation · datum|s 80 55 Parcel outline|g 105 89 Growing area
building|Cypress 40|The entire 40-foot home.|Footprint · orientation · levels|h 213 150 Container shell|s 226 111 Footprint|f 220 192 Finished perimeter
level|Level|A common height reference for the rooms.|Ground floor · datum ±0|x 90 190 Finished floor line|f 173 151 Ground-floor layout
room|Kitchen|Kitchen and Living can share one open floor. Add a room label anytime. Closing a space requires a room name.|Kitchen · ground floor · label position|f 273 125 Kitchen working area|i 205 111 Kitchen wall
living|Living room|A second room label on the same open floor as the kitchen.|Living · ground floor · label position|f 99 100 Living beside the sofa|m 172 141 Served living space
surface|Surface|One face of a building element.|Face · orientation · finish|x 127 107 Inside face|i 146 85 Wall finish
element|Element|A physical part of the building, such as the shell wall.|Host · geometry · phase|x 112 118 Shell wall|f 133 54 Wall footprint
opening|Opening|A void cut into a host element. The installed window is a separate thing.|Host · offset · rough size|f 112 54 Wall interruption|x 118 105 Opening through layers
object|Object|A placed thing, such as the sink or refrigerator.|Position · rotation · product|f 251 81 Placed kitchen object|i 246 122 Mounted object
assembly|Assembly|Parts and layers that work together.|Layer order · thickness · joints|x 109 80 Wall build-up|b 160 89 Envelope support
material|Stainless steel|The basin and drain fitting share a material. Their quantities still come from separate items.|Stainless steel · grade unselected|i 245 137 Basin material|t 150 126 Product specification
system|System|A group of parts serving a purpose, here domestic water.|Service · source · endpoints|p 167 97 Water distribution|j 174 134 Vertical connections
connection|Connection|An intended link between endpoints. It can exist before a route is chosen.|Service · from · to|p 222 97 Hot supply link|j 211 117 Spatial proposal
`)
family('Documents',`
sheet|Sheet|One numbered page can contain several drawings and tables.|A-01 · title · revision|d 368 38 Sheet identifier
view|View|A projection of selected parts of the house.|Projection · crop · scale|d 155 91 Main plan viewport|f 144 141 Overhead projection
section|Section|A vertical slice revealing hidden layers.|Cut line · direction · depth|f 323 138 Cut location|x 205 90 Vertical slice
elevation|Elevation|A straight-on view of one side.|Direction · level · extents|d 106 179 Secondary view|i 219 107 Cabinet front
detail|Detail|An enlarged junction showing how parts meet.|Parent view · junction · scale|d 257 168 Enlarged junction|x 124 182 Wall meets floor
dimension|Dimension|A measurement derived from referenced points.|Endpoints · unit · precision|f 137 217 Overall length|i 213 211 Cabinet width
annotation|Annotation|A note tied to a drawing feature.|Anchor · text · source|d 243 99 Leader and note|i 345 82 Mounting note
symbol|Symbol|A graphical mark representing an entity in one view.|Entity ID · convention · legend|e 255 78 Light symbol|d 350 127 Keyed mark
legend|Legend|The key for reading the drawing symbols.|Marks · meanings|d 386 128 Sheet key|g 354 194 Plant key
schedule|Schedule|A table that lists objects and their properties.|IDs · fields · quantities|t 215 126 One row per item|d 387 82 Sheet register
reference|Reference|A link from one view to a related detail or sheet.|Source · target sheet · target view|d 207 107 Detail bubble|f 323 34 Section marker
revision|Revision|A record of what changed and when.|Revision ID · date · decision|d 386 185 Revision block|t 386 42 Schedule issue
`)
family('Architecture',`
sofa|Sleeper sofa|A seat by day and a bed at night. Check its full footprint in both positions.|Width · extended depth · clearances|f 89 146 Sleeping area|h 100 140 Seat at the west end
hob|Cooktop|The cooking appliance sits beside the sink.|Cutout · energy source · clearances|f 185 80 Cooking surface|t 133 126 Appliance schedule
shower|Shower|A wet fixture in the enclosed bath.|Finished dimensions · supply · drain|f 394 86 Shower enclosure|t 138 126 Fixture row
wc|Toilet|A bathroom fixture requiring supply and waste connections.|Clearances · supply · outlet position|f 389 146 Toilet footprint|t 140 126 Fixture row
wall|Wall|The long exterior wall hosting a window.|Host face · height · assembly|f 156 54 Wall line|x 109 155 Wall layers|h 213 54 Back wall
partition|Partition|A wall separating the bath from the kitchen.|Endpoints · thickness · height|f 350 91 Room divider|h 353 101 Interior divider
floor|Floor|The surface walked on and its underlying layers.|Elevation · build-up · finish|x 251 192 Floor build-up|h 198 179 Floor finish
roof|Roof|The top enclosure of the house.|Pitch · layers · drainage|x 255 44 Roof profile|b 276 57 Roof support
door|Door|The entrance leaf and frame installed in an opening.|Width · swing · hardware|f 172 172 Swing arc|a 176 187 Way outside
window|Window|An installed glazed unit in a wall opening.|Width · sill · operation|h 115 60 Glazing|f 111 54 Window in wall|x 120 104 Sill and head
stair|Stair|An example change of level at the entry.|Rise · run · landings|s 232 151 Entry steps|x 355 201 Stepped profile
cabinet|Cabinet|The sink base, with space for the waste trap.|Bay width · depth · clearance|i 244 169 Door fronts|f 250 96 Base footprint|w 246 110 Trap clearance
counter|Countertop|The work surface with a cutout for the sink.|Height · depth · cutout|i 159 118 Counter edge|f 220 92 Work surface
finish|Finish|The visible layer on a surface.|Material · color · extent|i 160 88 Backsplash|x 127 141 Interior layer
`)
family('Structure',`
foundation|Foundation|The support system at ground level.|Location · levels · ground evidence|b 237 183 Support layout|x 119 216 Support in section
footing|Footing|A bearing component of the foundation.|Size · elevation · reaction|b 104 206 Bearing pad|x 119 224 Footing profile
beam|Beam|A horizontal member between supports.|Span · section · reactions|b 225 55 Upper member|x 216 57 Roof bearing
column|Column|A vertical supporting member.|Height · section · connections|b 100 129 End post|x 352 129 Support profile
joist|Joist|One of the repeated members carrying the floor.|Spacing · span · section|b 211 167 Repeated floor members|x 208 198 Floor support
panel|Structural panel|A panel contributing to a structural assembly.|Edges · orientation · fasteners|b 155 97 Braced panel|x 104 80 Outer layer
reinforcement|Reinforcement|Additional material proposed around a cut.|Cut ID · members · reviewed detail|b 310 86 Opening frame|x 115 80 Opening edge
anchor|Anchor|A connection between a support and the building.|Host · embedment · product|b 366 180 Base fixing|x 351 197 Base interface
weld|Weld|A joint between metal components.|Joint ID · length · specification|b 352 149 Joint at frame|t 148 126 Joint register
load|Load|A force used in structural design.|Source · direction · magnitude|b 239 27 Applied force|t 130 126 Calculation input
loadpath|Load path|How forces travel through members into the ground.|Transfer sequence · supports|b 388 115 Direction of transfer|x 353 155 Bearing line
`)
family('Plumbing',`
fixture|Plumbing fixture|A role for a sink or other object connected to water or waste.|Service demand · ports · product|p 267 93 Service points|w 239 77 Waste outlet
sink|Kitchen sink|One stainless-steel basin in the kitchen. The same sink appears wherever its location, connections or quantity matter.|800 × 500 mm · 0° · stainless steel|f 250 80 Footprint · x 5,200 mm · y 1,650 mm|i 245 131 Basin and counter · mounting height open|p 270 92 Two supplies · hot and cold|w 242 88 Waste outlet · follow it to the trap|j 262 82 Three ports · path and levels unverified|t 125 126 One sink · product model open|h 259 70 Countertop basin in the cutaway
pipe|Pipe|A physical segment of a service route.|Material · diameter · path|p 172 146 Cold branch|j 182 138 Run in space
fitting|Fitting|A component joining pipe segments.|Kind · size · connected ends|p 312 146 Change of direction|j 155 152 Pipe joint
valve|Valve|A device that isolates a branch.|Service · location · access|p 147 146 Shutoff point|j 137 161 Supply control
drain|Drain|A waste connection at the bottom of the sink.|Outlet position · size|w 241 89 Outlet below basin|f 249 81 Drain location
vent|Vent|The air path connected to a waste system.|Tie-in · termination · size|w 344 68 Vent rise|j 368 75 Vertical branch
trap|Trap|The curved waste fitting below the sink.|Elevation · clearance · connections|w 261 153 Bend under sink|j 267 151 Waste connection
heater|Water heater|Equipment that delivers hot water to the tap.|Energy source · capacity · access|p 75 91 Hot water source|j 81 123 Equipment position|t 139 126 Equipment schedule
hot|Hot supply line|The service between the heater and the tap.|Source · destination · temperature|p 182 97 Hot service|j 169 111 Hot branch
cold|Cold supply line|The service between the inlet and the tap.|Source · destination · pressure|p 177 146 Cold service|j 181 138 Cold branch
waste|Waste line|The route carrying wastewater away from the trap.|Destination · invert · slope|w 345 190 Discharge run|j 342 183 Waste branch
port|Connection point|A local attachment on a component, here the hot inlet.|Host · local position · service|p 246 97 Hot inlet|j 244 90 Inlet on fixture
`)
family('Electrical',`
circuit|Circuit|A group of electrical loads on a protected branch.|Panel · number · connected devices|e 171 78 Branch to light|v 267 110 Branch in diagram
breaker|Breaker|The protective device for a circuit.|Panel · slot · rating|v 235 110 Branch protection|t 125 126 Panel entry
conductor|Conductor|A wire that carries electrical current.|Material · size · terminals|v 300 110 Electrical link|e 186 78 Route to coordinate
conduit|Conduit|A protective pathway for conductors.|Route · size · fill|e 109 124 Reserved path|v 303 110 Wiring reference
outlet|Receptacle|A connection for a plug-in device.|Location · type · circuit|e 354 141 Outlet symbol|v 395 167 Branch endpoint
switch|Switch|A control near the entry.|Mount height · light ID|e 207 179 Control symbol|v 333 110 Switch on branch
light|Light fixture|The kitchen light controlled by the entry switch.|Location · product · load|e 255 78 Ceiling light|v 395 110 Connected load|t 124 126 Fixture register
demand|Electrical load|Power required by a connected device.|Watts · voltage · demand basis|v 394 110 Load at branch end|t 149 126 Load schedule
service|Service connection|The interface with an electricity provider.|Source · capacity · meter|v 61 111 Incoming supply|s 86 123 Site connection
battery|Battery|Optional energy storage in the example.|Capacity · location · interface|v 124 196 Storage branch|t 137 126 Equipment schedule
solar|Solar panel|A photovoltaic module on the roof.|Orientation · area · rating|v 67 42 Solar source|x 199 30 Proposed panel location
board|Electrical panel|The distribution point serving branch circuits.|Panel ID · location · circuits|e 75 126 Panel location|v 182 112 Distribution point|t 148 126 Panel register
`)
family('Mechanical',`
hvac|HVAC equipment|A unit serving the occupied space.|Capacity · terminals · power|m 74 125 Equipment block|t 142 126 Unit schedule
duct|Duct|A physical passage carrying air.|Section size · path · insulation|m 160 96 Air path|x 185 70 Overhead space
diffuser|Diffuser|A supply terminal that distributes air into a room.|Airflow · position · direction|m 247 107 Supply terminal|t 130 126 Air terminal schedule
register|Register|A grille at the end of an air passage.|Area · location · airflow|m 106 165 Return opening|i 370 57 High grille
fan|Exhaust fan|A device that extracts air from the bath.|Duty · termination · power|m 390 98 Fan and discharge|t 142 126 Equipment row
thermostat|Thermostat|The control that senses room temperature.|Sensor location · served rooms|m 205 178 Control point|i 81 104 Wall control
intake|Air intake|An opening for outdoor air.|Location · clearance · flow|m 35 125 Outside air|x 357 78 Exterior opening
refrigerant|Refrigerant line|A connection between refrigerant components.|Endpoints · path · insulation|m 73 76 Line to outdoor unit|t 122 126 Service register
condensate|Condensate drain|A route for collected moisture.|Origin · fall · discharge|m 73 194 Drain from equipment|t 125 126 Service register
thermal|HVAC coverage|A collection of spaces controlled together.|Boundaries · setpoint · controller|m 198 136 Served area|f 184 140 Served area
`)
family('Life safety',`
smoke|Smoke detector|A detection point in the alarm strategy.|Location · device type · power|a 122 86 Detector mark|t 141 126 Device schedule
co|Carbon monoxide detector|A separate detection function.|Location · device type · power|a 267 88 CO mark|t 142 126 Device schedule
sprinkler|Sprinkler|An example suppression head if a system is called for.|Position · supply · coverage|a 387 88 Head symbol|t 143 126 Device register
rated|Fire-rated assembly|An assembly with a documented fire resistance where needed.|Listing · layers · penetrations|a 350 100 Separation line|x 112 142 Assembly section
exit|Exit|A way out through the entrance.|Door ID · clear width · landing|a 174 191 Exit threshold|f 174 188 Entry door
escape|Escape opening|An example window being considered for escape.|Clear opening · sill · access|a 113 55 Candidate window|x 114 101 Sill height
egress|Egress path|A route from the occupied space to the exit.|Origin · turns · clearances|a 230 143 Direction of travel|f 176 171 Door approach
separation|Fire separation|A boundary where a protection strategy needs review.|Adjacent uses · openings · extent|a 351 156 Boundary under review|f 350 120 Partition position
`)
family('Site & garden',`
boundary|Property boundary|The parcel limit used for site measurements.|Survey · corner coordinates|s 44 96 Lot edge|g 47 73 Garden limit
setback|Setback|A required separation from a site reference.|Edge · distance · basis|s 79 65 Offset line|t 140 126 Distance register
easement|Easement|A recorded area affecting land use.|Recorded document · extent|s 409 96 Reserved strip|g 408 109 Keep-clear zone
contour|Contour|A line connecting points at the same ground elevation.|Elevation · datum · survey|s 305 56 Ground profile|g 303 53 Terrain context
drive|Driveway|The approach from the road.|Width · connection · surface|s 344 187 Vehicle approach|g 344 180 Hard surface
runoff|Drainage path|The assumed direction of surface water movement.|Grade · direction · outfall|s 148 179 Runoff direction|g 147 180 Water movement
utility|Utility connection|Where a site service meets the building network.|Provider · location · depth|s 85 124 Service tie-in|p 68 146 Water inlet
plant|Plant|An illustrative edible planting.|Herb · species open · sun needs|g 141 82 Individual planting|t 134 126 Plant schedule
planter|Planter|A container for a group of plants.|Dimensions · substrate · water needs|g 137 91 Raised planter|h 414 195 Porch garden
bed|Garden bed|An outdoor growing area.|Area · planting mix · exposure|g 254 85 Bed perimeter|s 240 79 Garden location
irrigation|Irrigation line|An optional watering branch.|Source · zone · delivery method|g 169 114 Watering branch|t 139 126 Irrigation register
`)
// Store each directed edge once. The reverse reading is available at the far end.
const links=[]
function connect(from,verb,targets,reverse){
  for(const to of targets.split(' '))links.push({from,verb,to,reverse})
}
connect('room','contains','sink cabinet counter','in')
connect('sink','mounted in','counter','hosts')
connect('sink','supplied by','hot cold','supplies')
connect('sink','drains through','trap','receives waste from')
connect('sink','has outlet','drain','outlet of')
connect('sink','made of','material','used in')
connect('sink','has role','fixture object','example')
connect('sink','listed in','schedule','lists')
connect('sink','has inlet','port','attached to')
connect('living','contains','sofa','in')
connect('room','contains','hob','in')
connect('hob','mounted in','counter','hosts')
connect('fixture','other examples','wc shower','has role')
connect('counter','supported by','cabinet','supports')
connect('counter','has finish','finish','applied to')
connect('project','includes','site sheet revision','belongs to')
connect('site','hosts','building drive bed planter utility','on')
connect('site','described by','boundary contour easement runoff setback','describes')
connect('building','has','level roof foundation system','part of')
connect('level','contains','room floor','on')
connect('level','contains','living','on')
connect('room','bounded by','wall partition floor','bounds')
connect('wall','has','surface opening','part of')
connect('wall','is an','element','example')
connect('surface','receives','finish','covers')
connect('opening','holds','window','installed in')
connect('opening','reviewed for','reinforcement','around')
connect('assembly','includes','material panel','part of')
connect('element','built from','assembly','makes up')
connect('system','includes','connection heater','part of')
connect('connection','ends at','port','endpoint of')
connect('connection','can use','pipe','can carry')
connect('sheet','includes','view schedule legend annotation revision','appears on')
connect('view','can show','detail section elevation dimension symbol reference','shown in')
connect('reference','points to','detail','referenced by')
connect('symbol','explained by','legend','explains')
connect('symbol','depicts','light','drawn as')
connect('elevation','shows','cabinet','shown in')
connect('section','cuts','floor','cut by')
connect('dimension','measures','wall','measured by')
connect('door','serves as','exit','uses')
connect('stair','leads to','door','reached by')
connect('roof','supported by','beam','supports')
connect('beam','bears on','column','supports')
connect('column','secured by','anchor','secures')
connect('anchor','connects to','foundation','receives')
connect('foundation','includes','footing','part of')
connect('floor','supported by','joist','supports')
connect('reinforcement','joined by','weld','joins')
connect('load','travels along','loadpath','transfers')
connect('loadpath','passes through','beam column foundation','part of')
connect('heater','feeds','hot','fed by')
connect('cold','feeds','heater','supplied by')
connect('cold','isolated by','valve','isolates')
connect('valve','installed on','pipe','hosts')
connect('pipe','joined by','fitting','joins')
connect('drain','empties into','trap','receives')
connect('trap','discharges to','waste','receives')
connect('waste','vented through','vent','vents')
connect('service','supplies','board','fed by')
connect('board','houses','breaker','installed in')
connect('breaker','protects','circuit','protected by')
connect('circuit','serves','light switch','on')
connect('board','also serves','outlet','fed from')
connect('circuit','uses','conductor','part of')
connect('conductor','runs in','conduit','contains')
connect('switch','controls','light','controlled by')
connect('light','adds','demand','from')
connect('solar','may charge','battery','may receive solar energy from')
connect('solar','mounted on','roof','hosts')
connect('hvac','uses','intake refrigerant duct condensate register','serves')
connect('duct','ends at','diffuser','fed by')
connect('diffuser','serves','thermal','served by')
connect('thermostat','monitors','thermal','monitored by')
connect('thermal','serves','room living','served by')
connect('fan','located by','partition','near')
connect('level','illustrates','smoke co sprinkler','example on')
connect('separation','may use','rated','can form')
connect('rated','is an','assembly','example')
connect('egress','leads to','exit','reached via')
connect('room','has route','egress','starts in')
connect('escape','uses','window','candidate for')
connect('setback','measured from','boundary','basis for')
connect('utility','supplies','cold irrigation','supplied by')
connect('planter','contains','plant','grows in')
connect('irrigation','waters','bed planter','watered by')


// Keep the original vocabulary count separate from the extra sample records.
const originalKeys = new Set(catalog.keys())
family('Shared',`
bath|Bathroom|The partition separates the bath from the open kitchen and living space.|Bath · ground floor · enclosed|f 389 120 Bath beside the partition|m 394 133 Extract location|a 394 160 Bathroom approach
`)
family('Example materials',`
timber|Timber|A possible finish for the kitchen furniture. A specification would also need the actual product and treatment.|Species · finish · thickness open|i 179 165 Cabinet front|h 215 90 Cabinet finish|t 125 126 Material entry
glass|Glass|The window and shower screen illustrate two uses. Each needs its own product specification.|Thickness · treatment · performance open|h 131 65 Window pane|f 398 84 Shower screen|t 125 126 Material entry
copper|Copper|An example material for supply pipes. A line on a plan alone cannot establish pipe length.|Diameter · grade · length open|p 188 96 Hot branch|j 193 111 Supply run|t 125 126 Material entry
tile|Ceramic tile|An illustrative backsplash and shower finish. Surface area depends on the chosen extent.|Format · coverage · waste open|i 188 80 Kitchen backsplash|f 390 85 Shower lining|t 125 126 Material entry
`)
connect('level','contains','bath','on')
connect('bath','contains','shower wc fan','in')
connect('living','contains','window switch','in')
connect('room','contains','light trap drain','in')
connect('bath','bounded by','partition floor','bounds')
connect('living','bounded by','wall floor','bounds')
connect('drain','made of','material','used in')
connect('timber','used in','cabinet counter','made of')
connect('glass','used in','window shower','uses')
connect('copper','used in','hot cold','made of')
connect('tile','used in','finish shower','uses')
connect('room','has finish','finish','applied in')

// A term has one browsing home. These are roles in the design, not ownership rules.
const vocabulary={
  House:{
    'Project context':'project site building level',
    'Site geometry':'boundary setback easement contour runoff',
    'Service networks':'system connection service utility'
  },
  Rooms:{
    'Room labels':'room living bath',
    'Shared coverage and paths':'thermal egress separation'
  },
  Views:{
    'Drawing types':'view section elevation detail schedule',
    'Marks and measurements':'dimension annotation symbol legend',
    'Package organization':'sheet revision reference'
  },
  Items:{
    'Type definitions':'element object fixture assembly',
    'Building parts':'wall partition floor roof door window stair rated',
    'Structure':'foundation footing beam column joist panel reinforcement anchor weld',
    'Furniture and fixtures':'sink cabinet counter sofa hob shower wc',
    'Water and waste':'pipe fitting valve drain vent trap heater hot cold waste',
    'Power and controls':'board breaker conductor conduit outlet switch light battery solar',
    'Air and comfort':'hvac duct diffuser register fan thermostat intake refrigerant condensate',
    'Safety equipment':'smoke co sprinkler',
    'Outside':'drive plant planter bed irrigation',
    'Geometry and interfaces':'surface opening port',
    'Engineering inputs':'load loadpath demand',
    'Roles and links':'circuit exit escape'
  },
  Materials:{
    'Material examples':'material timber glass copper tile',
    'Surface treatment':'finish'
  }
}
const supportingRoles={
 'Site geometry':'Site constraint or measurement',
 'Service networks':'Network or connection',
 'Shared coverage and paths':'Across rooms',
 'Marks and measurements':'Drawing notation',
 'Package organization':'Document metadata',
 'Type definitions':'Type or assembly',
 'Geometry and interfaces':'Part of an item',
 'Engineering inputs':'Engineering information',
 'Roles and links':'Function or relationship',
 'Surface treatment':'Application of a material'
}
for(const [category,groups] of Object.entries(vocabulary))
  for(const [kind,keys] of Object.entries(groups))
    for(const key of keys.split(' ')) Object.assign(catalog.get(key),{category,kind,role:supportingRoles[kind]})

// Shared drawings may cover multiple rooms. A site or structure view can stand alone.
const roomViews={room:['f','h','i','p','w','j','e','m','a'],living:['f','h','e','m','a'],bath:['f','m','a']}
const places={site:'Project site',building:'Cypress 40',level:'Ground floor',room:'Kitchen',living:'Living room',bath:'Bathroom'}
const locationParent = {building:'site',level:'building'}
for(const {from,verb,to} of links)
  if(places[from] && ['hosts','contains','includes'].includes(verb)) locationParent[to]=from

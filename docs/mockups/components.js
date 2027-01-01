// Example assemblies for the local editor. No product specifications are verified.
const assemblies = {
  Hob: [
    ['Glass cooking surface', '4 heating zones', 'Touch controls', 'Base housing'],
    ['Oven','Hood','Splashback'],
    'Confirm power, ventilation and clearances against the selected appliance manual.'
  ],
  Sink: [
    ['Basin', 'Mounting rim', 'Worktop'],
    ['Faucet','Drain','Trap'],
    'Review water supply, drainage and space below the basin.'
  ],
  Vanity: [
    ['Basin','Cabinet','Countertop'],
    ['Faucet','Drain','Trap','Mirror'],
    'Check the basin openings and space for plumbing inside the cabinet.'
  ],
  Faucet: [
    ['Spout','Mixer cartridge','Handle'],
    ['Aerator','SupplyLines'],
    'Match the mounting pattern and connections to the basin.'
  ],
  Shower: [
    ['Shower tray','Screen'],
    ['ShowerHead','Mixer','Drain'],
    'Review waterproofing, drain position and clear space.'
  ],
  Toilet: [
    ['Bowl','Tank','Flush valve'],
    ['Seat','SupplyLines'],
    'Confirm drain location, water connection and usable clearances.'
  ],
  Fridge: [
    ['Insulated case','Cooling unit','Shelves'],
    ['IceMaker','WaterFilter'],
    'Check door swing, airflow and power. Confirm water availability for an ice maker.'
  ],
  Cabinet: [
    ['Carcass','Door','Hinges'],
    ['Pull','Shelf','Drawer'],
    'Check door swing and mounting support.'
  ],
  Bed: [
    ['Frame','Slats'],
    ['Mattress','Headboard','Storage'],
    'Confirm mattress fit and access around the bed.'
  ],
  Nightstand: [
    ['Top','Frame'],
    ['Drawer','Pull'],
    'Check drawer travel beside the bed.'
  ],
  Wardrobe: [
    ['Carcass','Doors'],
    ['Shelf','Rail','Drawer'],
    'Check wall support and space for the doors to open.'
  ],
  Sofa: [
    ['Frame','Upholstery','Seat cushions'],
    ['Cushion','Sleeper'],
    'Check the circulation path with the sleeper extended.'
  ],
  Table: [
    ['Tabletop','Base'],
    ['Leaf','CablePort'],
    'Check seating and circulation with the table extended.'
  ],
  Stool: [
    ['Seat','Legs'],
    ['Footrest','Cushion'],
    'Compare the seat height with the counter height.'
  ],
  Rug: [
    ['Woven face','Backing'],
    ['RugPad'],
    'Check edge lift and nearby door swings.'
  ],
  Plant: [
    ['Plant','Pot'],
    ['Saucer','Stand'],
    'Check daylight and protection from water spills.'
  ],
  window: [
    ['Frame','Glazing','Sash'],
    ['Screen','Blind','Latch'],
    'Confirm opening size, operation and structural framing.'
  ],
  door: [
    ['Leaf','Frame','Hinges'],
    ['Handle','Lock','Closer'],
    'Review opening direction, hardware and clear passage.'
  ],
  wall: [
    ['Studs','Wall lining'],
    ['Insulation','Trim','Backing'],
    'Confirm wall thickness, support and service routes.'
  ]
}

// Each entry represents a separate item in the draft materials list.
const partCatalog = {
  Oven: ['Oven module','Enameled steel','Fits below the cooktop. Confirm cabinet space and appliance compatibility.'],
  Hood: ['Range hood','Stainless steel','Sits above the cooktop. Confirm mounting and the ventilation route.'],
  Splashback: ['Splashback','Tempered glass','Protects the wall behind the cooktop. Verify the product rating.'],
  Faucet: ['Faucet','Brushed steel','Mounts on the basin or worktop.'],
  Drain: ['Drain assembly','Stainless steel','Connects the fixture outlet to the waste system.'],
  Trap: ['Waste trap','Polypropylene','Fits below the basin. Check alignment with the drain.'],
  Mirror: ['Mirror','Silvered glass','Mounts above the vanity.'],
  Aerator: ['Aerator','Stainless steel','Fits the faucet outlet. Confirm the thread size.'],
  SupplyLines: ['Supply line kit','Braided steel','Connects the fixture to its water supply.'],
  ShowerHead: ['Shower head','Chrome-plated brass','Confirm the mounting position and reach.'],
  Mixer: ['Mixer valve','Brass','Controls the mix of hot and cold water.'],
  Seat: ['Toilet seat','Composite','Match the bowl profile and fixing points.'],
  IceMaker: ['Ice maker','Steel and polymer','Confirm the model accepts an ice maker.'],
  WaterFilter: ['Water filter','Carbon cartridge','Match the dispenser connection.'],
  Pull: ['Pull handle','Brushed steel','Match the fixing centres to the door or drawer.'],
  Shelf: ['Shelf','Birch plywood','Confirm internal width and support.'],
  Drawer: ['Drawer kit','Birch plywood','Includes a drawer box and slides.'],
  Mattress: ['Mattress','Foam and fabric','Match the sleeping surface to the frame.'],
  Headboard: ['Headboard','White oak','Check the fixing points and clearance behind the bed.'],
  Storage: ['Underbed drawer','Birch plywood','Check space beside the frame when open.'],
  Rail: ['Hanging rail','Steel','Check wardrobe depth and bracket fit.'],
  Cushion: ['Cushion','Cotton','Match the seat dimensions.'],
  Sleeper: ['Sleeper kit','Steel and foam','Confirm the sofa supports a folding bed.'],
  Leaf: ['Extension leaf','White oak','Confirm the extended tabletop size.'],
  CablePort: ['Cable port','Aluminum','Check the route beneath the tabletop.'],
  Footrest: ['Footrest','Steel','Attaches to the legs.'],
  RugPad: ['Rug pad','Felt','Fits beneath the rug.'],
  Saucer: ['Drip tray','Glazed ceramic','Match the pot base.'],
  Stand: ['Plant stand','Oak','Check the loaded weight and base width.'],
  Screen: ['Insect screen','Aluminum mesh','Match the opening and check operation.'],
  Blind: ['Roller blind','Fabric','Confirm mounting depth and access to the sash.'],
  Latch: ['Window latch','Steel','Check compatibility with the sash.'],
  Handle: ['Lever handle','Stainless steel','Match the door thickness and latch.'],
  Lock: ['Lockset','Steel','Confirm the door function and release hardware.'],
  Closer: ['Door closer','Aluminum','Check handedness and opening force.'],
  Insulation: ['Insulation kit','Mineral wool','Check cavity depth and assembly specifications.'],
  Trim: ['Base trim kit','Painted wood','Review exposed edges and openings.'],
  Backing: ['Mounting backing','Plywood','Confirm locations and loads with the designer.']
}

const roomSuggestions = {
  Kitchen:['Sink','Hob','Fridge','Cabinet'], Bath:['Vanity','Toilet','Shower'],
  Sleep:['Bed','Nightstand','Wardrobe'], Living:['Sofa','Table','Rug'],
  Dining:['Table','Stool'], Office:['Table','Stool','Cabinet'],
  Laundry:['Sink','Cabinet'], Storage:['Wardrobe','Cabinet'], Entry:['Rug','Plant']
}

// Illustrative shapes in centimetres. Read the current root on every draw so
// a nested part follows the same drag preview as its parent.
function drawAttachment(part, root, home, box, taper, disc) {
  const id = part.id
  const steel = '#b9cbd2', dark = '#344c57', wood = '#d6ad80', white = '#f4f7f7'
  const {x, y, width:w, depth:d, height:z} = root
  const add = (u,v,h,l,b,t,c=steel) => box(x+u,y+v,h,l,b,t,c,id)
  const roundTop = (u,v,h,r,c=steel) => disc(x+u,y+v,h,r,c,id)
  const over = kind => childrenOf(root.id,home).some(item=>item.kind===kind)

  if (root.wall || root.kind==='wall') {
    // Local horizontal coordinates follow the wall, including the partition.
    const partition = root.wall==='P1' || root.kind==='wall'
    const start = root.kind==='wall'?0:x
    const length = root.kind==='wall'?220:w
    const base = root.sill||0
    const face = (u,h,l,t,c,depth=3) => {
      if (partition) box(obj("P1",home).x-depth/2,start+u,base+h,depth,l,t,c,id)
      else box(start+u,root.wall==='South'?5:216-depth,base+h,l,depth,t,c,id)
    }
    switch(part.kind){
      case 'Screen':
        for(let i=0;i<=10;i++)face(i*.098*w,0,.02*w,z,dark)
        for(let i=0;i<=5;i++)face(0,i*.196*z,w,.02*z,dark)
        break
      case 'Blind':
        face(0,z*.54,w,z*.46,'#e6d3b1',6)
        face(0,z*.54,w,z*.035,wood,7)
        break
      case 'Latch':face(w*.75,z*.44,w*.18,z*.07,dark,7);break
      case 'Handle':face(w*.67,z*.45,w*.25,z*.035,steel,16);break
      case 'Lock':face(w*.83,z*.52,w*.09,z*.06,dark,10);break
      case 'Closer':face(w*.12,z*.91,w*.52,z*.07,steel,9);break
      case 'Insulation':
      case 'Trim':
      case 'Backing':{
        const door=obj('D2',home)
        for(const [u,end] of [[0,door.x],[door.x+door.width,length]]){
          if(end<=u)continue
          if(part.kind==='Insulation')face(u,0,end-u,125,'#efd594',10)
          if(part.kind==='Trim')face(u,0,end-u,10,white,15)
          if(part.kind==='Backing')face(u,72,end-u,36,wood,13)
        }
        break
      }
    }
    return
  }

  switch(part.kind){
    case 'Hood':{
      const bottom=z+72
      add(0,3,bottom,w,d-4,6,steel)
      add(1,2,bottom+1,w-2,2,3,dark)
      for(const n of [6,10,14])add(n,1,bottom+2,2,1,1,white)
      taper(x,y+3,bottom+6,w,d-4,23,w*.39,18,0,(d-24)/2,steel,id)
      add(w*.305,d-20,bottom+29,w*.39,18,Math.max(1,238-bottom-29),steel)
      break
    }
    case 'Oven':
      add(2,-2,12,w-4,3,z-17,steel)
      add(6,-3,18,w-12,2,z-36,'#223944')
      add(8,-6,z-22,w-16,4,3,steel)
      for(const n of [9,w-13])add(n,-4,z-14,5,2,5,dark)
      break
    case 'Splashback':add(0,d-2,z,w,2,72,'#91ceca');break
    case 'Faucet':
      add(w/2-2,d-9,z+4,4,4,18)
      add(w/2-2,d-23,z+21,4,18,4)
      add(w/2-2,d-23,z+17,4,4,4)
      break
    case 'Aerator':add(w/2-2.5,d-23.5,z+14,5,5,3,dark);break
    case 'Drain':roundTop(w/2,d/2,z+(root.kind==='Shower'?1:6),5,dark);break
    case 'Trap':
      add(w/2-3,d/2,z-42,6,6,42,white)
      add(w/2-3,d/2,z-42,6,d/2,6,white)
      add(w/2-3,d-6,z-42,6,6,14,white)
      break
    case 'Mirror':add(3,d-3,z+24,w-6,3,78,'#c0e0eb');break
    case 'SupplyLines':
      for(const i of [-1,1])add(w/2+i*9,d-6,5,3,3,z-5,i>0?'#7aaac5':'#de937e')
      break
    case 'ShowerHead':
      add(w/2-2,d-6,8,4,4,191)
      add(w/2-2,d-34,198,4,32,4)
      add(w/2-10,d-42,195,20,20,4)
      break
    case 'Mixer':add(w/2-9,d-11,102,18,6,12);break
    case 'Seat':
      roundTop(w/2,d*.4,z+1,w*.47,white)
      roundTop(w/2,d*.4,z+2,w*.32,dark)
      break
    case 'IceMaker':add(w*.18,-3,z*.48,w*.64,4,z*.28,dark);add(w*.23,-5,z*.48,w*.54,6,3);break
    case 'WaterFilter':add(5,d*.43,z-28,8,8,26,white);break
    case 'Pull':add(w*.24,-4,z*.8,w*.52,4,3,dark);break
    case 'Shelf':add(1,0,z*.56,w-2,d-1,3,wood);break
    case 'Drawer':add(2,-6,z*.18,w-4,d,Math.min(18,z*.32),wood);add(w*.35,-8,z*.31,w*.3,2,2,dark);break
    case 'Mattress':add(1,1,z+6,w-2,d-2,17,'#f8f1e7');break
    case 'Headboard':
      if(w<d)add(0,d-5,0,w,5,z+55,wood)
      else add(0,0,0,5,d,z+55,wood)
      break
    case 'Storage':add(6,-10,5,w-12,d*.6,26,wood);add(w*.4,-12,21,w*.2,3,3,dark);break
    case 'Rail':add(0,d/2,z*.82,w,4,4);break
    case 'Cushion':
      if(root.kind==='Stool')add(1,1,z,w-2,d-2,6,'#f6bb89')
      else add(w*.2,y<65?20:d-39,z,31,18,30,'#f6bb89')
      break
    case 'Sleeper':add(5,y<65?d:-56,6,w-10,56,z-6,'#bdd6cd');break
    case 'Leaf':add(w,0,z-5,30,d,5,wood);break
    case 'CablePort':roundTop(w*.67,d*.75,z+1,4,dark);break
    case 'Footrest':add(0,-5,z*.3,w,6,3);break
    case 'RugPad':add(-1,-1,0,w+2,d+2,2,'#a7a393');break
    case 'Saucer':add(-2,-2,over('Stand')?30:0,w+4,d+4,4,'#be815e');break
    case 'Stand':
      for(const u of [2,w-6])for(const v of [2,d-6])add(u,v,0,4,4,28,wood)
      add(0,0,27,w,d,3,wood)
      break
  }
}

// Embedded so the demo works from file://. See dsl-spec.md#catalog-classes.
const defaultCatalogSource = `
catalog Demo@1
material WovenWool "Woven wool"
material Cotton "Cotton"
material OakFrame "Oak frame"
material Bedding "Cotton bedding"
material OakVeneer "Oak veneer"
material Birch "Birch plywood"
material Linen "Sage linen"
material Timber "Timber frame"
material Oak "White oak"
material Stainless "Stainless steel"
material Quartz "Quartz worktop"
material CeramicGlass "Ceramic glass"
material Steel "Steel"
material BrushedSteel "Brushed steel"
material Clay "Clay pot"
material China "Vitreous china"
material Glass "Tempered glass"
material Tile "Ceramic tile"
material Porcelain "Porcelain"
class Rug width=2000mm depth=1300mm height=10mm material.surface=WovenWool,Cotton
class Bed width=1900mm depth=700mm height=450mm material.frame=OakFrame material.bedding=Bedding
class Nightstand width=360mm depth=310mm height=450mm material.finish=OakVeneer
class Wardrobe width=480mm depth=900mm height=1500mm material.body=Birch
class Sofa width=1800mm depth=750mm height=430mm material.upholstery=Linen material.frame=Timber
class Table width=860mm depth=600mm height=740mm material.body=Oak
class Stool width=360mm depth=360mm height=450mm material.body=Oak
class Plant width=460mm depth=460mm height=520mm material.pot=Clay
class Sink width=600mm depth=500mm height=900mm material.basin=Stainless material.worktop=Quartz
class Hob width=620mm depth=610mm height=900mm material.surface=CeramicGlass material.body=Steel
class Fridge width=450mm depth=610mm height=1350mm material.finish=BrushedSteel
class Cabinet width=600mm depth=600mm height=900mm material.body=Birch material.worktop=Quartz
class Toilet width=440mm depth=700mm height=480mm material.body=China
class Shower width=900mm depth=900mm height=80mm material.screen=Glass material.finish=Tile
class Vanity width=600mm depth=600mm height=830mm material.basin=Porcelain material.finish=OakVeneer
`.trim()

function readFixtureCatalog(source){
 const materials=new Map(),classes=new Map()
 const lines=source.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
 const version=lines.shift()?.match(/^catalog\s+([A-Za-z]\w*@[1-9]\d*)$/)?.[1]
 if(!version)throw Error('Expected a versioned catalog')
 for(const line of lines){
  const match=line.match(/^(class|material)\s+([A-Za-z]\w*)\s+(.+)$/)
  if(!match)throw Error('Invalid catalog line: '+line)
  const [,kind,id,fields]=match
  if(classes.has(id)||materials.has(id))throw Error('Duplicate catalog ID: '+id)
  if(kind==='material'){
   const name=JSON.parse(fields)
   if(typeof name!=='string'||!name.trim())throw Error('Missing material name: '+id)
   materials.set(id,name)
   continue
  }
  const roles=new Map(),dimensions={}
  for(const field of fields.split(/\s+/)){
   const length=field.match(/^(width|depth|height)=([1-9]\d*)mm$/)
   if(length&&!Object.hasOwn(dimensions,length[1])&&Number.isSafeInteger(+length[2])){
    dimensions[length[1]]=Number(length[2])/10 // Workspace coordinates are centimetres.
    continue
   }
   const role=field.match(/^material\.([A-Za-z]\w*)=([A-Za-z]\w*(?:,[A-Za-z]\w*)*)$/)
   if(!role||roles.has(role[1]))throw Error('Invalid or repeated field: '+field)
   const choices=role[2].split(',')
   if(new Set(choices).size!==choices.length)throw Error('Repeated material: '+field)
   roles.set(role[1],choices)
  }
  if(Object.keys(dimensions).length!==3||!roles.size)throw Error('Incomplete class: '+id)
  classes.set(id,{...dimensions,roles})
 }
 for(const type of classes.values())for(const choices of type.roles.values()){
  for(const key of choices)if(!materials.has(key))throw Error('Unknown material: '+key)
 }
 return {version,classes,materials}
}

// Store plain text in each edited design so JSON saves and undo retain the exact revision.
let lastSource, lastCatalog
function catalogFor(h){
 const source=h.catalogSource??defaultCatalogSource
 if(source!==lastSource){
  lastCatalog=readFixtureCatalog(source)
  lastSource=source
 }
 return lastCatalog
}

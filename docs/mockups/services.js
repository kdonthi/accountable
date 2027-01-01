// Draft service networks. XY in workspace cm, Z in mm relative to the floor.
// Ports follow existing items. A run only owns the intermediate bends.
const networks={
 cold:['Cold water','#147bc4',['Inlet','Cold tee'],['Sink','Shower','Vanity','Toilet','Heater','Cold tee']],
 hot:['Hot water','#d94b3e',['Heater','Hot tee'],['Sink','Shower','Vanity','Hot tee']],
 waste:['Waste','#92592d',['Sink','Shower','Vanity','Toilet','Drain tee'],['Sewer','Drain tee']],
 vent:['Vent','#9c55af',['Drain tee','Vent tee'],['Roof vent','Vent tee']],
 power:['Power','#ba6c00',['Panel','Junction'],['Outlet','Fridge','Hob','Oven','Light','Switch','Heater','Air handler','Fan','Junction']],
 control:['Switch link','#7847c0',['Switch'],['Light','Fan']],
 supplyAir:['Supply air','#008375',['Air handler','Supply tee'],['Diffuser','Supply tee']],
 returnAir:['Return air','#7256ad',['Return grille','Return tee'],['Air handler','Return tee']],
 exhaust:['Exhaust','#b04d6a',['Fan','Hood'],['Outside']]
}
const serviceViews={
 supply:['cold','hot'],drainage:['waste','vent'],lighting:['power','control'],airflow:['supplyAir','returnAir','exhaust']
}
const projections={isometric:['supply','drainage'],'air-iso':['airflow'],'single-line':['lighting']}
const serviceTypes=[...new Set(Object.values(networks).flatMap(([, ,a,b])=>a.concat(b)))]
const deviceTypes=serviceTypes.filter(k=>!['Sink','Shower','Vanity','Toilet','Fridge','Hob','Oven','Hood'].includes(k))
let sketch={},activeNetwork={}
function endpoints(h){
 return [...h.items.filter(o=>serviceTypes.includes(o.kind)),...(h.devices||[])]
}
function locationOf(o,h){
 if(o.host)return locationOf(rootItem(o,h),h)
 return [o.x+(o.width||0)/2,o.y+(o.depth||0)/2]
}
function routePoints(run,h){
 const ports=endpoints(h)
 return [[...locationOf(ports.find(o=>o.id===run.from),h),run.startZ],...run.bends,
  [...locationOf(ports.find(o=>o.id===run.to),h),run.endZ]]
}
function validPair(system,a,b){
 const [, ,sources,targets]=networks[system]
 return a.id!==b.id&&sources.includes(a.kind)&&targets.includes(b.kind)
}
function serviceError(h){
 const ports=endpoints(h), ids=new Set(h.items.map(o=>o.id))
 for(const o of h.devices||[]){
  if(!deviceTypes.includes(o.kind)||ids.has(o.id)||!/^Node\d+$/.test(o.id)||!Number.isFinite(o.x)||!Number.isFinite(o.y)||o.x<0||o.x>1180||o.y<0||o.y>220)return 'Invalid device position or ID.'
  ids.add(o.id)
 }
 const pairs=new Set()
 for(const r of h.runs||[]){
  const a=ports.find(o=>o.id===r.from),b=ports.find(o=>o.id===r.to)
  if(!a||!b||!Object.hasOwn(networks,r.system)||!validPair(r.system,a,b))return 'Choose compatible endpoints.'
  const pair=[r.system,...[r.from,r.to].sort()].join('/')
  if(pairs.has(pair)||ids.has(r.id)||!/^Run\d+$/.test(r.id))return 'This connection already exists.'
  pairs.add(pair);ids.add(r.id)
  const pts=routePoints(r,h)
  if(pts.some(([x,y,z],i)=>!Number.isFinite(x)||!Number.isFinite(y)||!Number.isSafeInteger(z)||x<0||x>1180||y<0||y>220||
    (i&&Math.round(pts[i-1][0]*10)===Math.round(x*10)&&Math.round(pts[i-1][1]*10)===Math.round(y*10)&&pts[i-1][2]===z)))return 'Separate coincident route points or change the elevation.'
 }
}
function serviceExport(h,items){
 for(const o of h.devices||[])items.push({id:o.id,type:o.kind,level:'L1',rotationDeg:0,at:[Math.round(o.x*10),Math.round(o.y*10)]})
 for(const r of h.runs||[]){
  const item=items.find(o=>o.id===r.from)
  const link={system:r.system,relation:r.system==='control'?'controls':r.system==='waste'?'drainsTo':r.system==='vent'?'ventsTo':'supplies',to:r.to,route:[r.id]}
  ;(item.connections??=[]).push(link)
  items.push({id:r.id,type:r.system+'Sketch',level:'L1',rotationDeg:0,
   path:routePoints(r,h).map(([x,y,z])=>[Math.round(x*10),Math.round(y*10),z]),elevationBasis:r.edited?'user-sketch':'assumed-zero'})
 }
}
function serviceId(prefix,h){
 let i=1
 const used=new Set([...h.items,...h.devices||[],...h.runs||[]].map(o=>o.id))
 while(used.has(prefix+i))i++
 return prefix+i
}
function portLabel(o){return (deviceTypes.includes(o.kind)?o.kind:titleOf(o))+' · '+o.id}
function saveService(h){
 if(draft!==null)return notify('Apply or discard the DSL draft first.',true)
 const issue=serviceError(h)
 if(issue)return notify(issue,true)
 sketch={}
 modal.close()
 commit(h)
}
function editRun(run){
 const h=clone(home),r=h.runs.find(t=>t.id===run.id)
 const pts=routePoints(r,h)
 show(networks[r.system][0]+' · '+r.id,'<p>'+r.from+' → '+r.to+' · All coordinates in mm. Heights start at an assumed zero.</p>'+
  '<div class="routeGrid"><b>Point</b><b>East</b><b>North</b><b>Height</b>'+
  pts.map(([x,y,z],i)=>{const end=!i||i===pts.length-1
   const name=i===0?r.from:end?r.to:'Bend '+i
   return '<span>'+name+'</span>'+[Math.round(x*10),Math.round(y*10),z].map((v,j)=>'<input aria-label="'+name+' '+['east','north','height'][j]+'" type="number" value="'+v+'" '+(end&&j<2?'disabled':'')+'>').join('')
  }).join('')+'</div><small>Endpoints follow their items. Verify actual connection points, elevations and clearances.</small>'+
  '<div class="row"><button class="soft" id="dropRun">Delete route</button>'+gap+'<button class="primary" id="updateRun">Apply route</button></div>')
 $('#dropRun').onclick=()=>{h.runs=h.runs.filter(t=>t.id!==r.id);saveService(h)}
 $('#updateRun').onclick=()=>{
  const fields=[...modal.querySelectorAll('input')]
  if(fields.some(f=>!Number.isSafeInteger(f.valueAsNumber)))return notify('Use whole millimetres for every point.',true)
  r.startZ=fields[2].valueAsNumber;r.endZ=fields.at(-1).valueAsNumber
  r.bends=pts.slice(1,-1).map((_,i)=>[fields[i*3+3].valueAsNumber/10,fields[i*3+4].valueAsNumber/10,fields[i*3+5].valueAsNumber])
  r.edited=!!(r.startZ||r.endZ||r.bends.some(p=>p[2]))
  saveService(h)
 }
}
function editDevice(o){
 show(portLabel(o),'<p>Draft connection point · '+fmt(o.x)+' east, '+fmt(o.y)+' north</p><div class="row"><button id="movePoint" class="primary">Move on plan</button><button id="dropPoint" class="soft">Delete device</button></div>')
 $('#movePoint').onclick=()=>{modal.close();sketch={move:o.id};render()}
 $('#dropPoint').onclick=()=>{
  if(home.runs?.some(r=>[r.from,r.to].includes(o.id)))return notify('Delete connected routes first.',true)
  const h=clone(home);h.devices=h.devices.filter(t=>t.id!==o.id);saveService(h)
 }
}
function connectPort(o,system){
 if(!sketch.start){sketch={start:o.id,bends:[]};render();return}
 const h=clone(home),a=endpoints(h).find(t=>t.id===sketch.start)
 if(!a)return
 const forward=validPair(system,a,o)
 if(!forward&&!validPair(system,o,a))return notify('Choose a highlighted compatible endpoint.',true)
 const r={id:serviceId('Run',h),system,from:forward?a.id:o.id,to:forward?o.id:a.id,bends:forward?sketch.bends:[...sketch.bends].reverse(),startZ:0,endZ:0}
 ;(h.runs??=[]).push(r)
 saveService(h)
}
function servicePath(pts,color,id){
 const d='M'+pts.map(p=>p.join(' ')).join('L')
 return '<g '+(id?'data-run="'+id+'"':'pointer-events="none"')+'>'+path(d,'white',12)+path(d,color,7,'none','stroke-linejoin="round"')+pts.slice(1,-1).map(([x,y])=>circle(x,y,7,color,'white')).join('')+'</g>'
}
function servicePlan(ports,runs,system){
 const xy=([x,y])=>[x,220-y]
 const start=ports.find(t=>t.id===sketch.start)
 const eligible=o=>!start||validPair(system,start,o)||validPair(system,o,start)
 const color=networks[system][1]
 const base=plan(home,true,sel,document.body.dataset.concept==='workbench')
 let art=runs.slice().sort((a,b)=>Number(a.system===system)-Number(b.system===system)).map(r=>servicePath(routePoints(r,home).map(xy),networks[r.system][1],r.id)).join('')
 if(start){
  const pts=[locationOf(start,home),...sketch.bends].map(xy)
  art+=servicePath(pts,color)+path('M'+pts.at(-1).join(' '),color,4,'none','id="rubber" stroke-dasharray="11 6" pointer-events="none"')
 }
 for(const o of ports){
  const [x,y]=xy(locationOf(o,home))
  const c=eligible(o)||start===o?color:'#94a9ad'
  const code=o.kind.split(' ').map(k=>k[0]).join('')
  art+='<g data-port="'+o.id+'"><title>'+portLabel(o)+'</title>'+circle(x,y,21,start===o?sea:c,'white')+text(x,y+7,code,21,'white','font-weight="700"')+'</g>'
 }
 return base.replace('<svg ','<svg class="routePlan" ').replace('>','><g opacity=".52">').replace('</svg>','</g>'+art+'</svg>')
}
function serviceProjection(runs,ports){
 if(mode==='single-line'){
  const label=id=>portLabel(ports.find(o=>o.id===id))
  const rows=runs.map((r,i)=>g(0,32+i*62,g(0,0,rect(6,-21,204,43,'#edf5f5',ink,1,7)+text(108,5,label(r.from),14),'data-port="'+r.from+'"')+
   path('M210 0H415l-9 -6m9 6l-9 6',networks[r.system][1],3)+text(311,-8,r.id+' · '+networks[r.system][0],12)+
   g(0,0,rect(416,-21,204,43,'#fff1cd',ink,1,7)+text(518,5,label(r.to),14),'data-port="'+r.to+'"'),'data-run="'+r.id+'"')).join('')
  return studyGraphic('0 0 630 '+Math.max(160,runs.length*62+8),rows||text(315,75,'Draw connections in Lighting & power first.',17))
 }
 const project=([x,y,z])=>[(x+y)*.866,(x-y)*.5-z/10]
 const base=[[0,0,0],[1180,0,0],[1180,220,0],[0,220,0]].map(project)
 let art=path('M'+base.map(p=>p.join(' ')).join('L')+'Z',ink,3,'#e5f2f0')
 const points=[...base]
 for(const r of runs){
  const pts=routePoints(r,home).map(project)
  points.push(...pts)
  art+=servicePath(pts,networks[r.system][1],r.id)
  for(const [i,id] of [[0,r.from],[pts.length-1,r.to]]){
   const [x,y]=pts[i];art+=g(0,0,circle(x,y,11,networks[r.system][1])+text(x,y-18,id,24),'data-port="'+id+'"')
  }
 }
 for(const o of ports)if(!runs.some(r=>r.from===o.id||r.to===o.id)){
  const [x,y]=project([...locationOf(o,home),0])
  art+=g(0,0,circle(x,y,11,'white',line)+text(x,y-18,o.id,22,line),'data-port="'+o.id+'"')
 }
 const ys=points.map(p=>p[1])
 return studyGraphic('-90 '+(Math.min(...ys)-60)+' 1400 '+(Math.max(...ys)-Math.min(...ys)+120),art)
}
function renderServices(paper,view){
 if(sketch.start&&!endpoints(home).some(o=>o.id===sketch.start))sketch={}
 if(sketch.move&&!home.devices?.some(o=>o.id===sketch.move))sketch={}
 const projected=projections[mode],plans=projected||[mode]
 const systems=plans.flatMap(k=>serviceViews[k]),system=activeNetwork[mode]||systems[0]
 const available=projected?systems:[system]
 const kinds=new Set(available.flatMap(s=>networks[s].slice(2).flat()))
 const ports=endpoints(home).filter(o=>kinds.has(o.kind))
 const runs=(home.runs||[]).filter(r=>systems.includes(r.system))
 const start=ports.find(o=>o.id===sketch.start)
 const target=Object.keys(projections).find(k=>projections[k].includes(mode))
 const options=deviceTypes.filter(k=>kinds.has(k))
 const drawing=sketch.place||sketch.move||start
 const tip=sketch.place?'Click the plan to place '+sketch.place:sketch.move?'Click the new position for '+sketch.move:start?'From '+start.id+' · Click for bends, then choose a highlighted endpoint.':
  ports.length<2||!ports.some(a=>ports.some(b=>validPair(system,a,b)))?'Place a device using + Device, then click two compatible endpoints.':'Click a colored point, add bends on the plan, then click the other endpoint.'
 const tabs=projected?plans:[target]
 const jump=tabs.map(id=>btn(id,'',houseViews.find(v=>v[0]===id)[1],'soft')).join('')
 const controls=projected?'':'<div class="routeBar">'+systems.map(s=>'<button data-network="'+s+'" aria-pressed="'+(s===system)+'" style="--tone:'+networks[s][1]+'">'+networks[s][0]+'</button>').join('')+
  '<select id="placeDevice" aria-label="Place device"><option value="">+ Device</option>'+options.map(k=>'<option>'+k+'</option>').join('')+'</select></div>'+
  '<div class="routeHint"><span role="status">'+tip+'</span>'+(drawing?'<button id="cancelRoute">Cancel</button>':'')+'</div>'
 paper.innerHTML='<div class="study services"><div class="routeBar" id="serviceHeader">'+gap+jump+'</div>'+controls+
  '<div class="studyArt">'+(projected?serviceProjection(runs,ports):servicePlan(ports,runs,system))+'</div>'+
  '<div class="networkRows">'+(!projected?'<div class="routeBar" id="ports">'+ports.map(o=>'<button data-port="'+o.id+'">'+portLabel(o)+'</button>').join('')+'</div>':'')+
  '<div class="kicker">Connections · '+runs.length+'</div>'+runs.map(r=>'<button class="runRow" data-run="'+r.id+'" style="--tone:'+networks[r.system][1]+'">'+networks[r.system][0]+' · '+r.from+' → '+r.to+'<small>'+r.bends.length+' bends · Edit</small></button>').join('')+
  (!projected?'<div class="routeBar">'+ports.map(o=>deviceTypes.includes(o.kind)?'<button data-device="'+o.id+'">Edit '+o.id+'</button>':btn('inspect-'+o.id,'','Inspect '+o.id)).join('')+'</div>':'')+'</div>'+
  '<small>'+view[3]+' <a href="../service-views.html" target="_blank">Sheet guide ↗</a></small></div>'
 $('#serviceHeader').prepend(viewPicker())
 for(const el of paper.querySelectorAll('[data-run]'))el.onclick=()=>{if(!drawing&&draft===null)editRun(runs.find(r=>r.id===el.dataset.run))}
 if(projected)return
 if(draft!==null){
  $('.routeHint').textContent='Apply or discard the DSL draft first.'
  paper.querySelectorAll('.routeBar,.studyArt,.networkRows').forEach(el=>el.inert=true)
  return
 }
 for(const el of paper.querySelectorAll('[data-network]'))el.onclick=()=>{activeNetwork[mode]=el.dataset.network;sketch={};render()}
 for(const el of paper.querySelectorAll('[data-device]'))el.onclick=()=>editDevice(ports.find(o=>o.id===el.dataset.device))
 for(const el of paper.querySelectorAll('[data-port]'))el.onclick=e=>{
  e.stopPropagation()
  if(sketch.place||sketch.move)return notify('Choose a clear point on the plan.',true)
  connectPort(ports.find(o=>o.id===el.dataset.port),system)
 }
 $('#placeDevice').onchange=e=>{sketch={place:e.target.value};render()}
 if($('#cancelRoute'))$('#cancelRoute').onclick=()=>{sketch={};render()}
 const svg=$('.routePlan')
 const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 if(start)svg.onpointermove=e=>{
  const {x,y}=local(e),p=sketch.bends.at(-1)||locationOf(start,home)
  $('#rubber').setAttribute('d','M'+p[0]+' '+(220-p[1])+'L'+x+' '+y)
 }
 svg.onclick=e=>{
  if(!drawing)return
  const p=local(e),x=Math.round(p.x*10)/10,y=Math.round((220-p.y)*10)/10
  if(x<0||x>1180||y<0||y>220)return notify('Click inside the house.',true)
  if(draft!==null)return notify('Apply or discard the DSL draft first.',true)
  if(start){sketch.bends.push([x,y,0]);render();return}
  const h=clone(home)
  if(sketch.move)Object.assign(h.devices.find(o=>o.id===sketch.move),{x,y})
  else (h.devices??=[]).push({id:serviceId('Node',h),kind:sketch.place,x,y})
  saveService(h)
 }
}

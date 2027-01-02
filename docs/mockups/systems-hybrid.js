const services=['Cold water','Hot water','Waste']
const colors=['#087cb5','#c04a32','#7950ae']
const edgeValues=new WeakMap()
Object.assign(symbols,{Valve:'V',Heater:'H',Drain:'D'})
Object.assign(partIcon,{Heater:'Heater',Drain:'Waves'})
// Panel edges reference a circuit. Switch controls are independent links.
base[1].nodes[2]=['Switch',320,150]
base[1].circuits=[{panel:0,name:'Lighting',rating:'15 A'},{panel:0,name:'Outlets',rating:'20 A'}]
base[1].edges=[[0,1,1],[0,3,0],[2,3],[0,4,1],[0,5,0],[0,2,0]]
Object.assign(styles[1],{line:'Circuit membership',tool:'Explore circuits',note:'Sample ratings only. Circuit links do not show cable routes.'})
symbols['Network switch']='SW'
partIcon['Network switch']='Network'
Object.assign(styles[3],{parts:['Router','Network switch','Data jack','Access point'],sources:['Router','Network switch'],
 targets:{Router:['Network switch'],'Network switch':['Data jack','Access point']}})
base[3].nodes.push(['Network switch',265,133])
base[3].edges=[[0,4],[4,1],[4,2],[4,3]]
// Each example has a spare endpoint to try creating a relationship.
;[['Valve',750,182],['Outlet',490,42],['Diffuser',1070,135],['Data jack',670,175],
 ['Smoke',1040,85],['Appliance',950,180],['Entry',920,145],['Battery',830,190]]
 .forEach((node,i)=>base[i].nodes.push(node))
let runs,service,draft
function chooseService(n){
 draft=null
 service=n
 systems[0]=runs[n]
 Object.assign(styles[0],{service:services[n],color:colors[n],line:n===2?'Waste pipe':'Supply pipe',group:services[n]+' connections'})
 clear()
 selected=2
}
function resetHybrid(){
 draft=null
 systems=base.map((d,i)=>i<3?structuredClone(d):null)
 const cold=systems[0],sink=cold.nodes[2]
 runs=[cold,{nodes:[['Heater',850,185],['Tee',850,95],sink,cold.nodes[4]],edges:[[0,1],[1,3]]},
 {nodes:[['Drain',865,205],['Tee',865,145],sink,cold.nodes[3]],edges:[[3,1],[1,0]]}]
 edgeValues.set(cold.edges[1],['15','PEX','450'])
 shown=new Set()
 active=0
 chooseService(0)
 renderHybrid()
}
function hybridAction(action){
 const [cmd,val]=action.split(':')
 if(relationshipAction(cmd,val))return true
 if(cmd==='addCircuit'){
 const circuits=systems[1].circuits
 circuits.push({panel:selected,name:'General',rating:'Unrated'})
 }else if(cmd==='gallery'){
 modal.innerHTML=btn('close','Close','soft','X')+gallery()
 modal.showModal()
 }else if(cmd==='open'){
 modal.close()
 const i=Number(val)
 systems[i]??=structuredClone(base[i])
 open(i)
 if(i===0)chooseService(service)
 }else if(cmd==='service')chooseService(Number(val))
 else return false
 renderHybrid()
 return true
}
app.addEventListener('input',e=>{
 if(e.target.dataset.device){
 const d=systems[1],device=Number(e.target.dataset.device),index=Number(e.target.value)
 const k=d.edges.findIndex(([a,b])=>b===device&&d.nodes[a][0]==='Panel')
 if(index>=0)d.edges.splice(k<0?d.edges.length:k,k<0?0:1,[d.circuits[index].panel,device,index])
 else if(k>=0)d.edges.splice(k,1)
 renderHybrid()
 return
 }
 if(e.target.id==='service')act('service:'+e.target.value)
 if(e.target.dataset.field){
 const edge=runs[service].edges[Number(e.target.dataset.edge)]
 edgeValues.get(edge)[Number(e.target.dataset.field)]=e.target.value
 }
})
function eye(i){
 return `<button aria-label="Overlay ${styles[i].name}" aria-pressed="${shown.has(i)}" data-act="overlay:${i}">${I(shown.has(i)?'Eye':'EyeOff')}</button>`
}
function sidebar(){
 return `<aside class="left"><div class="row between"><h2>Systems</h2>${I('Layers')}</div>
 <div class="stack">${systems.map((d,i)=>!d?'':`<div class="pick">
 <button class="list ${i===active?'current':''}" data-act="open:${i}">${trade(i)}<span>${styles[i].name}</span></button>
 ${i===active?I('Eye'):styles[active].context||styles[i].context?'':eye(i)}</div>
 ${i===active?`<div class="branches">${i===0?services.map((label,j)=>`<button data-act="service:${j}" aria-pressed="${service===j}"><i style="background:${colors[j]}"></i>${label}</button>`).join(''):`<span>${styles[i].service}</span>`}</div>`:''}`).join('')}</div>
 ${btn('gallery','Add system','primary','Plus')}
 <div class="grow"></div><small>${styles[active].context?'This drawing has its own scale.':'Show other systems with the eye icons. Only the active system is editable.'}</small></aside>`
}
function plumbingDetails(){
 if(selected!==2)return componentProperties()
 const d=runs[service]
 const k=d.edges.findIndex(pair=>pair.includes(2))
 const head=`<div class="row"><span class="target">S</span><div><h3>Kitchen sink</h3><small>S-03 · Location: Kitchen</small></div></div>
 <div class="stack ports"><span class="caption">Connections</span>${runs.map((run,i)=>{
 const linked=run.edges.some(pair=>pair.includes(2))
 return `<button data-act="service:${i}" style="--port:${colors[i]}" aria-pressed="${service===i}">${services[i]}<small>${linked?'Connected':'Open'}</small><i class="${linked?'linked':''}"></i></button>`
 }).join('')}</div>`
 if(k<0)return head+btn('pipe','Connect to tee','action','Route')
 const edge=d.edges[k]
 if(!edgeValues.has(edge))edgeValues.set(edge,['','',''])
 const [diameter,material,height]=edgeValues.get(edge)
 return head+`<div class="stack fields"><span class="caption">${services[service]} pipe</span>
 ${btn('line:'+k,label(d,edge[0]===2?edge[1]:edge[0])+' ↔ Sink','soft','Route')}
 <label>Pipe diameter (mm)<input type="number" min="0" placeholder="Unset" data-field="0" data-edge="${k}" value="${diameter}"></label>
 <label>Material<select data-field="1" data-edge="${k}">${['','PEX','Copper','PVC'].map(x=>`<option value="${x}" ${material===x?'selected':''}>${x||'Unset'}</option>`).join('')}</select></label>
 <label>Elevation (mm)<input type="number" placeholder="Unset" data-field="2" data-edge="${k}" value="${height}"></label></div>`
}
function hybridBoard(){
 const s=styles[active],d=systems[active]
 const overlays=systems.flatMap((v,i)=>v&&i!==active&&!styles[i].context?[i]:[])
 const canvas=s.context?`<div class="stage"><svg class="house" viewBox="-60 -130 1300 480">${backdrop(active)}${network(active,d)}</svg></div>`:stage()
 return `<section class="board"><div class="row between">
 ${active===0?`<select aria-label="Plumbing service" id="service">${services.map((v,i)=>`<option value="${i}" ${service===i?'selected':''}>${v}</option>`).join('')}</select>`:`<h2>${s.service}</h2>`}
 ${s.context?`<small>${s.context}</small>`:`<details><summary class="row">${I('Layers')} Layers ${I('ChevronDown')}</summary><div class="stack">${overlays.map(i=>`<div class="row between">${styles[i].name} ${eye(i)}</div>`).join('')}</div></details>`}</div>
 <div class="key"><i></i>${s.line}${active===1?'<i class="dotted"></i>Switch control':''}</div>
 ${canvas}${status()}${relationshipList()}
 <div class="legend">${d.nodes.map(([p],j)=>btn('node:'+j,`<b>${id(d.nodes[j],j)}</b> ${p}`,selected===j?'picked':'')).join('')}</div>
 <div class="tools">${btn('cancel','Select',!placing&&!draft?'on':'','MousePointer2')}${active===0?btn('pipe','Pipe',draft?'on':'','Route')+['Tee',service===2?'Drain':'Valve'].map(p=>btn('place:'+p,p,placing===p?'on':'',partIcon[p])).join(''):tools()}</div></section>
 <aside class="inspector"><div class="row between"><h2>Properties</h2>${I('PanelTop')}</div>${inspectorContent()}
 <div class="grow"></div><small>${active===0?'Sample values only · Sizing unverified':s.note}</small></aside>`
}
function previewLink(){
 if(draft?.a==null)return
 const {a,b}=draft,d=systems[active],edge=d.edges[line]
 const svg=app.querySelector('.stage svg.house')
 for(const j of [a,b])svg.querySelector('[data-hit="node:'+active+':'+j+'"]').classList.add('endpoint')
 if(edge&&edge[0]===a&&edge[1]===b)return
 app.querySelector('.board>.key').insertAdjacentHTML('beforeend','<i class="sample"></i>Preview')
 if(edge)svg.querySelector('[data-hit="edge:'+active+':'+line+'"]').style.opacity='.2'
 const preview=network(active,{nodes:[d.nodes[a],d.nodes[b]],edges:[[0,1]]},true)
 svg.insertAdjacentHTML('beforeend','<g class="preview">'+preview+'</g>')
}
function renderHybrid(){
 app.style.setProperty('--accent',styles[active].color)
 app.innerHTML=`<header><div class="row brand"><span class="symbol">${I('House')}</span>Houseform</div><span class="caption">Drift · 01</span>
 <nav aria-label="Workbench preview"><span>Plan</span><span>3D</span><span class="on">${I('Layers')} Systems</span><span>Compare</span></nav>
 ${btn('reset','Reset','soft','RotateCcw')}</header>
 <div class="workspace">${sidebar()}${hybridBoard()}</div>
 <footer><span><i></i>Mockup E · Changes reset on reload</span><span>${styles[active].name} / ${styles[active].service}</span></footer>`
 if(draft&&message)app.querySelector('.notice button').dataset.act='dismiss'
 previewLink()
}
function room([,x]){
 return x<245?'Bedroom':x<498?'Living room':x<900?'Kitchen':'Bathroom'
}
function componentName(j){
 const node=systems[active].nodes[j],part=node[0]
 if(active===1)return part==='Panel'?'Electrical panel':room(node)+' '+part.toLowerCase()
 return part==='Smoke'?'Smoke alarm':part
}
function nodeLink(j){
 const node=systems[active].nodes[j]
 return btn('node:'+j,`<span>${componentName(j)}</span><small>${id(node,j)}</small>${I('ChevronRight')}`,'jump')
}
function section(title,body){
 return `<section class="property"><span class="caption">${title}</span>${body}</section>`
}
function facts(rows){
 return rows.map(([key,value])=>`<div class="fact"><span>${key}</span><b>${value}</b></div>`).join('')
}
const circuitName=i=>String(i+1).padStart(2,'0')+' · '+systems[1].circuits[i].name
function electricalProperties(part){
 const {circuits,edges,nodes}=systems[1]
 if(part==='Panel'){
 const groups=circuits.map((c,i)=>{
 if(c.panel!==selected)return ''
 const devices=edges.filter(e=>e[2]===i).map(e=>nodeLink(e[1])).join('')
 return `<details open class="circuit"><summary>${I('ChevronDown')}${circuitName(i)}<small>${c.rating}</small></summary>${devices||'<small>Select a device to assign it to this circuit.</small>'}</details>`
 }).join('')
 const loose=nodes.map(([p],j)=>p!=='Panel'&&!edges.some(e=>e[1]===j&&e[2]!=null)?nodeLink(j):'').join('')
 return section('Panel specifications',facts([['Rated capacity',selected===0?'100 A':'Unset'],['Voltage',selected===0?'120/240 V':'Unset']]))+
 section('Circuits',groups+btn('addCircuit','Add circuit','soft','Plus'))+
 (loose?section('Unassigned devices',loose):'')
 }
 const power=edges.find(e=>e[1]===selected&&e[2]!=null)
 const options=circuits.map((c,i)=>`<option value="${i}" ${power?.[2]===i?'selected':''}>${id(nodes[c.panel],c.panel)} / ${circuitName(i)}</option>`).join('')
 let output=section('Power source',(power?nodeLink(power[0]):'')+`<label>Circuit<select data-device="${selected}"><option value="-1">Unassigned</option>${options}</select></label>`)
 if(part==='Light'){
 const switches=edges.filter(([a,b])=>b===selected&&nodes[a][0]==='Switch').map(([a])=>nodeLink(a)).join('')
 output+=section('Controlled by',switches||'<small>No switch linked</small>')+
 section('Light specifications',facts([['Type','LED'],['Wattage','12 W']]))
 }else if(part==='Switch'){
 output+=section('Controls',edges.filter(e=>e[0]===selected).map(e=>nodeLink(e[1])).join('')+(destinations(selected).length?btn('connect:'+selected,'Link light','action','Lightbulb'):''))
 }else output+=section('Outlet specifications',facts([['Type','Duplex'],['Protection','Unverified']]))
 return output
}
// Relationship labels describe the selected component's role in each drawing.
function componentProperties(){
 const {nodes,edges}=systems[active],n=nodes[selected],part=n[0],s=styles[active]
 const place=s.context||'Location: '+room(n)
 const heading=`<div class="row identity"><span class="target">${I(partIcon[part])}</span><div><h3>${componentName(selected)}</h3><small>${id(n,selected)} · ${place}</small></div></div>`
 if(active===1)return heading+electricalProperties(part)
 const [incoming,outgoing,spec,rows]=[
 [service===2?'Drains from':'Supplied by',service===2?'Drains to':'Supplies','Plumbing',[['Service',services[service]],['Fitting / fixture',part]]],
 [],
 ['Air supplied by','Delivers air to','Air distribution',[['Air stream','Supply'],[part==='Air handler'?'Capacity':'Airflow','Unset']]],
 ['Uplink','Downstream devices','Network',[['Role',part],['Medium','Ethernet']]],
 ['Linked alarms','Linked alarms','Detection',[['Detects',part==='Smoke'?'Smoke':'Carbon monoxide'],['Coverage','Unverified']]],
 ['Fuel source','Feeds','Gas service',[['Role',part],['Fuel type','Unset']]],
 ['From','Continues to','Utility service',[['Reference',part==='Main'?'Street':part==='Entry'?'House':'Property line'],['Survey','Pending']]],
 ['Connected source','Connected equipment','Solar & storage',[['Function',({Solar:'Generation',Battery:'Storage',Inverter:'Conversion',Panel:'Distribution'})[part]],[part==='Battery'?'Capacity':'Rating','Unset']]]
 ][active]
 const parents=edges.filter(e=>e[1]===selected).map(e=>nodeLink(e[0])).join('')
 const children=edges.filter(e=>e[0]===selected).map(e=>nodeLink(e[1])).join('')
 const links=active===4?section(incoming,parents+children||'<small>No alarms linked</small>'):
 (parents?section(incoming,parents):'')+(children?section(outgoing,children):'')
 return heading+section(spec,facts(rows))+(links||'<small>No connections yet</small>')+
 (destinations(selected).length?btn('connect:'+selected,s.tool,'action','Route'):'')
}
function inspectorContent(){
 if(draft)return relationshipEditor()
 if(placing||selected<0)return details()
 return active===0?plumbingDetails():componentProperties()
}
// The relationship definition drives both endpoint choices and the inspector.
const supply={Inlet:['Tee','Valve','Sink','Toilet','Shower'],Heater:['Tee','Valve','Sink','Shower'],
 Tee:['Valve','Sink','Shower','Toilet','Tee'],Valve:['Sink','Shower','Toilet','Tee']}
const drain={Sink:['Tee','Drain'],Toilet:['Tee','Drain'],Tee:['Drain']}
const pipeFields=[['Diameter (mm)'],['Material',['PEX','Copper','PVC']],['Elevation (mm)']]
const relations=[
 {verb:'supplies',targets:supply,fields:pipeFields},
 {verb:'powers',targets:{Panel:['Light','Outlet','Switch']},fields:[]},
 {verb:'delivers air to',targets:{'Air handler':['Branch','Diffuser'],Branch:['Branch','Diffuser']},fields:[['Airflow (L/s)'],['Duct shape',['Round','Rectangular']]]},
 {verb:'links to',fields:[['Link medium',['Copper','Fiber','Wireless']],['Speed (Mbps)']]},
 {verb:'interconnects with',fields:[['Interconnect',['Wired','Wireless']],['Group number']]},
 {verb:'feeds',fields:[['Pipe material',['Steel','Copper']],['Diameter (mm)']]},
 {verb:'serves',fields:[['Utility',['Water','Power','Data']],['Route',['Underground','Overhead']]]},
 {verb:'exchanges power with',fields:[['Connection',['AC','DC']],['Rating (kW)']]}
]
const controls={verb:'controls',targets:{Switch:['Light']},fields:[['Control mode',['On / off','Dimmer','Scene']]]}
const waste={verb:'drains to',targets:drain,fields:[...pipeFields,['Slope (%)']]}
function relation(a){
 if(active===0&&service===2)return waste
 if(active===1&&systems[1].nodes[a][0]==='Switch')return controls
 return relations[active]
}
function destinations(a){
 const d=systems[active],r=relation(a)
 const types=(r.targets||styles[active].targets)[d.nodes[a][0]]||[]
 return d.nodes.flatMap(([type],b)=>{
 if(a===b||!types.includes(type))return []
 const conflict=d.edges.some(([u,v,c],k)=>k!==line&&(
 (u===a&&v===b)||(u===b&&v===a)||
 (r===relations[1]&&v===b&&c!=null)||
 (active===0&&(service===2?u===a:v===b))||
 ([2,3,5,6].includes(active)&&v===b)))
 return conflict?[]:[b]
 })
}
function relationshipList(){
 const d=systems[active]
 const links=d.edges.map(([a,b,c],k)=>{
 const name=j=>id(d.nodes[j],j)
 return btn('line:'+k,`${c==null?name(a):'Circuit '+(c+1)} <b>${relation(a).verb}</b> ${name(b)}`,line===k?'chosen':'')
 }).join('')
 return `<section class="relationships"><div class="row between"><span class="caption">Relationships · ${d.edges.length}</span>${btn('newLink','New relationship','action','Plus')}</div>
 <div class="wrap">${links||'<small>No relationships yet</small>'}</div></section>`
}
function startLink(k,preferred,notice=''){
 const d=systems[active]
 clear()
 line=k
 message=notice
 const edge=d.edges[k]
 const available=d.nodes.map((_,i)=>i).filter(i=>destinations(i).length)
 const a=edge?.[0]??(available.includes(preferred)?preferred:
 available.find(j=>destinations(j).includes(preferred))??available[0])
 const targets=a==null?[]:destinations(a)
 const b=edge?.[1]??(targets.includes(preferred)?preferred:targets[0])
 draft={a,b,c:edge?.[2]??d.circuits?.findIndex(x=>x.panel===a),values:[...(edgeValues.get(edge)||[])]}
 renderHybrid()
}
function relationshipAction(cmd,val){
 const d=systems[active]
 if(cmd==='line'){startLink(Number(val));return true}
 if(['connect','newLink','pipe'].includes(cmd)){
 startLink(-1,cmd==='connect'?Number(val):cmd==='pipe'?1:selected)
 return true
 }
 if(!draft)return false
 if(cmd==='saveLink'){
 const {a,b,c,values}=draft
 if(a==null||!destinations(a).includes(b))return true
 const edge=[a,b]
 if(relation(a)===relations[1]){
 if(d.circuits[c]?.panel!==a)return true
 edge.push(c)
 }
 edgeValues.set(edge,values)
 const k=line<0?d.edges.length:line
 d.edges[k]=edge
 startLink(k,null,'Relationship saved')
 return true
 }
 if(cmd==='node'&&line<0){
 const j=Number(val)
 if(draft.a!=null&&destinations(draft.a).includes(j))draft.b=j
 else if(destinations(j).length)changeStart(j)
 else {message='Choose a compatible endpoint from Properties.';renderHybrid();return true}
 message=''
 renderHybrid()
 return true
 }
 if(cmd==='overlay')return false
 if(cmd==='dismiss'){message='';renderHybrid();return true}
 draft=null
 if(cmd==='cancel'||cmd==='gallery')clear()
 return false
}
function changeStart(a){
 const targets=destinations(a)
 if(relation(a)!==relation(draft.a))draft.values=[]
 draft.a=a
 if(!targets.includes(draft.b))draft.b=targets[0]
 draft.c=systems[active].circuits?.findIndex(x=>x.panel===a)
}
app.addEventListener('input',e=>{
 const {endpoint,property}=e.target.dataset
 if(!draft)return
 if(endpoint){
 const j=Number(e.target.value)
 if(endpoint==='a')changeStart(j)
 else draft[endpoint]=j
 message=''
 renderHybrid()
 }
 if(property!=null){
 draft.values[property]=e.target.value
 message=''
 app.querySelector('.notice')?.remove()
 }
})
function relationshipEditor(){
 const {a,b,c,values}=draft,d=systems[active]
 const title=line<0?'New relationship':'Edit relationship'
 const cancel=btn('cancel','Cancel','soft')
 if(a==null)return `<h3>${title}</h3><small>All compatible pairs are connected. Place another component to create a relationship.</small>${cancel}`
 const r=relation(a),power=r===relations[1]
 const choose=(field,title,items,current,name)=>`<label>${title}<select data-endpoint="${field}">${items.map(i=>`<option value="${i}" ${i===current?'selected':''}>${name(i)}</option>`).join('')}</select></label>`
 const name=i=>componentName(i)+' · '+id(d.nodes[i],i)
 const starts=d.nodes.map((_,i)=>i).filter(i=>destinations(i).length&&(line<0||relation(i)===r))
 const fields=r.fields.map(([label,choices],i)=>`<label>${label}${choices?
 `<select data-property="${i}"><option value="">Unset</option>${choices.map(v=>`<option ${values[i]===v?'selected':''}>${v}</option>`).join('')}</select>`:
 `<input type="number" step="any" placeholder="Unset" data-property="${i}" value="${values[i]||''}">`}</label>`).join('')
 const circuit=power?choose('c','Circuit',d.circuits.flatMap((x,i)=>x.panel===a?[i]:[]),c,circuitName):''
 const missing=power&&c<0
 return `<div class="row identity"><span class="target">${I('Route')}</span><div><h3>${title}</h3><small>${styles[active].service}</small></div></div>
 <div class="fields stack">${choose('a',active===1&&line<0?'From · panel or switch':power?'Panel':'From',starts,a,name)}${circuit}
 <div class="verb">${I('ArrowRight')} ${r.verb}</div>
 ${choose('b','To',destinations(a),b,name)}</div>
 ${fields?`<div class="fields stack">${fields}</div>`:''}
 ${missing?'<small>Add a circuit to this panel first.</small>':btn('saveLink',line<0?'Create relationship':'Save changes','action','Check')}
 ${cancel}${line>=0?btn('remove','Remove relationship','unlink'):''}`
}
resetHybrid()

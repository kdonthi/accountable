const control=(key,label,symbol='',style='')=>'<button class="'+style+'" data-ui="'+key+'">'+icon(symbol)+label+'</button>'
const palette={cold:'#51cbff',hot:'#ff896e',waste:'#ffd166',power:'#d5a6ff',supplyAir:'#26e2af'}
const visible=new Set(Object.keys(palette))
let overlay=false,comparison=false,detailsOpen=false,change=40,angle=true
function sampleServices(){
 const devices=['Inlet','Heater','Sewer','Panel','Light','Light','Air handler','Diffuser','Diffuser','Cold tee']
 home.devices=[[952,15],[888,24],[1160,20],[70,30],[445,110],[755,110],[1130,120],[175,105],[596,105],[952,142]].map(([x,y],i)=>({id:'Node'+(i+1),kind:devices[i],x,y}))
 home.runs=[
 ['cold','Node1','Node10',[[952,15,450]],0,450],
 ['cold','Node10','Sink1',[[775.5,142,450]],450,450],
 ['cold','Node10','WC1',[[1016,142,450]],450,450],
 ['hot','Node2','Sink1',[[888,160,650],[775.5,160,650]],650,650],
 ['waste','Sink1','Node3',[[775.5,67,50],[1160,67,50]],200,0],
 ['power','Node4','Node5',[[70,30,2000],[445,30,2000]],1100,2000],
 ['power','Node4','Node6',[[755,30,1100]],1100,2000],
 ['supplyAir','Node7','Node8',[[1130,180,2220],[175,180,2220]],2220,2220],
 ['supplyAir','Node7','Node9',[[596,120,2220]],2220,2220]
 ].map(([system,from,to,bends,startZ,endZ],i)=>({id:'Run'+(i+1),system,from,to,bends,startZ,endZ}))
}
function mountLayout(){
 const work=$('.work'),paper=$('.paper'),panel=$('aside'),head=$('header')
 const canvasView=mode==='plan'||mode==='model'
 if(!canvasView){overlay=false;comparison=false}
 head.querySelector('[data-act=handoff]').remove()
 head.querySelector('[data-act=duplicate]').remove()
 head.querySelector('[data-act=units]').remove()
 head.querySelector('[data-act=library]').innerHTML=icon('library')+' Library'
 head.querySelector('[data-act=save]').className='primary'
 head.querySelector('[data-act=export]').after(head.querySelector('[data-act=save]'))
 head.querySelector('.spacer').insertAdjacentHTML('afterend',control('browse','Browse','list')+btn('code','code','DSL')+btn('review','issue','2 checks','checks')+sep)
 const rail=$('.houseTree')
 rail.hidden=true
 if(panel)panel.hidden=pane==='edit'&&!detailsOpen&&comparison
 if(!panel)work.querySelector('[data-act=edit]')?.remove()
 if(canvasView){
  const picker=$('.viewPicker')
  $('.top').innerHTML='<div class="switch">'+control('plan','Plan','walls',!comparison&&!overlay&&mode==='plan'?'chosen':'')+control('model','3D','box',!comparison&&!overlay&&mode==='model'?'chosen':'')+control('overlay','Systems','list',overlay?'chosen':'')+control('compare','Compare','copy',comparison?'chosen':'')+'</div>'+gap+btn('add','plus','Add item','primary')
  if(overlay||comparison){
   picker.add(new Option(overlay?'Service overlay':'Window preview','preview',true,true))
   picker.options[picker.length-1].disabled=true
   picker.addEventListener('change',()=>{overlay=false;comparison=false},true)
  }
  $('.top').prepend(picker)
  if(overlay)mountSystems(paper)
  else if(comparison)mountComparison(paper)
  else mountPlan(paper,panel)
 }else if(panel&&pane==='edit')panel.hidden=false
 mountInspector(paper,panel)
 head.querySelector('[data-act=code]').insertAdjacentHTML('beforebegin',control('classes','Classes','box'))
 if(pane==='edit'&&panel&&panel.querySelector('#pick')&&catalogFor(home).classes.has(obj().kind)){
  panel.querySelector('#pick').insertAdjacentHTML('afterend',control('classes','Edit class · '+obj().kind,'code','soft'))
 }
 $('main').insertAdjacentHTML('beforeend','<footer>'+icon('site')+' Monterey County, CA '+sep+' 40 ft high cube '+sep+' Draft · Assumed dimensions</footer>')
}
function mountPlan(paper,panel){
 paper.classList.add('drawingDesk')
 const rooms=home.items.filter(o=>o.use)
 $('.base').insertAdjacentHTML('afterbegin','<div class="rooms">'+rooms.map(o=>btn('locate-'+o.id,'',escapeHTML(o.use),[sel,obj().parentRoom].includes(o.id)?'chosen':'')).join('')+'</div>')
 if(panel&&!panel.hidden)return
 const item=obj(),dock=document.createElement('section')
 dock.className='dock'
 dock.innerHTML='<div class="tile">'+icon(item.wall?'window':'box')+'</div><div><small>'+escapeHTML(roomPath(item).reverse().map(o=>o.use).join(' / ')||'House')+' · '+sel+'</small><h2>'+escapeHTML(titleOf(item))+'</h2></div>'+gap
 if(panel){
  dock.append(...panel.querySelectorAll('.section label'))
  const apply=panel.querySelector('[data-act=apply]')
  if(apply){apply.innerHTML=icon('check')+'Apply';dock.append(apply)}
 }
 dock.insertAdjacentHTML('beforeend',control('details','Details','right','soft'))
 $('.work').after(dock)
}
function mountSystems(paper){
 paper.classList.add('network')
 const runs=home.runs||[]
 for(const r of runs)if(!palette[r.system])palette[r.system]=networks[r.system][1]
 const filters=Object.keys(palette).map(k=>'<label><i style="background:'+palette[k]+'"></i>'+networks[k][0]+gap+'<input type="checkbox" data-filter="'+k+'" '+(visible.has(k)?'checked':'')+'></label>').join('')
 paper.insertAdjacentHTML('beforebegin','<section class="filters"><small>COORDINATION</small><h1>Systems</h1><p>Overlay services on the same house.</p>'+filters+'<h3>Draw routes</h3>'+btn('supply','fixture','Plumbing')+btn('lighting','edit','Electrical')+btn('airflow','box','Mechanical')+control('details','Item properties','list')+'</section>')
 const projected=([x,y,z])=>angle?[x*.87+(220-y)*.58,230+x*.265-(220-y)*.43-z*.076]:[x,220-y+176]
 const paths=runs.filter(r=>visible.has(r.system)).map(r=>{
  const pts=routePoints(r,home).map(projected),color=palette[r.system]
  return '<g data-ui="'+r.id+'" stroke="'+color+'"><title>'+networks[r.system][0]+' · '+r.from+' → '+r.to+'</title><polyline points="'+pts.join(' ')+'" fill="none" stroke-width="5" stroke-linejoin="round"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===0||i===pts.length-1?8:4)+'" fill="#052c39" stroke-width="3"/>').join('')+'</g>'
 }).join('')
 const guides=angle?runs.filter(r=>visible.has(r.system)).map(r=>{
  const ends=routePoints(r,home)
  return [ends[0],ends.at(-1)].map(pt=>{
   const [x,y]=projected(pt),floor=projected([pt[0],pt[1],0])[1]
   return '<path d="M'+x+' '+y+'V'+floor+'" stroke="'+palette[r.system]+'" stroke-dasharray="5 5" stroke-width="2"/><circle cx="'+x+'" cy="'+floor+'" r="4" fill="#123b48"/>'
  }).join('')
 }).join(''):''
 const matrix=angle?'matrix(.87 .265 .58 -.43 0 230)':'translate(0 176)'
 const floor=plan(home,true,sel,true).replace(/<svg[^>]*>/,'').replace('</svg>','')
 paper.insertAdjacentHTML('beforeend','<div class="netTitle"><h2>Service overlay</h2><span>'+pathsCount()+' of '+runs.length+' routes visible</span>'+gap+control('angle',angle?'Plan view':'Axonometric','rotate')+'</div><svg class="projection" viewBox="-50 -35 1280 650"><g transform="'+matrix+'" opacity=".78">'+floor+'</g>'+guides+paths+'</svg><div class="routeInspector"><div><small>CONNECTIONS</small><h2>Inspect a route</h2></div>'+gap+'<select aria-label="Connection" id="routeList">'+runs.filter(r=>visible.has(r.system)).map(r=>'<option value="'+r.id+'">'+networks[r.system][0]+' · '+r.from+' → '+r.to+'</option>').join('')+'</select>'+control('route','Edit bends','edit','primary')+'</div>')
 function pathsCount(){return runs.filter(r=>visible.has(r.system)).length}
 $('#routeList').disabled=!pathsCount()
 $('[data-ui=route]').disabled=!pathsCount()
}
function mountComparison(paper){
 const w=obj('W1')
 if(!w){comparison=false;mountPlan(paper,$('aside'));notify('Add window W1 to compare its width.');return}
 paper.classList.add('comparison')
 const next=clone(home)
 obj('W1',next).width+=change
 const issue=check(next)
 const card=(h,label)=>'<section class="snapshot"><div class="row"><b>'+label+'</b>'+gap+'<strong>'+fmt(obj('W1',h).width)+'</strong></div>'+plan(h,false,'W1')+'</section>'
 paper.insertAdjacentHTML('beforeend','<div class="pair">'+card(home,'Current design')+card(next,'Proposed design')+'</div>')
 paper.insertAdjacentHTML('afterend','<section class="decision"><small>DESIGN PROPOSAL</small><h1>Widen the living room window</h1><p>Keep the west edge of W1 fixed. Extend the opening toward the entry.</p><h3>Increase width by</h3><div class="choices">'+[20,40,60].map(n=>control('width'+n,fmt(n),'',n===change?'chosen':'soft')).join('')+'</div><h3>Review impact</h3>'+[['window','Exterior elevation','Update the opening and glazing area.'],['walls','Shell reinforcement','Review the wider cut with an engineer.'],['list','Materials','Recalculate trim and finish quantities.']].map(([i,h,t])=>'<div class="effect">'+icon(i)+'<div><b>'+h+'</b><p>'+t+'</p></div></div>').join('')+'<div class="actions">'+(issue?'<p>'+escapeHTML(issue[0])+'</p>':control('accept','Approve change','check','primary'))+control('plan','Cancel preview')+'</div></section>')
}
document.addEventListener('change',e=>{
 if(e.target.dataset.filter){
  const k=e.target.dataset.filter
  if(e.target.checked)visible.add(k);else visible.delete(k)
  render();document.querySelector('[data-filter="'+k+'"]').focus()
 }
})
document.addEventListener('click',e=>{
 const key=e.target.closest('[data-ui]')?.dataset.ui
 if(!key)return
 if(key==='route')return inspectService($('#routeList').value)
 if(key==='browse'){const tree=$('.houseTree');tree.hidden=!tree.hidden;return}
 if(draft!==null)return notify('Apply or discard the DSL draft first.',true)
 if(key==='classes')return openClassEditor()
 if(key==='details'){detailsOpen=true;pane='edit'}
 else if(key==='angle')angle=!angle
 else if(key.startsWith('width'))change=Number(key.slice(5))
 else{
  comparison=key==='compare';overlay=key==='overlay';mode=key==='model'?'model':'plan'
  pane='edit';detailsOpen=false
  if(key==='accept'){
   const h=clone(home)
   obj('W1',h).width+=change
   return commit(h,'W1')
  }
 }
 render()
})
// Service devices and runs are outside the prototype's editable item list.
// Keep the last item for the native form, and resolve service IDs on each render.
let inspected=null
function inspectService(id,bend=null){
 if(draft!==null)return notify('Apply or discard the DSL draft first.',true)
 if(obj(id))sel=id
 inspected={id,bend,house:home.id,mode,overlay,item:sel}
 pane='edit'
 render()
}
function mountInspector(paper,panel){
 const routes=home.runs||[],ports=endpoints(home)
 const byId=id=>ports.find(o=>o.id===id)
 const run=id=>routes.find(r=>r.id===id)
 const drawing=sketch.start||sketch.move||sketch.place
 const service=serviceViews[mode]||projections[mode]||overlay
 if(inspected&&(inspected.house!==home.id||inspected.mode!==mode||inspected.overlay!==overlay||
    inspected.item!==sel||(!byId(inspected.id)&&!run(inspected.id))))inspected=null
 const id=inspected?.id||sel,point=byId(id),route=run(id)
 if(panel&&pane==='edit'&&obj(id)){
  const body=panel.querySelector('.panel')
  const picker=$('#pick')
  picker.after(...body.querySelectorAll('.section,[data-act=apply]'))
  body.querySelector('h2').textContent=titleOf(obj(id))
 }
 const label=o=>escapeHTML(portLabel(o))
 const link=(key,title)=>'<button class="trace" data-inspect="'+key+'">'+title+gap+icon('right')+'</button>'
 const routeName=r=>networks[r.system][0]+' · '+r.id
 const heading=name=>'<div class="row"><h2>'+name+'</h2>'+gap+btn('collapse','close','','','Hide panel')+'</div>'
 const hint=$('.routeHint span')
 if(hint&&!drawing&&draft===null)hint.textContent='Select a letter, bend or line to inspect it. Select an endpoint to start a route.'
 if(overlay){
  for(const el of paper.querySelectorAll('g[data-ui]')){
   const r=run(el.dataset.ui)
   el.dataset.run=r.id
   el.removeAttribute('data-ui')
   const dots=el.querySelectorAll('circle')
   dots[0].dataset.port=r.from
   dots[dots.length-1].dataset.port=r.to
  }
  if(route&&visible.has(route.system))$('#routeList').value=id
 }
 if(service&&!drawing){
  for(const el of paper.querySelectorAll('[data-run]')){
   const r=run(el.dataset.run)
   el.querySelectorAll('circle:not([data-port])').forEach((dot,i)=>{
    dot.dataset.bend=i
    dot.setAttribute('aria-label',routeName(r)+' · Bend '+(i+1))
   })
   if(el.matches('button'))el.querySelector('small').textContent=r.bends.length+(r.bends.length===1?' bend':' bends')+' · Inspect'
  }
  // Increase the hit target without covering nearby endpoints.
  for(const dot of paper.querySelectorAll('.routePlan circle[data-bend]')){
   const hit=dot.cloneNode()
   hit.setAttribute('r',11)
   hit.setAttribute('opacity',0)
   hit.setAttribute('aria-hidden','true')
   hit.removeAttribute('data-bend')
   hit.onclick=e=>{e.stopPropagation();dot.dispatchEvent(new MouseEvent('click'))}
   dot.before(hit)
  }
  for(const el of paper.querySelectorAll('[data-run],[data-port],[data-bend],[data-device],.routePlan [data-id],.projection [data-id]')){
   const key=el.dataset.port||el.dataset.device||el.dataset.id||el.closest('[data-run]').dataset.run
   const bend=el.hasAttribute('data-bend')?Number(el.dataset.bend):null
   if(!el.matches('button')){
    el.setAttribute('role','button')
    el.setAttribute('tabindex','0')
    if(bend===null)el.setAttribute('aria-label',run(key)?routeName(run(key)):portLabel(byId(key)||obj(key)))
    el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.stopPropagation();e.preventDefault();inspectService(key,bend)}}
   }
   if(key===id&&(bend===null||bend===inspected?.bend))el.classList.add('inspected')
   el.onclick=e=>{e.stopPropagation();inspectService(key,bend)}
  }
 }
 if(!panel||pane!=='edit')return
 const body=panel.querySelector('.panel')
 if(route){
  const coords=routePoints(route,home)
  body.innerHTML=heading(routeName(route))+'<small>Draft route · Coordinates in mm</small>'+
   link(route.from,'From '+label(byId(route.from)))+
   link(route.to,'To '+label(byId(route.to)))+
   '<div class="kicker">East / North / Height</div>'+
   coords.map(([x,y,z],i)=>'<button class="trace pointRow '+(i===inspected.bend+1&&inspected.bend!==null?'chosen':'')+'" data-index="'+i+'">'+
    (i===0?'Start':i===coords.length-1?'End':'Bend '+i)+gap+'<code>'+[Math.round(x*10),Math.round(y*10),z].join(' / ')+'</code></button>').join('')+
   '<button class="primary" id="editSelected">Edit route</button><small>Verify ports and heights. Zero can mean unset.</small>'
  $('#editSelected').onclick=()=>editRun(route)
  for(const b of body.querySelectorAll('[data-index]'))b.onclick=()=>{
   const i=Number(b.dataset.index)
   if(i===0||i===coords.length-1)inspectService(i?route.to:route.from)
   else inspectService(id,i-1)
  }
 }else if(point){
  const connections=routes.filter(r=>r.from===id||r.to===id)
  const system=serviceViews[mode]&&(activeNetwork[mode]||serviceViews[mode][0])
  const canStart=system&&networks[system].slice(2).flat().includes(point.kind)&&!drawing
  const card='<div class="links"><div class="kicker">Connections · '+connections.length+'</div>'+
   connections.map(r=>link(r.id,networks[r.system][0]+(r.from===id?' → ':' ← ')+escapeHTML(titleOf(byId(r.from===id?r.to:r.from))))).join('')+
   (canStart?'<button class="primary" id="beginRoute">'+icon('plus')+'Start route · '+networks[system][0]+'</button>':'')+'</div>'
  if(obj(id)){
   $('#pick').insertAdjacentHTML('afterend',card)
  }else{
   body.innerHTML=heading(label(point))+'<div class="note">East '+fmt(point.x)+' · North '+fmt(point.y)+'</div>'+card+'<button id="editSelected" class="soft">Move or remove device</button>'
   $('#editSelected').onclick=()=>editDevice(point)
  }
  if(canStart)$('#beginRoute').onclick=()=>connectPort(point,system)
 }
 for(const b of body.querySelectorAll('[data-inspect]'))b.onclick=()=>inspectService(b.dataset.inspect)
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]')?.dataset.act
 if(action&&/^(inspect-|locate-|focus-|select$|partition$|fixtures$)/.test(action))inspected=null
},true)
document.body.dataset.layout='workbench'
units='mm'
sampleServices()
render()

function openClassEditor(){
 const current=catalogFor(home)
 const source=home.catalogSource??defaultCatalogSource
 const definitions=new Map()
 for(const line of source.split('\n')){
  if(line.startsWith('class '))definitions.set(line.split(/\s+/)[1],line)
 }
 const changed=new Map(),addedMaterials=new Map()
 const materials=new Map(current.materials)
 const selected=definitions.has(obj().kind)?obj().kind:definitions.keys().next().value
 show('Fixture classes',`
  <div class="row">
   <button class="soft" id="newClass">${icon('plus')}New class</button>
   <button class="soft" id="newMaterial">${icon('plus')}New material</button>
   ${gap}<small id="pending" role="status"></small>
  </div>
  <form id="createEntry" hidden></form>
  <div class="classLayout">
   <nav aria-label="Fixture classes">${[...definitions.keys()].sort().map(name=>
    '<button data-class="'+name+'">'+name+gap+'<small>'+home.items.filter(o=>o.kind===name).length+'</small></button>').join('')}</nav>
   <div class="classBody">
    <div class="row"><h2 id="className"></h2>${gap}<small>Defaults for this design</small></div>
    <label>Class definition<textarea id="classSource" rows="4" spellcheck="false"></textarea></label>
    <small>Use whole millimetres. List allowed material IDs with the default first.</small>
    <div id="classValues"></div>
    <details id="materialList"><summary>Available material IDs</summary>
     <div class="classMaterials"></div>
    </details>
    <div id="classImpact" role="status"></div>
    <div class="row">${btn('close','','Cancel','soft')}${gap}<button id="classReset">Revert edits</button><button id="classApply" class="primary">Apply changes</button></div>
   </div>
  </div>`)
 const field=$('#classSource'),apply=$('#classApply'),impact=$('#classImpact')
 const form=$('#createEntry'),nav=modal.querySelector('.classLayout nav')
 let active,candidate,preferredMaterial
 function listMaterials(){
  $('.classMaterials').innerHTML=[...materials].map(([key,name])=>
   '<code>'+key+'</code><span>'+escapeHTML(name)+'</span>').join('')
 }
 function createEntry(isClass){
  form.hidden=false
  form.innerHTML=`
   <label>${isClass?'Class':'Material'} ID<input class="input" name="key" required pattern="[A-Za-z][A-Za-z0-9_]*" placeholder="${isClass?'SideTable':'Walnut'}"></label>
   ${isClass?`<label>Surface material<select name="surface">${[...materials].map(([id,name])=>
    '<option value="'+id+'" '+(id===preferredMaterial?'selected':'')+'>'+escapeHTML(name)+'</option>').join('')}</select></label>
    <div class="classSizes">${['Width','Depth','Height'].map(k=>'<label>'+k+' (mm)<input class="input" name="'+k+'" type="number" min="1" step="1" required></label>').join('')}</div>`:
    '<label>Display name<input name="label" class="input" placeholder="Black walnut" required></label>'}
   <small>Start IDs with a letter. Use letters, numbers and underscores.</small>
   <div class="error" role="alert" hidden></div>
   <div class="row"><button type="button" id="cancelEntry">Cancel</button><button class="primary">Add ${isClass?'class':'material'}</button></div>`
  $('.classLayout').inert=true
  const close=()=>{form.hidden=true;$('.classLayout').inert=false}
  $('#cancelEntry').onclick=close
  form.onsubmit=e=>{
   e.preventDefault()
   const data=new FormData(form),id=data.get('key')
   const error=message=>{
    const el=form.querySelector('[role=alert]')
    el.hidden=false
    el.textContent=message
   }
   if(materials.has(id)||definitions.has(id)||changed.has(id))return error('That ID is already in the catalog.')
   if(isClass){
    if(id in partCatalog||id in assemblies||id in finishes||serviceTypes.includes(id)||
       /^(Room|Node|Run|wall|window|door|P|W|D|H|R|North|South|East|West)$/.test(id))
     return error('This name is reserved for a built-in item.')
    const sizes=['Width','Depth','Height'].map(k=>Number(data.get(k)))
    if(sizes.some(n=>!Number.isSafeInteger(n)||n<1))return error('Use positive whole millimetres.')
    const [w,d,h]=sizes
    changed.set(id,'class '+id+' width='+w+'mm depth='+d+'mm height='+h+'mm material.surface='+data.get('surface'))
    const b=document.createElement('button')
    b.dataset.class=id
    b.innerHTML=id+gap+'<small>0</small>'
    b.onclick=()=>selectClass(id)
    nav.prepend(b)
    nav.scrollTop=0
    close()
    selectClass(id)
   }else{
    const name=data.get('label').trim()
    if(!name)return error('Enter a display name.')
    if([...materials.values(),...Object.values(finishes).flat()].includes(name))return error('Choose a distinct material name.')
    materials.set(id,name)
    addedMaterials.set(id,name)
    preferredMaterial=id
    listMaterials()
    close()
    preview()
   }
  }
  form.elements.key.focus()
 }
 $('#newClass').onclick=()=>createEntry(true)
 $('#newMaterial').onclick=()=>createEntry(false)
 listMaterials()
 function preview(){
  const value=field.value.trim()
  if(value===definitions.get(active))changed.delete(active)
  else changed.set(active,value)
  for(const b of modal.querySelectorAll('[data-class]')){
   b.classList.toggle('modified',changed.has(b.dataset.class))
   b.setAttribute('aria-pressed',String(b.dataset.class===active))
  }
  apply.disabled=true
  const count=changed.size+addedMaterials.size
  $('#classReset').disabled=!count
  $('#pending').textContent=count?count+' pending · Apply to save in this design':''
  $('#classValues').replaceChildren()
  try{
   const lines=source.split('\n')
   for(const [id,name] of addedMaterials)lines.push('material '+id+' '+JSON.stringify(name))
   for(const key of changed.keys())if(!definitions.has(key))lines.push('class '+key)
   candidate=lines.map(line=>{
    if(!line.startsWith('class '))return line
    const key=line.split(/\s+/)[1]
    if(!changed.has(key))return line
    const definition=changed.get(key)
    if(definition.split(/\s+/)[1]!==key||!definition.startsWith('class ')||/[\r\n]/.test(definition))
     throw Error('Keep one class declaration named '+key+'.')
    return definition
   }).join('\n')
   const catalog=readFixtureCatalog(candidate)
   const type=catalog.classes.get(active)
   const dims=['width','depth','height'].map(k=>'<div><small>'+k+'</small><b>'+Math.round(type[k]*10)+' mm</b></div>').join('')
   $('#classValues').innerHTML='<div class="classDims">'+dims+'</div>'+[...type.roles].map(([role,ids])=>
    '<div class="row"><small>'+role+'</small>'+gap+'<b>'+escapeHTML(catalog.materials.get(ids[0]))+'</b></div>').join('')
   const affected=[]
   for(const item of home.items){
    if(!changed.has(item.kind))continue
    const roles=catalog.classes.get(item.kind).roles
    for(const [role,id] of Object.entries(item.materials||{})){
     if(!roles.get(role)?.includes(id))throw Error(item.id+' uses '+id+' for '+role+'. Keep that choice or change the item first.')
    }
    const previous=current.classes.get(item.kind).roles
    if([...new Set([...roles.keys(),...previous.keys()])].some(role=>
     !Object.hasOwn(item.materials||{},role)&&roles.get(role)?.[0]!==previous.get(role)?.[0]))affected.push(item.id)
   }
   impact.className='note'
   impact.textContent=(affected.length?'Material updates for '+affected.join(', ')+'. ':'')+
    'New dimensions apply to future placements. Existing sizes and individual material choices stay in place.'
   if(addedMaterials.size)impact.textContent+=' Use '+preferredMaterial+' in a material role or choose it when creating a class.'
   if(!definitions.has(active))impact.textContent+=' After applying, find '+active+' in Add item → Custom classes.'
   apply.disabled=!count
  }catch(error){
   impact.className='error'
   impact.textContent=error.message
  }
 }
 function selectClass(name){
  active=name
  $('#className').textContent=name
  field.value=changed.get(name)??definitions.get(name)
  preview()
 }
 for(const button of modal.querySelectorAll('[data-class]'))button.onclick=()=>selectClass(button.dataset.class)
 field.oninput=preview
 $('#classReset').onclick=()=>openClassEditor()
 apply.onclick=()=>{
  preview()
  if(apply.disabled)return
  const h=clone(home)
  const revision='Local'+crypto.randomUUID().replaceAll('-','')+'@1'
  h.catalogSource=candidate.replace(/^catalog .+/, 'catalog '+revision)
  modal.close()
  commit(h)
 }
 selectClass(selected)
}

function roomPath(o){
 const path=[]
 while(o.parentRoom){
  o=obj(o.parentRoom)
  path.push(o)
 }
 return path
}
function prepareRoomPicker(){
 const picker=$('#roomHost')
 picker.options[0].text='House'
 picker.value=obj().use?sel:obj().parentRoom||''
 $('.room-add > small').textContent='Place in applies to rooms and furniture. Openings start at house level. Parts use their host’s room.'
}
function changeOwner(id,parentRoom){
 if((obj(id).parentRoom||'')===parentRoom)return
 const h=clone(home)
 if(parentRoom)obj(id,h).parentRoom=parentRoom
 else delete obj(id,h).parentRoom
 pane='edit'
 commit(h,id)
}
function editOwnership(nav,rooms){
 const picker=$('#pick')
 if(picker){
  const label=document.createElement('label')
  label.textContent='Parent room'
  const owner=document.createElement('select')
  owner.id='owner'
  owner.add(new Option('House',''))
  for(const r of rooms){
   if(r.id===sel||roomPath(r).some(t=>t.id===sel))continue
   owner.add(new Option([...roomPath(r).reverse(),r].map(t=>t.use).join(' / ')+' · '+r.id,r.id))
  }
  owner.value=obj().parentRoom||''
  owner.onchange=()=>changeOwner(sel,owner.value)
  label.append(owner)
  picker.after(label)
 }
 let moving
 for(const button of nav.querySelectorAll('[data-act^=locate-]')){
  button.draggable=true
  button.ondragstart=e=>{
   if(draft!==null){e.preventDefault();return}
   moving=button.dataset.act.slice(7)
   e.dataTransfer.setData('text/plain',moving)
  }
  button.ondragend=()=>{moving=null}
 }
 for(const target of nav.querySelectorAll('[data-owner]')){
  target.ondragover=e=>{if(moving){e.preventDefault();target.classList.add('drop')}}
  target.ondragleave=()=>target.classList.remove('drop')
  target.ondrop=e=>{
   if(!moving)return
   e.preventDefault()
   target.classList.remove('drop')
   changeOwner(moving,target.dataset.owner)
   moving=null
  }
 }
}
// The tree and schedule are projections of the live workspace selection.
function materialIndex(){
 const index=new Map()
 for(const item of home.items)for(const name of materialNames(item)){
  if(!index.has(name))index.set(name,[])
  index.get(name).push(item)
 }
 return [...index].sort(([a],[b])=>a.localeCompare(b))
}
function mountDocument(previous){
 if(previous&&(previous.dataset.view!==mode||previous.dataset.house!==home.id))sketch={}
 const rooms=home.items.filter(o=>o.use), items=home.items.filter(o=>!o.use)
 const nav=document.createElement('nav')
 nav.className='houseTree'
 nav.dataset.house=home.id;nav.dataset.view=mode
 nav.setAttribute('aria-label','Housing document')
 const branch=(name,count,content,expanded=true)=>{
  const old=previous?.querySelector('[data-group="'+name+'"]')
  return '<details data-group="'+name+'" '+((old?old.open:expanded)?'open':'')+'><summary>'+name+'<small>'+count+'</small></summary><div>'+content+'</div></details>'
 }
 const leaf=(action,label,hint,active=false)=>'<button data-act="'+escapeHTML(action)+'" '+(active?'aria-current="true"':'')+'><span>'+escapeHTML(label)+'</span><small>'+escapeHTML(hint)+'</small></button>'
 const node=o=>leaf('locate-'+o.id,titleOf(o),o.id,o.id===sel)
 const materials=materialIndex()
 const viewLink=([v,name])=>leaf(v,name,mode===v?'●':'',mode===v)
 const viewGroups=[...new Set(houseViews.map(v=>v[2]).filter(Boolean))]
 const viewTree=houseViews.filter(v=>!v[2]).map(viewLink).join('')+viewGroups.map(group=>{
  const entries=houseViews.filter(v=>v[2]===group)
  return branch(group,entries.length,entries.map(viewLink).join(''),false)
 }).join('')
 function folder(room){
  const children=home.items.filter(o=>o.parentRoom===room.id)
  const old=previous?.querySelector('[data-group="'+room.id+'"]')
  const expanded=old?old.open:room.use==='Living'||room.use==='Kitchen'
  return '<details class="folder" data-group="'+room.id+'" '+(expanded?'open':'')+'><summary data-owner="'+room.id+'">'+
   leaf('locate-'+room.id,room.use,children.length,room.id===sel)+'</summary><div>'+
   children.filter(o=>o.use).map(folder).join('')+children.filter(o=>!o.use).map(node).join('')+'</div></details>'
 }
 const shared=items.filter(o=>!o.parentRoom)
 nav.innerHTML='<div class="kicker">Housing document</div><strong data-owner="" title="Drop here to move to the house">'+escapeHTML(home.name)+'</strong>'+
 branch('Views',houseViews.length,viewTree)+
 
 branch('Materials',materials.length,materials.map(([name,list],i)=>leaf('used-'+i,name,list.length)).join(''),false)+
 branch('Rooms',rooms.length,rooms.filter(o=>!o.parentRoom).map(folder).join(''))+
 branch('House items',shared.length,shared.map(node).join(''),false)
 $('.work').prepend(nav)
 editOwnership(nav,rooms)
 nav.scrollTop=previous?.scrollTop||0
 const selected=nav.querySelector('[data-act^="locate-"][aria-current]')
 if(previous&&selected&&(sel!==previous.dataset.selected||previous.dataset.path!==JSON.stringify(roomPath(obj()).map(t=>t.id)))){
  for(let d=selected.closest('details');d;d=d.parentElement.closest('details'))d.open=true
  if(selected.offsetTop+selected.offsetHeight>nav.scrollTop+nav.clientHeight||selected.offsetTop<nav.scrollTop+145)
   nav.scrollTop=selected.offsetTop-nav.clientHeight/2
 }
 nav.dataset.path=JSON.stringify(roomPath(obj()).map(t=>t.id))
 nav.dataset.selected=sel
 $('header [data-act=export]').insertAdjacentHTML('afterend',btn('handoff','download','Agent B','primary','Review Agent B input'))
 $('header [data-act=export]').className='soft'
 const view=houseViews.find(v=>v[0]===mode)
 if(serviceViews[mode]||projections[mode])renderServices($(".paper"),view)
 else if(view[2])renderStudy($('.paper'),view)
 else if(mode==='schedule'){
  $('.paper').innerHTML='<div class="ledger"><div class="row"><h2>Item schedule</h2>'+gap+btn('add','plus','Add','primary')+'</div><p>Sample materials · Select a row to inspect it.</p>'+
   items.map(o=>'<button data-act="focus-'+o.id+'" '+(o.id===sel?'aria-current="true"':'')+'><b>'+escapeHTML(o.id)+'</b><span>'+escapeHTML(titleOf(o))+'<br><small>'+escapeHTML(roomPath(o).reverse().map(r=>r.use).join(' / ')||'House')+'</small></span><small>'+escapeHTML(materialNames(o).join(', '))+'</small></button>').join('')+'</div>'
  $('.ledger h2').replaceWith(viewPicker())
  $('.ledger [aria-current]')?.scrollIntoView({block:'nearest'})
 }else $('.paper .top .toolbar').replaceWith(viewPicker())
 if(document.body.dataset.layout)mountLayout()
}
function documentAction(action){
 if(action==='select')sketch={}
 if((sketch.start||sketch.place||sketch.move)&&['undo','redo','handoff','save'].includes(action)){
  if(action==='undo'){
   if(sketch.bends?.length)sketch.bends.pop()
   else sketch={}
   render()
   return true
  }
  notify('Finish or cancel the current sketch first.',true)
  return true
 }
 if(houseViews.some(v=>v[0]===action)){
  mode=action;closeUp=false;render();$('.houseTree').scrollTop=0
  const link=$('.houseTree [data-act="'+mode+'"]')
  for(let d=link.closest('details');d;d=d.parentElement.closest('details'))d.open=true
  if(link.offsetTop>$('.houseTree').clientHeight-35)$('.houseTree').scrollTop=link.offsetTop-90
 }else if(action.startsWith('inspect-')){
  sel=action.slice(8);pane='edit';render()
 }else if(action.startsWith('locate-')){
  const id=action.slice(7)
  if(obj(id).use&&['model','schedule'].includes(mode))mode='plan'
  closeUp=false; hand=false; zoom=z3=1; dx=dy=0
  act('focus-'+id)
 }else if(action.startsWith('used-')){
  const [name,list]=materialIndex()[Number(action.slice(5))]
  show(escapeHTML(name),'<p>Sample material used by</p>'+list.map(o=>btn('locate-'+o.id,'box',titleOf(o)+' · '+o.id,'soft')).join(''))
 }else if(action==='handoff'){
  const issue=check(home)
  const invalid=serviceError(home)
  if(invalid)return notify(invalid,true)
  if(issue)return notify(issue[0],true)
  show('Review Agent B input','<h3>'+escapeHTML(home.name)+'</h3><p>Download this revision for a draft floor plan and item schedule. Includes unsaved edits and site notes.</p><p>Dimensions and finishes are examples. Site, framing, products and routes still need review.</p><p>'+(home.devices||[]).length+' service devices · '+(home.runs||[]).length+' draft connections.</p><small>Nothing is sent automatically.</small>'+row(btn('snapshot','download','Download JSON','primary'),'<a href="../../agents/generation/AGENTS.md" target="_blank">Read contract</a>'))
 }else if(action==='snapshot'){
  const input=agentBInput()
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(input,null,2)],{type:'application/json'}))
  a.download='house-'+input.house.revision+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }else return false
 return true
}

// Only normalized design facts cross the handoff boundary. No SVG or UI state.
function agentBInput(){
 const level='L1',mm=n=>Math.round(n*10)
 const rooms=[],items=[],materials=materialIndex().map(([name])=>({id:'mat-'+encodeURIComponent(name),name,grade:null}))
 const walls={South:[[0,0,0],[11800,0,0]],North:[[0,2200,0],[11800,2200,0]],West:[[0,0,0],[0,2200,0]],East:[[11800,0,0],[11800,2200,0]]}
 for(const [id,path] of Object.entries(walls))items.push({id,type:'interiorLimit',level,path,rotationDeg:0})
 for(const o of home.items){
  if(o.use){rooms.push({id:o.id,use:o.use,parentRoom:o.parentRoom,level,at:[mm(o.x),mm(o.y)]});continue}
  const item={id:o.id,type:o.kind,parentRoom:o.parentRoom,level,rotationDeg:0}
  if(o.host)item.host=o.host
  else if(o.kind==='wall')item.path=[[mm(o.x),0,0],[mm(o.x),2200,0]]
  else if(o.wall){
   item.host=o.wall
   item.at=o.wall==='P1'?[mm(part()),mm(o.x)]:[mm(o.x),walls[o.wall][0][1]]
   item.rotationDeg=o.wall==='P1'?90:0
   item.heightAbove=mm(o.sill)
  }else item.at=[mm(o.x),mm(o.y)]
  for(const k of ['width','depth','height'])if(o[k]!=null)item[k]=mm(o[k])
  const roles=[...catalogFor(home).classes.get(o.kind)?.roles.keys()||[]]
  item.materials=Object.fromEntries(materialNames(o).map((name,i)=>[roles[i]||'sample'+(i+1),materials.find(m=>m.name===name).id]))
  items.push(item)
 }
 serviceExport(home,items)
 return {schema:'agent-b/input/1',name:home.name,siteNotes:home.site,requirements:'monterey@'+Monterey.version,
  requested:['floor-plan','item-schedule'],basis:'unverified-example',
  house:{id:home.id,revision:Date.now(),units:'mm',origin:'SW interior, +X east, +Y north, +Z up',levels:{L1:0},
   catalog:catalogFor(home).version,rooms,items,materials,views:houseViews.map(([key])=>{const kind=key==='model'?'cutaway':key;return {id:kind,kind,level}})}}
}

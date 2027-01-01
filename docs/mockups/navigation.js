// Comparison surface. The existing editor owns all design mutations.
;(()=>{
 const choices=[['rooms','Rooms'],['objects','Objects'],['tasks','Tasks']]
 const panel=$('#example')
 let roomID='Room3',itemID='Sink1',editing=false
 const concept=()=>choices.find(([id])=>location.hash==='#'+id)?.[0]||'rooms'
 const rooms=()=>home.items.filter(o=>o.use)
 const members=r=>home.items.filter(o=>o.parentRoom===r.id&&!o.use)
 const esc=escapeHTML
 const control=(key,value,content,active=false)=>'<button data-'+key+'="'+esc(value)+'" aria-pressed="'+active+'">'+content+'</button>'
 function chooseRoom(id){
  roomID=id
  if(!id){itemID=null;return}
  const list=members(obj(id))
  itemID=(list.find(o=>o.kind==='Sink')||list[0])?.id
 }
 function roomTabs(){
  return '<div class="roomTabs">'+rooms().map(o=>control('room',o.id,esc(o.use),o.id===roomID)).join('')+'</div>'
 }
 function top(){
  $('#choices').innerHTML='<b>'+icon('walls')+' Houseform</b><nav aria-label="Compare navigation designs">'+choices.map(([k,name],i)=>'<a href="#'+k+'" '+(k===concept()?'aria-current="page"':'')+'><i>'+String.fromCharCode(65+i)+'</i> '+name+'</a>').join('')+'</nav>'+
   (editing?control('back','yes','← Back to preview'):control('open','plan','Full editor '+icon('arrow')))
 }
 function openDrawing(key,id){
  if(!id||!obj(id))id=roomID||'P1'
  if(draft!==null){notify('Apply or discard your DSL changes first.',true);return}
  editing=true;document.body.dataset.preview='editor';panel.replaceChildren();top()
  pane='edit';sel=id;zoom=1;dx=dy=0;hand=false;closeUp=false
  act(key)
 }
 function diagram(r,detail){
  const box=document.createElement('div')
  box.innerHTML=plan(home,false,detail?itemID:r.id)
  const svg=box.firstChild
  svg.setAttribute('role','group')
  svg.setAttribute('aria-label',detail?'Objects in '+r.use:'Select a room')
  for(const el of [...svg.children]){
   if(el.tagName==='g'&&!el.dataset.id)el.remove()
  }
  let bounds=[r.x-45,220-r.y-30,r.x+45,220-r.y+30]
  for(const el of svg.querySelectorAll('[data-id]')){
   const o=obj(el.dataset.id)
   const mine=o.parentRoom===r.id&&!o.use
   if(o.use||(!detail&&o.depth)||(!detail&&o.host)){el.remove();continue}
   if(detail&&mine){
    const root=rootItem(o)
    if(root.depth){
     bounds=[Math.min(bounds[0],root.x),Math.min(bounds[1],220-root.y-root.depth),Math.max(bounds[2],root.x+root.width),Math.max(bounds[3],220-root.y)]
    }else bounds=[0,0,1180,220]
    el.dataset.item=o.id
    el.setAttribute('aria-label',titleOf(o))
    el.classList.toggle('picked',itemID===o.id)
   }else{
    el.style.opacity=detail?'.17':'.55'
    el.style.pointerEvents='none'
   }
  }
  if(detail){
   const [x,y,right,bottom]=bounds
   svg.setAttribute('viewBox',[x-32,y-35,right-x+64,bottom-y+70].join(' '))
  }else{
   svg.setAttribute('viewBox','-18 -30 1216 280')
   for(const room of rooms()){
    const selected=room.id===r.id
    const x=Math.max(82,Math.min(1098,room.x)), y=Math.max(36,Math.min(184,220-room.y))
    const mark=g(x,y,rect(-76,-27,152,54,selected?ink:'white',selected?ink:'#bad1cd',2,27)+
     circle(-53,0,6,selected?sea:'#8ea9a9','none')+text(8,7,esc(room.use),22,selected?'white':ink,'font-weight="600"'),
     'data-room="'+room.id+'" aria-label="'+esc(room.use)+'"')
    svg.insertAdjacentHTML('beforeend',mark)
   }
  }
  for(const el of svg.querySelectorAll('[data-item],[data-room]')){
   el.setAttribute('tabindex',0);el.setAttribute('role','button')
  }
  return svg.outerHTML
 }
 function overview(r){
  const chain=roomPath(r).reverse().map(o=>esc(o.use)).join(' / ')
  return '<div class="intro"><div><label>01 &nbsp; / &nbsp; HOUSE OVERVIEW</label><h1>'+esc(home.name)+'</h1></div>'+control('open','model',icon('box')+' Cutaway')+'</div>'+
   '<div class="map">'+diagram(r,false)+'</div><div class="roomFooter"><div><label>HOUSE '+(chain?' / '+chain:'')+'</label><h2>'+esc(r.use)+'</h2></div><span>'+members(r).length+' items</span>'+control('go','objects','Step inside '+icon('arrow'))+'</div>'+
   '<p>Choose a room on the plan. Its contents stay tucked away until you step inside.</p>'
 }
 function objects(r,item){
  const list=members(r)
  const index=list.indexOf(item)
  const details=item?'<div class="detail"><label>SELECTED OBJECT</label><h2>'+esc(titleOf(item))+'</h2><p>'+[item.width,item.depth,item.height].filter(Boolean).map(fmt).join(' × ')+'</p><p>'+esc((finishes[item.kind]||[]).join(' · '))+'</p>'+
    control('open','plan','Edit object '+icon('edit'))+(systems(item).length?control('go','tasks','Connections '+icon('arrow')):control('open','schedule','Item schedule'))+'</div>':'<div class="detail">No items in this room yet.</div>'
  return '<div class="intro"><h1>'+esc(r.use)+'</h1>'+roomTabs()+'</div><div class="objectStage"><div class="objectDrawing">'+diagram(r,true)+'</div>'+details+'</div>'+
   '<div class="browse">'+(item?control('shift','-1','← Previous')+'<b>'+(index+1)+' / '+list.length+'</b>'+control('shift','1','Next →'):'')+'</div><p>Select an object in the drawing. Nearby items outside this room are faded.</p>'
 }
 function systems(o){
  return Object.entries(networks).filter(([,data])=>data[2].includes(o.kind)||data[3].includes(o.kind))
 }
 function tasks(r,item){
  const list=members(r).filter(o=>systems(o).length)
  const focus=list.find(o=>o===item)||list[0]
  const links=focus?systems(focus):[]
  const rows=links.map(([key,[name,color]])=>{
   const runs=(home.runs||[]).filter(run=>run.system===key&&(run.from===focus.id||run.to===focus.id))
   return '<div class="taskRow" style="--wire:'+color+'"><div><b>'+name+'</b><span>'+(runs.length?runs.length+' sketched':'No route yet')+'</span></div>'+control('connect',key,runs.length?'Review →':'+ Connect')+'</div>'
  }).join('')
  return '<div class="intro"><h1>Connections</h1>'+roomTabs()+'</div><div class="taskStage"><div><label>'+esc(r.use)+' / SERVICE ITEMS</label><div class="devices">'+list.map(o=>control('device',o.id,esc(titleOf(o)),o===focus)).join('')+'</div></div>'+
   (focus?'<div class="hub">'+icon(focus.kind==='Sink'?'fixture':'box')+'<h2>'+esc(titleOf(focus))+'</h2>'+control('inspect',focus.id,'See in room')+'</div><div class="tasks">'+rows+'</div>':'<h2>No service items in this room.</h2>')+
   '</div><p>Only objects with a modeled connection appear here. Choose a task to open its drawing.</p>'
 }
 function preview(){
  editing=false
  const k=concept()
  document.body.dataset.preview=k
  if(!obj(roomID)?.use)chooseRoom(rooms().find(o=>o.use==='Kitchen')?.id||rooms()[0]?.id)
  const r=obj(roomID)
  top()
  if(!roomID||!r?.use){panel.innerHTML='<h2>Add a room in the full editor to begin.</h2>';return}
  if(!members(r).some(o=>o.id===itemID))chooseRoom(roomID)
  const item=itemID?obj(itemID):null
  panel.innerHTML=k==='rooms'?overview(r):k==='objects'?objects(r,item):tasks(r,item)
  const map=panel.querySelector('.map')
  if(map)map.scrollLeft=map.scrollWidth*r.x/1180-map.clientWidth/2
 }
 function handle(e){
  const el=e.target.closest('button,[role=button]')
  if(!el)return
  const d=el.dataset
  if(d.back){
   if(draft!==null||sketch.start||sketch.move||sketch.place)return notify('Finish or cancel the current edit first.',true)
   return preview()
  }
  if(d.open)return openDrawing(d.open,concept()==='objects'?itemID:roomID)
  if(d.go){location.hash=d.go;return}
  if(d.room)chooseRoom(d.room)
  if(d.item||d.device)itemID=d.item||d.device
  if(d.inspect){itemID=d.inspect;location.hash='objects';return}
  if(d.shift){
   const list=members(obj(roomID))
   itemID=list[(list.findIndex(o=>o.id===itemID)+Number(d.shift)+list.length)%list.length].id
  }
  if(d.connect){
   const key=Object.keys(serviceViews).find(k=>serviceViews[k].includes(d.connect))
   const focus=members(obj(roomID)).find(o=>o.id===itemID&&systems(o).length)||members(obj(roomID)).find(o=>systems(o).length)
   activeNetwork[key]=d.connect;itemID=focus.id
   return openDrawing(key,itemID)
  }
  preview()
 }
 for(const host of [panel,$('#choices')])host.addEventListener('click',handle)
 panel.addEventListener('keydown',e=>{if(e.target.matches('[role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();handle(e)}})
 $('#choices').addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(!link||!editing)return
  e.preventDefault()
  if(draft!==null||sketch.start||sketch.move||sketch.place)return notify('Finish or cancel the current edit first.',true)
  location.hash=link.hash
  preview()
 })
 window.addEventListener('hashchange',()=>{if(!editing)preview()})
 preview()
})()

// One list drives navigation and the saved view inventory. Each study reads the live house.
const houseViews=[
 ['plan','Floor plan'],['model','Cutaway'],['schedule','Item schedule'],
 ['exterior','Exterior','Architecture','South entry side · Openings use their saved offsets. Shell height and cladding are illustrative.'],
 ['elevation','Elevation','Architecture','Facing north · Furniture and fixtures along the north half. Verify mounting heights and clearances.'],
 ['section','Section','Architecture','Select a fixture to cut across its center. The interior height is assumed. Floor and roof assemblies are unknown.'],
 ['structure','Structure','Architecture','Partition and opening spans · Supports, framing and reinforcement need structural design.'],
 ['supply','Water supply','Plumbing','Draft center points. Verify source, ports and sizing.'],
 ['drainage','Drainage','Plumbing','Draft waste and vent runs. Verify slopes, traps and discharge.'],
 ['isometric','Isometric','Plumbing','P01 · Supply and drainage. Edit a run to set heights. Unset heights display at zero.'],
 ['lighting','Lighting & power','Electrical','Draft routes and switch links. Verify loads and protection.'],
 ['single-line','Single line','Electrical','Connectivity preview. Conditional for solar PV. This is not a PV submission drawing.'],
 ['airflow','Airflow','Environment','Draft duct paths. Verify terminal positions, equipment and airflow.'],
 ['air-iso','Air isometric','Environment','M01 · Edit duct heights on each run. Unset heights display at zero.'],
 ['safety','Life safety','Environment','Rooms and potential exits · Verify egress, alarms and clear travel paths.'],
 ['site','Site plan','Site & garden','Local footprint only · Survey, setbacks, orientation and site placement need confirmation.'],
 ['planting','Planting','Site & garden','Indoor plant locations · Outdoor beds, species and site boundaries are unknown.'],
 ['sheet','Sheet layout','Documents','Draft layout · Dimensions are illustrative. Print scale and issue details are unset.']
]
function viewPicker(){
 const picker=document.createElement('select')
 picker.setAttribute('aria-label','Switch drawing')
 picker.className='viewPicker'
 for(const [id,name] of houseViews)picker.add(new Option(name,id))
 picker.value=mode
 picker.onchange=()=>{act(picker.value);picker.value=mode}
 return picker
}
function studyItems(){
 return home.items.filter(o=>{
  switch(mode){
   case 'exterior':return o.wall==='South'
   case 'elevation':return o.wall==='North'||o.depth&&o.y+o.depth/2>=110
   case 'section':return !!o.depth
   case 'structure':return o.kind==='wall'||o.wall
   case 'safety':return o.use||o.kind==='door'||o.kind==='window'
   case 'planting':return o.kind==='Plant'
   case 'site':return o.kind==='door'&&o.wall!=='P1'
   case 'sheet':return o.use
  }
 })
}
function studyGraphic(box,content){
 return '<svg viewBox="'+box+'" aria-label="'+houseViews.find(v=>v[0]===mode)[1]+'">'+content+'</svg>'
}
function markItem(o,art){
 return '<g data-id="'+o.id+'"><title>'+escapeHTML(titleOf(o)+' · '+o.id)+'</title>'+art+'</g>'
}
function verticalStudy(items){
 const outside=mode==='exterior'
 let art=rect(0,0,1180,240,outside?'#d8e8e7':'#fff7e6',ink,5)
 if(outside)for(let x=10;x<1180;x+=18)art+=path('M'+x+' 4v232','#b3cdce',3)
 for(const o of items.sort((a,b)=>Number(!!b.wall)-Number(!!a.wall))){
  const x=o.x,y=240-(o.sill||0)-o.height,w=o.width,h=o.height
  const fill=o.id===sel?sea:o.wall?'#b6e4f3':'#e4c59f'
  let shape=rect(x,y,w,h,fill,ink,3)
  if(o.kind==='window')shape+=path('M'+(x+w/2)+' '+y+'v'+h,ink,3)
  if(o.kind==='door')shape+=circle(x+w-14,y+h/2,5,ink)
  if(o.kind==='Sink')shape+=path('M'+(x+w/2)+' '+y+'v-18q0-12 12-12h6v7',ink,4)
  if(w>42)shape+=text(x+w/2,y+h/2+5,o.id,14)
  art+=markItem(o,shape)
 }
 return studyGraphic('-45 -80 1270 390',art+dims(0,1180,-35)+path('M-22 240H1202',ink,7))
}
function sectionStudy(items){
 const focus=rootItem(obj())
 const at=focus.depth?focus.x+focus.width/2:focus.x
 const x=focus.wall==='P1'?part():at+(focus.wall?focus.width/2:0)
 let art=rect(0,0,220,240,'#fff8e9',ink,6)
 for(const o of items.filter(o=>x>=o.x&&x<=o.x+o.width)){
  art+=markItem(o,rect(o.y,240-o.height,o.depth,o.height,o===focus?sea:'#edd3ae')+text(o.y+o.depth/2,227,o.id,10))
 }
 for(const o of home.items.filter(o=>o.wall&&o.wall!=='P1'&&x>=o.x&&x<=o.x+o.width))
  art+=markItem(o,rect(o.wall==='South'?-4:216,240-o.sill-o.height,8,o.height,'#81cff0'))
 return studyGraphic('-45 -48 310 340',art+text(110,-20,'Cut at '+fmt(x)+' from west',12)+text(110,268,'South   ·   '+fmt(220)+'   ·   North',12))
}
function renderStudy(paper,view){
 const items=studyItems()
 paper.innerHTML='<div class="study"><div class="row">'+gap+btn('add','plus','Add','primary')+'</div><div class="studyArt"></div><div class="facts"></div><div class="kicker">'+view[2]+' · Draft</div><p>'+view[3]+'</p><div class="studyList"></div></div>'
 $('.study .row').prepend(viewPicker())
 const art=$('.studyArt')
 if(mode==='exterior'||mode==='elevation')art.innerHTML=verticalStudy(items)
 else if(mode==='section')art.innerHTML=sectionStudy(items)
 else{
  art.innerHTML=plan()
  const svg=art.querySelector('svg')
  const colors={safety:'#e45e43',planting:'#249759'}
  if(mode==='sheet'){
   art.classList.add('titleSheet')
   art.insertAdjacentHTML('beforeend','<div class="row"><b>A01 · Floor plan</b>'+gap+escapeHTML(home.name)+'</div>')
  }else{
   const shown=new Set(items.map(o=>o.id))
   if(mode==='site'){
    svg.querySelectorAll('[data-id]').forEach(t=>{if(!shown.has(t.dataset.id))t.remove()})
    svg.insertAdjacentHTML('beforeend',rect(10,10,1160,200,'#e4f3ed','none')+text(590,115,'House footprint · parcel unplaced',30))
   }
   for(const target of svg.querySelectorAll('[data-id]')){
    if(!shown.has(target.dataset.id)){target.style.opacity=.16;continue}
    const box=target.getBBox(),color=colors[mode]||ink
    target.insertAdjacentHTML('beforeend',rect(box.x-4,box.y-4,box.width+8,box.height+8,color+'29',target.dataset.id===sel?sea:color,5,5))
   }
   if(mode==='site'){
    $('.facts').innerHTML=Object.entries(home.site||{}).filter(([,v])=>v).map(([k,v])=>'<div>'+escapeHTML(k)+' · '+escapeHTML(v)+'</div>').join('')+btn('site','site','Edit site notes','soft')
   }
  }
 }
 for(const target of art.querySelectorAll('[data-id]'))target.dataset.act='inspect-'+target.dataset.id
 $('.studyList').innerHTML=items.map(o=>btn('inspect-'+o.id,'',escapeHTML(titleOf(o)+' · '+o.id),o.id===sel?'on':'soft')).join('')||'<small>No matching items in this design.</small>'
}

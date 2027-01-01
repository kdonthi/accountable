// Three working layouts, one workspace. The hash only changes presentation.
const layoutTabs=[...document.querySelectorAll('#layouts a')]
const selectedLayout=()=>layoutTabs.find(a=>a.hash===location.hash)?.hash.slice(1)||'canvas'
let inspectorOpen=false
function reflectLayout(){
 document.body.dataset.layout=selectedLayout()
 for(const a of layoutTabs)a.setAttribute('aria-current',a.hash.slice(1)===selectedLayout()?'page':'false')
}
reflectLayout()
window.addEventListener('hashchange',()=>{
 const pending=[...document.querySelectorAll('[data-key]')].map(el=>[el.dataset.key,el.value])
 reflectLayout()
 render()
 for(const [key,value] of pending){
  const input=document.querySelector('[data-key="'+key+'"]')
  if(input)input.value=value
 }
})
function layoutControl(label,handler,symbol=''){
 const el=document.createElement('button')
 el.type='button'
 el.innerHTML=icon(symbol)+escapeHTML(label)
 el.onclick=handler
 return el
}
function selectedCaption(){
 const item=obj()
 return '<div class="caption"><small>'+escapeHTML(roomPath(item).reverse().map(r=>r.use).join(' / ')||home.name)+'</small><strong>'+escapeHTML(titleOf(item))+'</strong></div>'
}
function compactFields(){
 // Move the actual form, keeping a single set of inputs for the existing Apply action.
 const form=document.createElement('div')
 form.className='quickFields'
 const edit=layoutControl('Details',()=>{inspectorOpen=true;act('edit')},'edit')
 if(pane==='edit'&&!inspectorOpen){
  form.append(...document.querySelectorAll('aside .section label'))
  const apply=$('aside [data-act=apply]')
  if(apply){apply.innerHTML=icon('check')+'Apply';form.append(apply)}
 }
 form.append(edit)
 return form
}
function roomStrip(){
 const strip=document.createElement('div')
 strip.className='roomStrip'
 const selected=obj().use?obj():obj(obj().parentRoom||'')
 strip.innerHTML=home.items.filter(o=>o.use).map(o=>btn('locate-'+o.id,'',escapeHTML(o.use),selected===o?'chosen':'')).join('')
 return strip
}
function mountLayout(){
 const layout=document.body.dataset.layout,work=$('.work'),paper=$('.paper')
 const rail=$('.houseTree')
 const canvasView=mode==='plan'||mode==='model'
 const sidePanel=$('aside')
 const showPanel=layout==='studio'||inspectorOpen||pane!=='edit'
 if(sidePanel)sidePanel.hidden=!showPanel
 if(!pane)inspectorOpen=false
 if(sidePanel&&layout!=='studio'&&inspectorOpen&&pane==='edit'){
  const close=$('aside [data-act=collapse]')
  if(close)close.replaceWith(layoutControl('Done',()=>{inspectorOpen=false;render()},'check'))
 }
 const tools=$('.tools')
 if(tools){
  for(const command of ['partition','window','door','fixtures']){
   const tool=tools.querySelector('[data-act="'+command+'"]')
   tool.setAttribute('aria-label',tool.title)
  }
 }
 if(layout!=='drafting'){
  const tree=layoutControl('Browse',()=>{rail.classList.toggle('visible');tree.setAttribute('aria-expanded',rail.classList.contains('visible'))},'list')
  tree.className='browseTree'
  tree.setAttribute('aria-expanded','false')
  $('header .brand').after(tree)
 }
 if(layout==='canvas'){
  if(!showPanel){
   const dock=document.createElement('div')
   dock.className='selectionDock'
   dock.innerHTML=selectedCaption()
   dock.append(compactFields())
   work.append(dock)
  }
  if(canvasView){
   const label=document.createElement('div')
   label.className='canvasRooms'
   label.append(roomStrip())
   $('.top .viewPicker').after(label)
  }
 }else if(layout==='studio'){
  const stage=document.createElement('div')
  stage.className='dual'
  paper.before(stage)
  stage.append(roomStrip(),paper)
  if(mode==='plan'){
   stage.insertAdjacentHTML('beforeend',canvas(true))
   const second=$('.dual .model')
   second.querySelector('.tools').remove()
   second.querySelector('.top').innerHTML='<b>Live cutaway</b>'+gap+'<small>Drag to orbit</small>'+btn('model','box','Expand','soft')
  }
  if(sidePanel&&pane==='edit'){
   const heading=$('aside .panel>.row')
   heading.querySelector('h2').outerHTML=selectedCaption()
   $('#pick').hidden=true
  }
 }else{
  const stage=document.createElement('div')
  stage.className='technical'
  paper.before(stage)
  stage.append(paper)
  const ribbon=document.createElement('div')
  ribbon.className='ribbon'
  ribbon.innerHTML='<span class="tag">'+escapeHTML(sel)+'</span>'+selectedCaption()
  if(!showPanel)ribbon.append(compactFields())
  stage.prepend(ribbon)
  const links=$('.houseTree [data-group=Views]')
  for(const d of links.querySelectorAll('details'))d.open=true
  rail.querySelector('[data-group=Materials]').before(rail.querySelector('[data-group=Rooms]'))
  const foot=document.createElement('div')
  foot.className='readout'
  foot.innerHTML='<span>L1 · '+escapeHTML(houseViews.find(v=>v[0]===mode)[1])+'</span><span>'+home.items.filter(o=>!o.use).length+' objects &nbsp; / &nbsp; '+(home.runs||[]).length+' routes</span><span>Draft · '+(units==='mm'?'mm':'ft / in')+'</span>'
  stage.append(foot)
 }
}

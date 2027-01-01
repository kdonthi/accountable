// Delta DSP-K-9159T-DST Rev H, page 1. Millimetres as printed.
const sheet = 'https://media.deltafaucet.com/SpecSheet/DSP-K-9159T-DST%20Rev%20H.pdf#page=1'
const products = [
  {model:'9159T-DST',name:'Kitchen',height:411,reach:241},
  {model:'9959T-DST',name:'Bar / prep',height:356,reach:165}
]
const defaults = index => ({index,height:products[index].height,reach:products[index].reach,
  finish:'Chrome',head:'Pull-down',handle:'Lever',lines:true,plate:false})
const custom = d => Object.entries(defaults(d.index)).some(([k,v])=>d[k]!==v)
const gap='<span class="grow"></span>'
const action=(id,label,cls='')=>'<button type="button" class="'+cls+'" data-do="'+id+'">'+label+'</button>'
const status=d=>custom(d)?'<span class="status custom">Custom · unverified</span>':'<span class="status">✓ Reference</span>'
const source=d=>'<a target="_blank" rel="noopener noreferrer" href="https://www.deltafaucet.com/kitchen/product/'+products[d.index].model+'.html">Delta product ↗</a>'+gap+'<a target="_blank" rel="noopener noreferrer" href="'+sheet+'">Dimension sheet ↗</a>'
const row=(...args)=>'<div class="line">'+args.join('')+'</div>'

// Draw each elevation from the current dimensions, using an independent SVG paint ID.
let serial=0
function drawing(d,dark=false,mini=false){
 const ink=dark?'#c8e4e7':'#28525e',accent=dark?'#61f0c7':'#07745e'
 const tint={Chrome:['#7195a2','#f9ffff','#91a8b1','#e8f2f5','#486675'],
 'Matte black':['#172329','#46545b','#29373c','#34444a','#142126'],
 Brass:['#996539','#ffedae','#c49a54','#f2d395','#825333']}[d.finish]
 const id='metal'+(++serial),metal='url(#'+id+')'
 const scale=Math.min(115/d.height,122/d.reach)
 const h=d.height*scale,w=d.reach*scale,x=160-w/2,y=147-h
 const radius=Math.min(w/2,h*.34)
 const dim=(x1,y1,x2,y2)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+' M'+(x1-3)+' '+(y1+3)+'l6 -6 M'+(x2-3)+' '+(y2+3)+'l6 -6" stroke="'+ink+'" fill="none" stroke-width=".9"/>'
 const txt=(x,y,v)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="monospace" font-size="11" fill="'+accent+'">'+v+' mm</text>'
 const arc='M0 -9 V'+(-h+4+radius)+' Q0 '+(-h+4)+' '+radius+' '+(-h+4)+' H'+(w-radius)+' Q'+w+' '+(-h+4)+' '+w+' '+(-h+4+radius)
 const base=Math.min(37,h*.37),tip=-h+radius+4,headHeight=Math.min(d.head==='Pull-down'?24:9,h*.24)
 const body='<g transform="translate('+x+' 147)" stroke="#315365" stroke-width=".6" fill="'+metal+'">'+
 [9,7,3].map((size,i)=>'<path d="'+arc+'" stroke="'+tint[[4,2,1][i]]+'" stroke-width="'+size+'" fill="none"/>').join('')+
 '<rect x="-6" y="'+(-base)+'" width="12" height="'+base+'" rx="2"/>'+
 '<rect x="-8" y="-3" width="16" height="3" rx="1"/>'+
 '<rect x="-16" y="'+(-base+2)+'" width="14" height="13" rx="2"/>'+
 (d.handle==='Lever'?'<rect x="-16" y="'+(-base-14)+'" width="3" height="25" rx="1"/>':'<circle cx="-15" cy="'+(-base+8)+'" r="7"/>')+
 '<rect x="'+(w-5)+'" y="'+tip+'" width="10" height="'+headHeight+'" rx="1.6"/>'+
 (d.head==='Pull-down'?'<rect x="'+(w-6)+'" y="'+(tip+4)+'" width="2.5" height="8" rx="1" fill="#36505a"/>':'')+
 '<rect x="'+(w-4)+'" y="'+(tip+headHeight)+'" width="8" height="2" fill="#446670"/>'+
 (d.plate?'<rect x="-31" y="-3" width="62" height="4" rx="1.5"/>':'')+
 (d.lines?'<path d="M-3 1v13m6-13v13" stroke="'+ink+'" stroke-width="2" opacity=".6"/>':'')+'</g>'
 return '<svg class="art" role="img" aria-label="Faucet elevation, height '+d.height+' mm, reach '+d.reach+' mm" viewBox="'+(mini?'83 14 154 154':'0 0 320 170')+'">'+
 '<defs><linearGradient id="'+id+'">'+tint.map((c,i)=>'<stop offset="'+i/4+'" stop-color="'+c+'"/>').join('')+'</linearGradient></defs>'+
 (mini?'':'<path stroke="'+ink+'" opacity=".5" d="M53 147H267 M61 '+y+'H'+(x+w/2)+' M'+x+' 17V'+(y+18)+' M'+(x+w)+' 17V'+(y+18)+'" fill="none" stroke-dasharray="3 3"/>'+
 dim(67,147,67,y)+txt(36,(147+y)/2+4,d.height)+dim(x,19,x+w,19)+txt(160,11,d.reach)+
 '<path d="M85 147h164v4H85z" fill="'+ink+'" opacity=".25"/>')+body+'</svg>'
}
const choices={finish:['Chrome','Matte black','Brass'],head:['Pull-down','Fixed'],handle:['Lever','Knob']}
function settings(d){
 const choice=(k,name)=>'<label class="setting">'+name+'<select name="'+k+'">'+choices[k].map(v=>'<option '+(d[k]===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
 const measure=(k,name)=>'<label>'+name+'<span class="measurement"><input type="number" name="'+k+'" value="'+d[k]+'" min="1" max="999" required><small>mm</small></span></label>'
 const tick=(k,name)=>'<label class="tick"><input type="checkbox" name="'+k+'" '+(d[k]?'checked':'')+'>'+name+'</label>'
 return '<div class="grid">'+measure('height','Overall height')+measure('reach','Spout reach')+'</div>'+
 '<small hidden class="error" role="alert">Use whole millimetres from 1 to 999 for this sketch.</small>'+
 '<div class="settings">'+choice('finish','Finish')+'</div>'+
 '<div class="settings">'+row('<h3>Included parts</h3>',gap,action('reset','Reset','ghost'))+
 choice('head','Spout')+choice('handle','Handle')+
 '<div class="grid" style="margin-top:5px">'+tick('lines','Supply lines')+tick('plate','Deck plate')+'</div></div>'
}
function summary(d){
 const data=[['Reference','Delta '+products[d.index].model],['Height / reach',d.height+' / '+d.reach+' mm'],
 ['Finish',d.finish],['Spout / handle',d.head+' / '+d.handle],['Supply lines',d.lines?'Included':'Omitted'],['Deck plate',d.plate?'Included':'Omitted']]
 return '<div class="summary">'+data.map(([label,value])=>row('<small>'+label+'</small>','<b>'+value+'</b>')).join('')+'</div>'
}
function setup(section){
 const guided=section.id==='guided',panel=section.querySelector('article')
 let current=null,d=defaults(0),step=0
 const $=s=>panel.querySelector(s)
 const reference=()=>'<div class="bar">'+source(d)+'</div>'
 function header(){
  const title=step===3?'Faucet added':current?'Edit faucet':'Add faucet'
  const crumb='<span class="eyebrow">Kitchen sink  /  Sink1</span>'
  if(!guided)return '<header>'+crumb+row('<h2>'+title+'</h2>',gap,'<div class="badge">'+status(d)+'</div>')+'</header><div class="content">'
  return '<header class="hero">'+crumb+row('<h2>'+title+'</h2>',gap,'<div class="badge">'+status(d)+'</div>')+
   '<div class="preview">'+drawing(d,true)+'</div>'+
   (step===3?'':row('<small>0'+(step+1)+' / 03</small>',gap,'<small>'+['Choose','Configure','Review'][step]+'</small>')+'<div class="steps">'+[0,1,2].map(i=>'<span class="'+(i<=step?'active':'')+'"></span>').join('')+'</div>')+'</header><div class="content">'
 }
 function paint(){
  let html=header(),buttons=''
  const save=action('save',current?'Save changes':'Add to sink','primary')
  if(!guided)html+='<div class="figure"><div class="preview">'+drawing(d)+'</div><span class="tiny">Side view</span></div>'
  if(step===3){
   html+='<h3>'+products[d.index].name+' faucet · Faucet1</h3>'+summary(d)+reference()+
   '<p class="info">Attached to Sink1 in this preview. '+(custom(d)?'Confirm a matching product and compatible parts.':'Confirm mounting and clearances for this sink.')+'</p>'
   buttons=action('remove','Remove')+action('edit','Edit faucet','primary')
  }else if(!guided){
   html+='<label class="settings"><h3>Reference model</h3><select class="model-select" name="model">'+products.map((p,i)=>'<option value="'+i+'" '+(i===d.index?'selected':'')+'>Delta Trinsic · '+p.model+' · '+p.name+'</option>').join('')+'</select></label>'+settings(d)+reference()+'<p class="notice"></p>'
   buttons=(current?action('cancel','Cancel'):'')+save
  }else if(step===0){
   html+='<h3>Choose a starting model</h3>'+products.map((p,i)=>
     '<button class="choice" data-do="pick'+i+'" aria-pressed="'+(d.index===i)+'">'+drawing(defaults(i),false,true)+
     '<span><strong>Trinsic · '+p.name+'</strong><small>Delta '+p.model+'</small><small>'+p.height+' mm high · '+p.reach+' mm reach</small></span>'+gap+'<span class="radio"></span></button>').join('')+
     reference()+'<p>Changing models restores that model’s original settings.</p>'
   buttons=(current?action('cancel','Cancel'):'')+action('next','Configure faucet →','primary')
  }else if(step===1){
   html+=row('<h3>Configure</h3>',gap,'<small>Delta '+products[d.index].model+'</small>')+settings(d)+'<p class="notice"></p>'
   buttons=action('back','Back')+action('next','Review →','primary')
  }else{
   html+='<h3>Review your faucet</h3>'+summary(d)+reference()+'<p class="info">'+(custom(d)?'Custom combination. A matching product and fit have not been verified.':'Reference dimensions. Confirm compatibility with the selected sink.')+'</p>'
   buttons=action('back','Back')+save
  }
  panel.innerHTML=html+'</div><footer>'+buttons+'</footer>'
  update()
 }
 function update(){
  const invalid=!!$('input:invalid')
  if($('.error'))$('.error').hidden=!invalid
  const go=$('[data-do=save], [data-do=next]')
  if(go)go.disabled=invalid
  $('.badge').innerHTML=status(d)
  $('.preview').innerHTML=drawing(d,guided)
  if($('.notice'))$('.notice').textContent=custom(d)?'Custom combination. Product availability and fit are unverified.':'Reference dimensions only. Check the fit with your sink.'
 }
 panel.oninput=e=>{
  const t=e.target
  if(t.name==='model'){d=defaults(+t.value);paint();return}
  if(t.validity.valid)d[t.name]=t.type==='checkbox'?t.checked:t.type==='number'?t.valueAsNumber:t.value
  update()
 }
 panel.onclick=e=>{
  const a=e.target.closest('button')?.dataset.do
  if(!a)return
  if(a.startsWith('pick')&&d.index!==+a.slice(-1))d=defaults(+a.slice(-1))
  if(a==='next')step++
  if(a==='back')step--
  if(a==='reset')d=defaults(d.index)
  if(a==='save'){current={...d};step=3}
  if(a==='edit'){d={...current};step=0}
  if(a==='cancel'){d={...current};step=3}
  if(a==='remove'){d=defaults(0);current=null;step=0}
  paint()
 }
 paint()
}
document.querySelectorAll('section').forEach(setup)

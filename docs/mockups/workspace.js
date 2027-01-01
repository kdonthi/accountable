const $=s=>document.querySelector(s), variant=document.body.className, split=variant==='code', twin=variant==='review'
const iconPaths={
 library:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 undo:'M9 5 3 11l6 6 M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6 M21 11H10q-7 0-7 8',
 copy:'M9 9h12v12H9z M15 6V3H3v12h3',download:'M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5',
 close:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 pointer:'M4 3l16 10-7 1-3 7z',hand:'M7 11V5a2 2 0 014 0v6-8a2 2 0 014 0v8-5a2 2 0 014 0v6-2a2 2 0 014 0v5q-2 8-9 7Q8 22 2 12q1-4 5 0',
 door:'M3 20h18M6 20V4h12v16 M14 12h.5',window:'M3 4h18v16H3z M12 4v16M3 12h18',
 walls:'M3 5h18v14H3zM10 5v14M10 12h11',fixture:'M4 11h16v3a5 5 0 01-5 5H9a5 5 0 01-5-5zM7 10V5q3-4 5 0M7 19v2m10-2v2',
 box:'m12 2 10 5.5v10L12 23 2 17.5v-10z M2 7.5 12 13l10-5.5M12 13v10',code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
 fit:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',site:'M12 22S4 14 4 9a8 8 0 0116 0q0 6-8 13M15 9a3 3 0 11-6 0 3 3 0 016 0',
 issue:'M12 3 2 21h20zM12 9v5m0 3v.1',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 menu:'M5 6h14M5 12h14M5 18h14',arrow:'M5 12h14m-6-6 6 6-6 6',save:'M5 3h12l4 4v14H3V3h2m2 0v7h10V3M7 21v-7h10v7',
 list:'M9 6h12M9 12h12M9 18h12M3 5l1 1 2-2M3 11l1 1 2-2M3 17l1 1 2-2',
 edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',rotate:'M3 10a9 9 0 111 7M3 4v6h6',right:'M9 6l6 6-6 6'
}
const icon=n=>n?'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+iconPaths[n]+'"/></svg>':''
const btn=(action,i,label='',cls='',title='')=>'<button data-act="'+action+'" class="'+cls+(!label?' square':'')+'" title="'+(title||label||action)+'" aria-label="'+(title||label||action)+'">'+icon(i)+label+'</button>'
const sep='<i class="sep"></i>',gap='<div class="spacer"></div>',row=(...s)=>'<div class="row">'+s.join('')+'</div>'
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const names=['Drift','Grove','Hollow']
const descriptions=['Queen bed · Galley & breakfast bar','West bath · Dining nook & crosswise bed','Twin beds · Central kitchen & lounge']
const bathWest=h=>h.template==='Grove'&&h.layoutVersion===2
const finishes={
 Faucet:['Brushed steel'],window:['Aluminum frame','Double glazing'],door:['Painted steel','Steel hardware'],wall:['Gypsum board','Steel studs'],
}
for(const [k,entry] of Object.entries(partCatalog))finishes[k]=[entry[1]]
const titleOf=o=>o.use||partCatalog[o.kind]?.[0]||({wall:'Partition',window:'Window',door:'Door',Hob:'Cooktop',Fridge:'Refrigerator',Table:'Table',Sink:'Kitchen sink'}[o.kind]||o.kind)
function furnishing(id,kind,x,top,width,depth,height){
 return {id,kind,x,y:220-top-depth,width,depth,height}
}
const roomTypes=['Kitchen','Bath','Sleep','Living','Dining','Office','Laundry','Storage','Entry']
const groups={
 'Kitchen':['Sink','Faucet','Hob','Fridge','Cabinet'],
 'Bathroom':['Vanity','Toilet','Shower'],
 'Furniture':['Bed','Nightstand','Wardrobe','Sofa','Table','Stool','Rug','Plant'],
 'Openings':['door','window']
}
function materialNames(item){
 const type=catalogFor(home).classes.get(item.kind)
 if(!type)return finishes[item.kind]||[]
 return [...type.roles].map(([role,choices])=>{
  const id=item.materials?.[role]??choices[0]
  if(!choices.includes(id))throw Error('Invalid material for '+item.id+' · '+role)
  return catalogFor(home).materials.get(id)
 })
}
function materialFields(item){
 return Object.entries(item.materials||{}).map(([role,id])=>' material.'+role+'='+id).join('')
}
function materialControls(item){
 const type=catalogFor(home).classes.get(item.kind)
 if(!type)return ''
 return [...type.roles].filter(([,choices])=>choices.length>1).map(([role,choices])=>
  '<label>Material · '+role+'<select data-material="'+role+'"><option value="">Catalog default · '+escapeHTML(catalogFor(home).materials.get(choices[0]))+'</option>'+
  choices.map(id=>'<option value="'+id+'" '+(item.materials?.[role]===id?'selected':'')+'>'+escapeHTML(catalogFor(home).materials.get(id))+'</option>').join('')+'</select></label>').join('')
}
function roomDefaults(i){
 const positions=[
  [[130,108],[474,34],[850,104],[1068,96]],
  [[1080,110],[730,180],[392,114],[112,96]],
  [[125,110],[814,43],[465,135],[1068,96]]
 ][i]||[[130,108],[474,34],[850,104],[1068,96]]
 return ['Sleep','Living','Kitchen','Bath'].map((use,j)=>({id:'Room'+(j+1),kind:'Room',use,x:positions[j][0],y:positions[j][1]}))
}
function nextId(kind){
 let i=1
 while(obj(kind+i))i++
 return kind+i
}
function catalog(){
 const tile=k=>{
  const name=titleOf({kind:k})
  const shape={
   Faucet:'M5 17V8a5 5 0 0110 0v2h-4M2 20h20M17 14h4m-2-2v5',
   Bed:'M2 19V5m0 10h20v4M3 9h6v5M10 15V8h9q3 0 3 3v4',
   Sofa:'M5 10V6h14v4M5 14h14v-4h3v9H2v-9h3z',
   Toilet:'M4 3h5v9H4zM4 12h16q0 6-7 6H8L4 12M8 18v3h6l-1-3',
   Shower:'M4 21V6q1-6 9-2v3m-5 4q5-10 10 0zM9 15v2m4-2v4m4-4v2',
   Table:'M2 8h20v4H2zM5 12v8m14-8v8',
   Hob:'M3 3h18v18H3zM10 9a2 2 0 11-4 0 2 2 0 014 0M18 15a2 2 0 11-4 0 2 2 0 014 0',
   Fridge:'M6 2h12v20H6zM6 10h12M9 6v2m0 5v3',
   Plant:'M6 14h12l-2 7H8zM12 14Q2 13 4 4q9 0 8 10Q11 4 21 3q0 9-9 11'
  }
  if(shape[k])iconPaths[k]=shape[k]
  const key=iconPaths[k]?k:['Sink','Vanity'].includes(k)?'fixture':'box'
  return btn(k==='window'||k==='door'?k:'put-'+k,key,name,'catalog-tile')
 }
 const standard=new Set(Object.values(groups).flat())
 const custom=[...catalogFor(home).classes.keys()].filter(id=>!standard.has(id))
 const spaces=home.items.filter(t=>t.use)
 const options=spaces.map(t=>'<option value="'+t.id+'" '+(sel===t.id?'selected':'')+'>'+t.use+' · '+t.id+'</option>').join('')
 show('Add to plan','<div class="room-add">'+row('<h3>Add a room</h3>',gap,'<small>Use existing walls</small>')+
 '<div class="room-choices"><label>Room use<select id="roomType">'+roomTypes.map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Place in<select id="roomHost"><option value="">Open space</option>'+options+'</select></label>'+btn('addRoom','plus','Add room','primary')+'</div>'+
 '<small>Choose Bath to share its space with a kitchen. Drag the new label to change its location.</small></div>'+
 (custom.length?[['Custom classes',custom],...Object.entries(groups)]:Object.entries(groups)).map(([name,types])=>'<div><h3>'+name+'</h3><div class="catalog-grid">'+types.map(tile).join('')+'</div></div>').join('')+
 '<small>Items start in available space. Drag them or enter exact offsets in Properties.</small>')
}
function addRoom(){
 const h=clone(home),use=$('#roomType').value,host=obj($('#roomHost').value)
 const left=host?host.x<part():!bathWest(h)
 const lo=left?0:part(),hi=left?part():1180
 const x=host?.x??(lo+hi)/2,y=host?.y??110
 const room={id:nextId('Room'),kind:'Room',use,x,y}
 const candidates=[]
 for(let cx=lo+55;cx<=hi-55;cx+=10)for(let cy=20;cy<=200;cy+=10){
  if(!h.items.some(t=>t.use&&Math.abs(t.x-cx)<108&&Math.abs(t.y-cy)<37))
   candidates.push({x:cx,y:cy,d:Math.hypot(cx-x,cy-y)})
 }
 const spot=candidates.sort((a,b)=>a.d-b.d)[0]
 if(!spot)return notify('No label space here. Move another label first.',true)
 if(host&&variant==='outline')room.parentRoom=host.id
 room.x=spot.x;room.y=spot.y;h.items.push(room)
 place(h,room)
 notify(host&&variant==='outline'?use+' added inside '+host.use:host?use+' shares the '+host.use+' space. Review the combined use.':use+' added. Drag its label to reposition.')
}
function place(h,o){
 pane='edit';mode='plan';hand=false;zoom=1;dx=dy=0
 commit(h,o.id)
}
function addPart(kind,room){
 if(kind==='Faucet'){
  const hosts=home.items.filter(o=>['Sink','Vanity'].includes(o.kind)&&!home.items.some(t=>t.host===o.id&&t.kind==='Faucet'))
  if(!hosts.length)return show('Add a faucet','<p>Add a sink or vanity with an available faucet position first.</p>'+btn('put-Sink','fixture','Add sink','primary'))
  return show('Choose a faucet location',hosts.map(o=>btn('mount-'+o.id,'fixture',titleOf(o)+' · '+o.id+' · '+fmt(o.x)+' from west','soft')).join(''))
 }
 const h=clone(home),{width:w,depth:d,height}=catalogFor(home).classes.get(kind)
 const o=furnishing(nextId(kind),kind,0,0,w,d,height)
 const candidates=[]
 const solids=h.items.filter(t=>t.depth&&t.kind!=='Rug')
 const xs=[0,1180-w,part(),part()-w,...solids.flatMap(t=>[t.x+t.width,t.x-w])]
 const ys=[0,220-d,...solids.flatMap(t=>[t.y+t.depth,t.y-d])]
 const bath=groups.Bathroom.includes(kind)
 const targetX=room?room.x:bath?(bathWest(h)?110:1070):(bathWest(h)?700:460)
 for(const x of new Set(xs))for(const y of new Set(ys)){
  if(x<0||x+w>1180||y<0||y+d>220||x<part()&&x+w>part())continue
  if(kind!=='Rug'&&solids.some(t=>x<t.x+t.width&&t.x<x+w&&y<t.y+t.depth&&t.y<y+d))continue
  if(room&&((room.x<part())!==(x+w/2<part())))continue
  const doorway=h.items.some(t=>t.kind==='door'&&t.wall==='South'&&x<t.x+t.width&&x+w>t.x&&y<t.width)
  candidates.push({x,y,score:Math.abs(x+w/2-targetX)+Math.min(y,220-y-d)+(doorway?1500:0)})
 }
 const spot=candidates.sort((a,b)=>a.score-b.score)[0]
 if(!spot)return show('Make room for '+titleOf(o),'<p>'+(room?'In this space, try moving another item. ':'')+'This item needs '+fmt(w)+' × '+fmt(d)+' of free floor. Move or remove an item, then try again.</p>'+btn('close','','Back to plan','primary'))
 if(room?.use&&variant==='outline')o.parentRoom=room.id
 o.x=spot.x;o.y=spot.y;h.items.push(o);place(h,o)
 notify(titleOf(o)+' added. Drag it to adjust placement.')
}

function seed(i=0){
 const west=i===1,p=west?224:956
 const w=(id,wall,x,width)=>({id,kind:'window',wall,x,width,height:100,sill:85})
 const [entry,south,north,light,extra]=[[570,315,90,380,772],[472,662,300,610,978],[610,395,58,720,795]][i]
 const items=[
 {id:'P1',kind:'wall',x:p},
 {id:'D1',kind:'door',wall:'South',x:entry,width:90,height:210,sill:0},
 {id:'D2',kind:'door',wall:'P1',x:16,width:78,height:205,sill:0},
 w('W1','South',south,145),w('W2','North',north,120),w('W3','North',light,120),w('W4','South',extra,110),w('W5','North',west?120:1000,60)]
 const add=(...args)=>items.push(furnishing(...args))
 add('WC1','Toilet',west?142:994,2,44,70,48)
 add('Bath1','Shower',west?0:1090,0,90,90,8)
 add('Vanity1','Vanity',west?0:1117,159,63,61,83)
 const k=[669,240,302][i]
 add('Cab1','Cabinet',k,0,64,61,90)
 add('Sink1','Sink',k+64,0,85,61,90)
 add('Cab2','Cabinet',k+149,0,26,61,90)
 add('Hob1','Hob',k+175,0,62,61,90)
 add('Cold1','Fridge',k+237,0,45,61,135)
 if(i===0){
  add('Bed1','Bed',5,37,203,147,45)
  add('Night1','Nightstand',4,2,36,31,45)
  add('Night2','Nightstand',4,187,36,31,45)
  add('Ward1','Wardrobe',245,0,53,117,150)
  add('Plant1','Plant',309,7,46,46,52)
  add('Plant2','Plant',587,7,46,46,52)
  add('Rug1','Rug',357,10,225,152,1)
  add('Sofa1','Sofa',363,5,204,81,43)
  add('Table1','Table',418,104,95,43,37)
  add('Bar1','Table',677,63,33,88,90)
  add('Seat1','Stool',724,71,32,32,60)
  add('Seat2','Stool',724,116,32,32,60)
 }else if(west){
  add('Bed1','Bed',1025,10,145,200,45)
  add('Ward1','Wardrobe',925,0,58,118,145)
  add('Night1','Nightstand',976,172,40,40,45)
  add('Table1','Table',350,143,65,68,74)
  add('Seat1','Stool',308,160,36,36,45)
  add('Seat2','Stool',424,160,36,36,45)
  add('Sofa1','Sofa',619,133,214,82,43)
  add('Rug1','Rug',596,55,255,160,1)
  add('Table2','Table',665,62,110,48,36)
  add('Plant1','Plant',861,160,46,46,52)
 }else{
  for(let n=0;n<2;n++)add('Bed'+(n+1),'Bed',5,5+n*130,195,80,45)
  add('Night1','Nightstand',4,92,36,36,45)
  add('Ward1','Wardrobe',236,0,48,90,150)
  add('Table1','Table',365,158,118,60,74)
  add('Seat1','Stool',380,108,36,36,45)
  add('Seat2','Stool',433,108,36,36,45)
  add('Rug1','Rug',700,0,235,160,1)
  add('Sofa1','Sofa',723,6,195,76,43)
  add('Table2','Table',765,103,100,42,36)
  add('Plant1','Plant',646,5,46,46,52)
 }
 items.push(...roomDefaults(i))
 if(variant==='outline'){
  for(const o of items){
   if(o.kind==='Room'){if(o.use==='Kitchen')o.parentRoom='Room2';continue}
   if(o.wall||o.kind==='wall')continue
   o.parentRoom=groups.Bathroom.includes(o.kind)?'Room4':groups.Kitchen.includes(o.kind)||o.id==='Bar1'?'Room3':
    ['Bed','Nightstand','Wardrobe'].includes(o.kind)?'Room1':'Room2'
  }
 }
 return {id:crypto.randomUUID(),name:names[i]+' / 01',template:names[i],layoutVersion:2,roomMarkers:true,site:{},items}
}
let closeUp=false
let home=seed(), past=[], future=[],sel='W1',pane=split?'code':twin?'review':'edit', units='ft',mode='plan',hand=false,dirty=true,zoom=1,dx=0,dy=0,yaw=-.34,z3=1,draft=null,conflict=[],timer,drag
const obj=(id=sel,h=home)=>h.items.find(o=>o.id===id),part=(h=home)=>obj('P1',h).x
const clone=structuredClone, round=n=>+n.toFixed(3)
function fmt(cm){
 if(units==='mm')return round(cm*10)+' mm'
 let n=Math.round(cm/2.54*8),f=n%8
 return Math.floor(n/96)+'′ '+Math.floor(n%96/8)+(f?' '+['','⅛','¼','⅜','½','⅝','¾','⅞'][f]:'')+'″'
}
const ink='#073b4c',sea='#06d6a0',line='#628089'
const rect=(x,y,w,h,c='white',s=ink,t=1.7,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+s+'" stroke-width="'+t+'" fill="'+c+'"/>'
const path=(d,s=ink,t=1.6,c='none',extra='')=>'<path d="'+d+'" stroke="'+s+'" stroke-width="'+t+'" fill="'+c+'" '+extra+'/>'
const text=(x,y,t,size=16,c=ink,extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+c+'" '+extra+'>'+t+'</text>'
const circle=(x,y,r,c='white',s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="1.4"/>'
const g=(x,y,s,a='')=>'<g transform="translate('+x+' '+y+')" '+a+'>'+s+'</g>'
function dims(x,w,y){
 return g(x,y,path('M0 -10v20M'+w+' -10v20M0 0h'+w+'M-5 5l10-10M'+(w-5)+' 5l10-10',line,1.4)+text(w/2,-10,fmt(w),19,ink,'font-family="JetBrains Mono,monospace"'))
}
function plant(x,y){
 return g(x,y,circle(0,0,17,'#eef9f4',line)+Array.from({length:7},(_,i)=>'<ellipse rx="6" ry="14" cy="-10" fill="'+(i%2?'#78b59c':'#acd9ba')+'" stroke="#427f67" transform="rotate('+i*51+')"/>').join(''))
}
function piece(o){
 const w=o.width,d=o.depth,wood='#e7cba5'
 const r=(c,rad=3)=>rect(0,0,w,d,c,line,1.6,rad)
 switch(o.kind){
 case 'Bed':{
  let cross=w<d,l=cross?d:w,b=cross?w:d
  let s=rect(0,0,l,b,'white',line,2,6)+rect(54,0,l-54,b,'#d6e4e8',line,1.5,6)+rect(60,0,24,b,'#edf4f6',line,1.3,4)+rect(l-58,0,42,b,'#b2cccf',line,1,2)
  let count=b>100?2:1
  for(let i=0;i<count;i++)s+=rect(4,5+i*b/count,43,b/count-10,'#f6fafb',line,1.2,9)
  return cross?'<g transform="translate('+w+' 0) rotate(90)">'+s+'</g>':s
 }
 case 'Nightstand':return r(wood)+circle(w/2,d/2,10)
 case 'Stool':return circle(w/2,d/2,w/2,'#f4dfba',line)
 case 'Wardrobe':return r('#f2e7d2')+path('M0 0L'+w+' '+d+'M0 '+d+'L'+w+' 0',line,1)
 case 'Plant':return plant(w/2,d/2)
 case 'Rug':return r('#eeeae1',6)+Array.from({length:Math.floor(w/10)-1},(_,i)=>path('M'+(i+1)*10+' 5v'+(d-10),'#e2dbd1',1)).join('')
 case 'Sofa':{
  let seat=(w-28)/2
  let s=r('#b5d7c8',10)+rect(14,18,seat,d-22,'#d7eae0',line,1.3,7)+rect(14+seat,18,seat,d-22,'#d7eae0',line,1.3,7)+rect(14,3,w-28,15,'#cae1d4',line,1,5)+rect(21,24,28,28,'#f6c49e',line,1.3,5)
  return o.y<65?'<g transform="translate(0 '+d+') scale(1 -1)">'+s+'</g>':s
 }
 case 'Table':return r(wood,o.height<45?21:4)+(o.height<45?circle(27,21,9,'white',line):'')
 case 'Hob':return r('#f6f4eb')+rect(6,7,50,45,'#e2e8e7',line,1.4,4)+[18,43].map(x=>[19,40].map(y=>circle(x,y,8,'white',line)).join('')).join('')
 case 'Cabinet':return r('#f6f4eb')
 case 'Fridge':return r('#dbe3e3')+path('M8 49h22',line,2)
 case 'Vanity':return r('white')+rect(8,9,w-16,d-19,'#e3f2f4',line,1.5,8)+circle(w/2,d/2,4)
 case 'Sink':case 'Toilet':case 'Shower':return ''
 default:return r('#c4e9df')
 }
}

function plan(h=home,mini=false,selection=sel,interactive=!mini){
 const p=part(h),west=bathWest(h),bathX=west?0:p,bathW=west?p:1180-p
 let b=rect(0,0,1180,220,'#faf8f2',ink,12)+rect(bathX,0,bathW,220,'#e7f2f3','none')
 for(let i=1;i<11;i++)b+=path('M'+(west?p:0)+' '+20*i+'H'+(west?1180:p),'#eae6dd',1)
 for(let i=1;i<7;i++)b+=path('M'+(bathX+i*bathW/7)+' 0v220M'+bathX+' '+i*32+'h'+bathW,'#d0e3e6',1)
 b+=rect(-6,-6,1192,232,'none',ink,12)
 let labels=''
 if(!mini){
 b+=dims(0,1180,-72)+dims(0,p,298)+dims(p,1180-p,298)+g(-46,220,'<g transform="rotate(-90)">'+dims(0,220,0)+'</g>')
 for(const o of h.items.filter(t=>t.use)){
  const w=o.use.length*10+24,active=o.id===(drag?.id||selection)
  labels+=g(o.x,220-o.y,rect(-w/2,-17,w,32,active?sea:'#ffffffed',active?ink:'none',1.7,6)+text(0,5,o.use,19,ink,'font-weight="600"'),'data-axis="both" data-id="'+o.id+'"')
 }}
 for(const o of [...h.items].sort((a,b)=>Number(b.kind==="Rug")-Number(a.kind==="Rug")||Number(!!a.wall)-Number(!!b.wall))){
 if(o.use||o.host)continue
 let active=!mini&&o.id===(drag?.action==='move'?drag.id:rootItem(obj(selection,h),h)?.id),bad=!mini&&conflict.includes(o.id),c=bad?'#e76438':active?sea:'#c5e9f0',s='',w=o.width
 const pick=!interactive?'':'data-id="'+o.id+'" data-axis="'+(o.depth?'both':o.wall==='P1'?'y':'x')+'"'
 if(o.kind==='wall'){b+=g(p,0,rect(-13,0,26,220,'transparent','none')+rect(-4,0,8,220,bad?'#e76438':active?sea:ink,ink),pick);continue}
 if(o.wall){
 let x=o.x,y=o.wall==='South'?220:0
 s=rect(0,-12,w,24,'white','none')
 if(o.kind==='window')s+=rect(0,-6,w,12,c,ink,2)+path('M0 0h'+w+'M6 -6V6M'+(w-6)+' -6V6')
 else s+='<g transform="scale(1 '+(o.wall==='P1'&&west||o.wall==='North'?1:-1)+')">'+path('M0 0V'+w+'A'+w+' '+w+' 0 0 0 '+w+' 0Z','none',0,'transparent')+rect(0,0,4,w,active?sea:'#dbe6e9',ink,1.5)+path('M0 '+w+' A'+w+' '+w+' 0 0 0 '+w+' 0',line,1.6)+'</g>'
 if(active||bad){
 s+=rect(-2,-11,w+4,22,'none',bad?'#de4515':ink,2.5)+[0,w].map(t=>rect(t-5,-6,11,12,c,ink,2,1)).join('')
 if(o.wall!=='P1')s+=g(w/2,y?35:-34,rect(-24,-15,48,29,c,ink,1.5,7)+text(0,5,o.id,16,ink,'font-weight="700"'))
 }
 b+=o.wall==='P1'?g(p,220-x,'<g transform="rotate(-90)">'+s+'</g>',pick):g(x,y,s,pick)
 }else{
 let d=o.depth
 s=rect(0,0,w,d,'transparent','none')+piece(o)
 if(o.kind==='Shower')s+=rect(0,0,w,d,'#f5fbfc',line)+path('M0 0L'+w+' '+d+' M0 '+d+'L'+w+' 0','#bbd2d7')+circle(w/2,d/2,6,'white',line)
 if(o.kind==='Toilet')s+=rect(3,6,w-6,d-7,'white',ink,1.5,18)+rect(0,0,w,16,'white',ink,1.5,3)+rect(9,19,w-18,d-29,'#edf4f4',line,1,14)
 if(o.kind==='Sink')s+=rect(0,0,w,d,'#fff',ink,1.5,5)+rect(5,6,w-10,d-11,'#dfedf0',line,1,5)+circle(w/2,d/2,4)
 if(active||bad)s+=rect(0,0,w,d,'none',bad?'#ec693f':ink,6,3)+rect(0,0,w,d,'none',c,3,3)
 b+=g(o.x,220-o.y-d,s,pick)
 }}
 for(const o of h.items.filter(t=>t.host&&t.kind==='Faucet')){
  const t=obj(o.host,h)
  if(t)b+=g(t.x+t.width/2,220-t.y-t.depth+6,circle(0,0,7,o.id===selection?sea:'#abc5cc')+path('M0 0v14',ink,4),mini?'':'data-id="'+o.id+'"')
 }
 b+=labels
 return '<svg viewBox="'+(mini?'-20 -20 1220 260':'-92 -122 1338 455')+'" role="img" aria-label="Floor plan of '+h.template+'">'+b+'</svg>'
}
function model(home){
 const root=rootItem(obj(sel,home),home)
 const isolate=closeUp&&root&&!root.use
 const highlightId=obj(sel,home)?.host?sel:root?.id
 const a=Math.cos(yaw),b=Math.sin(yaw),faces=[],bounds=[]
 const project=(x,y,z)=>[(x-590)*a-(y-110)*b,-((x-590)*b+(y-110)*a)*.62-(z-60)*.785]
 const ids=new Map(home.items.map(o=>[o.id,o]))
 function layer(points,x,y,z,id,shape){
  const item=ids.get(id)
  if(isolate&&(!item||rootItem(item,home)!==root)){
    faces.push([-Infinity,''])
    return
  }
  if(isolate)bounds.push(...points)
  const depth=-x*b-y*a+z*.78
  const inside=item?.host&&['SupplyLines','Trap','WaterFilter','Rail','Shelf'].includes(item.kind)
  const selected=item?.host&&id===sel
  const opacity=inside&&!isolate&&!selected?' opacity=".65"':''
  const mark=id?'<g data-id="'+id+'"'+opacity+'><title>'+titleOf(item)+' · '+id+'</title>'+shape+'</g>':shape
  faces.push([depth+(selected?3000:inside?105:0),mark])
 }
 function poly(pts,color,shade=1){
  return '<polygon points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="'+color+'" stroke="#254854" stroke-width="'+(isolate?.52:1)+'" stroke-linejoin="round" style="filter:brightness('+shade+')" />'
 }
 function taper(x,y,z,w,d,h,tw,td,shiftX,shiftY,color,id=''){
  const ring=(u,v,l,t,level)=>[[u,v],[u+l,v],[u+l,v+t],[u,v+t]].map(([i,j])=>project(i,j,level))
  const pts=[...ring(x,y,w,d,z),...ring(x+(w-tw)/2+shiftX,y+(d-td)/2+shiftY,tw,td,z+h)]
  const f=(ix,shade)=>poly(ix.map(i=>pts[i]),id===sel&&ids.get(id)?.host?sea:color,shade)
  let s=f(a>0?[0,1,5,4]:[2,3,7,6],.83)+f(b>0?[3,0,4,7]:[1,2,6,5],.7)+f([4,5,6,7],1)
  layer(pts,x+w/2,y+d/2,z,id,s)
 }
 function box(x,y,z,w,d,h,color,id=''){
  taper(x,y,z,w,d,h,w,d,0,0,color,id)
 }
 function disc(x,y,z,r,color,id){
  const pts=Array.from({length:32},(_,i)=>project(x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16),z))
  layer(pts,x,y,z,id,poly(pts,id===sel&&ids.get(id)?.host?sea:color))
 }
 const p=part(home)
 box(0,0,-17,1180,220,17,'#eee3cc')
 let floor=faces.pop()[1]
 box(bathWest(home)?0:p,0,0,bathWest(home)?p:1180-p,220,1,'#d9edef')
 floor+=faces.pop()[1]
 for(let k=0;k<2;k++){
 let key=k?'North':'South',y=k?220:-9,at=0,high=(k?a:-a)>0?148:28
 for(let o of home.items.filter(t=>t.wall===key).sort((x,y)=>x.x-y.x)){
 box(at,y,0,o.x-at,9,high,'#7d9da4')
 if(o.sill){
 box(o.x,y,0,o.width,9,o.sill,'#91aeb2')
 for(let offset of [0,o.width/2-2,o.width-4])box(o.x+offset,y-1,o.sill,4,10,o.height,'#41626a',o.id)
 box(o.x,y,o.sill+o.height,o.width,9,4,'#49626a',o.id)
 }
 if(o.kind==='window'){
 box(o.x,y,o.sill,o.width,7,o.height,o.id===highlightId?sea:'#b5e5ee',o.id)
 faces.at(-1)[1]=faces.at(-1)[1].replace('<g ','<g opacity="0.65" ')
 }else box(o.x,y,0,o.width,7,5,'#d6bc9a',o.id)
 at=o.x+o.width
 }
 box(at,y,0,1180-at,9,high,'#7d9da4')
 }
 for(let x of [0,1172])box(x,0,0,8,220,115,'#94afb5')
 let door=obj('D2',home)
 box(p,0,0,8,door.x,126,'#b7cace','P1')
 box(p,door.x+door.width,0,8,220-door.x-door.width,126,'#b7cace','P1')
 box(p,door.x,0,8,door.width,5,door.id===highlightId?sea:'#d6bc9a',door.id)
 for(const leaf of home.items.filter(t=>t.kind==='door')){
  if(!childrenOf(leaf.id,home).length&&!(isolate&&root===leaf))continue
  if(leaf.wall==='P1')box(p-2,leaf.x,0,4,leaf.width,leaf.height,'#d6bc9a',leaf.id)
  else box(leaf.x,leaf.wall==='North'?220:0,0,leaf.width,4,leaf.height,'#d6bc9a',leaf.id)
  faces.at(-1)[1]=faces.at(-1)[1].replace('<g ','<g opacity=".38" ')
 }
 const colors={Bed:'#f9fafa',Sofa:'#91c4a8',Rug:'#d7cfb9',Sink:'#e3eced',Hob:'#526770',Fridge:'#b6cbce',Shower:'#c8e3ed',Toilet:'#fff',Plant:'#7baa92'}
 for(let o of home.items.filter(t=>t.depth)){
  const {x,y,width:w,depth:d,id,kind}=o,z=o.height||40
  const color=id===highlightId?sea:colors[kind]||'#e7cba3'
  const has=k=>childrenOf(id,home).some(t=>t.kind===k)
  const lift=kind==='Plant'?(has('Stand')?30:0)+(has('Saucer')?4:0):kind==='Rug'&&has('RugPad')?2:0
  box(x,y,lift,w,d,z,color,id)
  if(kind==='Hob'){
   for(const u of [.25,.75])for(const v of [.25,.75]){
    disc(x+w*u,y+d*v,z+1,w*.17,'#afc6cc',id)
    disc(x+w*u,y+d*v,z+1.3,w*.14,'#213944',id)
   }
  }
  if(kind==='Rug'){
   const rug=faces.pop()[1]
   const pad=childrenOf(id,home).find(t=>t.kind==='RugPad')
   if(pad){
    drawAttachment(pad,o,home,box,taper,disc)
    floor+=faces.pop()[1]
   }
   floor+=rug
   continue
  }
  if(kind==='Bed'){
   const vertical=w<d
   box(vertical?x:x+54,y,z,vertical?w:w-54,vertical?d-54:d,5,id===highlightId?sea:'#bfd4de',id)
   box(x+8,vertical?y+d-46:y+6,z+(has('Mattress')?23:0),vertical?w-16:38,vertical?38:d-12,10,'#fff',id)
  }
  if(kind==='Sofa'){
   box(x,y<65?y:y+d-18,z,w,18,35,color,id)
   for(let n of [x,x+w-18])box(n,y,z,18,d,18,color,id)
  }
  if(kind==='Cabinet'||kind==='Vanity'||kind==='Sink')box(x,y,z,w,d,3,id===highlightId?sea:'#fff',id)
  if(kind==='Sink'||kind==='Vanity')box(x+7,y+7,z+3,w-14,d-14,2,'#b0c8d0',id)
 }
 for(const o of home.items.filter(t=>t.host&&t.kind!=='RugPad')){
  drawAttachment(o,rootItem(o,home),home,box,taper,disc)
 }
 let view='-680 -345 1360 690'
 if(isolate&&bounds.length){
  const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys)
  const w=Math.max(...xs)-left,h=Math.max(...ys)-top
  const pad=Math.max(8,Math.max(w,h)*.11)
  view=[left-pad,top-pad,w+pad*2,h+pad*2].join(' ')
 }
 return '<svg viewBox="'+view+'" style="filter:drop-shadow(0 9px 6px #073b4c21)" aria-label="Roofless cutaway">'+floor+faces.sort((a,b)=>a[0]-b[0]).map(f=>f[1]).join('')+'</svg>'
}
function dsl(h=home){
 return ['home version=1 template='+h.template+'@1 catalog='+catalogFor(h).version,'shell H1 part=HighCube40 lining=InteriorA','','# Interior','wall P1 from=('+part(h)*10+'mm,0mm) to=('+part(h)*10+'mm,2200mm)',...h.items.filter(o=>o.use).map(o=>'room '+o.id+' use='+o.use.toLowerCase()+' at=('+round(o.x*10)+'mm,'+round(o.y*10)+'mm)'),'','# Openings',...h.items.filter(o=>o.wall).map(o=>o.kind+' '+o.id+' wall='+o.wall+' offset='+round(o.x*10)+'mm width='+round(o.width*10)+'mm height='+round(o.height*10)+'mm'+(o.kind==='window'?' sill='+round(o.sill*10)+'mm':' hinge=start swing=left')),'','# Fixtures',...h.items.filter(o=>o.depth).map(o=>'fixture '+o.id+' part='+o.kind+' at=('+round(o.x*10)+'mm,'+round(o.y*10)+'mm) size=('+o.width*10+'mm,'+o.depth*10+'mm)'+materialFields(o)),...h.items.filter(o=>o.host).map(o=>'fitting '+o.id+' part='+o.kind+' host='+o.host),'roof R1 assembly=RoofA'].join('\n')
}
function check(h){
 if(variant==='outline'&&h.runs?.length){
  const error=serviceError(h)
  if(error)return [error]
 }
 let p=part(h),open=h.items.filter(t=>t.wall),fixtures=h.items.filter(t=>t.depth)
 const lo=bathWest(h)?140:916,hi=bathWest(h)?264:1040
 if(p<lo||p>hi)return ['Keep the partition between '+fmt(lo)+' and '+fmt(hi)+' from west.','P1']
 for(let o of open){
 if(o.width<=0||o.height<=0||o.x<0||o.sill<0||o.sill+o.height>240||o.x+o.width>(o.wall==='P1'?220:1180))return [o.id+' falls outside its wall. Check offset, size and sill.',o.id]
 for(let t of open)if(o!==t&&t.wall===o.wall&&o.x<t.x+t.width&&t.x<o.x+o.width&&o.sill<t.sill+t.height&&t.sill<o.sill+o.height)return [o.id+' overlaps '+t.id+'. Move one opening along the '+o.wall+' wall.',o.id,t.id]
 }
 for(const o of h.items){
  if(o.use&&(o.x<=0||o.x>=1180||o.x===p||o.y<=0||o.y>=220))return ['Keep the room marker inside a space.',o.id]
  if(o.host){
   const host=obj(o.host,h)
   if(!host||!assemblies[host.kind]?.[1].includes(o.kind))return [titleOf(o)+' needs a compatible host.',o.id]
   if(childrenOf(host.id,h).filter(t=>t.kind===o.kind).length>1)return [titleOf(host)+' already has this part.',host.id]
  }
 }
 for(const item of h.items){
  const seen=new Set([item.id])
  let current=item
  while(current.parentRoom){
   const parent=obj(current.parentRoom,h)
   if(!parent?.use||seen.has(parent.id))return ['Choose a room outside this branch.',item.id]
   seen.add(parent.id)
   current=parent
  }
 }
 for(let o of fixtures){
 if(o.x<0||o.y<0||o.x+o.width>1180||o.y+o.depth>220||o.x<p&&o.x+o.width>p)return [titleOf(o)+' crosses a wall. Move it inside the room.',o.id,'P1']
 for(let t of fixtures)if(o.kind!=='Rug'&&t.kind!=='Rug'&&o!==t&&o.x<t.x+t.width&&t.x<o.x+o.width&&o.y<t.y+t.depth&&t.y<o.y+o.depth)return [titleOf(o)+' overlaps '+titleOf(t)+'. Move them apart.',o.id,t.id]
 }}
function parse(src){
 let h=clone(home),base=dsl().split('\n'),lines=src.split('\n')
 for(let i=0;i<Math.max(base.length,lines.length);i++){
 let s=lines[i],orig=base[i],msg='Line '+(i+1)+' · Edit opening dimensions, wall offset or fixture position in mm.'
 if(s===orig)continue
 if(!s||!orig)throw Error(msg)
 let o=obj(orig.split(' ')[1],h)
 if(o&&catalogFor(home).classes.has(o.kind)){
  const roles=catalogFor(home).classes.get(o.kind).roles
  const overrides=new Map()
  s=s.replace(/ material\.([A-Za-z]\w*)=([A-Za-z]\w*)(?= |$)/g,(_,role,id)=>{
   if(overrides.has(role)||!roles.get(role)?.includes(id))throw Error('Line '+(i+1)+' · Invalid or repeated material for '+role)
   overrides.set(role,id)
   return ''
  })
  orig=orig.replace(materialFields(o),'')
  if(overrides.size)o.materials=Object.fromEntries(overrides)
  else delete o.materials
 }
 if(!o||orig.replace(/[0-9.]+mm/g,'#')!==s.replace(/[0-9.]+mm/g,'#'))throw Error(msg)
 let n=[...s.matchAll(/([0-9.]+)mm/g)].map(m=>Number(m[1])/10)
 if(n.some(x=>!Number.isFinite(x)||x!==round(x))||n.length!==orig.match(/[0-9.]+mm/g)?.length)throw Error(msg)
 if(o.wall)[o.x,o.width,o.height,o.sill=0]=n
 else if(o.use)[o.x,o.y]=n
 else if(o.depth&&n[2]===o.width&&n[3]===o.depth)[o.x,o.y]=n
 else if(o.id==='P1'&&n[0]===n[2]&&n[1]===0&&n[3]===220)o.x=n[0]
 else throw Error(msg)
 }
 let bad=check(h)
 if(bad)throw Error('Line '+(lines.findIndex((s,i)=>s!==base[i])+1)+' · '+bad[0])
 return h
}
function notify(msg,error=false){
 clearTimeout(timer);let t=$('#toast');t.textContent=msg;t.className=error?'show problem':'show';timer=setTimeout(()=>{t.className='';conflict=[];draw()},3900)
}
function commit(h,id=sel){
 let bad=check(h)
 if(bad){conflict=bad.slice(1);notify(bad[0],true);draw();return}
 if(JSON.stringify(h)!==JSON.stringify(home)){past.push(home);future=[];dirty=true}
 home=h;sel=obj(id)?id:'P1';draft=null;conflict=[];render()
}
function head(){
 return '<header><div class="brand"><svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#06d6a0"/><path d="M6 25V12l10-6 10 6v13h-7V15h-6v10z" fill="#073b4c"/></svg><span>Houseform</span></div>'+sep+btn('library','library','Layouts','','Library')+'<input class="name" aria-label="Design name" value="'+escapeHTML(home.name)+'"><small class="badge saved">'+icon(dirty?'edit':'check')+'<span>'+(dirty?'Unsaved':'Saved locally')+'</span></small>'+gap+'<div class="history" role="group" aria-label="Edit history">'+btn('undo','undo','Undo')+btn('redo','redo','Redo')+'</div>'+sep+btn('units','',units==='mm'?'mm':'ft / in','soft','Switch units')+btn('duplicate','copy','','hide','Duplicate')+btn('save','save','Save','soft')+btn('export','download','Export','primary')+btn('options','menu','','','More options')+'</header>'
}
function canvas(is3=false){
 let v=is3||mode==='model',tools='<div class="tools">'+btn('select','pointer','',!hand?'on':'','Select')+btn('pan','hand','',hand?'on':'','Pan')+sep+btn('partition','walls','','','Edit partition')+btn('window','window','','','Add window')+btn('door','door','','','Add door')+btn('fixtures','fixture','','','Select fixture')+'</div>'
 let top=twin?'<span class="kicker">'+(v?'02 / Cutaway':'01 / Floor plan')+'</span>':row('<div class="toolbar">'+btn('plan','walls','Plan',!v?'on':'')+btn('model','box','3D',v?'on':'')+'</div>')
 let controls='<div class="toolbar">'+(v&&!obj()?.use?btn('isolate','box',closeUp?'Whole home':'Close-up',closeUp?'on':''):'')+btn(v?'3minus':'minus','minus','','','Zoom out')+'<small>'+Math.round((v?z3:zoom)*100)+'%</small>'+btn(v?'3plus':'plus','plus','','','Zoom in')+btn(v?'3fit':'fit',v?'rotate':'fit','','','Reset view')+'</div>'
 return '<section class="'+(is3?'model':'paper')+'"><div class="top">'+top+gap+(twin?(v?'<small>Drag to orbit</small>':'<small class="movehelp">Click for properties · Drag to move</small>'+btn('add','plus','Add','primary')):btn('add','plus','Add','primary')+btn('code','code','DSL',pane==='code'?'on':'floating')+btn('review','list','2 open','warn'))+'</div>'+(twin?'':tools)+'<div class="view" id="'+(v?'orbit':'drawing')+'"></div><div class="base">'+(v?'<small class="scale">Draft · Assumed dimensions</small>':'<div class="scale"></div>')+gap+controls+'</div></section>'
}
function draw(h=home){
 let el=$('#drawing')
 if(el){
 el.innerHTML=plan(h)
 for(const node of el.querySelectorAll('[data-id]')){
  const o=obj(node.dataset.id,h)
  const title=document.createElementNS('http://www.w3.org/2000/svg','title')
  title.textContent=titleOf(o)+' · '+o.id+' · '+(o.host?'Moves with '+o.host:o.depth||o.use?'Drag to move':o.wall==='P1'?'Drag vertically':'Drag horizontally')
  node.prepend(title)
 }
 el.firstChild.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')'
 let bar=$('.paper .scale'),size=units==='mm'?200:152.4
 if(bar)bar.innerHTML=(units==='mm'?'2 m':'5 ft')+'<i style="width:'+Math.min(el.clientWidth/1338,el.clientHeight/455)*size*zoom+'px"></i>'
 }
 if($('#orbit')){$('#orbit').innerHTML=model(h);$('#orbit svg').style.transform='scale('+z3+')'}
}
function rootItem(item,h=home){
 while(item?.host)item=obj(item.host,h)
 return item
}
function childrenOf(id,h=home){
 return h.items.filter(t=>t.host===id)
}
function descendants(id){
 return childrenOf(id).flatMap(t=>[t,...descendants(t.id)])
}
function partPanel(o){
 if(o.use){
  return '<div class="parts"><h3>Suggested objects</h3>'+roomSuggestions[o.use].map(k=>btn('suggest-'+k,'plus','Add '+titleOf({kind:k}).toLowerCase(),'part-add')).join('')+'<small>Place in this space, then drag to adjust.</small></div>'
 }
 const spec=assemblies[o.kind]
 if(!spec)return ''
 const [included,extras,review]=spec
 const children=childrenOf(o.id)
 const rows=extras.map(k=>{
  const part=children.find(t=>t.kind===k),name=partCatalog[k][0]
  if(part)return '<button class="part-link" data-act="focus-'+part.id+'">'+icon('check')+name+gap+'<small>'+part.id+'</small>'+icon('right')+'</button>'
  return btn(k==='Faucet'?'mount-'+o.id:'attach-'+k,'plus','Add '+name.toLowerCase(),'part-add')
 }).join('')
 return '<section class="parts">'+row('<h3>Parts</h3>',gap,'<small>'+children.length+' added</small>')+
 '<div class="included"><b>Included</b> · '+included.join(' · ')+'</div>'+rows+
 '<div class="part-review"><strong>Check</strong> '+review+'</div></section>'
}
function attach(kind,host){
 const h=clone(home),part={id:nextId(kind),kind,host}
 if(obj(host).parentRoom)part.parentRoom=obj(host).parentRoom
 h.items.push(part)
 pane='edit'
 if(!twin)mode='model'
 z3=1
 commit(h,kind==='Faucet'?part.id:host)
}
function removeItem(){
 const parent=obj().host
 const ids=new Set([sel,...descendants(sel).map(t=>t.id)])
 const h=clone(home)
 if(h.runs?.some(r=>ids.has(r.from)||ids.has(r.to)))return notify('Remove connected routes in the housing document first.',true)
 h.items=h.items.filter(t=>!ids.has(t.id))
 for(const t of h.items)if(t.parentRoom===sel)t.parentRoom=obj().parentRoom
 commit(h,parent||'P1')
}
function showMaterials(){
 const all=home.items.filter(o=>!o.use)
 const groups=Map.groupBy(all,o=>JSON.stringify([o.kind,o.width,o.depth,o.height,materialNames(o)]))
 const list=[...groups.values()].map(parts=>{
  const k=parts[0].kind
  const refs=parts.filter(t=>t.host).map(t=>t.id+' → '+t.host)
  return '<div>'+row(titleOf({kind:k}),gap,'<small>'+materialNames(parts[0]).map(escapeHTML).join(', ')+'</small>','× '+parts.length)+(refs.length?'<small>'+refs.join(' · ')+'</small>':'')+'</div>'
 }).join('')
 show('Draft materials',list+'<small>Included parts stay within each assembly. Added parts count separately. Sample quantities exclude reinforcement, finishes and services.</small>')
}

function materialCard(o){
 if(o.use)return '<div class="note"><b>Room use · '+o.use+'</b><p>Drag the label into another space to share it. Walls stay in place.</p></div>'
 const materials=materialNames(o)
 const sizes=o.host?(o.kind==='Faucet'?[21]:[]):o.depth?[o.width,o.depth,o.height]:o.wall?[o.width,o.height]:[220,8]
 const measurement=sizes.length?'<b>'+sizes.filter(Boolean).map(fmt).join(' × ')+'</b><small>'+(o.host?'Height':o.depth?'Width × depth'+(o.height?' × height':''):o.wall?'Width × height':'Length × thickness')+'</small>':''
 return '<div class="finish">'+measurement+'<div class="kicker">Materials</div>'+materials.map(m=>'<div class="row"><i style="background:'+(/oak|wood|timber|birch/i.test(m)?'#dcb688':/glass|glaz/i.test(m)?'#c0e3f1':/steel|aluminum/i.test(m)?'#a0b4bf':/sage/i.test(m)?'#afd0bd':'#fdf8ef')+'"></i>'+escapeHTML(m)+'</div>').join('')+(materials.length?'':'<small>No material assigned</small>')+'</div>'
}
function inspector(){
 let o=obj(),factor=units==='mm'?10:1/2.54
 let field=(label,k)=>'<label>'+label+'<div class="field"><input type="number" step="any" data-key="'+k+'" value="'+round(o[k]*factor)+'"><small>'+(units==='mm'?'mm':'in')+'</small></div></label>'
 let options=home.items.map(t=>'<option '+(t===o?'selected':'')+' value="'+t.id+'">'+titleOf(t)+' · '+t.id+'</option>').join('')
 const head='<div class="panel">'+row('<h2>Properties</h2>',gap,btn('collapse','close','','','Hide panel'))+'<select id="pick" aria-label="Selection">'+options+'</select>'+materialCard(o)
 const attached=descendants(o.id)
 const remove=btn('remove','trash',attached.length?'Remove with '+attached.length+' part'+(attached.length===1?'':'s'):o.use?'Remove room label':o.host?'Remove '+titleOf(o).toLowerCase():'Remove','soft wide')
 if(o.host)return head+btn('focus-'+o.host,'undo','Back to '+titleOf(obj(o.host))+' · '+o.host,'soft')+
  '<p>'+partCatalog[o.kind][2]+'</p>'+partPanel(o)+remove+'<small>Moves with '+o.host+'. Sample part only. Confirm fit before ordering.</small></div>'
 return head+partPanel(o)+'<div class="section"><div class="kicker">Placement</div>'+
 (o.wall?row(icon('walls'),o.wall==='P1'?'Bathroom partition':o.wall+' wall',gap,'<span class="tag">'+o.id+'</span>'):'')+
 field(o.wall?'Offset from '+(o.wall==='P1'?'south':'west'):o.depth||o.use?'West offset':'Distance from west','x')+(o.depth||o.use?field('South offset','y'):'')+materialControls(o)+'</div>'+
 (o.wall?'<div class="section"><div class="kicker">Opening size</div><div class="grid">'+field('Width','width')+field('Height','height')+'</div>'+(o.sill!==undefined&&o.kind==='window'?field('Sill above floor','sill'):'')+'</div>':'')+
 btn('apply','check','Apply changes','primary wide')+
 (o.id!=='P1'&&o.id!=='D2'?remove:'')+
 '<div class="note">'+row(icon('check'),'<b>Fits the plan</b>')+'<p>Assumed dimensions. Structural review is still required.</p></div>'+btn('site','site','Site details','soft wide')+'</div>'
}
function findings(){
 return '<div class="panel">'+row('<h2>Design review</h2>',gap,btn('collapse','close','','','Hide panel'))+
 '<div class="sub">Monterey County · '+(home.site.lot?'Site entered':'No site selected')+'</div>'+
 '<div class="note">'+row('<b>Geometry</b>',gap,'<span class="badge good">'+icon('check')+'3 passed</span>')+'<p>Fixtures, wall boundaries and openings</p></div>'+
 '<div class="kicker">Needs information · 2</div>'+
 [['MC07','Foundation','Add a support plan with anchor positions and a common site datum.'],['MC08','Roof fire rating','Confirm the fire zone, code path and tested roof assembly with a reviewer.']].map(([id,n,m])=>'<details class="alert" '+(twin&&id==='MC07'?'open':'')+'><summary>'+n+'</summary><p>'+id+' · Unresolved</p><p>'+m+'</p>'+btn('site','site','Site details','soft')+'</details>').join('')+
 '<small>These provisional findings allow editing and draft export.</small>'+btn('regs','list','Regulations','soft')+row(btn('materials','box','Materials','soft wide'),btn('steps','','Steps','soft'))+'</div>'
}
function side(){
 let coding=pane==='code'
 return '<aside class="'+(coding?'editor':'')+'"><div class="tabs">'+btn('edit','','Properties',pane==='edit'?'on':'')+btn('code','code','DSL',coding?'on':'')+btn('review','','Review',pane==='review'?'on':'')+'</div>'+
 (coding?row('<span class="kicker">'+home.template+'.home</span>',gap,btn('collapse','close','','','Hide panel'))+'<div class="source"><pre aria-hidden="true"></pre><textarea aria-label="Home design DSL" spellcheck="false"></textarea></div><div id="parse" aria-live="polite"></div>'+row(btn('revert','','Discard','soft'),gap,btn('run','check','Apply draft','primary')):pane==='review'?findings():inspector())+'</aside>'
}
function highlight(){
 let t=$('main textarea'),pre=$('pre')
 pre.innerHTML=t.value.split('\n').map(s=>{
 let v=escapeHTML(s).replace(/^([a-z]+)/,'<b>$1</b>').replace(/([0-9.]+mm)/g,'<em>$1</em>')
 return s.startsWith('#')?'<span>'+v+'</span>':s.split(' ')[1]===sel?'<mark>'+v+'</mark>':v
 }).join('\n')+'\n'
 pre.scrollTop=t.scrollTop
 let out=$('#parse')
 try{parse(t.value);out.innerHTML='<small>'+(draft===null?'In sync · Edit measurements in mm':'Valid draft · Showing last accepted plan')+'</small>'}
 catch(e){out.innerHTML='<div class="error">'+escapeHTML(e.message)+'</div><small>Showing last accepted plan</small>'}
}
function render(){
 if(obj()?.use)closeUp=false
 const previousTree=$('.houseTree')
 $('main').innerHTML=head()+'<div class="work">'+(twin?'<div class="stack">'+canvas()+canvas(true)+'</div>':canvas())+(pane?side():btn('edit','edit','','floating','Open editor'))+'</div>'+
 (split?'<footer>'+icon('check')+' Geometry valid '+gap+'High cube / 40 ft '+sep+' <span class="count">2</span> Unresolved '+sep+' Draft</footer>':'')
 if(variant==='outline')mountDocument(previousTree)
 $('[data-act=undo]').disabled=!past.length&&!(variant==='outline'&&sketch.start)
 $('[data-act=redo]').disabled=!future.length
 $('.name').onchange=e=>{let h=clone(home);h.name=e.target.value.trim()||home.name;commit(h)}
 if($('#pick'))$('#pick').onchange=e=>{sel=e.target.value;render()}
 if($('main textarea')){
 let t=$('main textarea')
 t.value=draft??dsl();highlight()
 t.oninput=()=>{draft=t.value===dsl()?null:t.value;highlight()}
 t.onscroll=()=>$('pre').scrollTop=t.scrollTop
 t.onkeyup=t.onclick=()=>{let id=t.value.split('\n')[t.value.slice(0,t.selectionStart).split('\n').length-1]?.split(' ')[1];if(obj(id)){sel=id;draw();highlight()}}
 let mark=$('mark')
 if(mark)t.scrollTop=Math.max(0,mark.offsetTop-t.clientHeight*.44)
 }
 draw()
}
const modal=$('dialog')
function show(title,html){
 modal.innerHTML=row('<h2>'+title+'</h2>',gap,btn('close','close','','','Close'))+'<section>'+html+'</section>'
 if(!modal.open)modal.showModal()
}
function saved(){try{return JSON.parse(localStorage.getItem('houseform-mockups')||'[]').map(h=>{
 if(!h.roomMarkers){h.items.push(...roomDefaults(names.indexOf(h.template)));h.roomMarkers=true}
 return h
 })}catch{return []}}
function save(){
 let arr=saved().filter(t=>t.id!==home.id)
 home.date=new Date().toLocaleString()
 try{localStorage.setItem('houseform-mockups',JSON.stringify([home,...arr]));dirty=false;render();notify('Saved in this browser');return true}catch{notify('Browser storage unavailable',true)}
}
function library(){
 const card=(h,action)=>'<button class="card" data-act="'+action+'">'+plan(h,true)+escapeHTML(h.name)+'<br><small>'+escapeHTML(h.date||descriptions[names.indexOf(h.template)]||'40 ft · High cube')+'</small></button>'
 show('Design library','<h3>Saved designs</h3>'+(saved().length?'<div class="cards">'+saved().map((h,i)=>card(h,'load'+i)).join('')+'</div>':'<small>Save a design to see it here.</small>')+'<h3>Starting layouts · 40 ft high cube</h3><div class="cards">'+names.map((n,i)=>card(seed(i),'new'+i)).join('')+'</div>')
}
function insert(kind){
 let h=clone(home),prefix=kind==='door'?'D':'W',n=1
 while(obj(prefix+n))n++
 let o={id:prefix+n,kind,wall:'South',x:0,width:90,height:kind==='door'?205:100,sill:kind==='door'?0:85}
 h.items.push(o)
 for(let side of ['South','North']){
 o.wall=side
 for(o.x=35;o.x<=1080;o.x+=10)if(!check(h)){pane='edit';commit(h,o.id);notify('Added '+o.id+' on the '+side+' wall');return}
 }
 notify('No space available on either long wall.',true)
}
function act(a){
 if(a==='close'){modal.close();return}
 if(draft!==null&&!['revert','run','units','fit','plus','minus','3fit','3plus','3minus','plan','model'].includes(a))return notify('Apply or discard the DSL draft first.',true)
 if(a==='library'){library();return}
 if(a.startsWith('new')||a.startsWith('load')){
 if(dirty&&!a.endsWith('!')){show('Save the current design?',row(btn('keep'+a,'save','Save','primary'),btn(a+'!','','Discard','soft'),btn('close','','Cancel','soft')));return}
 home=a.startsWith('new')?seed(parseInt(a.slice(3))):saved()[parseInt(a.slice(4))]
 sel=home.items.find(t=>t.kind==='window')?.id||'P1';dirty=a.startsWith('new');past=[];future=[];dx=dy=0;zoom=z3=1;closeUp=false;modal.close();render();return
 }
 if(a.startsWith('keep')){if(save())act(a.slice(4));return}
 modal.close()
 if(variant==='outline'&&documentAction(a))return
 if(a==='options')return show('Workspace',row(btn('library','library','Library','soft'),btn('site','site','Site','soft'),btn('regs','list','Regulations','soft'))+row(btn('duplicate','copy','Duplicate','soft'),btn('materials','box','Materials','soft'),btn('steps','list','Steps','soft'))+btn('handoff','download','Agent B','soft')+'<small>Local prototype · Sample dimensions and hardcoded checks.</small>')
 if(a==='save')return save()
 if(a==='duplicate'){home={...clone(home),id:crypto.randomUUID(),name:home.name+' copy'};past=[];future=[];dirty=true;save();return}
 if(a==='undo'&&past.length){future.push(home);home=past.pop();dirty=true}
 if(a==='redo'&&future.length){past.push(home);home=future.pop();dirty=true}
 if(!obj())sel='P1'
 if(a==='units')units=units==='mm'?'ft':'mm'
 if(a==='plus'||a==='minus')zoom=Math.min(4,Math.max(.45,zoom*(a==='plus'?1.2:1/1.2)))
 if(a==='3plus'||a==='3minus')z3=Math.min(4,Math.max(.45,z3*(a==='3plus'?1.2:1/1.2)))
 if(a==='fit'){dx=dy=0;zoom=1}
 if(a==='3fit'){yaw=-.34;z3=1;closeUp=false}
 if(a==='isolate'){closeUp=!closeUp;z3=1}
 if(a==='plan'||a==='model')mode=a
 if(a==='select'||a==='pan')hand=a==='pan'
 if(a==='edit'||a==='review'||a==='code')pane=a
 if(a==='collapse')pane=''
 if(a==='partition'){sel='P1';pane='edit'}
 if(a==='fixtures'){sel='Sink1';pane='edit'}
 if(a==='add'){
  catalog()
  if(variant==='outline')prepareRoomPicker()
  return
 }
 if(a==='addRoom')return addRoom()
 if(a.startsWith('put-'))return addPart(a.slice(4),variant==='outline'&&$('#roomHost')?.value?obj($('#roomHost').value):undefined)
 if(a.startsWith('focus-')){sel=a.slice(6);pane='edit';if(obj().host){closeUp=true;z3=1;if(!twin)mode='model'}render();return}
 if(a.startsWith('mount-'))return attach('Faucet',a.slice(6))
 if(a.startsWith('attach-'))return attach(a.slice(7),sel)
 if(a.startsWith('suggest-'))return addPart(a.slice(8),obj())
 if(a==='window'||a==='door')return insert(a)
 if(a==='remove')return removeItem()
 if(a==='apply'){
 let h=clone(home)
 const choices=document.querySelectorAll('[data-material]')
 if(choices.length){
  const item=obj(sel,h)
  const values={...item.materials}
  for(const el of choices){
   if(el.value)values[el.dataset.material]=el.value
   else delete values[el.dataset.material]
  }
  if(Object.keys(values).length)item.materials=values
  else delete item.materials
 }
 for(let el of document.querySelectorAll('[data-key]')){
 if(!el.value||!Number.isFinite(el.valueAsNumber))return notify('Enter a number for each dimension.',true)
 if(el.value!==el.defaultValue)obj(sel,h)[el.dataset.key]=round(el.valueAsNumber*(units==='mm'?.1:2.54))
 }
 return commit(h)
 }
 if(a==='run'){try{return commit(parse($('main textarea').value))}catch(e){notify(e.message,true);return}}
 if(a==='revert')draft=null
 if(a==='site')return show('Site details','<small>Optional · Monterey County. A site record alone cannot resolve the engineering checks.</small>'+['Lot boundaries','Home placement','Zoning','Housing classification'].map((k,i)=>'<label>'+k+'<input class="input" data-site="'+['lot','placement','zoning','use'][i]+'" value="'+escapeHTML(home.site[['lot','placement','zoning','use'][i]]||'')+'"></label>').join('')+row(btn('clear','','Clear','soft'),gap,btn('setsite','check','Apply','primary')))
 if(a==='clear'||a==='setsite'){let h=clone(home);h.site={};if(a==='setsite')modal.querySelectorAll('[data-site]').forEach(t=>h.site[t.dataset.site]=t.value);return commit(h)}
 if(a==='regs')return show('Regulations · Sample preview','<p>Unverified example only. This draft cannot affect the active checks.</p><div class="note">A studio must have a finished width of at least 2.1 m.</div><p>Observed width 2,200 mm · 100 mm above this sample threshold.</p><small>Document import is outside this mockup.</small>')
 if(a==='materials')return showMaterials()
 if(a==='steps')return show('Draft sequence','<p>1. Confirm site conditions, structural details and foundation plan with the design team.</p><p>2. Review '+home.items.filter(o=>o.wall).length+' opening locations and frame details before fabrication.</p><p>3. Coordinate partition P1 and fixture locations against the reviewed drawings.</p><small>For discussion only. Not construction instructions.</small>')
 if(a==='compare'){
 const i=Math.max(0,names.indexOf(home.template))
 return show('Starting layout · '+names[i],'<small>Original template above and its DXF rendered by ezdxf below. For your edits, export the current drawing.</small><div class="compare">'+plan(seed(i),true)+'</div><img style="width:100%" src="'+names[i]+'.svg" alt="CAD rendering of '+names[i]+'">'+row(btn('cad','download','Export current DXF','primary'),gap,btn('library','library','Layouts','soft')))
 }
 if(a==='export')return show('Export design','<p>Draft · Unverified dimensions and two unresolved findings.</p>'+row(btn('cad','walls','CAD drawing (.dxf)','soft'),btn('file','code','Sample DSL','soft'),btn('catalogFile','download','Catalog','soft'),btn('print','download','Print plan & review','primary'))+btn('compare','walls','Compare original plan with CAD rendering','soft')+'<small>DXF exports the floor plan in millimetres with simplified footprints. Use browser print to save a PDF.</small>')
 if(a==='print'){pane='review';mode='plan';zoom=1;dx=dy=0;render();document.querySelectorAll('details').forEach(t=>t.open=true);window.print();return}
 if(a==='catalogFile'){
  const link=document.createElement('a')
  link.download=catalogFor(home).version+'.catalog'
  link.href=URL.createObjectURL(new Blob([home.catalogSource??defaultCatalogSource],{type:'text/plain'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),500)
  return
 }
 if(a==='file'||a==='cad'){let link=document.createElement('a');link.download=home.template+(a==='cad'?'.dxf':'.home');link.href=URL.createObjectURL(new Blob([a==='cad'?cadDrawing(home):dsl()]));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500);return}
 render()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)})
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.closest('input,textarea,select'))return
 if(e.key==='Escape'){drag=null;guide.textContent='';conflict=[];act('select')}
 const key=e.key.toLowerCase()
 if((e.ctrlKey||e.metaKey)&&['z','s'].includes(key)){e.preventDefault();act(key==='s'?'save':e.shiftKey?'redo':'undo')}
})
const guide=document.createElement('div')
guide.id='guide'
document.body.appendChild(guide)
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag)return
 let v=e.target.closest('.view');if(!v)return
 let id=e.target.closest('[data-id]')?.dataset.id
 drag={v,x:e.clientX,y:e.clientY,id,action:v.id==='orbit'?'orbit':hand||!id?'pan':'move',dx,dy,yaw,scale:zoom*Math.min(v.clientWidth/1338,v.clientHeight/455)}
 v.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!drag)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(Math.hypot(x,y)<3&&!drag.moved)return
 drag.moved=true
 if(drag.action==='orbit'){yaw=drag.yaw+x*.009;draw();return}
 if(drag.action==='pan'){dx=x+drag.dx;dy=y+drag.dy;draw();return}
 if(draft!==null)return
 let h=clone(home),o=obj(drag.id,h)
 o.x+=Math.round((o.wall==='P1'?-y:x)/drag.scale)
 if(o.host){guide.textContent='Move '+o.host+' to reposition this faucet.';guide.style.left=e.clientX+'px';guide.style.top=e.clientY+'px';return}
 if(o.depth||o.use)o.y-=Math.round(y/drag.scale)
 const bad=check(h)
 drag.h=h;conflict=bad?.slice(1)||[]
 guide.textContent=bad?bad[0]:titleOf(o)+' · '+fmt(o.x)+(o.depth||o.use?' west / '+fmt(o.y)+' south':' offset')
 guide.className=bad?'bad':''
 guide.style.left=Math.min(e.clientX+15,innerWidth-332)+'px'
 guide.style.top=Math.max(e.clientY-60,8)+'px'
 draw(h)
})
document.addEventListener('pointerup',()=>{
 if(!drag)return
 let d=drag;drag=null;guide.textContent=''
 if(d.h){sel=d.id;pane='edit';if(check(d.h))render();return commit(d.h,d.id)}
 if(d.id&&draft!==null)return notify('Apply or discard the DSL draft before selecting in the plan.',true)
 if(!d.moved&&d.id&&!hand&&draft===null){sel=d.id;if(twin||pane!=='code'||document.body.dataset.concept==='workbench')pane='edit';render()}
})
document.addEventListener('pointercancel',()=>{drag=null;guide.textContent='';conflict=[];draw()})
window.addEventListener('resize',()=>draw())
window.addEventListener('beforeunload',e=>{if(past.length&&dirty||draft!==null){e.preventDefault();e.returnValue=''}})
render()

// ASCII DXF R12. Model coordinates are centimetres, CAD coordinates millimetres.
function cadDrawing(h){
 const data=[]
 const pair=(code,value)=>data.push(code,String(value))
 const coord=(n,x,y)=>{pair(n,round(10*x));pair(n+10,round(10*y));pair(n+20,0)}
 const entity=(type,layer)=>{pair(0,type);pair(8,layer)}
 const segment=(layer,x,y,u,v)=>{entity('LINE',layer);coord(10,x,y);coord(11,u,v)}
 function outline(layer,x,y,w,d){
  segment(layer,x,y,x+w,y);segment(layer,x+w,y,x+w,y+d)
  segment(layer,x+w,y+d,x,y+d);segment(layer,x,y+d,x,y)
 }
 function label(x,y,value,size=12){
  entity('TEXT','NOTES');coord(10,x,y);pair(40,size*10);pair(1,value)
 }
 pair(0,'SECTION');pair(2,'HEADER');pair(9,'$ACADVER');pair(1,'AC1009');pair(0,'ENDSEC')
 pair(0,'SECTION');pair(2,'ENTITIES')
 const p=part(h)
 for(const side of ['North','South','P1']){
  const vertical=side==='P1',base=vertical?p:side==='North'?220:0
  const line=(start,end,offset,layer)=>vertical?segment(layer,base+offset,start,base+offset,end):segment(layer,start,base+offset,end,base+offset)
  let cursor=0
  for(const o of h.items.filter(t=>t.wall===side).sort((a,b)=>a.x-b.x)){
   const x=o.x,r=o.width,end=x+r
   for(const n of [-4,4])line(cursor,x,n,'WALLS')
   if(o.kind==='window'){
    for(const n of [-3,0,3])line(x,end,n,'WINDOWS')
   }else{
    const sign=vertical?(bathWest(h)?1:-1):side==='South'?1:-1
    const [cx,cy]=vertical?[p,x]:[x,base]
    segment('DOORS',cx,cy,cx+(vertical?sign*r:0),cy+(vertical?0:sign*r))
    entity('ARC','DOORS');coord(10,cx,cy);pair(40,round(r*10))
    const start=vertical?(sign===1?0:90):sign===1?0:270
    pair(50,start);pair(51,start+90)
   }
   label(vertical?p+7:x+3,vertical?x+10:base+(base?10:-20),o.id,9)
   cursor=end
  }
  for(const n of [-4,4])line(cursor,vertical?220:1180,n,'WALLS')
 }
 for(const x of [-4,0,1180,1184])segment('WALLS',x,-4,x,224)
 for(const o of h.items.filter(t=>t.depth)){
  outline('FURNITURE',o.x,o.y,o.width,o.depth)
  label(o.x+3,o.y+o.depth/2-3,o.id,Math.min(9,(o.width-7)/o.id.length))
 }
 for(const o of h.items.filter(t=>t.use))label(o.x-o.use.length*4,o.y,o.use,10)
 for(const o of h.items.filter(t=>t.host&&t.kind==='Faucet')){
  const t=obj(o.host,h)
  if(t)label(t.x+4,t.y+t.depth-10,o.id,6)
 }
 for(const y of [260,-53])segment('DIMS',0,y,1180,y)
 for(const x of [0,p,1180])segment('DIMS',x,-61,x,-43)
 for(const x of [0,1180])segment('DIMS',x,252,x,268)
 label(540,269,'11800 mm');label(p/2-25,-48,String(round(p*10)));label(p+(1180-p)/2-25,-48,String(round((1180-p)*10)))
 label(0,310,'HOUSEFORM   /   '+h.template.toUpperCase()+'   /   DRAFT FLOOR PLAN',17)
 label(0,-90,'CLEAR SHELL 11800 x 2200 mm    |    FOOTPRINTS ONLY    |    ASSUMED DIMENSIONS - FOR REVIEW ONLY',10)
 pair(0,'ENDSEC');pair(0,'EOF')
 return data.join('\r\n')+'\r\n'
}

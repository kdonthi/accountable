// Input and generator intentionally have no access to the evaluation records.
const listing = 'https://www.redfin.com/CA/Monterey/805-Filmore-St-93940/home/14962040'
const baseline = Object.freeze({
  address:'805 Filmore St', built:1956, bedrooms:2, baths:1.5, stories:1,
  area:1210, lot:4792, garage:'Detached', fireplace:'Living', patio:'Kitchen',
  // Feet, front at bottom. Dimensions and spatial choices below are hypotheses.
  width:30.25, lotWidth:50, front:17, left:9, garageSide:'Right',
  bedroomSide:'Left', entry:0.48, roofRise:2, wallHeight:9
})
function predict(m) {
  return {
    bedrooms:m.bedrooms, baths:m.baths, stories:m.stories, area:m.area, lot:m.lot,
    garage:m.garage,fireplace:m.fireplace,patio:m.patio,
    width:m.width,depth:m.area/m.width,front:m.front,garageSide:m.garageSide,
    bedroomSide:m.bedroomSide,entry:m.entry<1/3?'Left':m.entry>2/3?'Right':'Center',
    shape:'Rectangle', garageZone:'Rear', kitchenZone:'Rear', livingZone:'Front',
    roof:m.roofRise?'Gable':'Flat'
  }
}
function renderSheet(m,view) {
  const p=predict(m),w=m.width,d=p.depth,ink='#103c4b',light='#547681'
  const rect=(x,y,a,b,fill='white',stroke=ink,t=1.7)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${fill}" stroke="${stroke}" stroke-width="${t}"/>`
  const line=(path,c=ink,t=1.5,dash='')=>`<path d="${path}" stroke="${c}" stroke-width="${t}" stroke-dasharray="${dash}" fill="none"/>`
  const label=(x,y,v,size=14,c=ink,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial,sans-serif" font-size="${size}" fill="${c}">${v}</text>`
  const feet=n=>Number(n.toFixed(2))+'′'
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const dim=(x,y,a,b)=>line(`M${x} ${y-6}v12m0 -6h${a}m0 -6v12`,light,1)+label(x+a/2,y-8,b,13)
  let drawing='',notes=[]
  if(view===0){
    const a=m.lotWidth*5,b=m.lot/m.lotWidth*5,x=(600-a)/2,y=52,g=m.garageSide==='Right'?a-75:15
    const hx=m.left*5,hy=b-(d+m.front)*5
    drawing=`<g transform="translate(${x} ${y})">`+rect(0,0,a,b,'#f1f6ed')+dim(0,-14,a,feet(m.lotWidth))+
      rect(g,15,60,100,'#f5d3ad')+label(g+30,70,'Garage',12)+rect(hx,hy,w*5,d*5,'#bde8dc',ink,3)+label(hx+w*2.5,hy+d*2.5,'House')+
      line(`M${hx+w*2.5} ${b}v-${m.front*5}`,light,1.5,'5 3')+label(hx+w*2.5+27,b-m.front*2.5,feet(m.front))+
      label(a+40,b/2,feet(b/5))+label(a/2,b+24,'FILMORE ST',13)+label(a/2,-34,'REAR',11,light)+'</g>'
    notes=['Lot · '+m.lot+' ft²','Front · '+feet(m.front),'Left · '+feet(m.left),'Garage · 12′ × 20′','North unknown','No survey']
  } else if(view===1){
    const W=w*11,H=d*11,x=(600-W)/2,y=80,B=W*.395,h=H*.345
    const flip=m.bedroomSide==='Right',A=flip?W-B:0,C=flip?0:B+39,L=W-B-39
    const room=(x,y,a,b,title,color)=>rect(x,y,a,b,color,ink,2.4)+label(x+a/2,y+b/2+5,title,14)
    const bed=(x,y)=>rect(x,y,69,75,'#d2e6df',light,1)+rect(x+4,y+4,61,17,'white',light,1)
    const e=m.entry*W
    drawing=`<g transform="translate(${x} ${y})">`+dim(0,-21,W,feet(w))+
      rect(0,0,W,H,'#fffdf5',ink,5)+room(A,0,B,h,'Bedroom 2','#eef9f4')+room(A,H-h,B,h,'Bedroom 1','#eef9f4')+
      room(A,h,B,H-2*h,'Bath','#dff2fa')+room(C,0,L,H*.32,'Kitchen','#fce8d1')+
      label(C+L/2,H*.43,'Dining')+label(C+L/2,H*.75,'Living')+
      rect(C+10,9,L-20,22,'#e5bf99',ink,1)+rect(C+L/2-13,12,26,15,'white')+
      rect(C+L/2-32,H*.47,64,30,'#edd5af',light,1)+rect(C+L/2-44,H*.81,88,30,'#b1d5cd',light,1)+
      rect(flip?0:W-10,H*.64,10,45,'#c47859')+
      rect(A+10,h+10,B-20,29,'white',light,1)+
      (m.baths===1.5?room(A,H-h-46,B,46,'½ bath','#dff2fa'):'')+
      line([h-43,H-h+12,h+45,...(m.baths===1.5?[H-h-38]:[])].map(v=>'M'+(flip?A:B)+' '+v+'v28').join('')+'M'+(C+L/2-17)+' '+(H*.32)+'h34','#fffdf5',5)+
      rect(e-17,H-4,34,9,'white','none')+line(`M${e-17} ${H}v-34a34 34 0 0 1 34 34`)+
      label(e,H+27,'Entry',13)+label(W+43,H/2,feet(d))+
      [A+B/2,C+L/2].map(v=>rect(v-24,H-3,48,6,'#b7e5fb',ink,1)).join('')+
      label(C+L/2,-4,'Patio',12)+line('M-12 0V'+H,light,1)+'</g>'
    notes=['Living · '+m.area+' ft²','2 bedrooms',m.baths+' baths','Street at bottom','1 story','Walls schematic']
  } else {
    const W=w*15,x=(600-W)/2,H=m.wallHeight*15,r=m.roofRise*15,y=395-H,e=m.entry*W
    drawing=`<g transform="translate(${x} ${y})">`+rect(0,0,W,H,'#fae7d2')+
      repeat(Math.floor(H/10),i=>line('M0 '+(i*10)+'h'+W,'#ddbfa3',1))+
      `<path d="M-12 0L${W/2} ${-r}L${W+12} 0Z" fill="#f5d8b1" stroke="${ink}" stroke-width="6"/>`+
      [.1975,.8025].map(v=>rect(W*v-32,H-103,64,65,'#bddfe7',ink,4)+line('M'+(W*v)+' '+(H-103)+'v65')).join('')+
      rect(e-22,H-103,44,103,'#327e70',ink,3)+rect(e+8,H-56,6,6,'#ffbf41')+
      line('M-25 '+H+'h'+(W+50),ink,3)+dim(0,H+48,W,feet(w))+'</g>'
    notes=['Wall · '+feet(m.wallHeight),'Rise · '+feet(m.roofRise),'Entry · '+p.entry,'Tar & gravel','Grade unknown','Openings assumed']
  }
  const title=['Site study','Floor plan','Street elevation'][view]
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}" viewBox="0 0 810 610">`+
    rect(1,1,808,608,'white',ink,2)+drawing+line('M600 1V609M600 122H809M600 485H809')+
    label(704,48,'805 FILMORE',20)+label(704,78,'MONTEREY · CA',13,light)+label(704,160,title,18)+
    notes.map((v,i)=>label(704,205+i*33,v)).join('')+label(704,435,'ESTIMATED',14,'#a44524')+
    label(704,461,'Do not scale',13)+label(704,540,['C101','A101','A102'][view],29)+label(704,578,'Research only',13)+'</svg>'
}
if(typeof module!=='undefined')module.exports={baseline,predict,renderSheet}

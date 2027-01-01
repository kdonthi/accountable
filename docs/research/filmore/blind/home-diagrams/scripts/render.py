"""Render the Case B rectangular study. Usage: render.py model.json outdir"""
import json, sys, textwrap, math
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

m=json.loads(Path(sys.argv[1]).read_text())
out=Path(sys.argv[2])
out.mkdir(exist_ok=True,parents=True)
f=m['facts']
r=m['rooms']
roof=m['roof']
_,_,w,d=m['parcel']
X,Y,W,D=m['home']
G,H,GW,GD=m['garage']
doors=m['doors']
windows=m['windows']
entry=doors[0]
def center(a):
    x,y,u,v=a
    return x+u/2,y+v/2
def side(a,b):
    return 'Left' if center(a)[0]<b/2 else 'Right'
def zone(a,b):
    return 'Front' if center(a)[1]<b/2 else 'Rear'
beds=[a for k,a in r.items() if k.startswith('Bed')]
sides={side(a,W) for a in beds}
p={k:f[k] for k in ('bedrooms','stories','area','lot','garage','fireplace','patio')}
p.update(baths=m['decisions']['baths'],width=W,depth=D,front=Y,garageSide=side(m['garage'],w),
         bedroomSide=next(iter(sides)) if len(sides)==1 else 'Mixed',
         entry=['Left','Center','Right'][int(3*(entry[2]+entry[3]/2)/W)],shape='Rectangle',
         garageZone=zone(m['garage'],d),kitchenZone=zone(r['Kitchen'],D),
         livingZone=zone(r['Living'],D),roof=roof['type'])
pred=dict(id=m['id'],units=m['units'],expected=p,assumptions=m['assumptions'])
def inside(a,b):
    x,y,u,v=a
    i,j,k,l=b
    return u>0 and v>0 and i<=x and j<=y and x+u<=i+k+1e-7 and y+v<=j+l+1e-7
def check(rects,b):
    for n,a in enumerate(rects):
        assert inside(a,b)
        x,y,u,v=a
        for i,j,k,l in rects[:n]:
            assert x+u<=i or i+k<=x or y+v<=j or j+l<=y
check(list(r.values()),[0,0,W,D])
assert len(beds)==p['bedrooms'] and math.isclose(W*D,p['area']) and math.isclose(w*d,p['lot'])
assert math.isclose(sum(u*v for x,y,u,v in r.values()),W*D)
def placed(k):
    x,y,u,v=m[k]
    return X+x,Y+y,u,v
check([m['home'],m['garage'],placed('porch'),placed('patio'),m['drive']],m['parcel'])
assert all(any(inside(a,b) for b in r.values()) for a in m['fixtures'].values())
regions={**r,'Patio':m['patio'],'Porch':m['porch']}
def touches(a,o):
    x,y,u,v=a
    axis,c,t,l,_,_=o
    if axis=='y': x,y,u,v=y,x,v,u
    return (c==y or c==y+v) and x<=t and t+l<=x+u
assert len(doors)==len(m['access'])
seen={'Porch'}
for o,(a,b) in zip(doors,m['access']):
    assert touches(regions[a],o) and touches(regions[b],o) and a in seen
    seen.add(b)
assert seen==set(regions)
for o in windows:
    assert touches([0,0,W,D],o) and any(touches(a,o) for a in r.values())
for i,o in enumerate(doors+windows):
    assert o[3]>0 and o[4]+o[5]<=roof['wall']
    for q in (doors+windows)[:i]:
        assert o[:2]!=q[:2] or o[2]+o[3]<=q[2] or q[2]+q[3]<=o[2]
ink='#19343b'
teal='#137972'
rust='#af512e'
gray='#617579'
paper='#fffefa'
mint='#e0efea'
sand='#f5eddd'
def rect(x,y,u,v,fill='none',stroke=ink,b=1):
    svg.append(f'<rect x="{x}" y="{y}" width="{u}" height="{v}" fill="{fill}" stroke="{stroke}" stroke-width="{b}"/>')
def line(x,y,i,j,color=ink,b=1):
    svg.append(f'<path d="M{x} {y}L{i} {j}" stroke="{color}" stroke-width="{b}"/>')
def label(x,y,t,size=15,color=ink,anchor='middle',weight=500,angle=0):
    svg.append(f'<text transform="translate({x} {y}) rotate({angle})" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{anchor}">{escape(str(t))}</text>')
def ft(v):
    a,b=divmod(round(v*12),12)
    return f'{a}′'+(f' {b}″' if b else '')
def size(a):
    return ft(a[2])+' × '+ft(a[3])
def start(code,title,notes):
    global svg
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900" font-family="Arial,sans-serif">']
    rect(0,0,1200,900,paper,'none')
    line(800,40,800,860)
    label(842,84,code,38,teal,'start',700)
    label(842,132,title,28,ink,'start',700)
    label(842,165,m['id']+'    /    '+m['units']+'    /    schematic',15,gray,'start')
    y=212
    for head,body in notes+[('UNVERIFIED','Survey, orientation, structure and services remain unknown.')]:
        line(842,y,1155,y,gray)
        label(842,y+27,head,13,rust,'start',700)
        y+=54
        for s in textwrap.wrap(body,37):
            label(842,y,s,15,ink,'start')
            y+=22
        y+=20
    assert y<810
    label(842,835,'RESEARCH ONLY   /   DO NOT SCALE',15,ink,'start',700)
def save(code):
    data='\n'.join(svg+['</svg>'])+'\n'
    ET.fromstring(data)
    (out/(code+'.svg')).write_text(data)
def xy(x,y):
    return ox+s*x,oy-s*y
def box(a,*args):
    x,y,u,v=a
    rect(*xy(x,y+v),u*s,v*s,*args)
def tag(a,t,sub='',fs=15):
    x,y=xy(*center(a))
    label(x,y+(5 if not sub else -4),t,fs,ink,'middle',700)
    if sub: label(x,y+16,sub,13,gray)
def dim(x,y,length,vertical=False):
    i,j=xy(x,y)
    u,v=(0,-s*length) if vertical else (s*length,0)
    line(i,j,i+u,j+v,gray)
    for a,b in [(i,j),(i+u,j+v)]: line(a-5,b+5,a+5,b-5,gray)
    label(i+u/2-(9 if vertical else 0),j+v/2-(0 if vertical else 9),ft(length),14,gray,'middle',500,-90 if vertical else 0)
ox,oy,s=226,782,7
start('C101','Site plan',[('PARCEL',f"{p['lot']:,} ft² reported. The rectangular shape and all offsets are estimates."),('DWELLING',size(m['home'])+' assumed. The front dimension ends at the wall.'),('ACCESS','Assumed driveway along the right side to a detached single garage. Street shown below.')])
box(m['parcel'],'#f1f5eb',ink,2)
box(m['drive'],'#e0e3df',gray)
label(*xy(42.8,37),'DRIVE',13,gray,'middle',600,-90)
for k,t in [('patio','PATIO'),('porch','PORCH')]:
    box(placed(k),sand,rust)
    tag(placed(k),t,'',12)
for k,t in [('garage','GARAGE'),('home','DWELLING')]:
    box(m[k],mint,ink,2)
    tag(m[k],t,size(m[k]),14)
line(*xy(G+2,H),*xy(G+GW-2,H),teal,5)
line(*xy(X+entry[2],Y),*xy(X+entry[2]+entry[3],Y),rust,5)
dim(0,d+5,w)
dim(-5,0,d,True)
dim(9,0,Y,True)
line(*xy(0,0),*xy(w,0),ink,4)
label(*xy(w/2,-7),m['street'],16,ink,'middle',700)
save('C101')
ox,oy,s=126,699,16
start('A101','Floor plan',[('AREA',f"{p['area']:,} ft² gross. Room dimensions are nominal and include wall space."),('ASSUMED PLAN','Bedrooms to the left. Kitchen at rear with sliding patio access. Teal marks windows.'),('BATH COUNT','Listing gives 1½ baths. Public record gives one. This layout follows the listing.')])
for k,t in [('porch','FRONT PORCH'),('patio','TO PATIO ↑')]:
    x,y,u,v=m[k]
    a=[x,y,u,min(3,v)] if k=='patio' else m[k]
    box(a,sand,rust)
    tag(a,t,'',13)
for k,a in r.items():
    box(a,mint if k.startswith('Bed') else sand if k in ['Living','Dining','Kitchen'] else '#f2f3ef',ink,4)
    if k=='Hall': label(*xy(*center(a)),'HALL',13,gray,'middle',600,-90)
    elif k in ['Bath','Laundry','WC']: tag(a,k,'',13)
    else: tag(a,k,size(a))
box([0,0,W,D],'none',ink,6)
for k,a in m['fixtures'].items():
    box(a,rust if k=='Hearth' else paper,gray)
    x,y,u,v=a
    if k in ['Toilet','WC pan','Sink','Basin','Kitchen sink','Tub','Washer']:
        box([x+.24,y+.24,u-.48,v-.48],mint,gray)
    if k=='Range':
        for i in [.55,1.45]:
            for j in [.8,2.2]:
                cx,cy=xy(x+i,y+j)
                svg.append(f'<circle cx="{cx}" cy="{cy}" r="5" fill="none" stroke="{gray}"/>')
    if k=='Hearth': label(*xy(1.15,8.5),'FIRE',12,paper,'middle',700,-90)
for idx,o in enumerate(doors+windows):
    axis,c,t,l,_,_=o
    def point(a,b):
        return xy(t+a,c+b) if axis=='x' else xy(c+b,t+a)
    line(*point(0,0),*point(l,0),paper,7)
    if o in windows:
        for j in [-.1,.1]: line(*point(0,j),*point(l,j),teal,2)
    elif idx==9:
        for i in range(2): line(*point(i*2.9,i*.2),*point(i*2.9+3.1,i*.2),rust,2)
    elif l<4:
        sign=-1 if idx in [4,5] else 1
        line(*point(0,0),*point(0,l*sign),rust,2)
        for j in range(16):
            def arc(z): return point(l*math.cos(z*math.pi/32),sign*l*math.sin(z*math.pi/32))
            line(*arc(j),*arc(j+1),rust)
dim(-3,0,D,True)
dim(0,-8,W)
label(390,877,'STREET',14,gray)
save('A101')
ox,oy,s=89,560,19
start('A102','Street elevation',[('STREET FACE','Central entry between two windows. Widths, heights and trim are estimates.'),('ROOF ASSUMPTION','Tar and gravel covering suggests a low slope. Drawn flat with no visible rise. Drainage is unknown.'),('PORCH','Assumed open platform. Grade and foundation heights are unknown.')])
wall=roof['wall']
e=roof['overhang']
assert roof['type']=='Flat' and roof['rise']==0
box([0,0,W,wall],sand,ink,2)
for i in range(1,2*W):
    line(*xy(i/2,0),*xy(i/2,wall),'#ded8c9')
box([-e,wall,W+2*e,roof['fascia']],ink)
for o in windows+doors:
    axis,c,t,l,z,h=o
    if axis!='x' or c!=0: continue
    box([t,z,l,h],mint if o in windows else rust,ink,3)
    if o in windows:
        for a in [.25,.75]: line(*xy(t+l*a,z),*xy(t+l*a,z+h),teal,2)
        line(*xy(t-.2,z),*xy(t+l+.2,z),ink,5)
    else:
        box([t+.4,z+4,l-.8,2.5],mint)
        line(*xy(t+l-.5,3),*xy(t+l-.5,3.5),paper,3)
line(*xy(-2,0),*xy(W+2,0),ink,2)
box([m['porch'][0],-.45,m['porch'][2],.45],gray)
dim(0,-4,W)
dim(-2,0,wall,True)
save('A102')
(out/'prediction.json').write_text(json.dumps(pred,indent=2,ensure_ascii=False)+'\n')

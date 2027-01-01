from drawing import *

def block(x,y,w,title,body,fill=PALE,h=100):
 rect(x,y,w,h,fill,None)
 text(x+15,y+27,title,15,INK,True)
 note(x+15,y+50,w-30,body,14,MUTED)

def cards(entries,y=508,h=126):
 for i,(a,b) in enumerate(entries):block(8+i*318,y,304,a,b,[MINT,SAND,SKY][i],h)

def table(y,headers,widths,rows,rowheight=48):
 assert sum(widths)<=948
 for i,row in enumerate([headers]+rows):
  x=6
  rect(x,y,sum(widths),rowheight,INK if not i else PALE if i%2 else WHITE,None)
  for j,(v,w) in enumerate(zip(row,widths)):
   assert stringWidth(str(v),font(not i or j==0),14)<=w-16,(v,w)
   text(x+10,y+rowheight/2+5,v,14,WHITE if not i else INK,not i or j==0)
   x+=w
  y+=rowheight

def cover():
 label(10,24,'Model 01    /    Single resident    /    Unincorporated Monterey County, CA')
 text(7,91,'Cypress 40',70,INK,True)
 text(11,128,'A studio in a single high-cube container',23,MUTED)
 def ax(x,y,z):return 165+x*.061-y*.046,472-x*.010-y*.029-z*.06
 def face(points,f,s=INK):poly([ax(*p) for p in points],f,s,.9)
 a,b,h=EX
 face([(0,0,0),(a,0,0),(a,b,0),(0,b,0)],PALE)
 face([(0,0,0),(0,b,0),(0,b,h),(0,0,h)],INK)
 for u in range(100,b,145):line(*ax(0,u,100),*ax(0,u,h-100),MUTED,2)
 face([(0,0,h),(a,0,h),(a,b,h),(0,b,h)],'#C6D6D7')
 for u in range(100,a,155):line(*ax(u,70,h),*ax(u,b-70,h),'#91A8AC',1.8)
 face([(0,0,0),(a,0,0),(a,0,h),(0,0,h)],'#355767')
 for u in range(100,a,150):line(*ax(u,0,95),*ax(u,0,h-95),INK,3)
 for k,(f,x,w,z,sill) in OPENINGS.items():
  if f!='Front':continue
  x+=196;lo=sill+230
  if k=='D1':
   for u in range(x-340,x+w+340,100):line(*ax(u,0,90),*ax(u,0,h-90),'#E3AC72',5.3)
  face([(x,0,lo),(x+w,0,lo),(x+w,0,lo+z),(x,0,lo+z)],GREEN if k=='D1' else '#C0E7E7')
  line(*ax(x+w*.5,0,lo),*ax(x+w*.5,0,lo+z),INK,2)
 text(946,474,'Entry face   /   illustrative finishes',13,MUTED,False,'right')
 cards([('01    Gross footprint','40 x 8 ft nominal. 320 ft² includes the shell and lining.'),('02    Interior envelope','11,800 x 2,200 mm. 25.96 m² before the partition. Check the 550 mm bathroom gap on A503.'),('03    Read the right margin','See what was given, what AI proposed, what follows by calculation and what remains open.')])

def index():
 label(6,26,'Sheet register    /    Select any title to navigate')
 import drawing
 for i,(id,title,*_) in enumerate(drawing.all_sheets):
  x=6+(i//15)*480;y=52+(i%15)*39
  rect(x,y,460,36,PALE if i%2==0 else WHITE,None)
  text(x+10,y+23,id,14,TEAL,True);text(x+78,y+23,title,14,INK,True)
  text(x+446,y+23,'%02d'%(i+1),13,MUTED,False,'right')
  drawing.c.linkRect('',id,(x,-y-36,x+460,-y),relative=1,thickness=0)

def site(drain=False):
 label(8,28,'Fictional test parcel    /    metres    /    north unknown')
 x,y=55,85
 rect(x,y,648,432,'#F1F6EB',INK,1.6)
 dim(x,66,x+648,66,'24 m');dim(35,y,35,y+432,'16 m')
 rect(x,527,648,39,PALE,None);text(379,552,'Illustrative street edge',14,INK,True,'center')
 X=x+5*27;Y=y+432-(6+2.438)*27
 rect(X,Y,12.192*27,2.438*27,MINT,INK,2)
 text(X+164,Y+38,'H1    /    12.192 x 2.438 m',15,INK,True,'center')
 if not drain:
  dim(x,Y+32,X,Y+32,'5.00')
  dim(X+329,Y+32,x+648,Y+32,'6.808')
  dim(X+53,Y+66,X+53,517,'6.00')
  dim(X+53,y,X+53,Y,'7.562')
  rect(X+135,Y+66,38,517-Y-66,SAND,None)
  arrow(X+154,491,X+154,Y+76)
  text(X+181,440,'Approach',14,TEAL,True)
  for i,t in enumerate(['Power','Water','Waste']):
   circle(566+i*45,505,6,WHITE,BLUE,2)
   text(566+i*45,484,t,12,BLUE,True,'center')
  block(725,85,228,'Placement','South, north and solar exposure are unknown. Front refers to the entry face only.',MINT,143)
  block(725,242,228,'Access','Check delivery, fire access, landing and accessible approach on the actual parcel.',SAND,143)
  block(725,399,228,'Service edge','The three dots reserve questions for providers. Connection locations are unknown.',SKY,150)
 else:
  for i,(a,b) in enumerate([(100,126),(657,126),(100,475),(657,475),(X-18,Y+81),(X+347,Y+81)]):
   circle(a,b,12,WHITE,TEAL);text(a,b+4,str(i+1),12,TEAL,True,'center')
   text(a,b+32,'Z = ?',13,MUTED,False,'center')
  for v in [X+28,X+300]:
   line(v,Y-10,v,Y-56,BLUE,2,True);circle(v,Y-56,5,SKY,BLUE)
  text(X+164,Y-69,'Roof discharge to resolve',13,BLUE,True,'center')
  block(725,85,228,'01 to 04    Boundary','Survey existing levels, drainage rights and adjacent property conditions.',SKY,143)
  block(725,242,228,'05 to 06    Pad','Establish building elevation, soil conditions and entry transition.',MINT,143)
  block(725,399,228,'Outfall unknown','Confirm roof collection, treatment and receiving point before drawing flow arrows.',SAND,150)
 text(56,608,'No actual property, utility tie-in, easement or setback is represented.',16,RUST,True)

def layout():
 label(8,31,'01    /    Plan with uses and opening tags')
 pt=plan(44,163,870,False)
 zones=[(0,2600,'Sleep'),(2600,4700,'Living'),(4700,6150,'Entry'),(6150,9600,'Kitchen'),(9700,11800,'Bath')]
 for i,(a,b,n) in enumerate(zones):
  x,y=pt(a,W);rect(x+3,y+4,(b-a)*870/L-6,70,[MINT,SAND,PALE,PEACH,SKY][i],None)
  text((x+pt(b,0)[0])/2,y+44,n,16,INK,True,'center')
 for k,(f,x,w,*_) in OPENINGS.items():
  a,b=pt(x+w/2,0 if f=='Front' else W)
  text(a,b+(27 if f=='Front' else -15),k,14,TEAL,True,'center')
 text(*pt(9890,480),'D2',13,TEAL,True)
 dim(44,96,914,96,'11,800 finished');dim(943,163,943,163+W*870/L,'2,200')
 text(43,412,'Front   /   entry face',15,MUTED,True)
 cards([('Shared studio','Sleep, lounge, entry and kitchen are uses in one open space. Color changes do not indicate walls.'),('Private bathroom','P1 is the only full internal partition. D2 is a proposed sliding door. See A102 for offsets.'),('Openings','Five windows and two doors. Match W and D tags to A601. Confirm operable area and circulation.')])
def dims():
 label(8,30,'01    /    Horizontal dimensions from left finished end')
 p=plan(48,175,860,False)
 for v,a,b in [(84,0,11800),(125,0,9600),(125,9700,11800)]:
  dim(p(a,0)[0],v,p(b,0)[0],v,f'{b-a:,}')
 dim(935,175,935,p(0,0)[1],'2,200')
 ends=[0,850,2250,3100,4350,4800,5700,6800,8250,11800]
 for a,b in zip(ends,ends[1:]):
  x,y=p(a,0);X,_=p(b,0);line(x,y+5,x,393,MUTED,.5)
  dim(x,386,X,386,str(b-a))
 line(908,p(0,0)[1]+5,908,393,MUTED,.5)
 text(48,421,'Front chain includes solid lengths and nominal opening widths. See A601 for heights.',14,MUTED)
 cards([('P1    Partition','9,600 to 9,700 from left. Length of solid segments is 1,400 after subtracting D2.'),('D2    Sliding door','Starts 180 from front. Opening 800 wide. Remaining wall to back is 1,220.'),('Area check','25.96 m² inside lining less 0.14 m² of partition gives 25.82 m² before fixtures.')])
def furniture():
 label(8,28,'01    /    Furniture and fixture footprints')
 p=plan(33,154,894)
 for i,k in enumerate(OBJECTS):
  x,y,w,d,h=OBJECTS[k];a,b=p(x+w/2,y+d/2)
  circle(a,b,10,INK,WHITE);text(a,b+4,str(i+1),11,WHITE,True,'center')
 text(35,107,'Back wall',14,MUTED)
 text(35,371,'Front wall',14,MUTED)
 for i,(k,(x,y,w,d,h)) in enumerate(OBJECTS.items()):
  a=10+(i//4)*318;b=425+(i%4)*48
  rect(a,b,300,42,PALE,None)
  text(a+10,b+26,f'{i+1:02}   {k}',14,INK,True)
  text(a+285,b+26,f'{w} x {d}',14,MUTED,False,'right')
 text(10,649,'Footprints in mm. Sink and hob share the countertop. Furniture is movable.',13,TEAL,True)

def facade(face,y):
 a,b,h=EX
 s=850/a
 label(18,y-28,face+'    /    Viewed from outside')
 rect(51,y,850,h*s,PALE,INK,2)
 for i in range(81):
  x=58+i*10.4;line(x,y+5,x,y+h*s-5,'#BCCDD1',3)
 line(51,y+(h-230)*s,901,y+(h-230)*s,MUTED,1,True)
 for k,(f,u,w,v,z) in OPENINGS.items():
  if f!=face:continue
  x=51+s*(196+(u if f=='Front' else L-u-w));t=y+(h-230-z-v)*s
  rect(x,t,w*s,v*s,MINT if k=='D1' else SKY,INK,2)
  line(x+w*s/2,t,x+w*s/2,t+v*s,INK)
  rect(x+w*s/2-14,t+v*s/2-10,28,20,WHITE,None)
  text(x+w*s/2,t+v*s/2+4,k,12,INK,True,'center')
 dim(931,y,931,y+h*s,'2,896')
 dim(51,y+h*s+26,901,y+h*s+26,'12,192 nominal')
def elevations():
 facade('Front',54);facade('Back',370)
 text(18,647,'Dashed line = assumed floor datum. The rear projection reverses X. See A601 for model offsets.',14,MUTED)
def ends():
 for j,n in enumerate(['Sleep end','Bath end']):
  x=68+j*474
  label(x,37,n+'    /    Exterior')
  rect(x,87,305,362,PALE,INK,3)
  for i in range(15):rect(x+7+i*20,97,10,342,'#CFDFE1',None)
  line(x,420,x+305,420,TEAL,1.5,True)
  dim(x,475,x+305,475,'2,438 nominal')
  dim(x-21,87,x-21,449,'2,896')
 cards([('No end openings','Both ends stay solid in the concept. No service penetrations have been designed.'),('Cargo doors','Verify actual door position and condition. Corrugations are symbols only.'),('Grade unknown','The dashed line represents the interior floor. See C102 for missing ground data.')],523,120)
def cross():
 label(8,30,'A   /   Across kitchen at X = 7,850    /    Front to left')
 x=82;y=77;s=.16
 rect(x,y,2438*s,2896*s,PALE,INK,3)
 a=x+119*s;b=y+266*s
 rect(a,b,W*s,H*s,WHITE,TEAL,2)
 for k in ('W3','W4'):
  _,_,_,h,z=OPENINGS[k]
  u=x if k=='W3' else a+W*s
  rect(u,b+(H-h-z)*s,119*s,h*s,SKY,BLUE,1.6)
  text(u+10,b+(H-z-h/2)*s+4,k,11,INK,True,'center')
 rect(a+1600*s,b+1500*s,600*s,900*s,SAND,INK,2)
 text(a+1900*s,b+1900*s,'Counter',14,INK,True,'center')
 dim(a,b+H*s+63,a+W*s,b+H*s+63,'2,200')
 dim(53,b,53,b+H*s,'2,400')
 dim(a,b+H*s-30,a+1600*s,b+H*s-30,'1,600')
 text(a,633,'Front',14,TEAL,True);text(a+W*s,633,'Back',14,TEAL,True,'right')
 for i,(k,t) in enumerate([('At W4','Sill 1,200 above floor. Counter 900. Difference 300 before the choice of trim and faucet.'),('At W3','Window starts 800 above the floor. Front wall remains clear of fitted cabinets.'),('Outside the lining','119 per side is a geometric allowance. Confirm insulation and ribs against the real shell.')]):
  block(531,68+i*165,409,k,t,[SKY,MINT,SAND][i],142)
def longitudinal():
 label(8,31,'B    /    Longitudinal section at Y = 1,900    /    Looking toward back')
 s=870/L;x=46;y=154
 rect(x-196*s,y-266*s,12192*s,2896*s,PALE,INK,2)
 rect(x,y,870,H*s,WHITE,INK,2)
 for k in ['W4','W5']:
  _,a,w,h,z=OPENINGS[k]
  rect(x+a*s,y+(H-z-h)*s,w*s,h*s,SKY,BLUE)
  text(x+(a+w/2)*s,y+(H-z-h/2)*s+4,k,12,INK,True,'center')
 for k in ['Bed','Sofa','Wardrobe','Counter','Fridge','Vanity','WC']:
  u,v,w,d,h=OBJECTS[k]
  rect(x+u*s,y+(H-h)*s,w*s,h*s,SAND,INK)
  a=x+(u+w/2)*s
  line(a,y+H*s,a,387,MUTED,.7)
  text(a,405,k,12,INK,True,'center')
 rect(x+9600*s,y,100*s,H*s,INK,None)
 dim(x,91,x+870,91,'11,800 finished')
 dim(24,y,24,y+H*s,'2,400')
 cards([('Studio','The open room extends 9,600 to the partition. Projected objects use the A103 footprints.'),('Partition P1','At this cut the partition is solid. The sliding door opens toward the front of the plan.'),('Vertical budget','2,896 minus 2,400 leaves 496. This example assigns 230 below floor and 266 above ceiling.')])

def openings():
 label(6,31,'01    /    Design openings in mm    /    Dimensions exclude installation tolerances')
 rows=[]
 for k,(f,x,w,h,z) in OPENINGS.items():
  rows.append([k,f,str(x),str(w),str(h),str(z),str(z+h),{'D1':'Entry','W4':'Above sink','W5':'Privacy glass'}.get(k,'Window')])
 rows.append(['D2','P1','180','800','2050','0','2050','Sliding'])
 table(62,['Mark','Host','Start','Width','Height','Sill','Head','Intent'],[80,110,110,110,110,100,100,220],rows)
 block(6,484,460,'Reference point','Start is from the left finished end on both long walls. For D2, start is measured from the front face along partition P1.',MINT,130)
 block(483,484,465,'Missing product data','Frame size, effective clear opening, operation, glazing, hardware and flashing remain open. Do not cut steel from this sheet.',SAND,130)
def equipment():
 label(7,28,'01    /    Proposed appliances and fittings    /    One of each')
 notes={'Hob':'Power and extraction','Sink':'Hot, cold and waste','Fridge':'Power and door swing','Vanity':'Hot, cold and waste','WC':'Cold and waste','Shower':'Hot, cold and drain'}
 rows=[]
 for k,t in notes.items():
  a,b,w,d,h=OBJECTS[k]
  rows.append([k,'Kitchen' if a<9600 else 'Bath',f'{a}, {b}',f'{w} x {d}',t])
 table(64,['Object','Use','X, Y origin','Footprint','Coordination'],[140,130,150,175,345],rows,52)
 cards([('Countertop','Hob and sink positions describe the appliance envelope, not a template for cutting the worktop.'),('Equipment selection','No brand or model is committed. Link cut sheets and actual connection points before routing.'),('Outside this list','Lighting, ventilation and hot water equipment still need selection. See M101 through P102.')])

sheets=[
('G001','Container home study','One permanent home   /   No parcel selected   /   Start with the linked index on page 2',
'The project brief calls for one 40 ft high cube with a kitchen, private bathroom and everyday living space. No site selected.',
'Use a single open studio, one enclosed bath and a long-wall entrance. The exterior colors and trim are illustrative.',
'The nominal shell spans 12,192 x 2,438 x 2,896 mm. The assumed interior dimensions drive all plans.',
'Confirm use, housing classification, site, construction route, accessibility and shell suitability with the local team.',cover),
('G002','Drawing index','Thirty coordinated studies. Select a title or use the PDF bookmarks.',
'The proposed sheet list groups architecture, site, structure, building services and energy.',
'Use one consistent sheet frame and a separate decision record for every view.',
'Two general, two site, fifteen architectural, five structural and six service or energy sheets.',
'Confirm actual submittal scope and required signatures with the authority for the eventual parcel.',index),
('C101','Placement study','A fictional lot for testing placement controls. No parcel has been chosen.',
'Use the nominal 12,192 x 2,438 mm shell. Survey, utilities, street and orientation are unknown.',
'Use a 24 x 16 m test rectangle, 5 m from the left edge and 6 m from the front. Assume the entry faces the street.',
'Subtract the nominal shell and chosen offsets from the test rectangle to find remaining distances.',
'Survey the real site. Verify title limits, zoning, access, service availability, hazards and setbacks.',site),
('C102','Levels and drainage','Survey questions on the same fictional site as C101',
'Use C101 for relative positions. Soil, ground levels and authorized discharge locations are missing.',
'Mark four boundary points and two near the home for a discussion of survey coverage.',
'No slope can be computed from horizontal distance alone. All six elevation values remain unknown.',
'A civil designer needs actual topography, finished levels and discharge conditions to design drainage and erosion control.',lambda:site(True)),
('A101','Space plan','One resident, one open studio and one private bathroom',
'Use the 40 ft shell, intended uses and assumed finished dimensions. No separate bedroom requested.',
'Place sleeping at the left end. Group cooking and bathing at the right. Leave the entry within the open room.',
'P1 divides a 9,600 mm studio from a 2,100 mm bathroom with a 100 mm partition between them.',
'Review privacy, escape, ventilation, daylight, furniture access and door clearances.',layout),
('A102','Dimension plan','Origin at the front left finished corner. X runs right and Y runs toward the back.',
'Use the A101 layout and A601 nominal opening offsets. Dimensions are in mm.',
'Use the same finished origin for every horizontal chain. Separate finished sizes from external shell dimensions.',
'The front chain sums to 11,800. Studio, partition and bathroom total the same length.',
'Field-check the unit, finish thicknesses, tolerances, clearances and all setting-out dimensions.',dims),
('A103','Furniture and fixtures','Model footprints and equipment locations',
'Include a bed, two seats, storage, kitchen appliances and a complete bathroom.',
'Use a compact sofa and a movable table. Leave most of the front edge open for circulation.',
'Eleven modeled objects include two counter-mounted items. Tags follow the footprint list below.',
'Check product access, door swings, usable clearances and any required accessible route. Test with the resident.',furniture),
('A201','Long elevations','Exterior views of both long faces. Finish offsets are assumptions.',
'Use A601 opening sizes, exterior dimensions and the A302 vertical budget.',
'Center the finished length in the nominal shell. Use symbolic ribs and omit unverified equipment.',
'Each finished end sits 196 mm inboard. Rear view reverses the opening positions for an outside observer.',
'Verify actual ribs, frame depths, entry landing, opening reinforcement, water control and finishes.',elevations),
('A202','End elevations','Unpierced end faces at the sleeping and bathroom ends',
'Use the high-cube width and height. There are no scheduled openings on either short end.',
'Show generic end panels because the actual cargo door configuration is unknown.',
'The two nominal end outlines are identical. Floor datum is 230 mm above the shell base in this study.',
'Inspect cargo doors, corner fittings and existing damage. Confirm protection and final grade.',ends),
('A301','Kitchen cross section','Cut A through the counter and two facing windows',
'Use counter depth, window sills, ceiling height and the nominal outer envelope.',
'Place equal width allowances on each side. Show the space between shell and interior as unresolved.',
'2,200 minus 600 leaves 1,600 mm across the kitchen at this cut, before projections.',
'Review interior build-up, actual clearance, faucet operation, glazing and continuity of insulation.',cross),
('A302','Longitudinal section','Cut B through the line of back-wall furniture and fixtures',
'Use the back row of A103, wall openings, finished height and shell dimensions.',
'Reserve an illustrative 230 mm floor zone. Allocate the remaining difference to the upper zone.',
'The section passes through solid P1 at Y = 1,900. A301 uses the same floor and ceiling levels.',
'Review headroom, roof and floor assemblies, structure, service depth and moisture control.',longitudinal)]
schedules=[
('A601','Door and window schedule','Nominal dimensions and references shared by the architectural views',
'The model includes two doors and five windows. No manufacturer models have been selected.',
'Use a high privacy window in the bathroom and a lower sill in the living area.',
'Each head height is the sill plus the opening height. Door sills use finished floor as zero.',
'Verify rough openings, clear dimensions, glazing, egress, operation and reinforcement before procurement.',openings),
('A602','Appliances and fixtures','Connection requirements begin with model objects',
'The kitchen and bathroom contain six primary appliances or plumbing fixtures.',
'Use generic equipment footprints and identify services before selecting products.',
'Four fixtures require water and drainage. P101 and P102 reference the same four positions.',
'Check product data, service points, electrical ratings, installation and maintenance access.',equipment)]

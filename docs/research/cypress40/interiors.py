"""Interior projections and conceptual junction studies. Model units are mm."""
from drawing import *


def center(x, y, s, size=13, c=INK, bold=False):
    text(x, y, s, size, c, bold, 'center')


def locator(a,b,directions):
    line(0,480,960,480,MUTED,.6)
    label(0,505,'VIEW KEY   /   FINISHED PLAN')
    text(950,505,'Back edge at top   /   Arrows face the wall shown',13,MUTED,False,'right')
    p = plan(130,523,700)
    for x,y,dx,dy,num in directions:
        u,v=p(x,y)
        arrow(u,v,u+dx,v+dy,TEAL,2)
        circle(u,v,11,TEAL,None)
        center(u,v+4,num,12,WHITE,True)
    for x in (a,b):
        u,v=p(x,0)
        line(u,515,u,v+5,RUST,1,True)


class View:
    def __init__(self,left,lo,hi,scale,title,reverse=False):
        self.x0,self.base,self.k=left,399,scale
        self.lo,self.hi,self.rev=lo,hi,reverse
        label(left,25,title)
        self.box(lo,0,hi-lo,H,PALE,1.5)
        x2=left+scale*(hi-lo)
        line(left-5,399,x2+5,399,INK,3)
        dim(left,441,x2,441,str(hi-lo))
        dim(left-25,self.z(H),left-25,399,str(H))

    def x(self,x):
        return self.x0+self.k*((self.hi-x) if self.rev else (x-self.lo))

    def z(self,z):
        return self.base-self.k*z

    def box(self,x,z,w,h,fill=WHITE,lw=1,stroke=INK):
        rect(min(self.x(x),self.x(x+w)),self.z(z+h),w*self.k,h*self.k,fill,stroke,lw)

    def rule(self,x,z,u,v,c=INK,lw=1):
        line(self.x(x),self.z(z),self.x(u),self.z(v),c,lw)

    def tag(self,x,z,s,c=INK):
        center(self.x(x),self.z(z)+4,s,13,c,True)

    def window(self,name):
        _,x,w,h,z=OPENINGS[name]
        self.box(x,z,w,h,WHITE,1.5)
        self.box(x+40,z+40,w-80,h-80,SKY)
        for i in (0,55):
            self.rule(x+100+i,z+100,x+190+i,z+190,BLUE,.8)
        self.tag(x+w/2,z+h/2,name,BLUE)
        self.rule(x-25,z,x+w+25,z,INK,2)

    def cabinet(self,x,w,h):
        self.box(x,0,w,h,SAND)
        self.box(x,0,w,80,MUTED)
        for i in range(2):
            a=x+i*w/2
            self.box(a,80,w/2,h-125,SAND)
            self.rule(a+w/4-60,h-120,a+w/4+60,h-120,INK,2)
        self.box(x-10,h-45,w+20,45,WHITE,1.4)


def galley():
    v=View(60,6000,9600,.14,'01   /   BACK WALL     +     GALLEY')
    v.window('W4')
    v.cabinet(6250,2550,900)
    for x in (6880,8200):
        v.rule(x,80,x,855)
    v.box(6500,900,500,22,INK)
    for x in (6550,6810):
        v.box(x,922,140,20,MUTED)
    v.box(7500,875,700,35,SKY)
    v.rule(7850,910,7850,1120,TEAL,2)
    v.rule(7850,1120,7960,1120,TEAL,2)
    v.rule(7960,1120,7960,1080,TEAL,2)
    v.tag(6750,480,'Hob')
    v.tag(7850,480,'Sink')
    v.box(8850,0,650,1900,WHITE,1.6)
    v.rule(8850,620,9500,620)
    v.rule(8940,700,8940,1250,INK,2)
    v.tag(9175,1530,'Fridge')
    dim(v.x(6250),49,v.x(8800),49,'2550')
    dim(593,v.z(1900),593,399,'1900')
    label(644,80,'HEIGHTS ABOVE FLOOR   /   mm')
    for i,(s,n) in enumerate([('Fridge top',1900),('W4 head',1800),('W4 sill',1200),('Work surface',900)]):
        y=123+37*i
        text(644,y,s,15)
        text(937,y,str(n),15,TEAL,True,'right')
        line(644,y+10,937,y+10,MUTED,.5)
    rect(632,277,319,122,MINT,None)
    label(649,303,'SINK CENTER   /   X = 7850')
    note(649,332,282,'The tap sits on the window axis. The 300 mm gap below the sill limits tap height if the sash swings in.',14)
    locator(6000,9600,[(7850,990,0,-29,'1')])


def bath():
    v=View(65,9700,L,.14,'01   /   BACK WALL')
    v.window('W5')
    v.cabinet(9780,800,850)
    v.box(9850,850,660,55,SKY)
    v.rule(10180,905,10180,1050,TEAL,2)
    v.rule(10180,1050,10270,1050,TEAL,2)
    v.box(9880,1080,600,490,WHITE,1,BLUE)
    v.tag(10180,1295,'Mirror',BLUE)
    v.box(10700,380,440,380,WHITE)
    v.box(10870,700,100,18,MUTED)
    v.box(10700,365,440,55,WHITE)
    v.box(10800,0,240,170,WHITE)
    poly([(v.x(x),v.z(z)) for x,z in [(10710,365),(11130,365),(11040,135),(10800,135)]],WHITE,INK)
    v.tag(10180,410,'Vanity')
    v.tag(10920,570,'WC')
    dim(390,v.z(1650),390,399,'1650')
    f=View(539,9700,L,.14,'02   /   FRONT WALL',True)
    f.box(10900,0,900,2100,SKY,1.3,BLUE)
    for z in range(300,2100,300):
        f.rule(10900,z,L,z,WHITE,1)
    f.rule(11640,940,11640,1920,TEAL,2)
    f.rule(11640,1920,11370,1920,TEAL,2)
    f.box(11280,1870,180,40,TEAL)
    circle(f.x(11640),f.z(940),5,WHITE,TEAL)
    f.tag(11350,1360,'Shower',BLUE)
    dim(539,49,f.x(10900),49,'900')
    dim(867,f.z(2100),867,399,'2100')
    locator(9700,L,[(10300,1100,0,-28,'1'),(11350,1100,0,28,'2')])


def sleep():
    v=View(60,0,2700,.14,'01   /   FRONT WALL',True)
    v.window('W1')
    v.box(200,0,2050,300,SAND)
    v.box(200,300,2050,200,WHITE)
    v.box(270,500,440,100,MINT)
    v.rule(780,300,780,500)
    v.tag(1225,150,'2050')
    dim(463,v.z(900),463,399,'900')
    w=View(560,0,W,.14,'02   /   LEFT END')
    w.box(730,0,1370,300,SAND)
    w.box(730,300,1370,200,WHITE)
    for y in (790,1450):
        w.box(y,500,585,100,MINT)
    w.tag(1415,150,'1370')
    dim(w.x(0),w.z(775),w.x(730),w.z(775),'730')
    dim(900,w.z(500),900,399,'500')
    w.tag(365,1150,'Aisle',TEAL)
    locator(0,2700,[(1510,1020,0,29,'1'),(750,1430,-29,0,'2')])


def caption(x,y,w,title,body):
    line(x,y,x+w,y,MUTED,.6)
    label(x,y+26,title)
    note(x,y+52,w,body)


def wall():
    label(45,26,'01   /   CROSS SECTION     +     WIDTH CHECK')
    label(560,26,'02   /   WALL FUNCTIONS     +     NOT TO SCALE')
    # A horizontal slice through the side walls avoids allocating roof depth.
    rect(66,110,414.46,410,SAND,INK,2)
    rect(86.23,110,374,410,WHITE,None)
    for x in (86.23,460.23):
        line(x,110,x,520,TEAL,2)
    for y in (110,520):
        line(66,y,481,y,MUTED,1,True)
    dim(66,81,480.46,81,'2438 outside')
    dim(86.23,268,460.23,268,'2200 finished')
    center(273,335,'238 mm across both sides',17,INK,True)
    center(273,362,'119 mm per side if equal',15,TEAL)
    for x,d in ((76,1),(470,-1)):
        arrow(x+83*d,435,x,435,RUST)
    center(273,439,'Side allowance',14,RUST,True)
    for i,(fill,name,body) in enumerate([
        (INK,'Existing shell','Survey the ribs and the narrowest point.'),
        (SAND,'Thermal zone','Check continuity at steel projections.'),
        (MINT,'Air and moisture control','Locate after climate and condensation review.'),
        (PALE,'Room finish','Allow for lining, joints and services.')]):
        y=93+i*112
        x=556+i*12
        rect(x,y,32,75,fill)
        line(x+32,y+17,647,y+17,MUTED,.8)
        text(659,y+22,name,16,INK,True)
        note(659,y+46,278,body,14)
    caption(45,552,432,'FRONT AT LEFT   /   BACK AT RIGHT','The cut stops short of floor and roof. The side allowance includes the steel profile and all interior layers.')
    caption(560,552,380,'UNRESOLVED DEPTH','Measure before selecting a build-up. More depth on either wall reduces the finished aisle.')


def opening():
    label(28,26,'01   /   W4 HEAD     +     VERTICAL CUT')
    label(516,26,'02   /   W4 LEFT JAMB     +     PLAN CUT')
    line(478,55,478,485,MUTED,.6)
    for x in (32,520):
        text(x,75,'OUTSIDE',12,MUTED,True)
    # Outside to left at head, above at jamb.
    rect(150,95,126,146,SAND)
    rect(150,95,13,146,INK)
    rect(260,95,16,146,MINT)
    rect(176,267,76,52,PALE,INK,2)
    rect(204,319,20,130,SKY,BLUE)
    line(214,319,214,449,BLUE,.8)
    rect(149,241,128,26,PEACH,RUST)
    arrow(131,142,131,229,BLUE)
    arrow(131,229,79,261,BLUE)
    text(31,295,'Rain exposure',13,BLUE)
    for y,x,s in [(148,276,'Wall zone'),(254,277,'Head transition'),(293,252,'Frame'),(383,224,'Glazing')]:
        line(x,y,319,y,MUTED,.7)
        text(328,y+4,s,13)
    center(343,447,'INSIDE',12,MUTED,True)
    rect(520,142,155,126,SAND)
    rect(520,142,155,13,INK)
    rect(520,252,155,16,MINT)
    rect(675,141,26,128,PEACH,RUST)
    rect(701,167,52,76,PALE,INK,2)
    rect(753,195,173,20,SKY,BLUE)
    line(753,205,926,205,BLUE,.8)
    for x,y,s in [(580,268,'Wall zone'),(688,269,'Jamb return'),(846,215,'Glazing')]:
        line(x,y,x,332,MUTED,.7)
        center(x,352,s)
    center(726,401,'INSIDE',12,MUTED,True)
    center(731,447,'1100 wide   /   600 high   /   sill 1200',15,TEAL,True)
    caption(28,490,422,'HEAD   /   EXTERIOR WATER PATH','The blue arrows show exposure at the wall face. Resolve how water clears the frame and how the head meets both jambs.')
    caption(516,490,415,'JAMB   /   FRAME TO SHELL','The orange band marks an unresolved interface. Coordinate the frame, steel edge, seals and interior return with the selected window.')
    text(28,638,'Functional diagrams only. Frame profiles and joint sizes are symbolic.',14,MUTED)


def wet():
    label(35,26,'01   /   SHOWER FOOTPRINT     +     PLAN')
    label(511,26,'02   /   WALL TO BASE     +     SYMBOLIC CUT')
    dim(77,87,410,87,'900')
    dim(53,111,53,444,'900')
    rect(77,111,333,333,SKY,BLUE)
    for x,y in [(110,144),(377,144),(110,411),(377,411)]:
        arrow(x,y,243.5+(x-243.5)*.27,277.5+(y-277.5)*.27,BLUE,1.5)
    circle(243.5,277.5,20,WHITE,BLUE,1.5)
    for i in (-7,0,7):
        line(234,277.5+i,253,277.5+i,BLUE)
    line(410,111,410,444,INK,5)
    line(77,444,410,444,INK,5)
    center(244,472,'Front wall',13,MUTED)
    center(244,205,'Drain study',14,BLUE,True)
    rect(831,104,92,340,SAND)
    rect(511,387,320,57,SAND)
    rect(808,104,23,283,SKY)
    rect(511,364,297,23,SKY)
    line(831,104,831,387,TEAL,4)
    line(831,387,511,387,TEAL,4)
    circle(831,387,35,None,RUST,1.5)
    arrow(780,148,780,325,BLUE)
    arrow(780,325,580,325,BLUE)
    text(516,126,'Water on the wall',15,BLUE,True)
    text(516,151,'and shower base',15,BLUE,True)
    text(516,236,'Continuity at the turn',14,RUST,True)
    line(656,246,806,364,RUST,1)
    center(651,473,'Floor depth unknown',13,MUTED)
    caption(35,501,395,'CENTER OPTION   /   X 11350, Y 450','The arrows show intended flow toward a possible outlet. Check the underside before choosing a drain position or slope.')
    caption(511,501,412,'WET FACE   /   WALL AND FLOOR','Green traces the intended waterproof boundary. Resolve the corner, penetrations, drain connection and entry edge as one system.')


sheets=[
('A401','Galley elevation','Back wall from x 6000 to the bathroom partition. Dimensions in mm.',
'The galley and fridge occupy the back wall of the studio.',
'Center W4 on the sink. Show a low tap and base storage as options.',
'The fridge ends 100 mm before the partition. The sink and window share x 7850.',
'Check tap reach, hob ventilation, appliance clearances and fridge door swing.',galley),
('A402','Bathroom elevations','Opposite walls viewed from inside the bathroom. Dimensions in mm.',
'The bathroom has a vanity, WC, shower and high frosted window.',
'Fit a short mirror below W5. Show a possible shower fitting location.',
'The 850 mm vanity top leaves 800 mm to the window sill.',
'Check mirror usability, shower entry, fixture spacing and privacy.',bath),
('A403','Sleeping area elevations','Front wall cropped at x 2700 and full left end. Dimensions in mm.',
'The sleeping area shares the studio with the living space.',
'Place the pillow end toward x 0 and leave the front side open for access.',
'The 1370 mm bed leaves 730 mm at the front and 100 mm at the back.',
'Verify mattress height, bedding space and access to W1 across the aisle.',sleep),
('A501','Side wall allowance','Nominal transverse dimensions in mm. Wall functions are shown separately.',
'The concept uses an outside width of 2438 mm and a finished width of 2200 mm.',
'Split the difference equally for this space check.',
'Both sides together consume 238 mm before any further loss of interior width.',
'Survey the shell. Confirm insulation, moisture control, fire performance and services.',wall),
('A502','Window head and jamb','W4 above the sink. Conceptual interfaces with no fabrication dimensions.',
'The back window spans x 7300 to 8400 above the worktop.',
'Use W4 to study the transitions at the upper and side edges.',
'The head sits 1800 mm above the floor and 600 mm below the ceiling.',
'Obtain structural review before cutting. Resolve flashing, drainage and thermal bridging.',opening),
('A503','Shower junction','Right end of the front wall. The drain location is an option for review.',
'The shower occupies 900 x 900 mm opposite the WC.',
'Study a central drain and trace the wet boundary around one wall junction.',
'The shower edge at y 900 leaves 550 mm to the WC at y 1450 where they overlap in x.',
'Check user clearance, floor support, outlet routing, waterproofing and required falls.',wet)]

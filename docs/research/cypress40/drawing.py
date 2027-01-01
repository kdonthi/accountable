"""Shared geometry and vector primitives. Model in mm, paper in points."""
import math
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth

INK,TEAL,MINT,GREEN,BLUE,SKY,RUST,PEACH,GOLD,SAND,MUTED,PALE,WHITE=(
 '#073B4C','#007959','#DCF6EE','#06D6A0','#116E96','#E0F3FA','#A74723','#FCE7DD',
 '#FFC145','#FFF2CF','#476571','#EFF4F5','#FFFFFF')
L,W,H=11800,2200,2400
EX=(12192,2438,2896)
OPENINGS={'D1':('Front',4800,900,2100,0),'W1':('Front',850,1400,1000,900),
 'W2':('Front',3100,1250,1200,800),'W3':('Front',6800,1450,1000,900),
 'W4':('Back',7300,1100,600,1200),'W5':('Back',9850,600,450,1650)}
OBJECTS={'Bed':(200,730,2050,1370,500),'Sofa':(2920,1370,1700,780,780),
 'Table':(3320,390,900,500,420),'Wardrobe':(5000,1600,1000,600,2100),
 'Counter':(6250,1600,2550,600,900),'Hob':(6500,1650,500,500,60),
 'Sink':(7500,1650,700,500,200),'Fridge':(8850,1500,650,700,1900),
 'Vanity':(9780,1690,800,510,850),'WC':(10700,1450,440,750,760),
 'Shower':(10900,0,900,900,2100)}
PART=(9600,9700)
D2=(180,800,2050)
c=None
def paint(fill,stroke,lw):
 if fill:c.setFillColor(HexColor(fill))
 if stroke:c.setStrokeColor(HexColor(stroke))
 c.setLineWidth(lw)
 return dict(fill=int(bool(fill)),stroke=int(bool(stroke)))
def rect(x,y,w,h,fill=WHITE,stroke=INK,lw=1):
 c.rect(x,-y-h,w,h,**paint(fill,stroke,lw))
def line(x1,y1,x2,y2,color=INK,lw=1,dash=False):
 paint(None,color,lw)
 if dash:c.setDash(5,4)
 c.line(x1,-y1,x2,-y2)
 if dash:c.setDash()
def poly(points,fill=None,stroke=INK,lw=1):
 p=c.beginPath()
 p.moveTo(points[0][0],-points[0][1])
 for x,y in points[1:]:p.lineTo(x,-y)
 p.close()
 c.drawPath(p,**paint(fill,stroke,lw))
def circle(x,y,r,fill=WHITE,stroke=INK,lw=1):
 c.circle(x,-y,r,**paint(fill,stroke,lw))
def font(bold):return 'Helvetica-Bold' if bold else 'Helvetica'
def text(x,y,s,size=14,color=INK,bold=False,align='left'):
 s=str(s); c.setFillColor(HexColor(color));c.setFont(font(bold),size)
 {'left':c.drawString,'center':c.drawCentredString,'right':c.drawRightString}[align](x,-y,s)
def label(x,y,s):text(x,y,s.upper(),13,TEAL,True)
def note(x,y,width,s,size=14,color=INK):
 buf=''
 for word in s.split():
  if stringWidth(buf+' '+word,font(False),size)>width and buf:
   text(x,y,buf,size,color);y+=size*1.36;buf=''
  buf=(buf+' '+word).strip()
 if buf:text(x,y,buf,size,color)
 return y+size*1.36
def arrow(x1,y1,x2,y2,color=TEAL,lw=2):
 t=math.atan2(y2-y1,x2-x1)
 line(x1,y1,x2,y2,color,lw)
 poly([(x2,y2)]+[(x2-10*math.cos(t+a),y2-10*math.sin(t+a)) for a in (-.42,.42)],color,color)
def dim(x1,y1,x2,y2,label):
 line(x1,y1,x2,y2,MUTED,.75)
 for x,y in ((x1,y1),(x2,y2)):line(x-4,y+4,x+4,y-4,MUTED)
 c.saveState();c.translate((x1+x2)/2,-(y1+y2)/2)
 if x1==x2:c.rotate(90)
 text(0,-7,label,12,MUTED,False,'center');c.restoreState()
def plan(x,y,w,objects=True):
 s=w/L
 def pt(u,v):return (x+u*s,y+(W-v)*s)
 rect(x,y,w,W*s,WHITE,INK,4)
 if objects:
  for name,(a,b,u,v,h) in OBJECTS.items():
   X,Y=pt(a,b+v)
   rect(X,Y,u*s,v*s,PALE,MUTED,.85)
   if name=='Shower':
    line(X,Y,X+u*s,Y+v*s,MUTED,.7);line(X+u*s,Y,X,Y+v*s,MUTED,.7)
   if name in ('Sink','Vanity','WC'):rect(X+3,Y+4,u*s-6,v*s-9,WHITE,MUTED,.7)
 for key,(face,a,b,h,z) in OPENINGS.items():
  X,Y=pt(a,0 if face=='Front' else W)
  line(X,Y,X+b*s,Y,WHITE,6)
  if key=='D1':
   line(X,Y,X,Y-b*s,TEAL,1.7)
   paint(None,MUTED,.8);c.arc(X-b*s,-Y-b*s,X+b*s,-Y+b*s,0,90)
  else:rect(X,Y-2.3,b*s,4.6,SKY,BLUE,1)
 for lo,hi in [(0,180),(980,W)]:
  X,Y=pt(PART[0],hi);rect(X,Y,100*s,(hi-lo)*s,INK,None)
 line(*pt(9560,980),*pt(9560,1780),TEAL,2)
 return pt

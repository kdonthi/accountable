"""Run with Python 3 and reportlab. Regenerates the fixed Cypress 40 study."""
from pathlib import Path
import json
from reportlab.pdfgen import canvas
import drawing, architecture, interiors, structure, systems
from drawing import *

out=Path(__file__).resolve().parent
sheets=architecture.sheets+interiors.sheets+architecture.schedules+structure.sheets+systems.sheets
drawing.all_sheets=sheets
assert len(sheets)==len({s[0] for s in sheets})==30
for face in ['Front','Back']:
 end=0
 for f,x,w,h,z in sorted(OPENINGS.values(),key=lambda r:r[1]):
  if face==f:
   assert end<=x<x+w<=L and 0<=z<z+h<=H
   end=x+w
for k,(x,y,w,d,h) in OBJECTS.items():
 assert 0<=x<x+w<=L and 0<=y<y+d<=W and 0<h<=H
 assert x+w<=PART[0] or x>=PART[1]
 for name,(u,v,a,b,_) in OBJECTS.items():
  if name==k or {k,name} in [{'Sink','Counter'},{'Hob','Counter'}]:continue
  assert x+w<=u or u+a<=x or y+d<=v or v+b<=y,(k,name)
assert PART[1]-PART[0]==100 and D2[0]+D2[1]<=W
model={'units':'mm','origin':'Front left finished floor. X right, Y toward back, Z up. Coordinates are nominal.','shell':EX,'finished':[L,W,H],
 'partitionX':PART,'D2_start_width_height':D2,'exterior_face_x_width_height_sill':OPENINGS,'objects_x_y_width_depth_height':OBJECTS,
 'notes':'Hob and sink are worktop inserts. Outer datum offsets are assumed. No parcel or engineering data.',
 'siteExampleOnly':{'size':[24000,16000],'origin':[5000,6000]},'floorAllowance':230}
(out/'model.json').write_text(json.dumps(model,indent=2)+'\n')
doc=canvas.Canvas(str(out/'Cypress-40.pdf'),pagesize=(1440,900),invariant=1)
drawing.c=doc
doc.setTitle('Cypress 40 | 30-sheet container home study')
doc.setAuthor('Home Design Engine')
register=['# Cypress 40 decision register','','[Open the PDF](Cypress-40.pdf) · [Geometry snapshot](model.json)','','The brief fixes the 40 ft high cube, single-level home, essential uses and Monterey County context. The layout, dimensions inside the shell, site example and equipment choices are illustrative. Inputs below include assumptions inherited from other sheets. Calculations describe this design only. No parcel, approvals or product certifications are supplied.','']
register.extend([
'## Reading the model',
'',
'This is a single worked example. The home-diagrams renderer expects a conventional home and garage. This study uses a separate [vector drawing module](drawing.py) for a container. The JSON is an exported snapshot. Some dimensions, service symbols and annotations are placed directly in drawing code.',
'',
'| Change | Records to revisit | Sheets to compare |',
'| --- | --- | --- |',
'| Move the galley window | W4, sink center, worktop height and product data | A101, A201, A301, A302, A401, A502, A601, S103, S104, EN101 |',
'| Resize the shower | Shower, WC, D2, drain and fixture ports | A103, A402, A503, A602, P101, P102 |',
'| Change the interior lining | Finished width, usable height and equipment clearance | A102, A301, A302, A501, EN101 |',
'| Select a parcel | Replace the test lot with a survey, orientation, site conditions and service locations | C101, C102, S101, S105, M101, E101, P101, P102, EN101 |',
'',
'The set deliberately leaves structural sizing, utility routing, site-specific details, life safety validation and energy certification to the design team. Do not use it as verified training labels for those decisions.',
''])
for i,(key,title,sub,given,ai,derived,review,draw) in enumerate(sheets,1):
 doc.bookmarkPage(key);doc.addOutlineEntry(key+'   '+title,key)
 doc.saveState();doc.translate(0,900)
 rect(0,0,1440,900,PALE,None)
 rect(30,30,1020,840,WHITE,None)
 rect(1070,30,340,840,WHITE,None)
 rect(60,56,13,13,GREEN,None)
 text(83,68,'HOME DESIGN ENGINE     /     CYPRESS 40                                      CONCEPT STUDY     /     R01',13,TEAL,True)
 text(60,115,title,33,INK,True)
 text(60,146,sub,17,MUTED)
 doc.saveState();doc.translate(60,-165);draw();doc.restoreState()
 text(60,849,'MONTEREY COUNTY, CA     /     CONCEPT ONLY     /     NOT FOR PERMIT OR CONSTRUCTION',12,RUST,True)
 text(1020,849,'G002    /    INDEX',13,TEAL,True,'right')
 doc.linkRect('','G002',(884,-860,1027,-833),relative=1,thickness=0)
 text(1096,93,key,40,INK,True)
 text(1382,88,f'{i:02} / 30',16,MUTED,True,'right')
 for j,(cap,value,col) in enumerate([('Sheet inputs',given,SKY),('AI proposal',ai,MINT),('Derived from model',derived,SAND),('Professional review',review,PEACH)]):
  y=124+j*171
  rect(1092,y,296,157,col,None)
  text(1108,y+26,cap.upper(),13,INK,True)
  end=note(1108,y+52,264,value,14.5)
  assert end<=y+172,(key,cap,end-y)
 text(1096,829,'MM UNLESS NOTED    /    DO NOT SCALE',12,MUTED,True)
 text(1096,850,'Unverified template dimensions',13,MUTED)
 doc.restoreState();doc.showPage()
 register.extend([f'## [{key} · {title}](Cypress-40.pdf#page={i})','',f'- **Inputs** — {given}',f'- **AI proposal** — {ai}',f'- **Derived** — {derived}',f'- **Review** — {review}',''])
doc.save()
(out/'decisions.md').write_text('\n'.join(register))

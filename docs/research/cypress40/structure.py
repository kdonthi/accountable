"""Concept studies. Exterior and finish coordinates intentionally stay separate."""
from drawing import *

XL, YL, ZL = EX


def badge(x, y, name, color=TEAL):
    circle(x, y, 13, WHITE, color, 1.4)
    text(x, y+4, name, 12, color, True, 'center')


def question(x, y, tag, heading, body, width=274):
    badge(x+14, y, tag, RUST)
    text(x+38, y+5, heading, 15, INK, True)
    note(x, y+32, width, body, 14, MUTED)


def perimeter(x, y, w, fill):
    d = w*YL/XL
    rect(x, y, w, d, fill, INK, 2)
    dim(x, y-22, x+w, y-22, f'{XL:,} mm')
    dim(x-22, y, x-22, y+d, f'{YL:,} mm')
    return d


def foundation():
    label(15, 23, '01    Shell outline above proposed foundation')
    text(940, 23, 'PLAN   /   EXTERIOR', 12, MUTED, True, 'right')
    x, y, w = 87, 98, 790
    d = perimeter(x, y, w, SKY)
    for i, (u, v) in enumerate([(0,1), (1,1), (1,0), (0,0)]):
        a, b = x+u*w, y+v*d
        line(a, b, x+w/2, y+d/2, BLUE, .8, True)
        line(a-10, b, a+10, b, INK, 1)
        line(a, b-10, a, b+10, INK, 1)
        badge(a+(2*u-1)*22, b+(2*v-1)*22, 'ABCD'[i], BLUE)
    rect(326, y+d/2-28, 312, 56, WHITE, None)
    text(482, y+d/2-2, 'SHELL PROJECTION', 13, BLUE, True, 'center')
    text(482, y+d/2+17, f'{XL*YL/1e6:.2f} m²  /  bearing area unknown', 13, INK, False, 'center')
    text(482, 281, 'FRONT   /   ENTRY FACE', 12, MUTED, True, 'center')
    text(482, 312, 'A through D identify survey corners only. Support positions and reactions remain open.', 14, BLUE, True, 'center')
    line(15, 336, 946, 336, PALE)
    label(15, 370, '02    Ground interface   /   schematic')
    rect(64, 403, 360, 360*ZL/XL, SKY, INK, 1.6)
    text(244, 451, 'EXTERIOR ENVELOPE', 13, BLUE, True, 'center')
    for a in [124,244,364]:
        line(a, 490, a, 560, RUST, 1, True)
        badge(a, 525, '?', RUST)
    rect(32, 560, 424, 52, SAND, None)
    for a in range(32, 433, 16):
        line(a, 582, a+20, 562, GOLD, .8)
    text(244, 602, 'GROUND PROFILE UNKNOWN', 12, INK, True, 'center')
    text(244, 637, 'Grade and floor elevations require a survey.', 13, MUTED, False, 'center')
    for i, (heading, body) in enumerate([
        ('Survey the site', 'What are the slope, drainage paths and finished entry level?'),
        ('Investigate the soil', 'What bearing, settlement and groundwater conditions apply?'),
        ('Design the foundation', 'Where can the shell transfer loads? Resolve support type, anchorage and uplift together.')]):
        question(502, 395+94*i, str(i+1), heading, body, 426)


def shell():
    label(15, 24, '01    Load questions around the finished volume')
    text(942, 24, 'OBLIQUE   /   SCHEMATIC', 12, MUTED, True, 'right')
    def p(x, y, z):
        return 70+x*.056+y*.065, 376-z*.070-y*.041
    def face(vertices, fill, color=INK, lw=1.5):
        poly([p(*v) for v in vertices], fill, color, lw)
    face([(0,0,0),(L,0,0),(L,0,H),(0,0,H)], SKY)
    face([(L,0,0),(L,W,0),(L,W,H),(L,0,H)], PALE)
    face([(0,0,H),(L,0,H),(L,W,H),(0,W,H)], MINT)
    for key, (wall, start, width, height, sill) in OPENINGS.items():
        if wall != 'Front':
            continue
        end, head = start+width, sill+height
        face([(start,0,sill),(end,0,sill),(end,0,head),(start,0,head)], WHITE, BLUE)
        a,b = p(start+width/2, 0, sill+height/2)
        text(a,b+4,key,12,BLUE,True,'center')
    for u in [2200, 5000, 7800, 10600]:
        a,b = p(u,W*.64,H)
        arrow(a, b-59, a, b, TEAL, 2)
    badge(220, 68, '1', RUST)
    for b in [218, 270, 322]:
        arrow(941,b,829,b,RUST,2)
    badge(920, 181, '2', RUST)
    line(70, 407, 731, 407, RUST, 1.2, True)
    badge(400,407,'3',RUST)
    text(70, 442, 'Front openings shown. Arrows identify actions to investigate. No member layout or force magnitudes are shown.', 14, MUTED)
    line(15, 471, 945, 471, PALE)
    for i, (heading, body) in enumerate([
        ('Gravity', 'Which parts of the shell carry roof and floor loads? Inspect the rails, posts and panels before assigning a role.'),
        ('Lateral forces', 'How will the modified walls resist wind and earthquake forces? Check both directions and the effect of openings.'),
        ('Transfer to ground', 'How do gravity, sliding and uplift forces reach the foundation? Establish reactions before detailing connections.')]):
        question(18+i*316, 514, str(i+1), heading, body, 286)


def openings():
    label(15, 22, '01    Elevations projected from the same left end')
    text(943, 22, 'FINISHED DIMENSIONS   /   mm', 12, MUTED, True, 'right')
    scale = 752/L
    rows = []
    for j, side in enumerate(['Front', 'Back']):
        base = 209+j*206
        text(12, base-81, side.upper(), 14, INK, True)
        text(12, base-59, 'x = 0', 12, MUTED)
        rect(100, base-H*scale, L*scale, H*scale, PALE, INK, 1.5)
        dim(896,base-H*scale,896,base,str(H))
        cursor = 0
        for key, (wall, start, width, height, sill) in sorted(OPENINGS.items(), key=lambda item:item[1][1]):
            if wall != side:
                continue
            rows.append((key, side, start, width, sill, height, sill+height, start+width))
            x, y = 100+start*scale, base-(sill+height)*scale
            rect(x,y,width*scale,height*scale,WHITE,BLUE,1.5)
            text(x+width*scale/2, y+height*scale/2+4,key,12,BLUE,True,'center')
            if (start-cursor)*scale > 24:
                text(100+(start+cursor)*scale/2,base-14,str(start-cursor),12,MUTED,False,'center')
            cursor = start+width
        text(100+(L+cursor)*scale/2,base-14,str(L-cursor),12,MUTED,False,'center')
    text(100, 237, 'Gray numbers show horizontal gaps along the finished wall.', 13, MUTED)
    label(15, 452, '02    Opening coordinates   /   finish floor at z = 0')
    cols = [28, 120, 253, 379, 503, 615, 744, 856]
    for i,row in enumerate([('ID','FACE','START X','WIDTH','SILL Z','HEIGHT','HEAD Z','END X')]+rows):
        y=465+i*26
        rect(15,y,930,26,INK if not i else (SKY if i%2 else WHITE),None)
        for x, value in zip(cols,row):
            text(x,y+18,str(value),12 if not i else 13,WHITE if not i else INK,not i or x==28)


def interfaces():
    label(15, 24, '01    Interface locator   /   finished plan')
    text(941, 24, 'CONNECTIONS UNRESOLVED', 12, RUST, True, 'right')
    point = plan(62, 88, 836, False)
    for tag, key in [('A','D1'), ('B','W4'), ('C',None)]:
        if key:
            face, start, width, *_ = OPENINGS[key]
            x,y = point(start+width/2, W if face=='Back' else 0)
        else:
            x,y = point(sum(PART)/2, W)
        end = y+(42 if y>160 else -38)
        line(x,y,x,end,RUST)
        circle(x,y,5,WHITE,RUST,1.6)
        badge(x,end,tag,RUST)
    line(15,312,945,312,PALE,2)
    label(15,342,'02    Enlarged interface diagrams   /   schematic')
    for i, (heading, body) in enumerate([
        ('D1   /   Entry threshold','Does the door affect the lower rail? Coordinate the frame, floor edge and exterior landing once the entry level is known.'),
        ('W4   /   Window above sink','How will the window frame attach at the sill and jambs? Resolve water protection and separation from the counter.'),
        ('P1   /   Bath partition','Where can partition restraints attach? Verify the ceiling substrate, movement allowance and sliding door clearance.')]):
        x = 18+316*i
        question(x,527,'ABC'[i],heading,body,286)
        if i<2:
            line(x+299,368,x+299,636,PALE,1.5)
    rect(55,378,92,96,SKY,BLUE,1.4)
    line(32,474,272,474,INK,2)
    circle(147,474,15,None,RUST,1.6)
    line(160,465,186,446,RUST)
    text(191,447,'Floor edge',13,RUST)
    _,_,width,height,sill = OPENINGS['W4']
    top = OBJECTS['Counter'][4]
    sc = .11
    rect(377,372,width*sc,height*sc,SKY,BLUE,1.4)
    bottom = 372+height*sc
    counter = bottom+(sill-top)*sc
    line(351,counter,529,counter,INK,2)
    circle(498,bottom,15,None,RUST,1.6)
    dim(555,bottom,555,counter,str(sill-top))
    text(437,490,'Counter top',12,MUTED,False,'center')
    line(691,389,903,389,INK,2)
    rect(781,389,14,96,PALE,INK,1.4)
    circle(788,389,15,None,RUST,1.6)
    line(800,398,821,421,RUST)
    text(824,427,'Head',13,RUST)
    text(666,411,'Ceiling',13,MUTED)


def roof():
    label(15,23,'01    Roof projection   /   exterior')
    text(940,23,'NO EQUIPMENT PLANNED',12,MUTED,True,'right')
    d = perimeter(87,96,790,MINT)
    for i, (x,y) in enumerate([(87,96+d/2),(482,96),(877,96+d/2),(482,96+d)]):
        badge(x,y,'ABCD'[i],TEAL)
    text(482,172,f'{XL*YL/1e6:.2f} m²  /  horizontal projection',19,TEAL,True,'center')
    text(482,196,'Slope, outlets and discharge route are open.',14,INK,False,'center')
    text(482,294,'D faces the entry. Inspect all four edges for seams, damage and signs of standing water.',14,MUTED,False,'center')
    line(15,322,946,322,PALE,2)
    label(15,357,'02    Transverse profile   /   exterior limits')
    x,y,w=118,409,174
    h=w*ZL/YL
    rect(x,y,w,h,PALE,INK,1.5)
    line(x,y,x+w,y,TEAL,3)
    dim(x-22,y,x-22,y+h,f'{ZL:,} mm')
    dim(x,y+h+30,x+w,y+h+30,f'{YL:,} mm')
    badge(x,y,'D')
    badge(x+w,y,'B')
    text(205,511,'Shell envelope',14,INK,True,'center')
    text(205,534,'Pitch unknown',13,MUTED,False,'center')
    label(426,357,'03    Roof review sequence')
    for i,(heading,body) in enumerate([
        ('Inspect the existing roof','Measure the actual profile and identify corrosion, prior repairs and low spots. Check the edge connections.'),
        ('Establish design loads','Assess added finish weight, maintenance loads, wind uplift and potential water accumulation.'),
        ('Coordinate drainage and services','Where can water discharge safely? Locate any proposed vents before assessing penetrations and waterproofing.')]):
        question(426,397+94*i,str(i+1),heading,body,488)


sheets = [
    ('S101','Foundation review plan','Survey references and unresolved ground conditions',
     'One container. No parcel, survey, soil report or ground elevations supplied.',
     'I used the four shell corners as survey references and left the support layout open.',
     f'The exterior rectangle covers {XL*YL/1e6:.2f} m². Its diagonal is {math.hypot(XL,YL)/1000:.3f} m.',
     'A surveyor, geotechnical specialist and structural engineer must establish site conditions and design the supports.',foundation),
    ('S102','Shell and load paths','Questions for structural framing review before any changes to the shell',
     'The finished interior measures 11,800 x 2,200 x 2,400 mm. The original framing condition is unknown.',
     'I separated gravity, lateral and foundation questions to guide the shell inspection.',
     f'{sum(v[0]=="Front" for v in OPENINGS.values())} proposed front openings project onto the finished face. See S103 for both sides.',
     'Trace load paths through the actual framing and assess whether changes require reinforcement or temporary support.',shell),
    ('S103','Proposed opening map','Both faces read from the same model origin. Dimensions describe finished openings only.',
     'The plan places an entry and five windows in the two long walls.',
     'I kept the back wall in plan coordinates so offsets on both faces can be compared directly.',
     'End X equals start plus width. Head Z equals sill plus height. Wall gaps exclude finish allowances at the ends.',
     'Survey steel positions and obtain product clearances. A structural engineer must review each opening before cutting.',openings),
    ('S104','Connection interfaces','Three locations where the proposed interior meets the shell or its finishes',
     'The layout includes a front door, a window over the sink and a sliding bathroom door.',
     'I marked three junctions for review and left fasteners and attachment methods unspecified.',
     f'W4 has {OPENINGS["W4"][4]-OBJECTS["Counter"][4]} mm between the counter top and the finished sill.',
     'Check substrates, corrosion protection, water entry and movement. Coordinate attachment details with the engineer.',interfaces),
    ('S105','Roof design review','Projected footprint and inspection questions for the roof and its edges',
     'No roof equipment is planned. The roof profile, condition and drainage route are unknown.',
     'I indexed the edges for inspection and left slopes and drain locations open.',
     f'The {XL:,} x {YL:,} mm outline gives a plan area only. Actual surface area depends on the roof profile.',
     'Verify roof capacity, connections and drainage with the design team. Review any new penetration or added load.',roof)]

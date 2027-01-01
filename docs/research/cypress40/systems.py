"""Service concepts for Cypress 40. Lines express relationships only."""
from drawing import *


def base(name, legend):
    label(20, 24, name)
    text(940, 24, legend, 13, MUTED, False, 'right')
    p = plan(40, 89, 880)
    text(40, 285, 'ENTRY FACE', 12, MUTED, True)
    text(940, 285, 'BATH', 12, MUTED, True, 'right')
    return p


def mark(pt, s, color=TEAL, r=12):
    x, y = pt
    circle(x, y, r, WHITE, color, 1.8)
    text(x, y+4, s, 12, color, True, 'center')


def callout(pt, title, above=True, x=None, color=TEAL):
    a, b = pt
    y = 53 if above else 313
    end = a if x is None else x
    mid = 73 if above else 297
    line(a, b, a, mid, color, .85)
    line(a, mid, end, mid, color, .85)
    line(end, mid, end, y+7 if above else y-13, color, .85)
    text(end, y+4, title, 13, color, True, 'center')


def schedule(title, heads, rows, widths=(172, 306, 442), top=359):
    label(20, top, title)
    height = (637-top-50)/len(rows)
    rect(20, top+15, 920, 34, INK, None)
    for i, row in enumerate([heads]+rows):
        x = 20
        y = top+49+(i-1)*height
        if i:
            rect(x, y, 920, height, PALE if i%2 else WHITE, None)
            line(x, y+height, 940, y+height, MUTED, .35)
        for j, (item, width) in enumerate(zip(row, widths)):
            if i:
                note(x+12, y+20, width-24, item, 13, TEAL if j == 0 else INK)
            else:
                text(x+12, top+37, item, 12, WHITE, True)
            x += width


def mechanical():
    p = base('01   AIR MOVEMENT STUDY', 'Arrows indicate intent only. Outside equipment location remains open.')
    head = p(2800, 2020)
    hood = p(*center("Hob"))
    fan = p(10900, 1100)
    for target in [(880, 810), (2940, 550), (5550, 870)]:
        arrow(*head, *p(*target), TEAL, 2)
    callout(head, 'Room unit')
    for pt, name in [(hood, 'Cooking exhaust'), (fan, 'Bath exhaust')]:
        callout(pt, name, True, color=RUST)
        arrow(*pt, pt[0], 77, RUST, 2)
    for xy, s, c in [(head, 'A', TEAL), (hood, 'B', RUST), (fan, 'C', RUST)]:
        mark(xy, s, c)
    text(318, 309, 'Shared studio', 14, TEAL, True, 'center')
    text(798, 309, 'Separate bathroom', 14, RUST, True, 'center')
    schedule('02   EQUIPMENT AND OPEN QUESTIONS',
             ('REFERENCE', 'PROPOSED ROLE', 'WHAT IS STILL UNKNOWN'), [
        ('A   Room unit', 'A wall unit heats and cools the open studio.', 'Check air distribution at the bed and behind the partition. Locate the outdoor unit and condensate outlet.'),
        ('B   Hood', 'Collect cooking vapour above the hob.', 'Coordinate the hood with the counter, window W4 and the exterior wall.'),
        ('C   Bath fan', 'Remove moisture from the enclosed bath.', 'Choose a discharge point and check the path for replacement air with the door closed.'),
        ('Whole home', 'Allow for outdoor air during normal use.', 'The outdoor air system, operating schedule and heating and cooling loads remain open.') ])


def electrical():
    p = base('01   POWER DEMAND LOCATIONS', 'Tags identify uses. The plan leaves outlet positions and wiring open.')
    for pos, tag, title, above, shift in [
        ((1270, 1360), '1', 'Bedside', True, 0),
        ((3750, 1620), '2', 'Living', True, 0),
        ((5500, 1850), '3', 'Storage', True, 0),
        (center('Hob'), '4', 'Cooking', True, 0),
        (center('Fridge'), '5', 'Cold storage', True, -10),
        (center('Vanity'), '6', 'Vanity', True, 20),
        ((10900, 1100), 'C', 'Bath fan', False, -15),
        ((2800, 2020), 'A', 'Room unit', False, 0)]:
        pt = p(*pos)
        c = BLUE if tag.isalpha() else TEAL
        callout(pt, title, above, pt[0]+shift, c)
        mark(pt, tag, c)
    schedule('02   INPUTS FOR THE ELECTRICAL DESIGN',
             ('PLAN TAGS', 'USE', 'DECISION STILL NEEDED'), [
        ('1 / 2 / 3', 'Charging, portable lamps and storage accessories', 'Confirm furniture locations and which devices the resident expects to use.'),
        ('4 / 5', 'Hob, hood B, countertop appliances and refrigerator', 'Select appliances. Record each energy source and rated demand.'),
        ('6 / C', 'Grooming equipment and exhaust fan', 'Confirm the bathroom equipment and its controls.'),
        ('A / unplaced', 'Space conditioning and water heating', 'Select equipment and confirm demand alongside lighting on E102.'),
        ('Site connection', 'Incoming supply and distribution', 'Utility details, service location, panel position and circuit layout remain open.') ])


def lighting():
    p = base('01   CEILING LIGHT GROUPS', 'Circles show proposed light points. Shared letters indicate a control group.')
    groups = [
        ('A', 'Sleep', [(1400, 1100)], TEAL),
        ('B', 'Living', [(3200, 1100), (4500, 1100)], BLUE),
        ('C', 'Entry', [(5510, 950)], TEAL),
        ('D', 'Worktop', [(6750, 1450), (7850, 1450)], BLUE),
        ('E', 'Bathroom', [(10450, 1100)], TEAL)]
    for tag, title, points, color in groups:
        a, b = p(*points[0])
        c, d = p(*points[-1])
        if a != c:
            line(a, b, c, d, color, 1, True)
        callout((a, b), title, True, (a+c)/2, color)
        for pt in points:
            x, y = p(*pt)
            circle(x, y, 17, WHITE, color, .6)
            mark((x, y), tag, color)
    callout(p(5250, 0), 'Entry door D1', False)
    callout(p(9650, 580), 'Sliding door D2', False)
    schedule('02   CONTROL INTENT    /    %d PROPOSED LIGHT POINTS' % sum(len(g[2]) for g in groups),
             ('GROUP', 'LIGHT POINTS', 'RESIDENT USE'), [
        ('A   Sleep', '1 general light', 'Turn off the sleeping area independently from the sofa area.'),
        ('B   Living', '2 lights together', 'Change the seating area lighting without lighting the bed.'),
        ('C   Entry', '1 arrival light', 'Light the path from the exterior door to the wardrobe.'),
        ('D   Worktop', '2 task lights together', 'Light the cooking and sink areas while preparing food.'),
        ('E   Bathroom', '1 general light', 'Use the enclosed room independently. Mirror and shower lighting need a separate review.') ])


# Use the same fixture references in both plumbing views.
def center(key):
    x, y, w, d, _ = OBJECTS[key]
    return x+w/2, y+d/2


fixtures = [(tag, title, *center(key)) for tag, title, key in [
    ('K', 'Kitchen sink', 'Sink'), ('V', 'Vanity', 'Vanity'),
    ('T', 'WC', 'WC'), ('S', 'Shower', 'Shower')]]
span = fixtures[-1][2]-fixtures[0][2]


def water():
    p = base('01   WATER USE POINTS', 'Blue indicates cold water. Rust indicates a proposed hot water connection.')
    for tag, title, x, y in fixtures:
        pt = p(x, y)
        callout(pt, title, tag != 'S', pt[0]-8 if tag=='T' else pt[0], BLUE)
        mark(pt, tag, BLUE)
        if tag != 'T':
            circle(pt[0]+12, pt[1]+9, 5, RUST, WHITE)
    label(20, 359, '02   SUPPLY RELATIONSHIPS    /    NO PIPE ROUTES SHOWN')
    for x, title in zip([425, 565, 705, 845], [f[1] for f in fixtures]):
        text(x, 414, title, 14, INK, True, 'center')
    for y, title, color, fill in [(464, 'Cold supply', BLUE, SKY), (538, 'Hot supply', RUST, PEACH)]:
        rect(20, y-21, 217, 42, fill, None)
        text(36, y+5, title, 15, color, True)
        for x in [425,565,705,845]:
            active = x != 705 or color == BLUE
            rect(x-61,y-21,122,42,fill if active else PALE,None)
            text(x,y+5,'Yes' if active else '-',14,color if active else MUTED,True,'center')
    note(20, 606, 900, 'The building model includes no water heater or utility entry point. Select a heat source and reserve space for the heater before drawing supply lines.')


def waste():
    p = base('01   FIXTURES WITH DRAINAGE DEMAND', 'Tags match P101. Drain positions within each fixture remain open.')
    for tag, title, x, y in fixtures:
        pt = p(x, y)
        callout(pt, title, tag != 'S', color=RUST)
        mark(pt, tag, RUST)
    dim(p(fixtures[0][2], 0)[0], 280, p(fixtures[-1][2], 0)[0], 280, '%g mm' % span)
    text(40, 315, 'Dimension measures the distance along the home between the sink and shower symbols.', 13, MUTED)
    schedule('02   DRAINAGE AND VENT COORDINATION',
             ('REFERENCE', 'KNOWN LOCATION', 'OPEN QUESTION'), [
        ('K   Sink', 'Inside the galley cabinet, left of the partition.', 'Where does the cabinet leave room for drainage and vent connections?'),
        ('V / T', 'Vanity and WC share the rear side of the bath.', 'How do fixture outlets align with the floor supports and the window above the vanity?'),
        ('S   Shower', 'In the front corner, opposite the WC.', 'Can the floor assembly accommodate the selected shower base and drain?'),
        ('Vent system', 'No vent route or termination is assigned.', 'Which surfaces can accept vent openings after the shell and openings are reviewed?'),
        ('Site discharge', 'No parcel or sewer information is available.', 'What receiving system and connection elevation will the site provide?') ])


def energy():
    label(20, 24, '01   OPENING AREAS BY FACE    /    FINISHED INTERIOR REFERENCE')
    text(940, 24, 'Blue = window    /    Rust = door', 13, MUTED, False, 'right')
    k = 765/L
    for i, face in enumerate(['Front','Back']):
        y = 51+i*188
        rect(20, y, 765, H*k, PALE, INK, 1)
        area = 0
        for name,(side, x, w, h, sill) in OPENINGS.items():
            if side != face:
                continue
            door = name.startswith('D')
            if not door:
                area += w*h/1e6
            xx, yy = 20+x*k, y+(H-h-sill)*k
            col = RUST if door else BLUE
            rect(xx,yy,w*k,h*k,PEACH if door else SKY,col,1.2)
            text(xx+w*k/2, yy+h*k/2+4, name, 12, col, True, 'center')
        text(818, y+48, face.upper(), 13, MUTED, True)
        text(818, y+82, '%.2f m²' % area, 20, BLUE, True)
        text(818, y+104, 'Window area', 13, MUTED)
    windows = sum(w*h for key,(_,_,w,h,_) in OPENINGS.items() if key.startswith('W'))/1e6
    schedule('02   MODEL INPUTS    /    ENERGY PERFORMANCE REMAINS UNKNOWN',
             ('QUANTITY', 'VALUE FROM GEOMETRY', 'LIMIT OF THIS INPUT'), [
        ('Interior rectangle', '%.2f m²   /   %.2f m³' % (L*W/1e6,L*W*H/1e9), 'Includes the partition and furniture. The volume uses the full ceiling height.'),
        ('Window openings', '%.2f m² across both faces' % windows, 'Includes frames. Glass properties, orientation and external shading remain unknown.'),
        ('Exterior door', '%.2f m² opening' % (OPENINGS['D1'][2]*OPENINGS['D1'][3]/1e6), 'The door material and any glazed portion have yet to be selected.') ], top=425)


sheets = [
('M101','Heating, cooling and ventilation','Proposed room equipment and exhaust functions',
 'The studio includes a hob. A sliding door separates the shower and WC from the studio.',
 'Try one room unit in the studio and separate exhaust at the hob and bath.',
 'The bathroom sits beyond the partition, outside the direct air path shown.',
 'Review loads, outdoor air, noise, condensation and exterior equipment locations.', mechanical),
('E101','Power demand locations','Equipment and resident activities that may require electricity',
 'The plan locates furniture, a galley and a bathroom. No utility service is specified.',
 'Group demand by activity and identify mechanical equipment separately.',
 'Six activity locations and two mechanical tags appear on the plan. Hood B shares cooking location 4.',
 'Confirm equipment ratings, supply, distribution and outlet layout with an electrical designer.', electrical),
('E102','Lighting and controls','A reflected ceiling study with the entry side at the bottom',
 'The open room supports sleep, seating, entry and cooking. The bath is enclosed.',
 'Give each activity independent control. Pair lights over seating and the worktop.',
 'Five groups contain seven proposed ceiling lights. Dashed lines link lights in a group.',
 'Review light levels, glare, switching locations and fixture selection for the bathroom.', lighting),
('P101','Water supply','Which fixtures need cold water and which also need hot water?',
 'The galley has a sink. The bath includes a vanity, WC and shower.',
 'Study a shared hot water source for the sinks and shower. Leave its location open.',
 'Four fixtures use cold water. Three also use hot water in this study.',
 'Confirm the source, heater, delivery conditions and available routing space.', water),
('P102','Drainage and venting','Fixture locations and questions for the plumbing designer',
 'The same four fixtures shown on P101 require drainage. Site elevations are unavailable.',
 'Use the sink and shower as the limits of the fixture study.',
 f'The symbols span {span/1000:.2f} m along the home. Actual drain lengths depend on the selected fixtures and routes.',
 'Review the floor structure, drainage, venting and site connection together.', waste),
('EN101','Energy model inputs','Both faces use the same left end as the plan. These are opening diagrams.',
 'Use the finished interior dimensions and the scheduled window and entry openings.',
 'Count full window openings separately from the entry door. Leave compass orientation open.',
 'Multiply each width by its height, then sum the window areas for each face.',
 'Confirm climate, orientation, envelope properties, air leakage and equipment performance before modeling.', energy)]

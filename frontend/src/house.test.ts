import { test, expect } from 'vitest'
import { changes, format, type Snapshot, type Model } from './house'

function snap(id: string, width: number): Snapshot {
  return {
    source: id,
    model: {
      systems: {} as Model['systems'],
      header: { catalog: 'Demo@1' },
      materials: {},
      spaces: [],
      classes: {},
      catalog: '',
      hosts: {},
      wallType: 'PartitionA',
      assumption: '',
      gaps: [],
      inside: [],
      objects: [{ id, kind: 'window', fields: { width }, line: 4 }],
    },
  }
}

test('compare stable IDs and exact dimensions', () => {
  expect(changes(snap('W', 1000), snap('W', 1501))).toEqual([
    'Window · width changed from 1 mm to 1.501 mm',
  ])
  expect(changes(snap('W', 1000), snap('D', 1000))).toEqual(['Added Window', 'Removed Window'])
  expect(format([0, 250000])).toBe('0 × 250 mm')
})
test('report source-only changes separately', () => {
  const a = snap('W', 1000)
  expect(changes(a, a)).toEqual([])
  expect(changes(a, { ...a, source: '# note' })).toEqual(['Source formatting or comments changed'])
})

import { patch, region, move } from './edit'
import { camera } from './Model'
test('visual edits preserve quoted text, comments and unrelated units', () => {
  const o = { id: 'W', line: 2, kind: 'window', fields: { wall: 'South', offset: 500000 } }
  const m = snap('W', 1).model
  m.inside = [11800000, 2200000, 2400000]
  const source = '\nwindow W wall=South offset=50cm width=1m # offset=70cm\n'
  expect(patch(source, o, move(m, o, 100, 0))).toBe(source.replace('50cm', '600mm'))
  expect(patch('room R label="A # at=1m" at=(1m,2m)', { ...o, line: 1 }, { at: '(3m,2m)' })).toBe(
    'room R label="A # at=1m" at=(3m,2m)',
  )
})
test('shared uses resolve to the same floor span', () => {
  const m = snap('W', 1).model
  m.inside = [11800000, 2200000, 2400000]
  m.objects.push({
    kind: 'wall',
    id: 'P1',
    line: 8,
    fields: { from: [4000000, 0], to: [4000000, 2200000] },
  })
  expect(region(m, 1500)).toEqual([0, 4000])
  expect(region(m, 3500)).toEqual(region(m, 1500))
  expect(region(m, 4500)).toEqual([4000, 11800])
})
test('rotated drag maps back to the same floor displacement', () => {
  for (const angle of [0, 0.26, 1.5, 3.2]) {
    const c = camera(angle)
    const [x, y] = c.delta(...c.project(520, -110, 0))
    expect(x).toBeCloseTo(520)
    expect(y).toBeCloseTo(-110)
  }
})

import { align } from './snap'
test('edge and center alignment, free movement and wall axis guides', () => {
  const m = snap('W', 1).model
  m.inside = [11800000, 2200000, 2400000]
  const rug = {
    kind: 'fixture',
    id: 'Rug',
    line: 2,
    fields: { at: [500000, 500000], size: [500000, 500000] },
  }
  m.objects = [
    rug,
    {
      kind: 'fixture',
      id: 'Bed',
      line: 3,
      fields: { at: [2000000, 500000], size: [1000000, 1000000] },
    },
  ]
  expect(align(m, rug, [1020, -10], [50, 50]).delta).toEqual([1000, 0])
  expect(align(m, rug, [1740, 250], [50, 50]).delta).toEqual([1750, 250])
  expect(align(m, rug, [1020.125, -10], [0, 0]).delta).toEqual([1020.125, -10])
  expect(align(m, rug, [1020, -10], [15, 15]).delta).toEqual([1020, 0])
  expect(align(m, undefined, [4155, 2185], [60, 60], [4130, 0]).delta).toEqual([4130, 2200])
})

import { place } from './placement'
test('automatic placement finds an exact off-grid gap and never falls back to an occupied corner', () => {
  const m = snap('W', 1).model
  m.inside = [1000000, 500000, 2400000]
  m.classes = { Chair: { width: '350mm', depth: '500mm', height: '400mm' } }
  const chair = {
    kind: 'fixture',
    id: 'Chair1',
    line: 2,
    fields: { at: [0, 0], part: 'Chair', size: [325000, 500000] },
  }
  m.objects = [chair, { ...chair, id: 'Chair2', fields: { ...chair.fields, at: [675000, 0] } }]
  const d = { working: '', model: m }
  expect(place(d, 'Chair', chair, '')?.source).toContain('at=(325mm,0mm)')
  m.objects.push({ ...chair, id: 'Chair3', fields: { ...chair.fields, at: [325000, 0] } })
  expect(place(d, 'Chair', chair, '')).toBeUndefined()
})
test('placement respects room boundaries, existing openings and available wall spans', () => {
  const m = snap('W', 1).model
  m.inside = [4000000, 2200000, 2400000]
  m.classes = { Sink: { width: '600mm', depth: '500mm', height: '800mm' } }
  const room = { kind: 'room', id: 'Bath', line: 5, fields: { at: [3300000, 1100000] } }
  m.objects = [
    room,
    { kind: 'wall', id: 'P1', line: 3, fields: { from: [2700000, 0], to: [2700000, 2200000] } },
    {
      kind: 'window',
      id: 'W1',
      line: 4,
      fields: { wall: 'South', offset: 2700000, width: 900000 },
    },
  ]
  const d = { working: '', model: m }
  expect(place(d, 'Door', room, 'Bath')?.source).toContain('wall=North offset=2700mm')
  const sink = place(d, 'Sink', room, 'Bath')!
  expect(sink.source).toContain('room=Bath')
  expect(Number(sink.source.match(/at=\((\d+)mm/)![1])).toBeGreaterThanOrEqual(2700)
})

import { missing, conflict } from './rooms'
test('enclosing reuses a partial shared boundary, adds only gaps and blocks crossed walls', () => {
  const m = snap('W', 1).model
  m.inside = [11800000, 2200000, 2400000]
  m.objects = [
    {
      kind: 'wall',
      id: 'P1',
      line: 2,
      fields: { from: [2000000, 1500000], to: [2000000, 500000] },
    },
  ]
  expect(missing(m, [0, 0, 2000, 2200])).toEqual([
    [
      [2000, 0],
      [2000, 500],
    ],
    [
      [2000, 1500],
      [2000, 2200],
    ],
  ])
  expect(conflict(m, [0, 0, 2000, 2200])).toBe('')
  expect(conflict(m, [0, 0, 3000, 2200])).toContain('partition crosses this space')
})

import { patchGeometry } from './edit'
test('wall edits keep perpendicular segments joined in one source edit', () => {
  const m = snap('W', 1).model
  const wall = {
    kind: 'wall',
    id: 'P1',
    line: 1,
    fields: { from: [2000000, 0], to: [2000000, 1500000] },
  }
  m.objects = [
    wall,
    { kind: 'wall', id: 'P2', line: 2, fields: { from: [2000000, 1500000], to: [0, 1500000] } },
  ]
  const d = {
    model: m,
    working:
      'wall P1 from=(2m,0mm) to=(2m,1.5m) part=PartitionA\nwall P2 from=(2m,1.5m) to=(0mm,1.5m) part=PartitionA',
  }
  const text = patchGeometry(d, wall, move(m, wall, 200, 0))
  expect(text).toContain('wall P1 from=(2200mm,0mm) to=(2200mm,1500mm)')
  expect(text).toContain('wall P2 from=(2200mm,1500mm) to=(0mm,1.5m)')
})

import { area, automatic, dimension, snapPin, options } from './diagram'
test('dimension anchors follow features, preserve free coordinates and respect zoom tolerance', () => {
  const m = snap('sample', 1).model
  m.inside = [11800000, 2200000, 2400000]
  m.objects = [
    { kind: 'shell', id: 'H1', line: 1, fields: {} },
    { kind: 'wall', id: 'P1', line: 2, fields: { from: [2400000, 0], to: [2400000, 2200000] } },
  ]
  expect(snapPin(m, [2440, 1100], 60).id).toBe('P1')
  expect(snapPin(m, [2440, 1100], 30).id).toBeUndefined()
  expect(snapPin(m, [2440, 1100], 0).p).toEqual([2440, 1100])
  const bay = automatic(m).find((o) => o.id === '@bay-1')!
  expect(options(m, bay).map((t) => t.id)).toEqual(['P1'])
  expect(dimension(m, bay).size).toBe(2400)
  m.objects[1].fields = { from: [2600000, 0], to: [2600000, 2200000] }
  expect(dimension(m, bay).size).toBe(2600)
  m.objects.pop()
  expect(dimension(m, bay).broken).toBe(true)
  expect(area(5.28, true)).toBe('56.83 sq ft')
})

test('bearing span and post spacing separate when centers move, and a missing seat gives only overall length', () => {
  const m = snap('sample', 1).model
  m.inside = [11800000, 2200000, 2400000]
  m.objects = [
    { kind: 'shell', id: 'H1', line: 1, fields: {} },
    ...['A', 'B'].map((id, i) => ({
      kind: 'member',
      id,
      line: i + 2,
      fields: { part: 'Column', size: [200000, 200000], at: [1000000 + i * 4000000, 500000] },
    })),
    {
      kind: 'member',
      id: 'Beam',
      line: 4,
      fields: {
        part: 'Beam',
        at: [1000000, 500000],
        size: [4200000, 200000],
        seat: [100000, 100000],
        seatEnd: [4100000, 100000],
        host: 'A',
        endHost: 'B',
      },
    },
  ]
  const spans = () => automatic(m).map((o) => [o.fields.label, dimension(m, o).size])
  expect(spans()).toEqual([['Span · post centers', 4000]])
  m.objects[2].fields.at = [5100000, 500000]
  expect(spans()).toEqual([
    ['Bearing span', 4000],
    ['Post centers', 4100],
  ])
  delete m.objects[3].fields.seatEnd
  expect(spans()).toEqual([
    ['Post centers', 4100],
    ['Beam length', 4200],
  ])
})

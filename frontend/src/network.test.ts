import { test, expect } from 'vitest'
import {
  choices,
  parts,
  physical,
  points,
  pathLength,
  linkSource,
  type Link,
  type Rule,
} from './network'
import type { Model, Design, Entity } from './house'

const rule: Rule = {
  system: 'Plumbing',
  verb: 'supplies',
  pairs: { Tee: ['Sink'], Inlet: ['Sink'] },
  fields: { Material: ['PEX'] },
  unique: 'target',
  physical: true,
}
const objects: Entity[] = ['Shell', 'Tee', 'Inlet', 'Sink'].map((part, i) => ({
  id: part,
  kind: i ? 'node' : 'shell',
  line: i + 1,
  fields: { part, at: [1000000 * i, 100000 * i] },
}))
const l: Link = {
  id: 'L',
  field: 'link.L',
  service: 'Cold water',
  source: 'Tee',
  target: 'Sink',
  path: [],
  values: {},
}
const m: Model = {
  objects,
  spaces: [],
  header: {},
  classes: {},
  catalog: '',
  hosts: {},
  wallType: '',
  inside: [11800000, 2200000, 2400000],
  materials: {},
  gaps: [],
  assumption: '',
  systems: {
    available: ['Plumbing'],
    parts: [],
    lengths: {},
    specs: {},
    names: ['Plumbing'],
    rules: { 'Cold water': rule },
    links: [l],
    pin: 'Systems@1',
  },
}
test('service roles narrow tools, candidate ports and editing choices', () => {
  expect(parts(rule)).toEqual(['Tee', 'Inlet', 'Sink'])
  expect(choices(m, l.service)).toEqual([])
  expect(choices(m, l.service, 'L').map((p) => p.source)).toEqual(['Tee', 'Inlet'])
  expect(physical(rule, l)).toBe(true)
  expect(physical({ ...rule, physical: false }, l)).toBe(false)
  expect(physical(rule, { ...l, values: { Medium: 'Wireless' } })).toBe(false)
})
test('alternatives preserve endpoints and measure actual elevations', () => {
  const a = points(m, l),
    b = points(m, l, 1)
  expect(a[1]).not.toEqual(b[1])
  expect(pathLength(a)).toBe(2200)
  expect(pathLength(b)).toBe(2200)
  expect(
    pathLength([
      [0, 0, 0],
      [0, 300, 400],
    ]),
  ).toBe(500)
  expect(l.path).toEqual([])
})
test('changing the source preserves the link id once and leaves the input unchanged', () => {
  const d = {
    model: m,
    working:
      'shell Shell part=House\nnode Tee link.L="old"\nnode Inlet part=Inlet\nfixture Sink part=Sink',
  } as Design
  const next = linkSource(d, { ...l, source: 'Inlet' })
  expect(next.match(/link.L=/g)).toHaveLength(1)
  expect(next).toContain('node Inlet link.L=')
  expect(d.working).toContain('node Tee link.L=')
})

import { objectName, checkText } from './names'
test('location names follow room labels, distinguish duplicates and preserve link identity', () => {
  const plan: Model = {
    ...m,
    objects: [
      { kind: 'room', line: 1, id: 'Room1', fields: { use: 'kitchen' } },
      { kind: 'node', line: 2, id: 'Tee', fields: { part: 'Tee', room: 'Room1' } },
      { kind: 'fixture', line: 3, id: 'Sink', fields: { part: 'Sink', room: 'Room1' } },
      { kind: 'fixture', line: 4, id: 'Sink2', fields: { part: 'KitchenSink', room: 'Room1' } },
      { kind: 'node', line: 5, id: 'Terminal', fields: { part: 'DataJack' } },
    ],
    systems: { ...m.systems, links: [l] },
  }
  expect(objectName(plan, 'Sink')).toBe('Kitchen sink 1')
  expect(objectName(plan, 'Sink2')).toBe('Kitchen sink 2')
  expect(objectName(plan, 'Terminal')).toBe('Data jack')
  expect(checkText(plan, 'L · Missing diameter')).toBe(
    'Cold water · Kitchen tee → Kitchen sink 1 · Missing diameter',
  )
  const next = structuredClone(plan)
  next.objects[0].fields.label = 'Galley'
  expect(objectName(next, 'Sink')).toBe('Galley sink')
  expect(next.systems.links[0].target).toBe('Sink')
  expect(objectName(plan, 'Room1')).toBe('Kitchen')
})

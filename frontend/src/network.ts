import type { Design, Entity, Model } from './house'
import { center, find, patch } from './edit'
export type Point = [number, number, number]
export type Rule = {
  unique: 'source' | 'target' | null
  system: string
  verb: string
  pairs: Record<string, string[]>
  fields: Record<string, string[]>
  physical: boolean
}
export type Link = {
  id: string
  source: string
  field: string
  target: string
  service: string
  values: Record<string, string>
  path: Point[]
  via?: number[]
  stale?: boolean
}
export type Network = {
  specs: Record<string, Record<string, string[]>>
  names: string[]
  parts: string[]
  available: string[]
  rules: Record<string, Rule>
  links: Link[]
  lengths: Record<string, number>
  pin: string
}
export const hints = [
  'Connect the kitchen sink and check the waste slope',
  'Move a light to another circuit without losing its switch',
  'Deliver air to the spare diffuser',
  'Change an access point to wireless',
  'Group two alarms and check their interconnect',
  'Trace the valve to the appliance and check fuel',
  'Connect a second entry and review survey evidence',
  'Check the inverter interface and storage rating',
]
export const palette = [
  '#087cb5',
  '#a8550a',
  '#087a69',
  '#7544bb',
  '#ba3852',
  '#8b5127',
  '#3563b7',
  '#477824',
]
export function parts(rule: Rule) {
  return [...new Set([...Object.keys(rule.pairs), ...Object.values(rule.pairs).flat()])]
}
export function endpoints(m: Model, service: string) {
  const types = parts(m.systems.rules[service])
  return m.objects.filter(
    (o) => ['node', 'fixture'].includes(o.kind) && types.includes(String(o.fields.part)),
  )
}
export function choices(m: Model, service: string, id = '') {
  const { rules, links } = m.systems,
    r = rules[service],
    items = endpoints(m, service)
  return items.flatMap((a) =>
    items.flatMap((b) => {
      if (a === b || !r.pairs[String(a.fields.part)]?.includes(String(b.fields.part))) return []
      if (
        links.some(
          (l) =>
            l.service === service &&
            l.id !== id &&
            ((l.source === a.id && l.target === b.id) ||
              (l.source === b.id && l.target === a.id) ||
              (r.unique && (r.unique === 'source' ? l.source === a.id : l.target === b.id))),
        )
      )
        return []
      return [{ source: a.id, target: b.id }]
    }),
  )
}
export function blankLink(m: Model, service: string, prefer: string) {
  const pairs = choices(m, service)
  const pair = pairs.find((p) => p.source === prefer || p.target === prefer) ?? pairs[0]
  if (!pair) return
  const id = 'L' + crypto.randomUUID().replaceAll('-', '')
  const values: Record<string, string> = {}
  if (service === 'Power') values.Circuit = '1'
  return { ...pair, service, values, path: [], field: 'link.' + id, id } as Link
}
export const physical = (r: Rule, l: Link) =>
  r.physical && !Object.values(l.values).includes('Wireless')
export function points(m: Model, l: Link, option = 0): Point[] {
  const [x, y] = center(find(m, l.source)!),
    [u, v] = center(find(m, l.target)!)
  const z = l.path[0]?.[2] ?? 0,
    end = l.path.at(-1)?.[2] ?? z
  const path: Point[] = [[x, y, z]]
  if (x !== u && y !== v && option !== 2) path.push(option ? [x, v, z] : [u, y, z])
  path.push([u, v, end])
  return path
}
export function pathLength(path: Point[]) {
  return Math.round(
    path
      .slice(1)
      .reduce(
        (s, [x, y, z], i) => s + Math.hypot(x - path[i][0], y - path[i][1], z - path[i][2]),
        0,
      ),
  )
}
export function linkSource(d: Design, l: Link, remove = false) {
  const { model: m } = d,
    old = m.systems.links.find((x) => x.id === l.id)
  let source = d.working
  if (old) source = patch(source, find(m, old.source)!, { [old.field]: '' })
  if (remove) return source
  const { service, target, path, values } = l
  const field = l.field.startsWith('cold.') ? 'link.Legacy_' + l.id.replace('>', '_') : l.field
  source = patch(source, find(m, l.source)!, {
    [field]: JSON.stringify(JSON.stringify({ service, target, path, values })),
  })
  return enable(source, m, m.systems.names)
}
export function enable(source: string, m: Model, names: string[]) {
  return patch(source, m.objects[0], {
    systems: JSON.stringify([m.systems.pin, ...names].join(':')),
  })
}

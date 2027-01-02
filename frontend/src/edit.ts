import type { Model, Entity, Design } from './house'
export type XY = [number, number]
export type Patch = Record<string, string>
export type Apply = (source: string, id?: string) => void
export const mm = (v: unknown) => Number(v) / 1000
export const pair = (v: unknown) => (v as number[]).map(mm) as XY
export const length = (v: number) => Math.round(v * 1000) / 1000 + 'mm'
export const point = ([x, y]: number[]) => '(' + length(x) + ',' + length(y) + ')'
export const items = (m: Model, kind: string) => m.objects.filter((o) => o.kind === kind)
export const title = (o: Entity) =>
  String(o.fields.label ?? o.fields.use ?? o.fields.part ?? o.fields.style ?? o.kind)
export const find = (m: Model, id: unknown) => m.objects.find((o) => o.id === id)
export const sides = ['South', 'North', 'East', 'West']
export function fresh(m: Model, prefix: string) {
  let n = 1
  while (
    find(m, prefix + n) ||
    items(m, 'mark').some((o) => [o.fields.start, o.fields.end].includes(prefix + n))
  )
    n++
  return prefix + n
}
export function append(source: string, line: string) {
  return source + (source.endsWith('\n') ? '' : '\n') + line + '\n'
}
export function patch(source: string, o: Entity, updates: Patch | null) {
  const lines = source.split('\n')
  if (!updates) lines.splice(o.line - 1, 1)
  else {
    const rest = { ...updates }
    let line = lines[o.line - 1].replace(
      /(\s+)([\w.]+)=("(?:[^"\\]|\\.)*"|[^\s#]+)|#.*/g,
      (all, space, key) => {
        if (!Object.hasOwn(rest, key)) return all
        const value = rest[key]
        delete rest[key]
        return value ? space + key + '=' + value : ''
      },
    )
    const extra = Object.entries(rest)
      .filter(([, v]) => v)
      .map(([k, v]) => ' ' + k + '=' + v)
      .join('')
    lines[o.line - 1] = line.replace(/^(\s*\w+\s+\w+)/, (s) => s + extra)
  }
  return lines.join('\n')
}
export function wall(m: Model, id: unknown): [XY, XY] {
  const [w, d] = m.inside.map(mm)
  const f = find(m, id)?.fields
  if (f) return [pair(f.from), pair(f.to)]
  const x = id === 'East' ? w : 0,
    y = id === 'North' ? d : 0
  return [[x, y], id === 'East' || id === 'West' ? [x, d] : [w, y]]
}
export function deck(m: Model, o: Entity) {
  const f = o.fields,
    [w, d] = m.inside.map(mm),
    a = mm(f.offset),
    b = mm(f.width),
    c = mm(f.depth)
  return f.wall === 'South' || f.wall === 'North'
    ? [a, f.wall === 'South' ? -c : d, b, c]
    : [f.wall === 'West' ? -c : w, a, c, b]
}
export function center(o: Entity): XY {
  const [x, y] = pair(o.fields.at),
    [w, d] = o.fields.size ? pair(o.fields.size) : [0, 0]
  return [x + w / 2, y + d / 2]
}
export function move(m: Model, o: Entity, dx: number, dy: number): Patch {
  const delta = (v: unknown) => {
    const [x, y] = pair(v)
    return point([x + dx, y + dy])
  }
  if (o.fields.plan) return { offset: length(mm(o.fields.offset) + dx + dy) }
  if (o.fields.at) return { at: delta(o.fields.at) }
  if (o.kind === 'wall') return { from: delta(o.fields.from), to: delta(o.fields.to) }
  if (o.fields.wall) {
    const [[x, y], [u, v]] = wall(m, o.fields.wall)
    return {
      offset: length(
        mm(o.fields.offset) + (dx * (u - x) + dy * (v - y)) / Math.hypot(u - x, v - y),
      ),
    }
  }
  return {}
}
export function sizes(o: Entity) {
  return [...pair(o.fields.size), mm(o.height)].join(' × ') + ' mm'
}
export function takeoff(m: Model) {
  const counts = new Map<string, number>()
  for (const o of items(m, 'member')) {
    const key = [title(o), o.fields.shape, sizes(o)].filter(Boolean).join(' · ')
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  for (const o of items(m, 'fixture')) {
    const key =
      title(o) +
      ' · ' +
      sizes(o) +
      ' · ' +
      Object.entries(o.materials!)
        .map(([role, id]) => role.slice(9) + ' ' + m.materials[id])
        .join(', ')
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts]
}
// Full-depth boundaries are shared by the uses on either side.
export function partitions(m: Model) {
  const [w, d] = m.inside.map(mm)
  return [
    0,
    ...items(m, 'wall').flatMap((o) => {
      const [[x, y], [u, v]] = wall(m, o.id)
      return x === u && Math.abs(v - y) === d ? [x] : []
    }),
    w,
  ].sort((a, b) => a - b)
}
export function region(m: Model, x: number) {
  const cuts = partitions(m)
  return [cuts.filter((n) => n <= x).at(-1)!, cuts.find((n) => n > x) ?? cuts.at(-1)!]
}

// A shared corner has one position, even though each incident wall stores its endpoint.
export function patchGeometry(d: Pick<Design, 'model' | 'working'>, o: Entity, changes: Patch) {
  let source = patch(d.working, o, changes)
  if (o.kind !== 'wall') return source
  const corners = new Map<string, string>()
  for (const end of ['from', 'to'])
    if (changes[end]) corners.set(point(pair(o.fields[end])), changes[end])
  for (const other of items(d.model, 'wall')) {
    if (other.id === o.id) continue
    const updated: Patch = {}
    for (const end of ['from', 'to']) {
      const next = corners.get(point(pair(other.fields[end])))
      if (next) updated[end] = next
    }
    if (Object.keys(updated).length) source = patch(source, other, updated)
  }
  return source
}

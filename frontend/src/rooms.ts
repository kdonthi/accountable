import type { Design, Entity, Model, Space } from './house'
import { append, center, fresh, items, mm, patch, point, wall, type XY } from './edit'

export type Bounds = [number, number, number, number]
export type RoomAction =
  { use: string; label?: string } | { room: string; box: Bounds; boundaryOnly?: boolean }

export function contains(space: Pick<Space, 'rings'>, [x, y]: XY) {
  let inside = false
  for (const ring of space.rings) {
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = ring[i - 1].map(mm),
        [u, v] = ring[i].map(mm)
      if (b > y !== v > y && x < a + ((y - b) * (u - a)) / (v - b)) inside = !inside
    }
  }
  return inside
}
export function spaceFor(m: Model, id: string) {
  return m.spaces.find((s) => s.rooms.includes(id))
}
export function dimensions(space: Pick<Space, 'bounds'>) {
  const [l, b, r, t] = space.bounds.map(mm)
  return [r - l, t - b].map((n) => Number(n.toFixed(3))).join(' × ') + ' mm'
}
export function occupied(m: Model, at: XY) {
  return items(m, 'room').find((o) => o.zone && contains(o.zone, at))
}
export function roomBox(m: Model, at: XY): Bounds | undefined {
  const space = m.spaces.find((s) => contains(s, at))
  if (!space || occupied(m, at)) return
  const [x, y] = at
  let [l, b, r, t] = space.bounds.map(mm)
  for (const other of items(m, 'room')) {
    if (!space.rooms.includes(other.id) || !other.zone) continue
    const [a, c, u, v] = other.zone.bounds.map(mm)
    if (x <= a) r = Math.min(r, a)
    else if (x >= u) l = Math.max(l, u)
    else if (y <= c) t = Math.min(t, c)
    else if (y >= v) b = Math.max(b, v)
  }
  if (x <= l || x >= r || y <= b || y >= t) return
  const width = Math.min(2400, r - l)
  const left = Math.min(r - width, Math.max(l, x - width / 2))
  return [left, b, left + width, t]
}
export function addRoom(
  d: Design,
  action: Extract<RoomAction, { use: string }>,
  at: XY,
  box: Bounds,
) {
  const id = fresh(d.model, 'Room')
  const source = append(
    d.working,
    'room ' +
      id +
      ' use=' +
      action.use +
      ' at=' +
      point(at) +
      ' from=' +
      point(box.slice(0, 2)) +
      ' to=' +
      point(box.slice(2)) +
      (action.label ? ' label=' + JSON.stringify(action.label) : ''),
  )
  return { source, id }
}
export function resizeRoom(d: Design, o: Entity, box: Bounds) {
  return patch(d.working, o, {
    from: point(box.slice(0, 2)),
    to: point(box.slice(2)),
    parentRoom: '',
  })
}
export function overlap(m: Model, id: string, [l, b, r, t]: Bounds) {
  const space = spaceFor(m, id)
  return items(m, 'room').some((o) => {
    if (o.id === id || !space?.rooms.includes(o.id) || !o.zone) return false
    const [x, y, u, v] = o.zone.bounds.map(mm)
    return l < u && r > x && b < v && t > y
  })
}
export function deleteRoom(d: Design, o: Entity) {
  let source = d.working
  for (const t of d.model.objects) {
    for (const key of ['room', 'parentRoom'])
      if (t.fields[key] === o.id) source = patch(source, t, { [key]: '' })
  }
  return patch(source, o, null)
}
export function initialBox(m: Model, o: Entity): Bounds {
  if (o.zone) return o.zone.bounds.map(mm) as Bounds
  const [x] = center(o)
  const [l, b, r, t] = spaceFor(m, o.id)!.bounds.map(mm)
  const width = Math.min(r - l, 2400)
  const left = Math.min(r - width, Math.max(l, x - width / 2))
  return [left, b, left + width, t]
}
type Segment = [XY, XY]
// Subtract already built spans, including partial dividers, from each preview edge.
export function missing(m: Model, [l, b, r, t]: Bounds) {
  const parts: Segment[] = []
  const [width, depth] = m.inside.map(mm)
  for (const [axis, fixed] of [
    [0, l],
    [0, r],
    [1, b],
    [1, t],
  ]) {
    if (fixed === 0 || fixed === (axis ? depth : width)) continue
    const pos = (v: number): XY => (axis ? [v, fixed] : [fixed, v])
    let start = axis ? l : b
    const end = axis ? r : t
    const spans = items(m, 'wall')
      .map((o) => wall(m, o.id))
      .filter(([a, z]) => a[axis] === fixed && z[axis] === fixed)
      .map(([a, z]) => [a[1 - axis], z[1 - axis]].sort((x, y) => x - y))
      .sort(([a], [b]) => a - b)
    for (const [a, z] of spans) {
      if (a >= end) break
      if (a > start) parts.push([pos(start), pos(a)])
      start = Math.max(start, z)
    }
    if (start < end) parts.push([pos(start), pos(end)])
  }
  return parts
}
export function enclose(d: Design, parts: Segment[]) {
  let n = 1,
    source = d.working
  const used = new Set(d.model.objects.map((t) => t.id))
  for (const [a, b] of parts) {
    while (used.has('P' + n)) n++
    source = append(
      source,
      'wall P' + n++ + ' from=' + point(a) + ' to=' + point(b) + ' part=' + d.model.wallType,
    )
  }
  return source
}
export function conflict(m: Model, box: Bounds) {
  const [l, b, r, t] = box
  const inside = ([x, y]: XY) => x > l && x < r && y > b && y < t
  for (const o of items(m, 'wall')) {
    const [a, z] = wall(m, o.id)
    // A boundary may meet a divider but should never enclose part of one.
    let min = 0,
      max = 1
    for (const i of [0, 1]) {
      const v = z[i] - a[i]
      if (!v) {
        if (a[i] <= box[i] || a[i] >= box[i + 2]) max = -1
        continue
      }
      const p = (box[i] - a[i]) / v,
        q = (box[i + 2] - a[i]) / v
      min = Math.max(min, Math.min(p, q))
      max = Math.min(max, Math.max(p, q))
    }
    if (min < max) return 'An existing partition crosses this space. Move an edge to meet it.'
  }
  if (
    items(m, 'room').some((o) => {
      const [x, y] = center(o)
      return !inside([x, y]) && x >= l && x <= r && y >= b && y <= t
    })
  )
    return 'Move the boundary off the room label.'
  return ''
}

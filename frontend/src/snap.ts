import { vertical, floorPlan } from './references'
import type { Entity, Model } from './house'
import { mm, pair, wall, type XY } from './edit'

// Coordinates are millimetres in the floor plane, even for a rotated cutaway.
export function anchors(m: Model, o: Entity): [XY, XY] | undefined {
  const f = o.fields
  if (o.kind === 'wall') return wall(m, o.id)
  if (f.at) {
    const at = pair(f.at),
      [w, h] = f.size ? pair(f.size) : [0, 0]
    return [at, [at[0] + w, at[1] + h]]
  }
  if (f.wall && f.width) {
    const [[x, y], [u, v]] = wall(m, f.wall)
    const span = Math.hypot(u - x, v - y)
    const at = (n: number): XY => [x + (n * (u - x)) / span, y + (n * (v - y)) / span]
    return [at(mm(f.offset)), at(mm(f.offset) + mm(f.width))]
  }
}
export type Placement = { delta: XY; cross: XY; aligned: [boolean, boolean] }
export function align(
  m: Model,
  moving: Entity | undefined,
  raw: XY,
  tolerance: XY,
  start?: XY,
  grid = true,
): Placement {
  const bounds = m.inside.map(mm)
  const [a, b] = moving
    ? (anchors(m, moving) ?? [
        [0, 0],
        [0, 0],
      ])
    : [
        [0, 0],
        [0, 0],
      ]
  const delta: XY = [...raw],
    cross: XY = [0, 0],
    aligned: [boolean, boolean] = [false, false]
  // Openings and attachments only slide along their host.
  const hosted = moving?.fields.wall && !moving.fields.at
  if (hosted) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1]
    const ratio = (dx * raw[0] + dy * raw[1]) / (dx * dx + dy * dy)
    delta[0] = dx * ratio
    delta[1] = dy * ratio
  }
  const targets = m.objects
    .filter((o) => !moving || (o.id !== moving.id && o.fields.wall !== moving.id))
    .filter((o) => o.kind !== 'room' && o.kind !== 'node' && o.kind !== 'mark')
    .map((o) => anchors(m, o))
    .filter((t) => t !== undefined)
  for (const i of [0, 1]) {
    if (moving?.kind === 'wall' && Math.abs(a[i] - b[i]) === bounds[i]) delta[i] = 0
    const mid = (a[i] + b[i]) / 2
    cross[i] = mid + delta[i]
    if (!tolerance[i] || (hosted && a[1 - i] !== b[1 - i])) continue
    let best = tolerance[i],
      shift = 0
    function consider(anchor: number, target: number) {
      const correction = target - (anchor + delta[i])
      if (Math.abs(correction) >= best) return
      const offset = delta[i] + correction
      if (Math.min(a[i], b[i]) + offset < 0 || Math.max(a[i], b[i]) + offset > bounds[i]) return
      if (moving?.kind === 'room' && (target === 0 || target === bounds[i])) return
      best = Math.abs(correction)
      shift = correction
      aligned[i] = true
      cross[i] = target
    }
    if (start) consider(0, start[i])
    for (const [lo, hi] of [[0, bounds[i]], ...targets.map(([p, q]) => [p[i], q[i]])]) {
      consider(a[i], lo)
      consider(a[i], hi)
      consider(b[i], lo)
      consider(b[i], hi)
      consider(mid, (lo + hi) / 2)
    }
    if (grid && (!moving || moving.kind === 'wall' || moving.fields.part === 'Column')) {
      const plan = floorPlan(m)
      for (const axis of m.objects) {
        if (axis.kind !== 'axis' || axis.fields.plan !== plan?.id || vertical(axis) !== (i === 0))
          continue
        const target = mm(axis.fields.offset)
        if (moving?.kind === 'wall') {
          consider(a[i], target)
          consider(b[i], target)
        } else consider(mid, target)
      }
    }
    delta[i] += shift
  }
  return { delta, cross, aligned }
}

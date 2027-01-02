import { contains, spaceFor } from './rooms'
import type { Design, Model, Entity, Space } from './house'
import {
  append,
  center,
  find,
  fresh,
  items,
  length,
  mm,
  pair,
  point,
  region,
  sides,
  wall,
  type XY,
} from './edit'

type Box = [number, number, number, number]
function obstacles(m: Model, underFurniture = false): Box[] {
  const boxes: Box[] = items(m, 'fixture')
    .concat(items(m, 'member'))
    .filter((o) => !underFurniture || o.fields.part === 'Rug')
    .map((o) => {
      const [x, y] = pair(o.fields.at),
        [w, h] = pair(o.fields.size)
      return [x, y, x + w, y + h]
    })
  for (const o of items(m, 'wall')) {
    const [[x, y], [u, v]] = wall(m, o.id)
    boxes.push([Math.min(x, u), Math.min(y, v), Math.max(x, u), Math.max(y, v)])
  }
  return boxes
}

// Try footprint edges as well as a small handling gap, so exact fits aren't lost to grid rounding.
function freeSpot(
  boxes: Box[],
  left: number,
  right: number,
  depth: number,
  w: number,
  h: number,
  target?: XY,
  space?: Pick<Space, 'bounds' | 'rings'>,
) {
  const bottom = space ? mm(space.bounds[1]) : 0,
    top = space ? mm(space.bounds[3]) : depth
  const xs = new Set([left, right - w]),
    ys = new Set([bottom, top - h])
  for (const [a, b, c, d] of boxes) {
    for (const gap of [50, 0]) {
      xs.add(c + gap)
      xs.add(a - w - gap)
      ys.add(d + gap)
      ys.add(b - h - gap)
    }
  }
  if (target) {
    xs.add(target[0] - w / 2)
    ys.add(target[1] - h / 2)
  }
  for (const gap of [50, 0]) {
    let best: XY | undefined
    let score = Infinity
    for (const y of ys)
      for (const x of xs) {
        if (x < left || y < bottom || x + w > right || y + h > top) continue
        const distance = target
          ? Math.hypot(x + w / 2 - target[0], y + h / 2 - target[1])
          : y * (right + 1) + x
        if (distance >= score) continue
        if (space && !contains(space, [x + w / 2, y + h / 2])) continue
        if (
          boxes.some(
            ([a, b, c, d]) => x + w + gap > a && x < c + gap && y + h + gap > b && y < d + gap,
          )
        )
          continue
        best = [x, y]
        score = distance
      }
    if (best) return best
  }
}

export const members: Record<string, number[]> = {
  Column: [200, 200, 0, 2200],
  Beam: [1800, 200, 2200, 200],
  Support: [400, 400, -500, 500],
  Skylight: [800, 600, 2400, 100],
  Soffit: [1200, 450, 2050, 350],
  Void: [900, 700, -120, 120],
}
function footprint(m: Model, kind: string, room: string, member: boolean) {
  const cls = m.classes[kind]
  const [w, h] = member ? members[kind] : [parseInt(String(cls.width)), parseInt(String(cls.depth))]
  const [width, depth] = m.inside.map(mm)
  const target = find(m, room)
  const space = target?.zone ?? spaceFor(m, room)
  const [left, right] = space
    ? [mm(space.bounds[0]), mm(space.bounds[2])]
    : target
      ? region(m, center(target)[0])
      : [0, width]
  const boxes = obstacles(m)
  const labels: Box[] = items(m, 'room').map((o) => {
    const [x, y] = center(o)
    return [x - 350, y - 160, x + 350, y + 160]
  })
  const location = target && center(target)
  let at =
    freeSpot([...boxes, ...labels], left, right, depth, w, h, location, space) ??
    freeSpot(boxes, left, right, depth, w, h, location, space)
  // Floor coverings may sit under furniture. Keep other rugs and walls clear.
  if (!at && kind === 'Rug') {
    at = freeSpot(obstacles(m, true), left, right, depth, w, h, location, space)
  }
  if (!at) return
  if (member) {
    const [, , z, height] = members[kind]
    return (
      'part=' +
      kind +
      ' at=' +
      point(at) +
      ' size=' +
      point([w, h]) +
      ' elevation=' +
      length(z) +
      ' height=' +
      length(height) +
      (kind === 'Column' ? ' shape=Square' : '')
    )
  }
  return 'part=' + kind + ' at=' + point(at) + ' size=' + point([w, h]) + ' height=' + cls.height
}

function attachment(m: Model, kind: string, selection: Entity, room: string) {
  const deck = kind === 'Deck',
    width = deck ? 2400 : 900
  const preferred =
    selection.kind === 'wall' && !deck ? selection.id : String(selection.fields.wall ?? 'South')
  const target = find(m, room)
  const [left, right] = target && !deck ? region(m, center(target)[0]) : [0, mm(m.inside[0])]
  for (const host of new Set([preferred, ...sides])) {
    if (deck && !sides.includes(host)) continue
    const [[x, y], [u, v]] = wall(m, host)
    const horizontal = host === 'North' || host === 'South'
    if (!horizontal && (x < left || x > right)) continue
    const end = horizontal ? right : Math.hypot(u - x, v - y)
    let offset = horizontal ? left : 0
    const used = m.objects
      .filter(
        (t) =>
          t.fields.wall === host &&
          (deck ? t.kind === 'deck' : ['window', 'door'].includes(t.kind)),
      )
      .map((t) => [mm(t.fields.offset), mm(t.fields.offset) + mm(t.fields.width)])
    if (horizontal && !deck)
      for (const cut of items(m, 'wall')) {
        for (const [a, b] of wall(m, cut.id)) if (b === y) used.push([a, a])
      }
    for (const [a, b] of used.sort(([a], [b]) => a - b)) {
      if (offset + width <= a) break
      offset = Math.max(offset, b)
    }
    if (offset + width > end) continue
    return (
      'wall=' +
      host +
      ' offset=' +
      length(offset) +
      ' width=' +
      length(width) +
      ' ' +
      (deck
        ? 'depth=1500mm'
        : kind === 'Window'
          ? 'height=1000mm sill=850mm'
          : 'height=2100mm hinge=start swing=left')
    )
  }
}

function divider(m: Model) {
  const [width, depth] = m.inside.map(mm)
  const spans = obstacles(m).map(([x, , u]) => [x, u])
  for (const o of m.objects) {
    if (['window', 'door'].includes(o.kind) && ['North', 'South'].includes(String(o.fields.wall))) {
      const a = mm(o.fields.offset)
      spans.push([a, a + mm(o.fields.width)])
    }
  }
  let start = 0,
    widest = 0,
    at = 0
  for (const [a, b] of [...spans, [width, width]].sort(([a], [b]) => a - b)) {
    if (a - start > widest) {
      widest = a - start
      at = (a + start) / 2
    }
    start = Math.max(start, b)
  }
  if (!widest) return
  return 'from=' + point([at, 0]) + ' to=' + point([at, depth]) + ' part=' + m.wallType
}

export function place(
  d: Pick<Design, 'model' | 'working'>,
  kind: string,
  selection: Entity,
  room: string,
) {
  const m = d.model
  const custom = kind.startsWith('class:')
  if (custom) kind = kind.slice(6)
  const isFixture = Object.hasOwn(m.classes, kind)
  const prefix = kind === 'Wall' ? 'P' : kind === 'Door' ? 'D' : kind === 'Window' ? 'W' : kind
  const id = fresh(m, prefix)
  const member = !custom && Object.hasOwn(members, kind)
  const fields =
    member || isFixture
      ? footprint(m, kind, room, member)
      : kind === 'Wall'
        ? divider(m)
        : attachment(m, kind, selection, room)
  if (!fields) return
  const membership = room && kind !== 'Deck' && kind !== 'Wall' ? ' room=' + room : ''
  return {
    id,
    source: append(
      d.working,
      (member ? 'member' : isFixture ? 'fixture' : kind.toLowerCase()) +
        ' ' +
        id +
        ' ' +
        fields +
        membership,
    ),
  }
}

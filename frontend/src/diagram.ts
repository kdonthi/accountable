import { objectName } from './names'
import { anchors } from './snap'
import {
  center,
  items,
  find,
  mm,
  pair,
  point,
  wall,
  move,
  patchGeometry,
  length,
  patch,
  append,
  fresh,
  type XY,
} from './edit'
import type { Model, Design, Entity, Fields } from './house'

export const tools = ['Dimension', 'Label', 'Callout', 'Zone', 'Flow'] as const
export type Tool = (typeof tools)[number]
type Edge = { id: string; edge: string; a: XY; b: XY }
export type Pin = { p: XY; id?: string; edge?: string; ratio?: number }
export const distance = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const midpoint = (a: XY, b: XY): XY => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
export const area = (n: number, feet: boolean) =>
  (feet ? n / 0.09290304 : n).toFixed(2) + (feet ? ' sq ft' : ' m²')
export function edges(m: Model) {
  const all: Edge[] = []
  for (const o of m.objects) {
    const id = o.id
    if (['wall', 'window', 'door'].includes(o.kind)) {
      const [a, b] = anchors(m, o)!
      all.push({ id, edge: 'span', a, b })
    } else if (o.kind === 'shell' || o.zone || o.kind === 'fixture') {
      const [x, y, u, v] = o.zone
        ? o.zone.bounds.map(mm)
        : o.kind === 'shell'
          ? [0, 0, ...m.inside.map(mm)]
          : anchors(m, o)!.flat()
      all.push(
        { id, edge: 'South', a: [x, y], b: [u, y] },
        { id, edge: 'North', a: [x, v], b: [u, v] },
        { id, edge: 'West', a: [x, y], b: [x, v] },
        { id, edge: 'East', a: [u, y], b: [u, v] },
      )
    }
  }
  return all
}
export function pin(e: Edge, ratio: number): Pin {
  const { a, b, id, edge } = e
  return { id, edge, ratio, p: [a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio] }
}
export function snapPin(m: Model, p: XY, tolerance: number, first?: Pin, only?: string): Pin {
  if (!tolerance) return { p }
  const input: XY = [...p]
  if (first)
    for (const i of [0, 1]) if (Math.abs(first.p[i] - p[i]) <= tolerance) input[i] = first.p[i]
  let best: Pin = { p: input },
    score = Infinity
  for (const e of edges(m)) {
    if (only && e.id !== only) continue
    const { a, b } = e,
      len = distance(a, b)
    if (!len) continue
    let t = Math.max(
      0,
      Math.min(
        1,
        ((input[0] - a[0]) * (b[0] - a[0]) + (input[1] - a[1]) * (b[1] - a[1])) / (len * len),
      ),
    )
    if (!only)
      for (const n of [0, 0.5, 1])
        if (Math.abs(n - t) * len < tolerance) {
          t = n
          break
        }
    const candidate = pin(e, t),
      d = distance(input, candidate.p)
    const weight = d + (e.edge === 'span' ? -0.01 : 0)
    if ((d <= tolerance || only) && weight < score) {
      score = weight
      best = candidate
    }
  }
  return best
}
export function reference(p: Pin, key: string) {
  return p.id
    ? ' ' +
        key +
        '=' +
        p.id +
        ' ' +
        key +
        'Edge=' +
        p.edge +
        ' ' +
        key +
        'Ratio=' +
        Number(p.ratio).toFixed(9)
    : ''
}
export function resolve(m: Model, f: Fields, key: 'start' | 'end'): Pin {
  const e = edges(m).find((e) => e.id === f[key] && e.edge === f[key + 'Edge'])
  return e ? pin(e, Number(f[key + 'Ratio'])) : { p: pair(f[key === 'start' ? 'from' : 'to']) }
}
export function dimension(m: Model, o: Entity) {
  const f = o.fields,
    a = resolve(m, f, 'start'),
    b = resolve(m, f, 'end')
  return { a, b, size: distance(a.p, b.p), broken: !!((f.start && !a.id) || (f.end && !b.id)) }
}
export function routeLength(m: Model, o: Entity) {
  const { a, b, broken } = dimension(m, o)
  if (broken) return 'Exit missing'
  if (o.fields.route === 'evacuation') return 'Site TBD'
  const bend = pair(o.fields.at)
  return (Math.round((distance(a.p, bend) + distance(bend, b.p)) / 10) / 100).toFixed(2) + ' m'
}
export function addMark(d: Design, id: string, style: Tool, points: Pin[], label: string) {
  const m = d.model
  const plan = items(m, 'view').find((v) => v.fields.kind === 'plan')
  const view = plan?.id ?? fresh(m, 'Plan')
  const source = plan ? d.working : append(d.working, 'view ' + view + ' kind=plan')
  const [a, b] = points
  const axis = b && Math.abs(a.p[0] - b.p[0]) >= Math.abs(a.p[1] - b.p[1]) ? 1 : 0
  const at =
    style === 'Callout'
      ? b.p
      : style === 'Dimension'
        ? midpoint(a.p, b.p).map((v, i) => v + (i === axis ? 350 : 0))
        : style === 'Zone' || style === 'Flow'
          ? midpoint(a.p, b.p)
          : a.p
  let text = 'mark ' + id + ' view=' + view + ' style=' + style + ' at=' + point(at)
  if (style !== 'Dimension') text += ' label=' + JSON.stringify(label.trim() || style)
  if (style !== 'Label') text += ' from=' + point(a.p)
  if (style === 'Dimension' || style === 'Callout') text += reference(a, 'start')
  if (style === 'Dimension' || style === 'Zone' || style === 'Flow') text += ' to=' + point(b.p)
  if (style === 'Dimension') text += reference(b, 'end')
  return append(source, text)
}
export function planLayer(o: Entity) {
  if (o.kind === 'axis') return 'Grid'
  if (o.fields.plan) return o.fields.kind === 'section' ? 'Section markers' : 'Elevation markers'
  if (o.kind === 'mark')
    return o.line ? 'Annotations' : o.id.endsWith('-gap') ? 'Clearances' : 'Dimensions'
}

export function automatic(m: Model) {
  const list: Entity[] = []
  const lines = edges(m)
  const shell = m.objects[0].id
  function add(id: string, name: string, a: Pin, b: Pin, offset: number, member?: string) {
    if (distance(a.p, b.p) < 0.001) return
    const at = midpoint(a.p, b.p)
    at[Math.abs(a.p[0] - b.p[0]) >= Math.abs(a.p[1] - b.p[1]) ? 1 : 0] += offset
    const f: Fields = {
      style: 'Dimension',
      label: name,
      at: at.map((x) => x * 1000),
      from: a.p.map((x) => x * 1000),
      to: b.p.map((x) => x * 1000),
    }
    if (member) f.member = member
    for (const [key, p] of [
      ['start', a],
      ['end', b],
    ] as const)
      if (p.id)
        Object.assign(f, { [key]: p.id, [key + 'Edge']: p.edge, [key + 'Ratio']: String(p.ratio) })
    list.push({ kind: 'mark', line: 0, id: '@' + id, fields: f })
  }
  const dividers: Pin[] = []
  const rows = new Map<string, number>()
  for (const e of lines) {
    const o = find(m, e.id)!
    if (e.edge === 'span') {
      const opening = o.kind !== 'wall'
      const sideSign = ['South', 'West'].includes(String(o.fields.wall)) ? -1 : 1
      add(
        e.id,
        opening ? 'Opening width' : 'Wall length',
        pin(e, 0),
        pin(e, 1),
        opening ? sideSign * 345 : 300,
      )
      if (opening) {
        const host = String(o.fields.wall),
          side = lines.find((l) => l.id === host || (l.id === shell && l.edge === host))!
        const row = rows.get(host) ?? 0
        rows.set(host, row + 1)
        add(
          e.id + '-offset',
          'Opening offset',
          pin(side, 0),
          pin(e, 0),
          sideSign * (710 + row * 330),
        )
      } else if (e.a[0] === e.b[0] && Math.abs(e.a[1] - e.b[1]) === mm(m.inside[1]))
        dividers.push(pin(e, 0.5))
    }
    if (e.id === shell && ['East', 'West'].includes(e.edge)) dividers.push(pin(e, 0.5))
    if (o.zone && ['West', 'South'].includes(e.edge)) {
      const end = lines.find(
        (l) => l.id === e.id && l.edge === (e.edge === 'West' ? 'East' : 'North'),
      )!
      add(
        e.id + '-' + e.edge,
        e.edge === 'West' ? 'Room width' : 'Room depth',
        pin(e, 0.5),
        pin(end, 0.5),
        e.edge === 'West' ? -560 : -720,
      )
    }
    if (e.edge === 'West' && o.clearance) {
      const [a, b] = o.clearance.points.map(pair)
      add(
        o.id + '-gap',
        'Nearest gap · ' + objectName(m, o.id) + ' to ' + objectName(m, o.clearance.target),
        { p: a },
        { p: b },
        200,
      )
    }
  }
  const members = items(m, 'member')
  for (const member of members) {
    const f = member.fields
    const [x, y] = pair(f.at),
      [w, d] = pair(f.size)
    function measure(key: string, label: string, a: XY, b: XY, offset: number) {
      add(member.id + '-' + key, label, { p: a }, { p: b }, offset, member.id)
    }
    if (f.part === 'Support') {
      measure('width', 'Support width', [x, y + d], [x + w, y + d], 300)
      const left = x > 2100 && (x + w / 2 < mm(m.inside[0]) / 2 || x + w > mm(m.inside[0]) - 2100)
      const edge = left ? x : x + w
      measure('depth', 'Support depth', [edge, y], [edge, y + d], left ? -1350 : 1350)
    }
    if (f.part === 'Beam') {
      const west = find(m, f.host),
        east = find(m, f.endHost)
      const posts = west?.fields.part === 'Column' && east?.fields.part === 'Column'
      const seat = (v: Fields[string]): XY => {
        const [u, t] = pair(v)
        return [x + u, y + t]
      }
      const a = f.seat && seat(f.seat),
        b = f.seatEnd && seat(f.seatEnd)
      const matched =
        posts && a && b && distance(a, center(west)) === 0 && distance(b, center(east)) === 0
      if (a && b) measure('span', matched ? 'Span · post centers' : 'Bearing span', a, b, -480)
      if (posts && !matched) measure('centers', 'Post centers', center(west), center(east), -850)
      if (!a || !b) measure('length', 'Beam length', [x, y], w >= d ? [x + w, y] : [x, y + d], -480)
    }
    if (
      f.part === 'Column' &&
      !members.some(
        (t) => t.fields.part === 'Beam' && [t.fields.host, t.fields.endHost].includes(member.id),
      )
    ) {
      measure('width', f.shape === 'Round' ? 'Diameter' : 'Post width', [x, y], [x + w, y], 360)
    }
  }
  dividers.sort((a, b) => a.p[0] - b.p[0])
  for (let i = 1; dividers.length > 2 && i < dividers.length; i++)
    add(
      'bay-' + i,
      'Wall to wall',
      dividers[i - 1],
      dividers[i],
      -mm(m.inside[1]) / 2 - 710 - (rows.get('South') ?? 0) * 330,
    )
  return list
}

export function options(m: Model, o: Entity) {
  const { a, b, broken } = dimension(m, o)
  if (broken) return []
  if (a.id && a.id === b.id) {
    const t = find(m, a.id)!
    if (t.kind === 'wall' || t.kind === 'window' || t.kind === 'door' || t.zone) return [t]
    return []
  }
  return [a, b].flatMap((p) => {
    const t = find(m, p.id)
    return t && ['wall', 'fixture', 'door', 'window'].includes(t.kind) ? [t] : []
  })
}
export function resize(d: Design, o: Entity, target: Entity, n: number) {
  const { a, b, size } = dimension(d.model, o)
  if (!Number.isFinite(n) || n <= 0 || !size) throw Error('Enter a positive length.')
  const direction = target.id === a.id && a.id !== b.id ? -1 : 1
  const [dx, dy] = b.p.map((v, i) => (v - a.p[i]) * (n / size - 1) * direction)
  if (a.id !== b.id) {
    let source = patchGeometry(d, target, move(d.model, target, dx, dy))
    // Translate coincident use edges only when the divider spans the entire edge.
    if (target.kind === 'wall') {
      const [start, end] = wall(d.model, target.id)
      for (const i of [0, 1]) {
        if (start[i] !== end[i] || ![dx, dy][i]) continue
        const j = 1 - i
        for (const room of items(d.model, 'room')) {
          if (!room.fields.from) continue
          const lo = pair(room.fields.from),
            hi = pair(room.fields.to)
          if (lo[j] < Math.min(start[j], end[j]) || hi[j] > Math.max(start[j], end[j])) continue
          for (const k of ['from', 'to']) {
            const p = pair(room.fields[k])
            if (p[i] === start[i]) {
              p[i] += [dx, dy][i]
              source = patch(source, room, { [k]: point(p) })
            }
          }
        }
      }
    }
    return source
  }
  const ratio = (b.ratio ?? 0) - (a.ratio ?? 0)
  if (target.zone) {
    const [x, y, u, v] = target.zone.bounds.map(mm)
    const horizontal = [a.edge, b.edge].every((e) => e === 'West' || e === 'East')
    const vertical = [a.edge, b.edge].every((e) => e === 'North' || e === 'South')
    if (!horizontal && !vertical) throw Error('Measure between opposite room edges.')
    const factor = n / size
    return patchGeometry(d, target, {
      from: point([x, y]),
      to: point([horizontal ? x + (u - x) * factor : u, vertical ? y + (v - y) * factor : v]),
    })
  }
  if (!ratio) throw Error('Choose distinct anchors.')
  if (target.kind !== 'wall')
    return patchGeometry(d, target, { width: length(n / Math.abs(ratio)) })
  const [, end] = wall(d.model, target.id)
  return patchGeometry(d, target, { to: point([end[0] + dx / ratio, end[1] + dy / ratio]) })
}

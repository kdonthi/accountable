import { objectName } from './names'
import type { Model as House, Entity } from './house'
import { mm, wall, pair, deck, items, sides, center, find, type XY } from './edit'
export function camera(angle: number) {
  const a = Math.cos(angle),
    b = Math.sin(angle)
  return {
    project: (x: number, y: number, z: number): XY => [
      a * x - b * y,
      -0.62 * (b * x + a * y) - 0.785 * z,
    ],
    delta: (dx: number, dy: number): XY => [dx * a - (dy * b) / 0.62, -dx * b - (dy * a) / 0.62],
  }
}
export function modelLayer(o: Entity) {
  switch (o.kind) {
    case 'roof':
      return 'Roof'
    case 'door':
    case 'wall':
    case 'window':
      return 'Walls'
    case 'member':
    case 'deck':
      return 'Structure'
    case 'fixture':
    case 'fitting':
      return 'Furniture & fixtures'
  }
}
export function Model({
  m,
  active,
  angle,
  hidden,
  guide,
}: {
  m: House
  active: string
  angle: number
  hidden: string[]
  guide?: React.ReactNode
}) {
  const { project } = camera(angle),
    [w, d, h] = m.inside.map(mm)
  const [cx, cy] = project(w / 2, d / 2, h / 2)
  const frames: { id: string; points: string; order: number; color: string; shade: number }[] = []
  function box(
    id: string,
    x: number,
    y: number,
    z: number,
    width: number,
    depth: number,
    height: number,
    color: string,
    r = 0,
    rise = 0,
    layer = 0,
  ) {
    const a = Math.cos(r),
      b = Math.sin(r)
    const corners = [0, 1].flatMap((top) =>
      [
        [0, 0],
        [width, 0],
        [width, depth],
        [0, depth],
      ].map(([u, v]) => [
        x + u * a - v * b,
        y + u * b + v * a,
        z + height * top + (v / depth) * rise,
      ]),
    )
    const order =
      -(x + (width * a - depth * b) / 2) * Math.sin(angle) -
      (y + (width * b + depth * a) / 2) * Math.cos(angle) +
      z * 0.8 +
      layer
    const dir = angle + r
    for (const [i, face] of [
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
      [4, 5, 6, 7],
    ].entries()) {
      if (i < 4 && Math.cos(dir + (i * Math.PI) / 2) < 0) continue
      frames.push({
        id,
        points: face
          .map((j) => {
            const [x, y, z] = corners[j]
            return project(x, y, z).join(',')
          })
          .join(' '),
        order,
        color: id === active ? '#c7f07f' : color,
        shade: [0.87, 0.77, 0.85, 0.76, 1][i],
      })
    }
  }
  const shell = m.objects[0].id
  if (!hidden.includes('Floor')) box(shell, 0, 0, -120, w, d, 120, '#425068', 0, 0, -50000)
  for (const id of [...sides, ...items(m, 'wall').map((o) => o.id)]) {
    const [[x, y], [u, v]] = wall(m, id),
      r = Math.atan2(v - y, u - x),
      span = Math.hypot(u - x, v - y)
    const front =
      sides.includes(id) &&
      (id === 'South'
        ? Math.cos(angle)
        : id === 'North'
          ? -Math.cos(angle)
          : id === 'West'
            ? Math.sin(angle)
            : -Math.sin(angle)) > 0
    const layer = front ? 20000 : sides.includes(id) ? -20000 : 0
    const limit = hidden.includes('Walls')
      ? 0
      : hidden.includes('Cutaway')
        ? front
          ? 120
          : sides.includes(id)
            ? h
            : 800
        : h
    const openings = m.objects.filter(
      (t) => t.fields.wall === id && ['window', 'door'].includes(t.kind),
    )
    function piece(
      start: number,
      end: number,
      z: number,
      top: number,
      key = sides.includes(id) ? shell : id,
      color = '#a2b2ca',
    ) {
      if (end <= start || top <= z) return
      box(
        key,
        x + Math.cos(r) * start + Math.sin(r) * 45,
        y + Math.sin(r) * start - Math.cos(r) * 45,
        z,
        end - start,
        90,
        top - z,
        color,
        r,
        0,
        layer,
      )
    }
    const cuts = [
      0,
      span,
      ...openings.flatMap((t) => [mm(t.fields.offset), mm(t.fields.offset) + mm(t.fields.width)]),
    ].sort((a, b) => a - b)
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1],
        b = cuts[i]
      let base = 0
      for (const t of openings
        .filter((t) => mm(t.fields.offset) <= a && mm(t.fields.offset) + mm(t.fields.width) >= b)
        .sort((a, b) => Number(a.fields.sill ?? 0) - Number(b.fields.sill ?? 0))) {
        const sill = mm(t.fields.sill ?? 0),
          top = sill + mm(t.fields.height)
        piece(a, b, base, Math.min(limit, sill))
        if (limit)
          piece(
            a,
            b,
            Math.min(sill, limit * 0.45),
            Math.min(limit, top),
            t.id,
            t.kind === 'window' ? '#91cddc' : '#d8b98d',
          )
        base = top
      }
      piece(a, b, base, limit)
    }
  }
  for (const o of m.objects) {
    const layer = modelLayer(o)
    if (layer && hidden.includes(layer)) continue
    const f = o.fields,
      id = o.id,
      k = String(f.part)
    if (o.kind === 'member') {
      const [x, y] = pair(f.at),
        [p, q] = pair(f.size),
        z = mm(f.elevation),
        t = mm(f.height)
      if (k === 'Void') {
        for (const sign of [-1, 1]) {
          box(
            id,
            x,
            y + (sign === 1 ? 0 : q),
            z + t,
            Math.hypot(p, q),
            22,
            12,
            '#26364b',
            Math.atan2(sign * q, p),
          )
        }
      } else if (f.shape === 'Round') {
        const edge = (i: number, h: number) =>
          project(
            x + (p / 2) * (1 + Math.cos((i * Math.PI) / 12)),
            y + (q / 2) * (1 + Math.sin((i * Math.PI) / 12)),
            h,
          ).join(',')
        const top = Array.from({ length: 24 }, (_, i) => edge(i, z + t))
        const color = id === active ? '#c7f07f' : '#759aa9'
        const order = -(x + p / 2) * Math.sin(angle) - (y + q / 2) * Math.cos(angle) + z * 0.8
        for (let i = 0; i < 24; i++)
          if (Math.sin(angle + ((i + 0.5) * Math.PI) / 12) < 0)
            frames.push({
              id,
              points: [edge(i, z), edge(i + 1, z), top[(i + 1) % 24], top[i]].join(' '),
              order,
              color,
              shade: 0.85,
            })
        frames.push({ id, points: top.join(' '), order, color, shade: 1 })
      } else
        box(
          id,
          x,
          y,
          z,
          p,
          q,
          t,
          k === 'Skylight' ? '#baedf6' : '#759aa9',
          0,
          0,
          k === 'Skylight' ? 51000 : 0,
        )
    }
    if (o.kind === 'deck') {
      const [x, y, w, d] = deck(m, o)
      box(id, x, y, -90, w, d, 90, '#dec59b', 0, 0, -30000)
    }
    if (o.kind === 'roof') box(id, 0, 0, h, w, d, 110, '#accad1', 0, mm(f.rise ?? 0), 50000)
    if (o.kind === 'fitting') {
      let parent: Entity | undefined = o
      while (parent?.fields.host) parent = find(m, parent.fields.host)
      if (parent?.fields.at) {
        const [x, y] = center(parent)
        box(id, x - 30, y - 30, mm(parent.height), 60, 60, 180, '#87a3ae')
      }
    }
    if (o.kind !== 'fixture') continue
    const [x, y] = pair(f.at),
      [p, q] = pair(f.size),
      t = mm(o.height)
    const color =
      (
        {
          Rug: '#5a6b82',
          Bed: '#8395ae',
          Sofa: '#728da0',
          Plant: '#73b299',
          Table: '#baaa92',
          Wardrobe: '#9c8a7b',
          Stool: '#baaa92',
        } as Record<string, string>
      )[k] ?? '#b0bfd5'
    box(id, x, y, 0, p, q, t, color, 0, 0, k === 'Rug' ? -10000 : 0)
    if (k === 'Bed') box(id, x + p * 0.04, y + q * 0.1, t, p * 0.2, q * 0.8, 90, '#fff', 0, 0, 3000)
    if (k === 'Sofa') box(id, x, y + q * 0.8, t, p, q * 0.2, 380, color, 0, 0, 3000)
    if (['Sink', 'Vanity', 'Hob', 'KitchenSink'].includes(k))
      box(
        id,
        x + p * 0.12,
        y + q * 0.12,
        t,
        p * 0.76,
        q * 0.76,
        16,
        k === 'Hob' ? '#496271' : '#aecdd3',
        0,
        0,
        3000,
      )
  }
  const ordered = frames.sort((a, b) => a.order - b.order)
  const last = new Map(ordered.map((f, i) => [f.id, i]))
  return (
    <svg
      className="plan"
      aria-label="3D cutaway"
      viewBox={[cx - 7100, cy - 4600, 14200, 9200].join(' ')}
    >
      {ordered.map((v, i) => (
        <polygon
          tabIndex={last.get(v.id) === i ? 0 : undefined}
          aria-label={objectName(m, v.id)}
          data-id={v.id}
          key={i}
          points={v.points}
          stroke="#26364b"
          strokeWidth={10}
          strokeLinejoin="round"
          fill={v.color}
          style={{ filter: 'brightness(' + v.shade + ')' }}
        >
          <title>{objectName(m, v.id)}</title>
        </polygon>
      ))}
      {items(m, 'room').map((o) => (
        <text
          tabIndex={0}
          key={o.id}
          data-id={o.id}
          transform={'translate(' + project(...center(o), 80) + ')'}
          textAnchor="middle"
          style={{
            fontSize: 200,
            stroke: '#202b3c',
            fill: o.id === active ? '#c7f07f' : '#e8eef8',
            strokeWidth: 100,
            paintOrder: 'stroke',
          }}
        >
          {objectName(m, o.id)}
        </text>
      ))}
      {guide}
    </svg>
  )
}

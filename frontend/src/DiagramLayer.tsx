import { objectName } from './names'
import { useState } from 'react'
import { api, changes, type Design, type Entity, type Model } from './house'
import { mm, pair, point, find, items, patch, takeoff, type Apply, type XY } from './edit'
import {
  area,
  automatic,
  planLayer,
  dimension,
  distance,
  edges,
  options,
  resize,
  resolve,
  routeLength,
} from './diagram'

function Draw({
  m,
  o,
  feet,
  active,
  offset = 0,
}: {
  m: Model
  o: Entity
  feet: boolean
  active: boolean
  offset?: number
}) {
  const f = o.fields
  const xy = ([x, y]: XY): XY => [x / 10, (mm(m.inside[1]) - y) / 10]
  const [x, y] = xy(pair(f.at))
  const ink = active ? '#c7f07f' : '#bbd6ef'
  function caption(value: string, cx = x, cy = y) {
    const w = value.length * 10 + 16
    return (
      <g transform={'translate(' + cx + ' ' + cy + ')'}>
        <rect
          x={-w / 2}
          y={-14}
          width={w}
          height={27}
          rx={6}
          fill={active ? '#385144' : '#151c2bf5'}
          stroke={active ? ink : 'none'}
        />
        <text y={5} style={{ fontSize: 16, textTransform: 'none' }}>
          {value}
        </text>
      </g>
    )
  }
  if (f.style === 'Label') return caption(String(f.label))
  if (f.style === 'Callout') {
    const p = resolve(m, f, 'start')
    return (
      <>
        <path d={'M' + xy(p.p) + 'L' + [x, y]} stroke={ink} strokeWidth={2} />
        <circle cx={xy(p.p)[0]} cy={xy(p.p)[1]} r={6} fill={p.id ? ink : '#ef476f'} />
        {caption((p.id ? '' : '⚠ ') + f.label)}
      </>
    )
  }
  const { a, b, size, broken } = dimension(m, o)
  const [u, v] = xy(a.p),
    [r, t] = xy(b.p)
  if (f.style === 'Zone')
    return (
      <>
        <rect
          x={Math.min(u, r)}
          y={Math.min(v, t)}
          width={Math.abs(u - r)}
          height={Math.abs(v - t)}
          rx={6}
          stroke={ink}
          strokeDasharray="8 4"
          strokeWidth={2}
          pointerEvents="stroke"
          fill={['#60caff3b', '#ffc14545', '#06d6a03b', '#f78c6b45'][o.line % 4]}
        />
        {caption(f.label + ' · ' + area(Math.abs((u - r) * (v - t)) / 10000, feet))}
      </>
    )
  if (f.route) {
    const inside = f.route === 'egress'
    const color = active ? '#c7f07f' : '#ff738d'
    const path = [
      [u, v],
      [x, y],
      [r, t],
    ].join(' ')
    const angle = (Math.atan2(t - y, r - x) * 180) / Math.PI
    const text = broken
      ? 'Exit missing'
      : inside
        ? f.label + ' · ' + routeLength(m, o)
        : String(f.label)
    return (
      <g stroke="none" data-route={String(f.route)}>
        {!broken && (
          <>
            <polyline points={path} stroke="white" strokeWidth={8} strokeLinejoin="round" />
            <polyline
              points={path}
              stroke={color}
              strokeWidth={4}
              strokeDasharray={inside ? '11 6' : undefined}
              strokeLinejoin="round"
            />
            {inside && Math.abs(x - u) > 90 && (
              <path
                transform={
                  'translate(' +
                  (x + u) / 2 +
                  ' ' +
                  (y + v) / 2 +
                  ') rotate(' +
                  (Math.atan2(y - v, x - u) * 180) / Math.PI +
                  ')'
                }
                d="M9 0L-7 -7V7Z"
                fill={color}
              />
            )}
            {inside && <circle cx={u} cy={v} r={6} fill={color} stroke="white" strokeWidth={2} />}
            <path
              transform={'translate(' + r + ' ' + t + ') rotate(' + angle + ')'}
              d="M0 0L-18 -9V9Z"
              fill={color}
            />
            {!inside && <circle cx={r} cy={t} r={13} stroke={color} strokeWidth={3} />}
          </>
        )}
        {inside ? caption(text, (u + x) / 2, (v + y) / 2 - 22) : caption(text, r, t - 32)}
      </g>
    )
  }
  if (f.style === 'Flow') {
    const mid = [x, y]
    const angle = (Math.atan2(t - mid[1], r - mid[0]) * 180) / Math.PI
    return (
      <>
        <polyline
          points={[[u, v], mid, [r, t]].join(' ')}
          stroke={active ? ink : '#60caff'}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path
          transform={'translate(' + r + ' ' + t + ') rotate(' + angle + ')'}
          d="M0 0L-24 -12V12Z"
          fill={ink}
        />
        {caption(String(f.label), x, y - 22)}
      </>
    )
  }

  const dx = (r - u) / (size / 10 || 1),
    dy = (t - v) / (size / 10 || 1)
  const h = (x - u) * -dy + (y - v) * dx + offset
  const q = [u - dy * h, v + dx * h],
    s = [r - dy * h, t + dx * h]
  const along = (x - u) * dx + (y - v) * dy
  const tick = ([i, j]: number[]) => 'M' + [i - 5, j + 5] + 'l10 -10'
  return (
    <g stroke={broken ? '#ef476f' : ink}>
      <path
        d={'M' + [u, v] + 'L' + q + 'M' + [r, t] + 'L' + s}
        opacity=".45"
        pointerEvents="none"
      />
      <path d={'M' + q + 'L' + s + tick(q) + tick(s)} strokeWidth={2} />
      <path d={'M' + q + 'L' + s} strokeWidth={13} stroke="transparent" />
      {caption(
        broken
          ? 'Missing reference'
          : (f.member ? f.label + ' · ' : '') + Number(size.toFixed(2)) + ' mm',
        q[0] + dx * along,
        q[1] + dy * along,
      )}
    </g>
  )
}
export function DiagramLayer({
  m,
  active,
  measurements,
  feet = false,
  hidden = [],
}: {
  m: Model
  active?: string
  measurements: Entity[]
  feet?: boolean
  hidden?: string[]
}) {
  const authored = hidden.includes('Annotations') ? [] : items(m, 'mark')
  const auto = measurements.filter((o) => !hidden.includes(planLayer(o)!))
  const occupied: XY[] = [...items(m, 'room'), ...authored].flatMap((t) => {
    const [x, y] = pair(t.fields.at)
    return [
      [x, y],
      [x, y - 180],
    ] as XY[]
  })
  return (
    <>
      {[...auto, ...authored].map((o) => {
        const p = pair(o.fields.at)
        let offset = 0
        if (
          !o.line &&
          p[0] >= 0 &&
          p[1] >= 0 &&
          p[0] <= mm(m.inside[0]) &&
          p[1] <= mm(m.inside[1])
        ) {
          const a = { p: pair(o.fields.from) },
            b = { p: pair(o.fields.to) }
          const axis = Math.abs(a.p[0] - b.p[0]) >= Math.abs(a.p[1] - b.p[1]) ? 1 : 0
          const sign = axis ? Math.sign(a.p[0] - b.p[0]) : Math.sign(b.p[1] - a.p[1])
          for (const step of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
            const next: XY = [...p]
            next[axis] += step * (axis ? 320 : 1050)
            if (next[axis] < 0 || next[axis] > mm(m.inside[axis])) continue
            if (
              occupied.some(
                (q) => Math.abs(q[0] - next[0]) < 1020 && Math.abs(q[1] - next[1]) < 305,
              )
            )
              continue
            offset = (sign * (next[axis] - p[axis])) / 10
            p[axis] = next[axis]
            break
          }
          occupied.push(p)
        }
        return (
          <g
            key={o.id}
            data-id={o.id}
            tabIndex={0}
            aria-label={String(o.fields.label ?? o.fields.style)}
          >
            <title>{String(o.fields.label ?? o.fields.style)}</title>
            <Draw m={m} o={o} active={active === o.id} feet={feet} offset={offset} />
          </g>
        )
      })}
    </>
  )
}

export function MarkProperties({
  design: d,
  o,
  apply,
  lock,
  preview,
}: {
  design: Design
  o: Entity
  apply: Apply
  lock: (b: boolean) => void
  preview: (m?: Model) => void
}) {
  const m = d.model,
    f = o.fields
  const [note, setNote] = useState(String(f.label ?? ''))
  const [target, choose] = useState('')
  const [value, setValue] = useState('')
  const [proposal, show] = useState(false)
  const [error, warn] = useState('')
  const [pending, setPending] = useState(false)
  const [draft, set] = useState<{ source: string; summary: string[] }>()
  const [attach, change] = useState('')
  const isDim = f.style === 'Dimension'
  const wall = find(m, f.start)
  const shell = m.objects[0].id
  function cancel() {
    lock(false)
    preview()
    set(undefined)
    setValue('')
    setNote(String(f.label ?? ''))
    warn('')
    show(false)
    change('')
  }
  function reattach(end: string) {
    const edge = edges(m).find((e) => e.id === attach)!
    apply(patch(d.working, o, { [end]: attach, [end + 'Edge']: edge.edge, [end + 'Ratio']: '0.5' }))
  }
  function repair(end: string) {
    return (
      <div className="notice">
        Missing target {String(f[end])}
        <select aria-label="New target" value={attach} onChange={(e) => change(e.target.value)}>
          <option value="">Choose target</option>
          {[...new Set(edges(m).map((e) => e.id))]
            .filter(
              (id) =>
                !f.route ||
                (find(m, id)?.kind === 'door' &&
                  ['North', 'South', 'East', 'West'].includes(String(find(m, id)?.fields.wall))),
            )
            .map((id) => (
              <option key={id} value={id}>
                {objectName(m, id)}
              </option>
            ))}
        </select>
        <button disabled={!attach || note !== (f.label ?? '')} onClick={() => reattach(end)}>
          Reattach {end}
        </button>
      </div>
    )
  }
  function measurement() {
    const { a, b, size, broken } = dimension(m, o)
    const choices = options(m, o)
    const moving =
      choices.find((t) => t.id === target) ?? (choices.length === 1 ? choices[0] : undefined)
    async function inspect() {
      if (!moving) return
      setPending(true)
      warn('')
      lock(true)
      try {
        const source = resize(d, o, moving, Number(value))
        const model = await api<Model>('/' + d.id + '/preview', {
          action: 'apply',
          base: d.base,
          source,
        })
        const after = o.line ? find(model, o.id) : automatic(model).find((t) => t.id === o.id)
        if (!after || Math.abs(dimension(model, after).size - Number(value)) > 0.003)
          throw Error(
            'The selected geometry cannot reach this length. Check the host and fixed edges.',
          )
        const summary = changes({ source: d.working, model: m }, { source, model })
        for (const t of model.objects) {
          const old = find(m, t.id)!
          if (t.fields.wall === moving.id)
            summary.push(objectName(model, t.id) + ' follows ' + objectName(model, moving.id))
          if (t.zone && old.zone?.area !== t.zone.area)
            summary.push(objectName(model, t.id) + ' → ' + t.zone.area.toFixed(2) + ' m²')
          if (t.clearance && t.clearance.distance !== old.clearance?.distance)
            summary.push(
              objectName(model, t.id) + ' gap → ' + mm(t.clearance.distance).toFixed(1) + ' mm',
            )
        }
        const wallTotal = (plan: Model) =>
          items(plan, 'wall').reduce(
            (sum, t) => sum + distance(pair(t.fields.from), pair(t.fields.to)),
            0,
          )
        if (wallTotal(m) !== wallTotal(model))
          summary.push('Partition length → ' + wallTotal(model).toFixed(1) + ' mm')
        summary.push(
          'Physical spaces · ' + model.spaces.map((s) => s.area.toFixed(2) + ' m²').join(' / '),
          JSON.stringify(takeoff(m)) === JSON.stringify(takeoff(model))
            ? 'Fixture quantities unchanged'
            : 'Review fixture quantities',
          ...model.gaps.filter((g) => !m.gaps.includes(g)),
        )
        set({ source, summary })
        preview(model)
      } catch (e) {
        warn((e as Error).message)
      } finally {
        setPending(false)
      }
    }
    return (
      <>
        <strong>
          {draft ? 'Before · ' : ''}
          {broken ? 'Reference missing' : Number(size.toFixed(3)) + ' mm'}
        </strong>
        <small>
          {f.member
            ? 'Derived from ' + objectName(m, String(f.member)) + ' · ' + f.label
            : objectName(m, String(f.start ?? 'Free point')) +
              ' → ' +
              objectName(m, String(f.end ?? 'Free point')) +
              ' · Plan geometry, walls measured at centerlines'}
        </small>
        {f.start && !a.id && repair('start')}
        {f.end && !b.id && repair('end')}
        {draft ? (
          <>
            <b>Preview · {value} mm</b>
            {draft.summary.map((s, i) => (
              <small key={i}>{s}</small>
            ))}
            <button className="primary" onClick={() => apply(draft.source)}>
              Confirm length
            </button>
          </>
        ) : moving || choices.length ? (
          <>
            <label>
              Move
              <select
                value={moving?.id ?? ''}
                disabled={pending}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">Choose moving side</option>
                {choices.map((t) => (
                  <option key={t.id} value={t.id}>
                    {objectName(m, t.id)}
                  </option>
                ))}
              </select>
            </label>
            <small>
              {a.id === b.id
                ? 'Start stays fixed'
                : 'Fixed · ' +
                  (moving?.id === a.id ? (b.id ?? 'Free point') : (a.id ?? 'Free point'))}
            </small>
            <label>
              New length (mm)
              <input
                type="number"
                disabled={pending}
                placeholder={String(Number(size.toFixed(3)))}
                value={value}
                onChange={(e) => {
                  lock(!!e.target.value)
                  setValue(e.target.value)
                }}
              />
            </label>
            <button className="primary" disabled={pending || !moving || !value} onClick={inspect}>
              Preview length
            </button>
          </>
        ) : (
          !broken && (
            <small>
              {f.member
                ? 'Read only · edit the member or its bearing points in Properties.'
                : 'Read only · fixed shell, free points or derived clearance.'}
            </small>
          )
        )}
        {error && <small role="alert">{error}</small>}
        {(value || error || draft) && (
          <button disabled={pending} onClick={cancel}>
            Cancel
          </button>
        )}
      </>
    )
  }
  return (
    <>
      {isDim ? (
        measurement()
      ) : (
        <>
          <label>
            Diagram text
            <input
              value={note}
              disabled={proposal}
              maxLength={80}
              onChange={(e) => {
                lock(e.target.value !== f.label)
                setNote(e.target.value)
              }}
            />
          </label>
          {note !== (f.label ?? '') && (
            <>
              <button
                className="primary"
                disabled={!note.trim()}
                onClick={() => apply(patch(d.working, o, { label: JSON.stringify(note.trim()) }))}
              >
                Save text
              </button>
              <button onClick={cancel}>Cancel</button>
            </>
          )}
          {f.route && (
            <>
              <strong>{routeLength(m, o)}</strong>
              <small>
                {f.route === 'egress' ? 'Interior path to ' : 'Outdoor path from '}
                {objectName(m, String(f.start ?? f.end))} · illustrative only
              </small>
              {dimension(m, o).broken && repair(f.start ? 'start' : 'end')}
            </>
          )}
          {f.style === 'Flow' && !f.route && (
            <button
              disabled={note !== f.label}
              onClick={() =>
                apply(patch(d.working, o, { from: point(pair(f.to)), to: point(pair(f.from)) }))
              }
            >
              Reverse direction
            </button>
          )}
          {f.style === 'Callout' && !resolve(m, f, 'start').id && repair('start')}
          {note === f.label &&
            wall?.kind === 'wall' &&
            f.style === 'Callout' &&
            /load[ -]?bearing/i.test(String(f.label)) &&
            !wall.fields.bearing &&
            (proposal ? (
              <>
                <p>
                  Record {objectName(m, wall.id)} as proposed load-bearing? Structural verification
                  is still required.
                </p>
                <button onClick={() => apply(patch(d.working, wall, { bearing: 'proposed' }))}>
                  Approve proposal
                </button>
                <button onClick={cancel}>Decline</button>
              </>
            ) : (
              <button
                onClick={() => {
                  show(true)
                  lock(true)
                }}
              >
                Propose load-bearing wall
              </button>
            ))}
        </>
      )}
      {!!o.line && (
        <>
          <small>
            {f.route ? 'Drag the path to move its bend.' : 'Drag the text to reposition it.'}
            {f.style === 'Flow' && !f.route ? ' The bend follows the text.' : ''}
          </small>
          <button
            className="danger"
            disabled={pending || !!draft || !!value || note !== (f.label ?? '') || proposal}
            onClick={() => apply(patch(d.working, o, null), shell)}
          >
            Delete mark
          </button>
        </>
      )}
    </>
  )
}

import { objectName } from './names'
import { Plan } from './Plan'
import { center, find, mm, type XY } from './edit'
import type { Entity, Model } from './house'
import { endpoints, type Link } from './network'

const routeColors = [
  '#60caff',
  '#ffbd67',
  '#67e4d0',
  '#c2a4ff',
  '#ff8098',
  '#f4ab80',
  '#90adff',
  '#a5dd87',
]

export function NetworkDrawing({
  model: m,
  service,
  visible,
  selected,
  draft,
  pick,
  place,
}: {
  model: Model
  service: string
  visible: string[]
  selected: string
  draft?: Link
  pick: (id: string) => void
  place?: (xy: XY) => void
}) {
  const { rules, available, links } = m.systems
  const depth = mm(m.inside[1])
  const xy = (p: number[]) => [p[0] / 10, (depth - p[1]) / 10].join(',')
  function handle(id: string, label: string, editable: boolean) {
    if (!editable) return {}
    return {
      'data-id': id,
      tabIndex: 0,
      role: 'button',
      'aria-label': label,
      onClick: () => pick(id),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (['Enter', ' '].includes(e.key)) {
          e.preventDefault()
          pick(id)
        }
      },
    }
  }
  function layer(s: string) {
    const editable = s === service
    const r = rules[s],
      color = routeColors[available.indexOf(r.system)]
    const show = links.filter((l) => l.service === s && l.id !== draft?.id)
    if (draft && draft.service === s) show.push(draft)
    return (
      <g key={s} opacity={editable ? 1 : 0.32} pointerEvents={editable ? 'auto' : 'none'}>
        {show.map((l) => {
          const a = center(find(m, l.source)!),
            b = center(find(m, l.target)!)
          const path = l.path.length ? l.path : l.via ? [a, l.via, b] : [a, b]
          const points = path.map(xy).join(' ')
          const ink =
            draft === l
              ? '#76edc7'
              : l.stale
                ? '#ff806e'
                : selected.split('#')[0] === l.id
                  ? '#c7f07f'
                  : color
          return (
            <g key={l.id}>
              <g
                {...handle(
                  l.id,
                  objectName(m, l.source) + ' ' + r.verb + ' ' + objectName(m, l.target),
                  editable,
                )}
              >
                <polyline points={points} stroke="#151c2b" strokeWidth="12" />
                <polyline
                  points={points}
                  stroke={ink}
                  strokeWidth={s === 'Supply air' ? 11 : 6}
                  strokeDasharray={
                    draft === l
                      ? '16 6'
                      : s === 'Lighting control' || s === 'Alarm interconnect' || l.stale
                        ? '5 9'
                        : undefined
                  }
                />
                <polyline points={points} stroke="transparent" strokeWidth="18" />
              </g>
              {path.slice(1, -1).map((p, i) => {
                const id = l.id + '#' + (i || '')
                return (
                  <circle
                    key={i}
                    {...handle(id, 'Bend ' + (i + 1) + ' ' + objectName(m, l.id), editable)}
                    transform={'translate(' + xy(p) + ')'}
                    r={10}
                    fill={selected === id ? '#c7f07f' : ink}
                    stroke="#151c2b"
                    strokeWidth={3}
                  />
                )
              })}
            </g>
          )
        })}
        {endpoints(m, s).map((o) => {
          const hit = selected === o.id || (draft && [draft.source, draft.target].includes(o.id))
          return (
            <g
              key={o.id}
              {...handle(o.id, objectName(m, o.id), editable)}
              transform={'translate(' + xy(center(o)) + ')'}
            >
              <title>{objectName(m, o.id)}</title>
              {hit && <circle r="36" fill={color} opacity=".25" stroke={color} />}
              <rect
                x="-24"
                y="-24"
                width="48"
                height="48"
                rx={r.system === 'Plumbing' ? 24 : 10}
                fill="#202b3c"
                stroke={hit ? '#c7f07f' : color}
                strokeWidth={4}
              />
              <text y="6" style={{ fill: hit ? '#c7f07f' : color, pointerEvents: 'none' }}>
                {String(o.fields.part)
                  .replace(/[^A-Z]/g, '')
                  .slice(0, 2)}
              </text>
            </g>
          )
        })}
      </g>
    )
  }
  const selectedNode =
    visible.includes(service) && endpoints(m, service).find((o) => o.id === selected)
  function leader(o: Entity) {
    const [x, y] = center(o)
    const label = objectName(m, o.id)
    const half = label.length * 7 + 12
    const cx = Math.max(half, Math.min(mm(m.inside[0]) / 10 - half, x / 10 - 65))
    return (
      <g pointerEvents="none" stroke="#c7f07f">
        <path d={`M${x / 10} ${(depth - y) / 10 - 26}V-34H${cx - half}`} strokeWidth={2} />
        <text
          x={cx}
          y={-43}
          style={{ fill: '#c7f07f', font: 'bold 21px var(--mono)', textTransform: 'none' }}
        >
          {label}
        </text>
      </g>
    )
  }
  const overlay = (
    <>
      {visible.map(layer)}
      {selectedNode && leader(selectedNode)}
    </>
  )
  const site = service === 'Service entry'
  return (
    <div
      className={'networkDrawing ' + (place ? 'placing' : '')}
      onClickCapture={(e) => {
        if (!place) return
        const svg = e.currentTarget.querySelector('svg')!
        const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
        const x = Math.round(pt.x * 10),
          y = Math.round(depth - pt.y * 10)
        e.stopPropagation()
        if (x >= 0 && x <= mm(m.inside[0]) && y >= 0 && y <= depth) place([x, y])
      }}
    >
      {site || service === 'Solar and storage' ? (
        <svg className="plan" viewBox="-80 -130 1340 480" textAnchor="middle" fill="none">
          <rect width="1180" height="220" rx="8" fill={site ? '#243443' : '#202b3c'} />
          {site && (
            <g stroke="#99b1b8" strokeWidth="3">
              <path d="M210 0v220" strokeDasharray="12 7" />
              <rect x="620" y="32" width="520" height="138" fill="#28374d" />
              <text x="80" y="44">
                Street
              </text>
              <text x="880" y="90">
                House
              </text>
            </g>
          )}
          <text x="590" y="-90">
            {site ? 'Site sketch · survey pending' : 'Single-line schematic · no physical scale'}
          </text>
          {overlay}
        </svg>
      ) : (
        <Plan model={m} overlay={overlay} />
      )}
    </div>
  )
}

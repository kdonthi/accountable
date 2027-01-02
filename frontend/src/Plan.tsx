import { objectName } from './names'
import { floorPlan, vertical } from './references'
import { DiagramLayer } from './DiagramLayer'
import { area, planLayer } from './diagram'
import type { ReactNode } from 'react'
import { deck, items } from './edit'
import type { Entity, Model } from './house'

type XY = [number, number]
const pair = (v: Entity['fields'][string]) => (v as number[]).map((x) => x / 10000) as XY

export function Plan({
  model,
  active,
  pick,
  overlay,
  guide,
  hidden = ['Dimensions', 'Clearances'],
  measurements = [],
  feet,
}: {
  model: Model
  hidden?: string[]
  measurements?: Entity[]
  feet?: boolean

  guide?: ReactNode
  overlay?: ReactNode
  active?: string
  pick?: (id: string) => void
}) {
  const plan = floorPlan(model)
  const cut = Number(plan?.fields.cutHeight ?? 1200000)
  const [width, depth] = model.inside.map((n) => n / 10000)
  const walls = new Map<string, [XY, XY]>([
    [
      'North',
      [
        [0, depth],
        [width, depth],
      ],
    ],
    [
      'South',
      [
        [0, 0],
        [width, 0],
      ],
    ],
    [
      'West',
      [
        [0, 0],
        [0, depth],
      ],
    ],
    [
      'East',
      [
        [width, 0],
        [width, depth],
      ],
    ],
  ])
  for (const o of model.objects)
    if (o.kind === 'wall') walls.set(o.id, [pair(o.fields.from), pair(o.fields.to)])
  function outline(rings: number[][][]) {
    return rings
      .map((r) => 'M' + r.map(([x, y]) => [x / 10000, depth - y / 10000].join(',')).join('L') + 'Z')
      .join('')
  }
  function shape({ kind, id, fields: f, zone }: Entity) {
    const fill = id === active ? '#c7f07f' : '#7fc8e7'
    if (kind === 'deck') {
      const [x, y, w, d] = deck(model, { id, fields: f, kind, line: 0 }).map((n) => n / 10)
      return (
        <rect
          x={x}
          y={depth - y - d}
          width={w}
          height={d}
          fill="url(#deck)"
          stroke={id === active ? fill : undefined}
          strokeWidth={id === active ? 6 : 2}
        />
      )
    }
    if (kind === 'shell')
      return (
        <>
          <rect width={width} height={depth} fill="url(#boards)" strokeWidth="14" />
          {model.spaces.map(
            (space, i) =>
              active &&
              !space.rooms.length &&
              space.walls.includes(active) && (
                <path
                  key={i}
                  d={outline(space.rings)}
                  fillRule="evenodd"
                  fill="#c7f07f28"
                  stroke="none"
                  pointerEvents="none"
                />
              ),
          )}
          {items(model, 'room').map(
            (room) =>
              room.zone && (
                <path
                  key={room.id}
                  data-room={room.id}
                  d={outline(room.zone.rings)}
                  fillRule="evenodd"
                  fill={
                    active === room.id
                      ? '#c7f07f28'
                      : /bath/i.test(String(room.fields.use))
                        ? 'url(#tile)'
                        : 'transparent'
                  }
                  stroke="none"
                />
              ),
          )}
        </>
      )
    if (kind === 'wall') {
      const [[x, y], [x2, y2]] = walls.get(id)!
      return (
        <>
          <rect
            transform={`translate(${x} ${depth - y}) rotate(${(Math.atan2(y - y2, x2 - x) * 180) / Math.PI})`}
            y={-10}
            width={Math.hypot(x2 - x, y2 - y)}
            height={20}
            fill="transparent"
            stroke="none"
          />
          <line
            x1={x}
            x2={x2}
            y1={depth - y}
            y2={depth - y2}
            stroke={id === active ? fill : undefined}
            strokeWidth="10"
          />
        </>
      )
    }
    if (kind === 'window' || kind === 'door') {
      const [[x, y], [x2, y2]] = walls.get(String(f.wall))!
      const angle = (Math.atan2(y - y2, x2 - x) * 180) / Math.PI
      const w = Number(f.width) / 10000
      const labelWidth = objectName(model, id).length * 11 + 20
      return (
        <g
          strokeDasharray={Number(f.sill) > cut ? '9 5' : undefined}
          transform={`translate(${x} ${depth - y}) rotate(${angle}) translate(${Number(f.offset) / 10000} 0)`}
        >
          <rect
            y="-7"
            width={w}
            height="14"
            fill={kind === 'door' ? '#202b3c' : fill}
            strokeWidth="2"
          />
          {kind === 'window' ? (
            <path d={`M0 0h${w} M6 -7v14 M${w - 6} -7v14`} />
          ) : (
            <g
              transform={
                'translate(' +
                (f.hinge === 'end' ? w : 0) +
                ' 0) scale(' +
                (f.hinge === 'end' ? -1 : 1) +
                ' ' +
                (f.swing === 'left' ? -1 : 1) +
                ')'
              }
            >
              <path fill="none" d={'M0 0V' + w + ' A' + w + ' ' + w + ' 0 0 0 ' + w + ' 0'} />
              <path strokeWidth="3" d={'M0 0V' + w} />
            </g>
          )}
          {active === id && hidden.includes('Dimensions') && (
            <g data-selected-label transform={`translate(${w / 2} 0)`}>
              <rect x={-labelWidth / 2} y="15" width={labelWidth} height="24" rx="6" fill={fill} />
              <text y="33">{objectName(model, id)}</text>
            </g>
          )}
        </g>
      )
    }
    if (!f.at || kind === 'node') return null
    const [x, y] = pair(f.at)
    if (kind === 'member') {
      const [w, d] = pair(f.size)
      const overhead = Number(f.elevation) > cut
      const below = Number(f.elevation) + Number(f.height) < 0
      const opening = f.part === 'Void' || f.part === 'Skylight'
      return (
        <g
          transform={'translate(' + x + ' ' + (depth - y - d) + ')'}
          stroke={id === active ? '#c7f07f' : '#b3c0d4'}
          strokeWidth={id === active ? 4 : 2}
          strokeDasharray={overhead ? '9 5' : below ? '2 4' : undefined}
        >
          <rect
            width={w}
            height={d}
            rx={f.shape === 'Round' ? w / 2 : 0}
            fill={id === active ? fill : opening ? '#202b3c' : '#526581'}
            fillOpacity={overhead ? 0.26 : 0.83}
          />
          {f.part === 'Skylight' && (
            <rect x={w * 0.1} y={d * 0.1} width={w * 0.8} height={d * 0.8} strokeWidth={1.5} />
          )}
          {f.part === 'Void' && (
            <path d={'M0 0L' + w + ' ' + d + ' M0 ' + d + 'L' + w + ' 0'} strokeDasharray="none" />
          )}
          {['seat', 'seatEnd'].map((key) => {
            if (!f[key]) return null
            const [a, b] = pair(f[key])
            return (
              <circle key={key} cx={a} cy={d - b} r={4} fill="#28374d" strokeDasharray="none" />
            )
          })}
        </g>
      )
    }
    if (kind === 'room') {
      const name = objectName(model, id)
      const w = Math.max(115, name.length * 14 + 20)
      return (
        <g
          data-selected-label={id === active || undefined}
          transform={`translate(${x} ${depth - y})`}
        >
          <rect
            x={-w / 2}
            y="-17"
            width={w}
            height={overlay ? 30 : 51}
            rx="6"
            stroke="none"
            fill={id === active ? fill : '#202b3ced'}
          />
          <text className="roomName" y="4">
            {name}
          </text>
          {zone && !overlay && (
            <text y="25" style={{ fontSize: 15, textTransform: 'none' }}>
              {area(zone.area, feet ?? false)}
            </text>
          )}
        </g>
      )
    }
    const [w, d] = pair(f.size)
    const part = String(f.part)
    return (
      <g transform={`translate(${x} ${depth - y - d})`} stroke="#a1b1ca">
        {part === 'Plant' ? (
          Array.from({ length: 7 }, (_, i) => (
            <ellipse
              key={i}
              cx={w / 2}
              cy={d * 0.28}
              rx={w * 0.13}
              ry={d * 0.27}
              transform={`rotate(${(i * 360) / 7} ${w / 2} ${d / 2})`}
              fill={i % 2 ? '#457765' : '#649985'}
            />
          ))
        ) : (
          <rect
            width={w}
            height={d}
            rx={part === 'Stool' ? w / 2 : part === 'Table' && w > d ? 20 : 5}
            fill={part === 'Rug' ? '#344459' : '#28374d'}
          />
        )}
        {['Wardrobe', 'Shower'].includes(part) && <path d={`M0 0L${w} ${d} M0 ${d}L${w} 0`} />}
        {part === 'Nightstand' && <circle cx={w / 2} cy={d / 2} r={d / 3} fill="#28374d" />}
        {part === 'Bed' &&
          [0, 1].map((i) => (
            <rect
              key={i}
              x={Math.min(5, w * 0.05)}
              y={5 + (i * d) / 2}
              width={w * 0.19}
              height={Math.max(0, d / 2 - 10)}
              rx="9"
              fill="#28374d"
            />
          ))}
        {part === 'Sofa' && <path d={`M0 16H${w} M${w / 2} 16V${d}`} />}
        {['Sink', 'KitchenSink', 'Vanity', 'Toilet'].includes(part) && (
          <>
            <rect
              x={w * 0.1}
              y={d * 0.12}
              width={w * 0.8}
              height={d * 0.76}
              rx="6"
              fill="#28374d"
            />
            <circle cx={w / 2} cy={d / 2} r="4" fill="#28374d" />
          </>
        )}
        {part === 'Hob' &&
          [0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={w * (0.25 + (i % 2) * 0.5)}
              cy={d * (i < 2 ? 0.25 : 0.75)}
              r={w * 0.16}
              fill="#28374d"
            />
          ))}
        {id === active && (
          <rect width={w} height={d} rx="4" fill="none" stroke={fill} strokeWidth="5" />
        )}
      </g>
    )
  }
  function layer(item: Entity) {
    return item.kind === 'shell'
      ? 0
      : item.fields.part === 'Rug'
        ? 1
        : item.kind === 'room'
          ? 4
          : item.kind === 'fixture'
            ? 2
            : 3
  }

  const decks = items(model, 'deck').map((t) => deck(model, t).map((x) => x / 10))
  const xmin = Math.min(0, ...decks.map((t) => t[0])),
    xmax = Math.max(width, ...decks.map((t) => t[0] + t[2]))
  const outdoor = items(model, 'mark')
    .filter((t) => t.fields.route === 'evacuation')
    .flatMap((t) => [pair(t.fields.at), pair(t.fields.to)])
  const ymin = Math.min(0, ...decks.map((t) => t[1]), ...outdoor.map((p) => p[1])),
    ymax = Math.max(depth, ...decks.map((t) => t[1] + t[3]))
  const margin = (side: string) =>
    (!hidden.includes('Dimensions')
      ? items(model, 'door')
          .concat(items(model, 'window'))
          .filter((o) => o.fields.wall === side).length
      : 0) * 33
  const top = margin('North'),
    bottom = margin('South'),
    left = margin('West'),
    right = margin('East')
  return (
    <svg
      className="plan"
      role="img"
      aria-label="Floor plan"
      viewBox={[
        xmin - 123 - left,
        depth - ymax - 139 - top,
        xmax - xmin + 228 + left + right,
        ymax - ymin + 248 + top + bottom,
      ].join(' ')}
      stroke="#9caac2"
      fill="none"
      textAnchor="middle"
    >
      <g transform={`translate(0 ${-top - 22})`}>
        <path
          d={`M0 -55v-32 M${width} -55v-32 M-5 -70H${width + 5} M-5 -65l10 -10 M${width - 5} -65l10 -10`}
        />
        <text x={width / 2} y="-82">
          {width * 10} mm
        </text>
      </g>
      <g transform={`translate(${-left - 33} 0)`}>
        <path d={`M-60 0h32 M-60 ${depth}h32 M-44 0v${depth}`} />
        <text transform={`translate(-58 ${depth / 2}) rotate(-90)`}>{depth * 10} mm</text>
      </g>
      <defs>
        {['boards', 'tile', 'deck'].map((id, i) => (
          <pattern
            key={id}
            id={id}
            width="30"
            height={i === 2 ? 12 : 30}
            patternUnits="userSpaceOnUse"
          >
            <rect
              stroke="none"
              width="30"
              height="30"
              fill={['#202b3c', '#233144', '#354052'][i]}
            />
            <path
              d={i === 1 ? 'M0 30V0H30' : 'M0 0H30'}
              strokeWidth={1.6}
              stroke={['#303d50', '#36465c', '#55617a'][i]}
            />
          </pattern>
        ))}
      </defs>
      <g data-underlay={overlay ? true : undefined}>
        {model.objects
          .filter((t) => t.kind !== 'mark' && !t.fields.plan)
          .sort((a, b) => layer(a) - layer(b))
          .map((item) => (
            <g
              key={item.id}
              tabIndex={
                active &&
                !overlay &&
                ['room', 'wall', 'window', 'door', 'fixture', 'deck', 'member'].includes(item.kind)
                  ? 0
                  : undefined
              }
              aria-label={objectName(model, item.id)}
              data-id={item.id}
              onClick={() => pick?.(item.id)}
            >
              <title>{objectName(model, item.id)}</title>
              {shape(item)}
            </g>
          ))}
        {items(model, 'room').map(
          (room) =>
            room.zone && (
              <path
                key={room.id}
                data-boundary={room.id}
                d={outline(room.zone.rings)}
                fill="none"
                stroke={active === room.id ? '#c7f07f' : '#98abc3'}
                strokeWidth={active === room.id ? 2.6 : 1.7}
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeDasharray="1 5"
                pointerEvents="none"
              />
            ),
        )}
      </g>
      {!overlay && (
        <>
          {items(model, 'door').map((t) =>
            t.collisions?.length && t.sweep ? (
              <polygon
                data-conflict={t.id}
                key={t.id}
                points={t.sweep.map(([x, y]) => [x / 10000, depth - y / 10000]).join(' ')}
                stroke="#ff8298"
                fill="#ef476f38"
                strokeWidth={3}
                pointerEvents="none"
              />
            ) : null,
          )}
          {model.objects
            .filter(
              (t) => t.fields.plan && t.fields.plan === plan?.id && !hidden.includes(planLayer(t)!),
            )
            .map((t) => {
              const f = t.fields,
                grid = t.kind === 'axis',
                section = f.kind === 'section'
              const v = vertical(t),
                p = Number(f.offset) / 10000
              const a = v ? p : 0,
                b = v ? 0 : depth - p
              const color = t.id === active ? '#c7f07f' : grid ? '#93b9de' : '#ff98b3'
              const ends = grid
                ? [-27]
                : section
                  ? [-62, (v ? depth : width) + 50]
                  : [(v ? depth : width) / 2]
              return (
                <g
                  key={t.id}
                  tabIndex={0}
                  data-id={t.id}
                  aria-label={objectName(model, t.id)}
                  stroke={color}
                  strokeWidth={t.id === active ? 3 : 2}
                >
                  <title>
                    {objectName(model, t.id)} · {String(f.direction)}
                  </title>
                  {(grid || section) && (
                    <line
                      x1={v ? a : ends[0]}
                      y1={v ? ends[0] : b}
                      x2={v ? a : (ends[1] ?? width + 20)}
                      y2={v ? (ends[1] ?? depth + 20) : b}
                      strokeDasharray={grid ? '15 5 2 5' : '24 6 6 6'}
                      pointerEvents="none"
                    />
                  )}
                  {ends.map((n, i) => (
                    <g key={i} transform={'translate(' + (v ? a : n) + ' ' + (v ? n : b) + ')'}>
                      <circle r={18} fill="#28374d" />
                      {!grid && (
                        <path
                          transform={
                            'rotate(' +
                            ({ North: 0, East: 90, South: 180, West: 270 }[String(f.direction)] ??
                              0) +
                            ')'
                          }
                          d="M-11 -17 L0 -30 L11 -17Z"
                          fill={color}
                        />
                      )}
                      <text
                        pointerEvents="none"
                        y={6}
                        style={{ fontSize: String(f.label).length > 2 ? 12 : 17 }}
                      >
                        {String(f.label)}
                        {i ? '′' : ''}
                      </text>
                    </g>
                  ))}
                </g>
              )
            })}
          <DiagramLayer
            measurements={measurements}
            m={model}
            active={active}
            feet={feet}
            hidden={hidden}
          />
        </>
      )}
      {overlay}
      {guide}
    </svg>
  )
}

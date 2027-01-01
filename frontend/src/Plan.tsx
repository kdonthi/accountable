import type { Entity, Model } from './house'

type XY = [number, number]
const pair = (v: Entity['fields'][string]) => (v as number[]).map((x) => x / 10000) as XY

export function Plan({
  model,
  active,
  pick,
}: {
  model: Model
  active?: string
  pick?: (id: string) => void
}) {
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
  function shape({ kind, id, fields: f }: Entity) {
    const fill = id === active ? '#06d6a0' : '#c7eaf0'
    if (kind === 'shell') return <rect width={width} height={depth} fill="#faf8f2" strokeWidth="13" />
    if (kind === 'wall') {
      const [[x, y], [x2, y2]] = walls.get(id)!
      return <line x1={x} x2={x2} y1={depth - y} y2={depth - y2} strokeWidth="9" />
    }
    if (kind === 'window' || kind === 'door') {
      const [[x, y], [x2, y2]] = walls.get(String(f.wall))!
      const angle = (Math.atan2(y - y2, x2 - x) * 180) / Math.PI
      const w = Number(f.width) / 10000
      return (
        <g
          transform={`translate(${x} ${depth - y}) rotate(${angle}) translate(${Number(f.offset) / 10000} 0)`}
        >
          <rect y="-7" width={w} height="14" fill={kind === 'door' ? 'white' : fill} strokeWidth="2" />
          {kind === 'window' ? (
            <path d={`M0 0h${w} M6 -7v14 M${w - 6} -7v14`} />
          ) : (
            <path strokeDasharray="5 3" fill="none" d={`M0 0h${w}`} />
          )}
          {active === id && (
            <g transform={`translate(${w / 2} 0)`}>
              <rect x="-22" y="15" width="44" height="24" rx="6" fill={fill} />
              <text y="33">{id}</text>
            </g>
          )}
        </g>
      )
    }
    if (!f.at) return null
    const [x, y] = pair(f.at)
    if (kind === 'room') {
      const name = String(f.label || f.use)
      const w = name.length * 11 + 20
      return (
        <g transform={`translate(${x} ${depth - y})`}>
          <rect
            x={-w / 2}
            y="-17"
            width={w}
            height="32"
            rx="6"
            stroke="none"
            fill={id === active ? fill : '#ffffffed'}
          />
          <text y="6">{name}</text>
        </g>
      )
    }
    const [w, d] = pair(f.size)
    const part = String(f.part)
    const colors: Record<string, string> = {
      Rug: '#ece8df',
      Bed: '#c7dcdf',
      Sofa: '#cce6d9',
      Table: '#ecd0a6',
      Shower: '#e3f1f5',
      Stool: '#f4dfba',
      Wardrobe: '#f2e7d2',
      Nightstand: '#ecd0a6',
      Fridge: '#dbe3e3',
    }
    return (
      <g transform={`translate(${x} ${depth - y - d})`} stroke="#587780">
        {part === 'Plant' ? (
          Array.from({ length: 7 }, (_, i) => (
            <ellipse
              key={i}
              cx={w / 2}
              cy={d * 0.28}
              rx={w * 0.13}
              ry={d * 0.27}
              transform={`rotate(${(i * 360) / 7} ${w / 2} ${d / 2})`}
              fill={i % 2 ? '#8bc5aa' : '#abdcbf'}
            />
          ))
        ) : (
          <rect
            width={w}
            height={d}
            rx={part === 'Stool' ? w / 2 : part === 'Table' && w > d ? 20 : 5}
            fill={colors[part] || '#f3f7f8'}
          />
        )}
        {['Wardrobe', 'Shower'].includes(part) && <path d={`M0 0L${w} ${d} M0 ${d}L${w} 0`} />}
        {part === 'Nightstand' && <circle cx={w / 2} cy={d / 2} r={d / 3} fill="white" />}
        {part === 'Bed' &&
          [0, 1].map((i) => (
            <rect
              key={i}
              x="5"
              y={5 + (i * d) / 2}
              width={w * 0.19}
              height={d / 2 - 10}
              rx="9"
              fill="white"
            />
          ))}
        {part === 'Sofa' && <path d={`M0 16H${w} M${w / 2} 16V${d}`} />}
        {['Sink', 'KitchenSink', 'Vanity', 'Toilet'].includes(part) && (
          <>
            <rect x={w * 0.1} y={d * 0.12} width={w * 0.8} height={d * 0.76} rx="6" fill="#e4f1f4" />
            <circle cx={w / 2} cy={d / 2} r="4" fill="white" />
          </>
        )}
        {part === 'Hob' &&
          [0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={w * (0.25 + (i % 2) * 0.5)}
              cy={d * (i < 2 ? 0.25 : 0.75)}
              r={w * 0.16}
              fill="white"
            />
          ))}
        {id === active && <rect width={w} height={d} rx="4" fill="none" stroke={fill} strokeWidth="5" />}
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
  const partition = model.objects.find(
    (o) => o.kind === 'wall' && pair(o.fields.from)[0] === pair(o.fields.to)[0],
  )
  const cut = partition ? pair(partition.fields.from)[0] : 0
  return (
    <svg
      className="plan"
      role="img"
      aria-label="Floor plan"
      viewBox={`-96 -112 ${width + 167} ${depth + 224}`}
      stroke="#073b4c"
      fill="none"
      textAnchor="middle"
    >
      <path
        d={`M0 -55v-32 M${width} -55v-32 M-5 -70H${width + 5} M-5 -65l10 -10 M${width - 5} -65l10 -10 M-60 0h32 M-60 ${depth}h32 M-44 0v${depth}`}
      />
      <text x={width / 2} y="-82">
        {width * 10} mm
      </text>
      <text transform={`translate(-58 ${depth / 2}) rotate(-90)`}>{depth * 10} mm</text>
      {cut > 0 && (
        <>
          <path
            d={`M0 ${depth + 70}H${width} M0 ${depth + 60}v20 M${cut} ${depth + 60}v20 M${width} ${depth + 60}v20`}
          />
          <text x={cut / 2} y={depth + 60}>
            {Math.round(cut * 10000) / 1000} mm
          </text>
          <text x={(width + cut) / 2} y={depth + 60}>
            {Math.round((width - cut) * 10000) / 1000} mm
          </text>
        </>
      )}
      {[...model.objects]
        .sort((a, b) => layer(a) - layer(b))
        .map((item) => (
          <g key={item.id} data-id={item.id} onClick={() => pick?.(item.id)}>
            <title>{item.id}</title>
            {shape(item)}
          </g>
        ))}
    </svg>
  )
}

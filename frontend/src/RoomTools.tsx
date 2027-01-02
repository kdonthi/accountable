import { useRef, useState } from 'react'
import {
  Bath,
  BedDouble,
  CookingPot,
  Sofa,
  BookOpen,
  Shirt,
  Archive,
  Utensils,
  DoorOpen,
} from 'lucide-react'
import type { Model, Entity } from './house'
import { center, items, mm, wall } from './edit'
import { spaceFor, missing, type RoomAction, type Bounds } from './rooms'

const uses = [
  ['Living', Sofa],
  ['Kitchen', CookingPot],
  ['Bath', Bath],
  ['Sleep', BedDouble],
  ['Dining', Utensils],
  ['Study', BookOpen],
  ['Laundry', Shirt],
  ['Storage', Archive],
  ['Entry', DoorOpen],
] as const
export function RoomPicker({ choose }: { choose: (action: RoomAction) => void }) {
  const [custom, set] = useState('')
  return (
    <>
      <p>
        Click an empty spot in the plan. Dotted lines mark room boundaries without adding walls.
      </p>
      <div className="useGrid">
        {uses.map(([use, Icon]) => (
          <button key={use} onClick={() => choose({ use })}>
            <Icon />
            {use}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (custom.trim()) choose({ use: 'Other', label: custom.trim() })
        }}
      >
        <input
          aria-label="Custom room name"
          placeholder="Other room name"
          maxLength={40}
          value={custom}
          onChange={(e) => set(e.target.value)}
        />
        <button disabled={!custom.trim()} className="light">
          Place room
        </button>
      </form>
    </>
  )
}

export function Outline({
  m,
  o,
  box,
  update,
  snap,
  boundaryOnly,
}: {
  m: Model
  o: Entity
  box: Bounds
  update: (box: Bounds) => void
  snap: boolean
  boundaryOnly?: boolean
}) {
  const handle = useRef<number | undefined>(undefined)
  const [l, b, r, t] = box,
    depth = mm(m.inside[1])
  const limits = spaceFor(m, o.id)!.bounds.map(mm)
  const at = center(o)
  const w = r - l,
    h = t - b
  function resize(i: number, v: number, threshold: number) {
    const axis = i % 2
    const low = i < 2 ? limits[i] : at[axis] + 0.001
    const high = i < 2 ? at[axis] - 0.001 : limits[i]
    const next = [...box] as Bounds
    const candidates = [
      limits[i],
      ...items(m, 'room').flatMap((room) =>
        room.zone ? [mm(room.zone.bounds[axis]), mm(room.zone.bounds[axis + 2])] : [],
      ),
      ...items(m, 'wall').flatMap((t) => wall(m, t.id).map((p) => p[axis])),
    ]
    const near = candidates
      .filter((n) => n >= low && n <= high && Math.abs(n - v) < threshold)
      .sort((a, b) => Math.abs(v - a) - Math.abs(v - b))[0]
    next[i] = Math.max(low, Math.min(high, near ?? Math.round(v * 1000) / 1000))
    update(next)
  }
  return (
    <g
      className="outlinePreview"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => {
        if (handle.current === undefined) return
        e.stopPropagation()
        const ctm = e.currentTarget.ownerSVGElement!.getScreenCTM()!
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
        resize(
          handle.current,
          handle.current % 2 ? depth - p.y * 10 : p.x * 10,
          snap && !e.altKey ? 90 / ctm.a : 0,
        )
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
        handle.current = undefined
      }}
      onPointerCancel={() => {
        handle.current = undefined
      }}
    >
      <rect
        x={l / 10}
        y={(depth - t) / 10}
        width={w / 10}
        height={h / 10}
        fill="#c7f07f24"
        strokeDasharray={boundaryOnly ? '3 5' : undefined}
        stroke="#c7f07f"
        strokeWidth={2}
      />
      {!boundaryOnly &&
        missing(m, box).map(([[x, y], [u, v]], i) => (
          <line
            key={i}
            x1={x / 10}
            x2={u / 10}
            y1={(depth - y) / 10}
            y2={(depth - v) / 10}
            stroke="#c7f07f"
            strokeWidth={7}
            strokeDasharray="13 6"
          />
        ))}
      {[
        [l, b + h / 2],
        [l + w / 2, b],
        [r, b + h / 2],
        [l + w / 2, t],
      ].map(([x, y], i) => (
        <g
          key={i}
          transform={'translate(' + x / 10 + ' ' + (depth - y) / 10 + ')'}
          role="slider"
          tabIndex={0}
          aria-label={['West', 'South', 'East', 'North'][i] + ' boundary'}
          aria-valuenow={box[i]}
          aria-valuemin={i < 2 ? limits[i] : at[i % 2]}
          aria-valuemax={i < 2 ? at[i % 2] : limits[i]}
          aria-orientation={i % 2 ? 'vertical' : 'horizontal'}
          onKeyDown={(e) => {
            if (!e.key.startsWith('Arrow')) return
            e.stopPropagation()
            e.preventDefault()
            resize(
              i,
              box[i] +
                (['ArrowUp', 'ArrowRight'].includes(e.key) ? 1 : -1) * (e.shiftKey ? 100 : 10),
              0,
            )
          }}
          onPointerDown={(e) => {
            handle.current = i
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          style={{ cursor: i % 2 ? 'ns-resize' : 'ew-resize' }}
        >
          <circle r={20} fill="transparent" stroke="none" />
          <circle r={10} fill="#fff" stroke="#c7f07f" strokeWidth={4} />
        </g>
      ))}
    </g>
  )
}

import { ViewTabs } from './ViewTabs'
import { objectName } from './names'
import { floorPlan, vertical } from './references'
import { ScanLine, Layers } from 'lucide-react'
import {
  planLayer,
  automatic,
  tools as diagramTools,
  addMark,
  snapPin,
  distance,
  type Tool,
  type Pin,
} from './diagram'
import { useMemo, useEffect, useState, useRef, type PointerEvent } from 'react'
import {
  Magnet,
  Plus,
  Minus,
  Maximize,
  Hand,
  MousePointer2,
  PanelsTopLeft,
  Grid2x2,
  DoorClosed,
  Bath,
  RotateCw,
  RotateCcw,
} from 'lucide-react'
import { Outline } from './RoomTools'
import {
  occupied,
  roomBox,
  deleteRoom,
  resizeRoom,
  overlap,
  addRoom,
  conflict,
  contains,
  enclose,
  missing,
  type RoomAction,
} from './rooms'
import { align } from './snap'
import { Plan } from './Plan'
import { Model, camera, modelLayer } from './Model'
import type { Design, Entity } from './house'
import {
  append,
  find,
  fresh,
  items,
  mm,
  move,
  patch,
  patchGeometry,
  point,
  title,
  type Apply,
  type XY,
} from './edit'
type Props = {
  design: Design
  o: Entity
  selected: string
  view: string
  switchTo: (v: string) => void
  pick: (id: string) => void
  apply: Apply
  show: (s: string) => void
  locked: boolean
  wallTool: boolean
  setWallTool: (v: boolean) => void
  roomAction?: RoomAction
  roomTool: (next?: RoomAction) => void
  busy: boolean
}
export function Canvas({
  design,
  o,
  selected,
  view,
  switchTo,
  pick,
  apply,
  show,
  locked,
  wallTool,
  setWallTool,
  roomAction,
  roomTool,
  busy,
}: Props) {
  const m = design.model,
    three = view === '3D'
  const [zoom, scale] = useState(1),
    [pan, shift] = useState<XY>([0, 0]),
    [hand, grab] = useState(false)
  const [angle, rotate] = useState(0.26),
    [hidden, hide] = useState(['Cutaway', 'Roof', 'Dimensions', 'Clearances'])
  function toggleLayer(layer: string) {
    hide((old) => (old.includes(layer) ? old.filter((x) => x !== layer) : [...old, layer]))
  }
  const hideGrid = hidden.includes('Grid')
  const plan = floorPlan(m)
  const [palette, expand] = useState(false)
  const [pen, choosePen] = useState<Tool>()
  const [origin, begin] = useState<Pin>()
  const [cursorPin, aim] = useState<Pin>()
  const [label, nameMark] = useState('')
  const [feet, imperial] = useState(['in', 'ft'].includes(m.header.units))

  useEffect(() => {
    if (!palette) return
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        resetPen()
        expand(false)
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [palette])
  function resetPen(tool?: Tool) {
    choosePen(tool)
    begin(undefined)
    aim(undefined)
    nameMark('')
    warn('')
    grab(false)
    setWallTool(false)
  }
  useEffect(() => {
    expand(false)
    resetPen()
  }, [view, design.base])
  useEffect(() => {
    if (wallTool || roomAction) {
      expand(false)
      choosePen(undefined)
      begin(undefined)
      aim(undefined)
    }
  }, [wallTool, roomAction])
  function anchor(e: PointerEvent<HTMLDivElement>, only?: string) {
    return snapPin(
      m,
      pos(e),
      (snapping && !e.altKey) || only ? measure(e).range[0] : 0,
      origin,
      only,
    )
  }
  function plot(e: PointerEvent<HTMLDivElement>, id: string) {
    if (!pen || locked) return
    if (pen === 'Zone' && origin && pos(e).some((v, i) => Math.abs(v - origin.p[i]) < 1)) {
      warn('Choose the opposite corner.')
      return
    }
    const a =
      pen === 'Dimension' ? anchor(e) : pen === 'Callout' && !origin ? anchor(e, id) : { p: pos(e) }
    if (pen === 'Callout' && !origin && !a.id) {
      warn('Choose a wall, room, opening or fixture.')
      return
    }
    if (!origin && pen !== 'Label') {
      begin(a)
      warn('')
      return
    }
    if (origin && distance(origin.p, a.p) < 1) {
      warn('Choose another point.')
      return
    }
    const key = fresh(m, pen)
    apply(addMark(design, key, pen, origin ? [origin, a] : [a], label), key)
    hide((old) => old.filter((x) => x !== 'Annotations'))
    resetPen()
    expand(false)
  }
  const placing = roomAction && 'use' in roomAction ? roomAction : undefined
  const draft = roomAction && 'box' in roomAction ? roomAction : undefined
  const surface = useRef<HTMLDivElement>(null)
  const [hover, hoverAt] = useState<XY>()
  const [notice, warn] = useState('')
  const box = draft?.box
  const parts = box ? missing(m, box) : []
  const issue = box
    ? overlap(m, o.id, box)
      ? 'This would overlap another room. Move the boundary back.'
      : conflict(m, box)
    : ''
  const hovered = placing && hover && occupied(m, hover)
  const proposed = placing && hover && roomBox(m, hover)
  const unnamed =
    o.kind === 'wall' && m.spaces.some((s) => s.walls.includes(o.id) && !s.rooms.length)
  useEffect(() => {
    warn('')
    hoverAt(undefined)
    if (placing) surface.current?.focus()
    if (roomAction) {
      setWallTool(false)
      mark(undefined)
      grab(false)
      preview(undefined)
      drag.current = undefined
    }
  }, [roomAction])
  function putRoom(at: XY) {
    if (!placing || busy) return
    if (
      !m.spaces.some((s) => contains(s, at)) ||
      at.some((v, i) => v <= 0 || v >= mm(m.inside[i]))
    ) {
      warn('Click inside the shell to place this room.')
      return
    }
    const taken = occupied(m, at)
    const bounds = roomBox(m, at)
    if (taken || !bounds) {
      warn(
        taken
          ? title(taken) + ' already occupies this area. Choose empty space or resize it first.'
          : 'Choose an empty spot away from the boundary.',
      )
      return
    }
    const next = addRoom(design, placing, at, bounds)
    apply(next.source, next.id)
  }
  const tool = wallTool ? 'Wall' : ''
  const [first, mark] = useState<XY>()
  const drag = useRef<{ id: string; x: number; y: number; world: XY; pan: XY } | undefined>(
    undefined,
  )
  const previous = useRef(m)
  useEffect(() => {
    // Reveal newly placed objects even when the previous selection was zoomed in.
    if (!find(previous.current, selected) && find(m, selected)) {
      scale(1)
      shift([0, 0])
      if (three) hide(['Cutaway', 'Roof'])
    }
    previous.current = m
  }, [m, selected, three])
  const [snapping, toggle] = useState(true)
  const [alt, bypass] = useState(false)
  const [pointer, preview] = useState<{ raw: XY; range: XY }>()
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Alt') bypass(e.altKey)
    }
    const reset = () => bypass(false)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', reset)
    }
  }, [])
  useEffect(() => {
    mark(undefined)
    grab(false)
    preview(undefined)
    drag.current = undefined
  }, [view, design.base, wallTool])
  const measurements = useMemo(() => automatic(m), [m])
  const available = new Set<string | undefined>(
    [...m.objects, ...measurements]
      .filter((t) => !t.fields.plan || t.fields.plan === plan?.id)
      .map(planLayer),
  )
  const layers = three
    ? ['Walls', 'Floor', 'Roof', 'Structure', 'Furniture & fixtures'].filter(
        (k) => k === 'Walls' || k === 'Floor' || m.objects.some((t) => modelLayer(t) === k),
      )
    : [
        'Dimensions',
        'Clearances',
        'Grid',
        'Annotations',
        'Section markers',
        'Elevation markers',
      ].filter((k) => available.has(k))
  const selectedLayer = three ? modelLayer(o) : planLayer(o)
  const concealed = selectedLayer && hidden.includes(selectedLayer)
  const reset = () => {
    scale(1)
    shift([0, 0])
  }
  function pos(e: PointerEvent<HTMLDivElement>): XY {
    const svg = e.currentTarget.querySelector<SVGSVGElement>('svg.plan')!
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    return three ? [p.x, p.y] : [p.x * 10, mm(m.inside[1]) - p.y * 10]
  }
  function measure(e: PointerEvent<HTMLDivElement>) {
    const [x, y] = pos(e)
    const ctm = e.currentTarget.querySelector<SVGSVGElement>('svg.plan')!.getScreenCTM()!
    const units = 6 / Math.hypot(ctm.a, ctm.b)
    const cam = camera(angle)
    const range: XY = three
      ? [units / Math.hypot(...cam.project(1, 0, 0)), units / Math.hypot(...cam.project(0, 1, 0))]
      : [units * 10, units * 10]
    const [a, b] = tool || !drag.current ? [0, 0] : drag.current.world
    const raw: XY = three ? cam.delta(x - a, y - b) : [x - a, y - b]
    return { range, raw }
  }
  function placement(input: NonNullable<typeof pointer>, free: boolean) {
    const moving = tool ? undefined : find(m, drag.current?.id)
    if (moving?.fields.plan) {
      const delta: XY = vertical(moving) ? [input.raw[0], 0] : [0, input.raw[1]]
      return { delta, cross: delta, aligned: [false, false] as [boolean, boolean] }
    }
    if (moving?.kind === 'mark')
      return { delta: input.raw, cross: input.raw, aligned: [false, false] as [boolean, boolean] }
    if (!tool && (!moving || (!moving.fields.at && !moving.fields.wall && moving.kind !== 'wall')))
      return
    return align(
      m,
      moving,
      input.raw,
      snapping && !free ? input.range : [0, 0],
      tool ? (first ?? drag.current?.world) : undefined,
      !hideGrid && !three,
    )
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button || drag.current || draft) return
    const target = (e.target as Element).closest('[data-id],[data-room]')
    const id = target?.getAttribute('data-room') ?? target?.getAttribute('data-id') ?? ''
    bypass(e.altKey)
    const world = tool ? placement(measure(e), e.altKey)!.delta : pos(e)
    drag.current = { id, x: e.clientX, y: e.clientY, world, pan }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    if (pen) {
      drag.current = undefined
      plot(e, d.id)
      return
    }
    if (placing) {
      drag.current = undefined
      putRoom(pos(e).map((v) => Math.round(v * 1000) / 1000) as XY)
      return
    }
    const drop = placement(measure(e), e.altKey)
    const [dx, dy] = drop?.delta ?? [0, 0]
    drag.current = undefined
    preview(undefined)
    if (hand) return
    const t = find(m, d.id),
      p = pos(e).map((n) => Math.round(n / 10) * 10) as XY
    if (tool === 'Wall' && !locked) {
      const start = first ?? d.world
      if (!first && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 3) {
        mark(start)
        return
      }
      const id = fresh(m, 'P')
      apply(
        append(
          design.working,
          'wall ' + id + ' from=' + point(start) + ' to=' + point([dx, dy]) + ' part=' + m.wallType,
        ),
        id,
      )
      mark(undefined)
      setWallTool(false)
      return
    }
    if (!d.id) return
    if (!locked && t && (dx || dy) && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 3) {
      const changes = move(m, t, dx, dy)
      if (Object.keys(changes).length) {
        apply(patchGeometry(design, t, changes), t.id)
        return
      }
    }
    pick(d.id)
  }
  function change(v: string) {
    drag.current = undefined
    preview(undefined)

    mark(undefined)
    setWallTool(false)
    grab(false)
    reset()
    switchTo(v)
  }
  const dragging = drag.current
  const start = first ?? dragging?.world
  const result = pointer && !locked && !hand ? placement(pointer, alt) : undefined
  const travel = !tool && result?.delta
  const cursor = tool && result?.delta
  function project(x: number, y: number): XY {
    return three ? camera(angle).project(x, y, 0) : [x / 10, (mm(m.inside[1]) - y) / 10]
  }
  const crosshair = result &&
    !find(m, dragging?.id)?.fields.plan &&
    find(m, dragging?.id)?.kind !== 'mark' && (
      <g pointerEvents="none" className="crosshair">
        {[0, 1].map((i) => {
          const coord = result.cross[i]
          const line = [-20000, 30000].map((n) =>
            (i ? project(n, coord) : project(coord, n)).join(','),
          )
          return (
            <polyline
              key={i}
              data-aligned={result.aligned[i]}
              points={line.join(' ')}
              stroke={result.aligned[i] ? '#c7f07f' : '#41698c'}
              strokeDasharray={result.aligned[i] ? undefined : '4 4'}
              vectorEffect="non-scaling-stroke"
              strokeWidth={result.aligned[i] ? 1.8 : 1}
            />
          )
        })}
        <circle
          transform={'translate(' + project(...result.cross) + ')'}
          r={(three ? 60 : 5) / zoom}
          stroke="white"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          fill="#c7f07f"
        />
      </g>
    )
  const sketchWall =
    tool && start && cursor ? (
      <line
        x1={start[0] / 10}
        y1={(mm(m.inside[1]) - start[1]) / 10}
        x2={cursor[0] / 10}
        y2={(mm(m.inside[1]) - cursor[1]) / 10}
        stroke="#c7f07f"
        strokeWidth={8}
        strokeDasharray="16 5"
      />
    ) : undefined
  const tools = [
    ['Select', MousePointer2],
    ['Pan', Hand],
    ['Wall', PanelsTopLeft],
    ['Window', Grid2x2],
    ['Door', DoorClosed],
    ['Room', Bath],
  ] as const
  return (
    <section className="paper">
      <div className="row toolbar">
        <ViewTabs view={view} change={change} />
        <span className="space" />
        {layers.length > 0 && (
          <LayerMenu
            key={view}
            layers={layers}
            hidden={hidden}
            toggle={toggleLayer}
            disabled={false}
          />
        )}
        {!three && (
          <button
            className="light"
            aria-label="Drawing references"
            title="Drawing references · Grid, sections, elevations and cut height"
            disabled={locked}
            onClick={() => {
              if (plan) pick(plan.id)
              else {
                const id = fresh(m, 'Plan')
                apply(append(design.working, 'view ' + id + ' kind=plan'), id)
              }
            }}
          >
            <ScanLine /> References
          </button>
        )}
        {!three && (
          <button
            className="light"
            disabled={locked}
            aria-pressed={palette}
            onClick={() => {
              resetPen()
              expand(!palette)
            }}
          >
            Diagram
          </button>
        )}
        <button className="primary" disabled={locked} onClick={() => show('Add item')}>
          <Plus /> Add item
        </button>
      </div>
      <div className="viewport">
        {dragging?.id && travel && !tool && !locked && (
          <style>
            {'.surface [data-id="' +
              dragging.id +
              '"]{translate:' +
              (three
                ? camera(angle).project(...travel, 0)
                : [travel[0] / 10, -travel[1] / 10]
              ).join('px ') +
              'px;opacity:.72}'}
          </style>
        )}
        <div
          ref={surface}
          className={roomAction || pen ? 'surface placing' : 'surface'}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              resetPen()
              expand(false)
              change(view)
              return
            }
            if (placing) {
              const at: XY = hover ?? [mm(m.inside[0]) / 2, mm(m.inside[1]) / 2]
              if (e.key === 'Enter') {
                e.preventDefault()
                putRoom(at)
              }
              if (e.key.startsWith('Arrow')) {
                e.preventDefault()
                warn('')
                const step = e.shiftKey ? 10 : 100
                hoverAt([
                  at[0] + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0),
                  at[1] + (e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0),
                ])
              }
              return
            }
            const id = (e.target as Element).closest('[data-id]')?.getAttribute('data-id')
            if (id && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              pick(id)
            }
          }}
          tabIndex={0}
          aria-label="Design canvas"
          style={{
            cursor: pen ? 'crosshair' : hand ? 'grab' : tool || placing ? 'crosshair' : 'default',
          }}
          onPointerLeave={() => {
            hoverAt(undefined)
            if (!drag.current) preview(undefined)
          }}
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={() => {
            drag.current = undefined
            preview(undefined)
          }}
          onPointerMove={(e) => {
            if (pen) {
              warn('')
              aim(pen === 'Dimension' ? anchor(e) : { p: pos(e) })
              return
            }
            if (placing) {
              warn('')
              hoverAt(pos(e))
              return
            }
            const d = drag.current
            bypass(e.altKey)
            if (tool || (d && !hand)) preview(measure(e))
            if (!d) return
            if (hand) shift([d.pan[0] + e.clientX - d.x, d.pan[1] + e.clientY - d.y])
          }}
          onWheel={(e) =>
            scale((z) => Math.max(0.4, Math.min(4, z * (e.deltaY < 0 ? 1.1 : 1 / 1.1))))
          }
        >
          <div
            style={{
              height: '100%',
              transform: 'translate(' + pan[0] + 'px,' + pan[1] + 'px) scale(' + zoom + ')',
            }}
          >
            {three ? (
              <Model guide={crosshair} m={m} angle={angle} hidden={hidden} active={selected} />
            ) : (
              <Plan
                feet={feet}
                hidden={hidden}
                measurements={measurements}
                model={m}
                active={draft ? undefined : selected}
                guide={
                  <>
                    {draft && (
                      <Outline
                        m={m}
                        o={o}
                        box={draft.box}
                        update={(box) => roomTool({ ...draft, box })}
                        boundaryOnly={draft.boundaryOnly}
                        snap={snapping}
                      />
                    )}
                    {proposed && (
                      <rect
                        pointerEvents="none"
                        x={proposed[0] / 10}
                        y={(mm(m.inside[1]) - proposed[3]) / 10}
                        width={(proposed[2] - proposed[0]) / 10}
                        height={(proposed[3] - proposed[1]) / 10}
                        fill="#c7f07f20"
                        stroke="#c7f07f"
                        strokeWidth={3}
                        strokeDasharray="3 6"
                      />
                    )}
                    {placing && hover && (
                      <g
                        pointerEvents="none"
                        transform={
                          'translate(' +
                          hover[0] / 10 +
                          ' ' +
                          (mm(m.inside[1]) - hover[1]) / 10 +
                          ')'
                        }
                      >
                        <rect
                          x="-62"
                          y="-18"
                          width="124"
                          height="36"
                          rx="8"
                          stroke="#c7f07f"
                          fill={hovered ? '#ffe2d8' : '#d7fff2'}
                        />
                        <text y="6">{placing.label || placing.use}</text>
                      </g>
                    )}
                    {pen && cursorPin && (
                      <g pointerEvents="none" stroke="#c7f07f" strokeWidth={2}>
                        {origin &&
                          (pen === 'Zone' ? (
                            <rect
                              x={Math.min(project(...origin.p)[0], project(...cursorPin.p)[0])}
                              y={Math.min(project(...origin.p)[1], project(...cursorPin.p)[1])}
                              width={Math.abs(origin.p[0] - cursorPin.p[0]) / 10}
                              height={Math.abs(origin.p[1] - cursorPin.p[1]) / 10}
                              fill="#c7f07f33"
                            />
                          ) : (
                            <path d={'M' + project(...origin.p) + 'L' + project(...cursorPin.p)} />
                          ))}
                        <g transform={'translate(' + project(...cursorPin.p) + ')'}>
                          <path d="M-80 0H80M0 -80V80" strokeDasharray="4 4" />
                          <circle r={7} fill={cursorPin.id ? '#c7f07f' : 'white'} />
                        </g>
                      </g>
                    )}
                    {sketchWall}
                    {crosshair}
                  </>
                }
              />
            )}
          </div>
        </div>
        {palette && !locked && (
          <div className="float strip palette">
            {!pen ? (
              <>
                {diagramTools.map((k) => (
                  <button key={k} onClick={() => resetPen(k)}>
                    {k === 'Flow' ? 'Flow arrow' : k}
                  </button>
                ))}
                <button onClick={() => imperial(!feet)}>{feet ? 'm²' : 'sq ft'}</button>
              </>
            ) : (
              <>
                <b>{pen}</b>
                {pen !== 'Dimension' && (
                  <input
                    aria-label="Mark text"
                    placeholder="Enter text"
                    maxLength={80}
                    value={label}
                    onChange={(e) => nameMark(e.target.value)}
                  />
                )}
                <small>
                  {notice ||
                    (pen === 'Label'
                      ? 'Click to place'
                      : pen === 'Callout'
                        ? origin
                          ? 'Place note'
                          : 'Click a feature'
                        : origin
                          ? 'Choose end'
                          : 'Choose start')}{' '}
                  {pen === 'Dimension' && cursorPin && (cursorPin.id ?? 'Free')}
                  {pen === 'Dimension' &&
                    origin &&
                    cursorPin &&
                    ' · ' + distance(origin.p, cursorPin.p).toFixed(1) + ' mm'}
                </small>
                <button onClick={() => resetPen()}>Cancel</button>
              </>
            )}
          </div>
        )}
        {placing && (
          <div className="float strip encloseBar">
            Place {placing.label || placing.use} · Choose empty space
            <button onClick={() => roomTool()}>Cancel</button>
            {(notice || hovered) && (
              <small role="alert">{notice || 'Already in ' + title(hovered!)}</small>
            )}
          </div>
        )}
        {box && (
          <div className="float strip encloseBar">
            <b>
              {Number((box[2] - box[0]).toFixed(3))} × {Number((box[3] - box[1]).toFixed(3))} mm
            </b>
            {draft?.boundaryOnly
              ? 'Dotted boundary · no walls'
              : parts.length + ' new ' + (parts.length === 1 ? 'wall' : 'walls')}
            <button onClick={() => roomTool()}>Cancel</button>
            <button
              className="primary"
              disabled={busy || (!draft?.boundaryOnly && !parts.length) || !!issue}
              onClick={() => {
                const source = resizeRoom(design, o, box)
                apply(
                  draft?.boundaryOnly ? source : enclose({ ...design, working: source }, parts),
                  o.id,
                )
              }}
            >
              Confirm
            </button>
            <small>
              {issue ||
                (draft?.boundaryOnly && 'Drag the circles to resize. No walls will be added.') ||
                (!parts.length
                  ? 'Existing walls already enclose this space. Drag a handle to subdivide it.'
                  : 'Drag the circles to resize. Dashed lines show new walls.')}
            </small>
          </div>
        )}
        {o.kind === 'room' && !palette && !locked && !roomAction && !tool && !three && (
          <div className="float strip selectedRoom">
            <b>{objectName(m, o.id)}</b>
            <button
              className="danger"
              aria-label="Delete selected room"
              disabled={busy}
              title="Delete or Backspace"
              onClick={() => apply(deleteRoom(design, o), m.objects[0].id)}
            >
              Delete room
            </button>
          </div>
        )}
        {concealed && (
          <button className="hint" onClick={() => toggleLayer(selectedLayer)}>
            Reveal {objectName(m, selected)}
          </button>
        )}
        {result && (
          <small className="hint" style={{ pointerEvents: 'none' }}>
            {tool ? 'Wall' : 'Move'} · {result.delta.map((n) => Number(n.toFixed(3))).join(' × ')}{' '}
            mm ·{' '}
            {alt || !snapping
              ? 'Free'
              : (result.aligned.some(Boolean) ? 'Aligned · ' : '') +
                'Option / Alt for free placement'}
          </small>
        )}
        {tool && (
          <div className="float strip">
            Draw wall · {first ? 'Choose end' : 'Click start and end, or drag'}
            <button onClick={() => show('Wall')}>Enter dimensions</button>
            <button onClick={() => change(view)}>Cancel</button>
          </div>
        )}
        {three && (
          <div className="float strip">
            <button title="Rotate left" onClick={() => rotate(angle - 0.32)}>
              <RotateCcw />
            </button>
            <button title="Rotate right" onClick={() => rotate(angle + 0.32)}>
              <RotateCw />
            </button>
            <button
              aria-pressed={hidden.includes('Cutaway')}
              disabled={hidden.includes('Walls')}
              onClick={() => toggleLayer('Cutaway')}
            >
              Cutaway
            </button>
          </div>
        )}
        {unnamed && !palette && !roomAction && !three && !tool && (
          <div className="float strip">
            Enclosed space detected
            <button disabled={locked} onClick={() => show('Room')}>
              Name space
            </button>
          </div>
        )}
      </div>
      <div className="row bottom">
        <div className="strip rooms">
          {items(m, 'room').map((t) => (
            <button key={t.id} onClick={() => pick(t.id)}>
              {objectName(m, t.id)}
            </button>
          ))}
        </div>
        <div className="strip tools">
          {tools.map(([k, Icon]) => (
            <button
              aria-label={k}
              title={k}
              key={k}
              disabled={locked && k !== 'Select' && (k !== 'Pan' || !!roomAction)}
              aria-pressed={
                k === 'Room'
                  ? !!placing
                  : k === 'Pan'
                    ? hand
                    : k === 'Select'
                      ? !hand && !tool && !roomAction
                      : tool === k
              }
              onClick={() => {
                resetPen()
                expand(false)
                if (k === 'Select' || k === 'Pan') {
                  roomTool()
                  setWallTool(false)
                  mark(undefined)
                  grab(k === 'Pan')
                } else if (k === 'Wall') {
                  show('Draw wall')
                } else show(k)
              }}
            >
              <Icon />
            </button>
          ))}
        </div>
        <div className="strip">
          <button
            aria-label="Snap to guides"
            aria-pressed={snapping}
            title="Snap to guides · Hold Option / Alt to move freely"
            onClick={() => toggle(!snapping)}
          >
            <Magnet />
          </button>
          <button title="Zoom out" onClick={() => scale(Math.max(0.4, zoom - 0.1))}>
            <Minus />
          </button>
          <small>{Math.round(zoom * 100)}%</small>
          <button title="Zoom in" onClick={() => scale(Math.min(4, zoom + 0.1))}>
            <Plus />
          </button>
          <button title="Fit" onClick={reset}>
            <Maximize />
          </button>
        </div>
      </div>
    </section>
  )
}

export function LayerMenu({
  layers,
  hidden,
  toggle,
  disabled,
}: {
  layers: string[]
  hidden: string[]
  toggle: (name: string) => void
  disabled: boolean
}) {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    function close(e: Event) {
      if (ref.current && !ref.current.contains(e.target as Node)) ref.current.open = false
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  return (
    <details
      ref={ref}
      className="layerMenu"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          e.currentTarget.open = false
          e.currentTarget.querySelector('summary')?.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
      }}
    >
      <summary>
        <Layers /> Layers
      </summary>
      <div>
        {layers.map((k) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={disabled || !hidden.includes(k)}
              disabled={disabled}
              onChange={() => toggle(k)}
            />
            {k}
          </label>
        ))}
      </div>
    </details>
  )
}

import { objectName, checkText } from './names'
import { addReference, vertical } from './references'
import { spaceFor, dimensions, deleteRoom } from './rooms'
import { useState } from 'react'
import { Check, Box, PanelsTopLeft, Trash2 } from 'lucide-react'
import type { Design, Entity } from './house'
import {
  append,
  fresh,
  items,
  length,
  mm,
  pair,
  patch,
  patchGeometry,
  point,
  sides,
  sizes,
  title,
  type Apply,
  type Patch,
} from './edit'

export function Properties({
  design,
  o,
  pick,
  apply,
  editClass,
  enclose,
  add,
  lock,
  disabled,
}: {
  design: Design
  o: Entity
  pick: (id: string) => void
  apply: Apply
  editClass: () => void
  enclose: (boundaryOnly?: boolean) => void
  add: (kind: string, room: string) => void
  lock: (b: boolean) => void
  disabled: boolean
}) {
  const m = design.model,
    f = o.fields,
    k = o.kind
  const [renaming, rename] = useState(false)
  const [values, set] = useState<Patch>({})
  function update(key: string, v: string) {
    lock(true)
    if (key === 'direction') {
      const limit = mm(m.inside[['Vertical', 'East', 'West'].includes(v) ? 0 : 1])
      if (Number(values.offset ?? mm(f.offset)) > limit) {
        set({ ...values, direction: v, offset: String(limit / 2) })
        return
      }
    }
    set({ ...values, [key]: v })
  }
  const changes: Patch = {}
  if (values.wall) changes.wall = values.wall
  if (values.label?.trim()) changes.label = JSON.stringify(values.label.trim())
  if (values.use) changes.use = values.use
  function num(key: string, label: string, base: number) {
    const value = values[key] ?? String(base)
    return (
      <label>
        {label}
        <span className="measure">
          <input
            required
            type="number"
            step="0.001"
            value={value}
            onChange={(e) => update(key, e.target.value)}
          />
          <small>mm</small>
        </span>
      </label>
    )
  }
  function dim(key: string, label: string, base = mm(f[key])) {
    if (key in values) changes[key] = length(+values[key])
    return num(key, label, base)
  }
  function coord(key: string, a: string, b: string) {
    const [x, y] = f[key] ? pair(f[key]) : [0, 0]
    if (key + 'X' in values || key + 'Y' in values)
      changes[key] = point([+(values[key + 'X'] ?? x), +(values[key + 'Y'] ?? y)])
    return (
      <div className="row">
        {num(key + 'X', a, x)}
        {num(key + 'Y', b, y)}
      </div>
    )
  }
  function choice(key: string, label: string, options: string[], empty?: string) {
    if (key in values) changes[key] = values[key]
    return (
      <label key={key}>
        {label}
        <select
          value={values[key] ?? String(f[key] ?? '')}
          onChange={(e) => update(key, e.target.value)}
        >
          {empty && <option value="">{empty}</option>}
          {options.map((v) => (
            <option key={v} value={v}>
              {key.startsWith('material.')
                ? m.materials[v]
                : ['room', 'host', 'endHost'].includes(key)
                  ? objectName(m, v)
                  : v}
            </option>
          ))}
        </select>
      </label>
    )
  }
  const room = k === 'room',
    fixture = k === 'fixture',
    opening = ['door', 'window', 'deck'].includes(k)
  const rooms = items(m, 'room').filter((t) => t.id !== o.id)
  const children = m.objects.filter((t) =>
    [t.fields.room, t.fields.host, t.fields.wall].includes(o.id),
  )
  const hosts = Object.entries(m.hosts).filter(([, parts]) => parts.includes(String(f.part)))
  const space = room ? spaceFor(m, o.id) : undefined
  const adjacent = k === 'wall' ? m.spaces.filter((s) => s.walls.includes(o.id)) : []
  const plan = k === 'view' && f.kind === 'plan'
  const ref = !!f.plan
  const member = k === 'member'
  const editable =
    plan ||
    ref ||
    member ||
    ['room', 'fixture', 'wall', 'window', 'door', 'deck', 'roof', 'node', 'fitting'].includes(k)
  function submit() {
    if (values.side) changes.size = point([+values.side, +values.side])
    apply(patchGeometry(design, o, changes))
  }
  return (
    <>
      {o.collisions && (
        <div className="notice">
          {o.collisions.length
            ? 'Swing intersects ' + o.collisions.map((id) => objectName(m, id)).join(', ')
            : 'No swing intersection detected'}{' '}
          · Clearance rule and finished faces unverified.
        </div>
      )}
      {o.clearance && (
        <small>
          Nearest plan gap · {mm(o.clearance.distance).toFixed(1)} mm to{' '}
          {objectName(m, o.clearance.target)}. Wall centerlines · finished clearance unknown.
        </small>
      )}
      {f.bearing && (
        <div className="notice">
          Proposed load-bearing · needs structural verification
          <button onClick={() => apply(patch(design.working, o, { bearing: '' }))}>
            Clear proposal
          </button>
        </div>
      )}
      {space && (
        <>
          <div className="roomOptions">
            <button className="light" disabled={disabled} onClick={() => rename(true)}>
              Rename
            </button>
            <button
              className="danger"
              title="Delete room · Delete or Backspace"
              disabled={disabled}
              onClick={() => apply(deleteRoom(design, o), m.objects[0].id)}
            >
              <Trash2 />
              Delete room
            </button>
          </div>
          <button className="light" disabled={disabled} onClick={() => enclose(true)}>
            Resize boundary
          </button>
          <div className="tile">
            <b>{dimensions(o.zone ?? space)}</b>
            <small>
              Room area · {Number((o.zone ?? space).area.toFixed(3))} m² · dotted boundary
            </small>
            <small>
              Shared with{' '}
              {rooms
                .filter((r) => space.rooms.includes(r.id))
                .map((r) => objectName(m, r.id))
                .join(', ') || 'no other uses'}
            </small>
          </div>
          <button className="primary" disabled={disabled} onClick={() => enclose()}>
            Enclose with walls
          </button>
          {renaming && (
            <label>
              Room name
              <input
                autoFocus
                form="properties"
                required
                maxLength={40}
                pattern=".*\S.*"
                value={values.label ?? title(o)}
                onChange={(e) => update('label', e.target.value)}
              />
            </label>
          )}
          {/^(bath|bathroom)$/i.test(String(f.use)) && (
            <>
              <h3>Bathroom suggestions</h3>
              <small>
                {space.rooms.length > 1 || !space.walls.length ? 'Enclose for privacy. ' : ''}Choose
                fixtures to add. Lighting, ventilation, finishes and services still need review.
              </small>
              <div className="roomOptions">
                {['Toilet', 'Sink', 'Shower']
                  .filter(
                    (part) => m.classes[part] && !children.some((t) => t.fields.part === part),
                  )
                  .map((part) => (
                    <button
                      key={part}
                      disabled={disabled}
                      className="light"
                      onClick={() => add(part, o.id)}
                    >
                      Add {part}
                    </button>
                  ))}
              </div>
            </>
          )}
        </>
      )}
      {adjacent.map((s, i) => (
        <div className="tile" key={i}>
          {rooms
            .filter((t) => s.rooms.includes(t.id))
            .map((r) => objectName(m, r.id))
            .join(' + ') || 'Unnamed space'}
          <small>
            {dimensions(s)} · {Number(s.area.toFixed(3))} m²
          </small>
        </div>
      ))}
      {fixture && (
        <button className="light" disabled={disabled} onClick={editClass}>
          <Box />
          Edit class · {String(f.part)}
        </button>
      )}
      <form
        id="properties"
        className="fields"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        {plan && (
          <>
            <h3>Drawing references</h3>
            {dim('cutHeight', 'Plan cut height', mm(f.cutHeight ?? 1200000))}
            <small>Items above the cut appear dashed. Drag a marker to place it.</small>
            {(['Grid', 'Section', 'Elevation'] as const).map((type) => (
              <button
                key={type}
                type="button"
                disabled={disabled}
                className="light"
                onClick={() => {
                  const r = addReference(design, o, type)
                  apply(r.source, r.id)
                }}
              >
                {type === 'Grid'
                  ? 'Add grid axis'
                  : type === 'Section'
                    ? 'Add section cut'
                    : 'Add elevation marker'}
              </button>
            ))}
            {m.objects
              .filter((t) => t.fields.plan === o.id)
              .map((t) => (
                <button type="button" key={t.id} disabled={disabled} onClick={() => pick(t.id)}>
                  {objectName(m, t.id)} · {String(t.fields.direction)}
                </button>
              ))}
          </>
        )}
        {ref && (
          <>
            <h3>{k === 'axis' ? 'Grid axis' : String(f.kind) + ' view'}</h3>
            <label>
              Identifier
              <input
                required
                pattern=".*\S.*"
                value={values.label ?? String(f.label)}
                onChange={(e) => update('label', e.target.value)}
              />
            </label>
            {choice(
              'direction',
              k === 'axis' ? 'Orientation' : 'Look toward',
              k === 'axis' ? ['Vertical', 'Horizontal'] : sides,
            )}
            {dim('offset', 'Position')}
            <small>Measure from the west for vertical lines, south for horizontal lines.</small>
            <button type="button" disabled={disabled} onClick={() => pick(String(f.plan))}>
              Back to {objectName(m, String(f.plan))}
            </button>
          </>
        )}
        {!ref && !plan && <h3>Placement</h3>}
        {opening && (
          <>
            <div className="row">
              <PanelsTopLeft />
              <select
                aria-label="Host wall"
                className="host"
                value={values.wall ?? String(f.wall)}
                onChange={(e) => update('wall', e.target.value)}
              >
                {[...sides, ...(k === 'deck' ? [] : items(m, 'wall').map((t) => t.id))].map(
                  (id) => (
                    <option key={id} value={id}>
                      {objectName(m, id)}
                    </option>
                  ),
                )}
              </select>{' '}
              <span className="space" />
            </div>
            {dim(
              'offset',
              sides.slice(0, 2).includes(String(f.wall))
                ? 'Offset from west'
                : sides.includes(String(f.wall))
                  ? 'Offset from south'
                  : 'Offset from start',
            )}
            <h3>{k === 'deck' ? 'Deck' : 'Opening'} size</h3>
            <div className="row">
              {dim('width', 'Width')}
              {k === 'deck' ? dim('depth', 'Depth') : dim('height', 'Height')}
            </div>
            {k === 'window' && dim('sill', 'Sill above floor')}
            {k === 'door' && (
              <div className="row">
                {choice('hinge', 'Hinge', ['start', 'end'])}
                {choice('swing', 'Swing', ['left', 'right'])}
              </div>
            )}
          </>
        )}
        {f.at && coord('at', 'West offset', 'South offset')}
        {room && (
          <>
            <label>
              Room use
              <input
                required
                pattern="[A-Za-z][A-Za-z0-9_]*"
                value={values.use ?? String(f.use)}
                onChange={(e) => update('use', e.target.value)}
              />
            </label>
          </>
        )}
        {k === 'wall' && (
          <>
            {coord('from', 'Start X', 'Start Y')}
            {coord('to', 'End X', 'End Y')}
          </>
        )}
        {member && (
          <>
            {f.part === 'Column' ? (
              <>
                {choice('shape', 'Column shape', ['Square', 'Round'])}
                {num(
                  'side',
                  (values.shape ?? f.shape) === 'Round' ? 'Diameter' : 'Side',
                  pair(f.size)[0],
                )}
              </>
            ) : (
              coord('size', 'Width', 'Depth')
            )}
            <div className="row">
              {dim('elevation', 'Base elevation')}
              {dim('height', 'Height')}
            </div>
            <small>Elevations from finished floor. Draft sizes require review.</small>
            {(f.part === 'Beam' ? ['host', 'endHost'] : ['host']).map((key, i) => {
              const seat = i ? 'seatEnd' : 'seat'
              return (
                <div key={key}>
                  <h3>{f.part === 'Beam' ? 'Bearing ' + (i + 1) : 'Attachment'}</h3>
                  {choice(
                    key,
                    i ? 'End host' : 'Host',
                    m.objects
                      .filter(
                        (t) =>
                          t.id !== o.id &&
                          (['roof', 'shell', 'wall', 'deck'].includes(t.kind) ||
                            (t.kind === 'member' &&
                              ['Column', 'Support', 'Beam'].includes(String(t.fields.part)))),
                      )
                      .map((t) => t.id),
                    'Unspecified',
                  )}
                  {['Column', 'Beam', 'Support'].includes(String(f.part)) && (
                    <>
                      <small>
                        Bearing from member southwest corner · {f[seat] ? 'recorded' : 'unset'}
                      </small>
                      {coord(seat, 'Bearing X', 'Bearing Y')}
                      <button
                        type="button"
                        className="light"
                        onClick={() => {
                          const [w, d] = pair(f.size)
                          const width = Number(values.side ?? values.sizeX ?? w),
                            depth = Number(values.side ?? values.sizeY ?? d)
                          lock(true)
                          set({
                            ...values,
                            [seat + 'X']: String(f.part === 'Beam' ? (i ? width : 0) : width / 2),
                            [seat + 'Y']: String(depth / 2),
                          })
                        }}
                      >
                        {f.part === 'Beam' ? 'Use end midpoint' : 'Use center'}
                      </button>
                    </>
                  )}
                </div>
              )
            })}
            {m.gaps
              .filter((g) => g.startsWith(o.id + ' ·'))
              .map((g) => (
                <small key={g}>{checkText(m, g)}</small>
              ))}
          </>
        )}
        {k === 'roof' && (
          <>
            {dim('rise', 'Rise to north', mm(f.rise ?? 0))}
            <small>Flat at 0 mm. Review support, drainage and roof penetrations.</small>
          </>
        )}
        {k === 'deck' && <small>Check attachment, drainage and independent supports.</small>}
        {fixture && (
          <>
            {coord('size', 'Width', 'Depth')}
            {dim('height', 'Height', mm(o.height))}
            <h3>Materials</h3>
            {Object.keys(o.materials!).map((role) => {
              const opts = m.classes[String(f.part)][role] as string[]
              return choice(
                role,
                'Material · ' + role.slice(9),
                opts,
                'Catalog default · ' + m.materials[opts[0]],
              )
            })}
          </>
        )}
        {editable && (
          <button className="primary" disabled={disabled && !Object.keys(values).length}>
            <Check />
            Apply changes
          </button>
        )}
        {!!Object.keys(values).length && (
          <button
            type="button"
            onClick={() => {
              rename(false)
              set({})
              lock(false)
            }}
          >
            Discard changes
          </button>
        )}
        {(fixture || member || (opening && k !== 'deck') || k === 'fitting' || k === 'node') &&
          choice(
            'room',
            'Parent room',
            rooms.map((t) => t.id),
            'House',
          )}

        {k === 'fitting' &&
          choice(
            'host',
            'Host',
            m.objects
              .filter((t) => m.hosts[String(f.part)].includes(String(t.fields.part)))
              .map((t) => t.id),
          )}
      </form>
      {fixture && (
        <div className="tile">
          {sizes(o)}
          <h3>Materials</h3>
          {Object.entries(o.materials!).map(([role, id]) => (
            <div key={role}>
              {m.materials[id]} · {f[role] ? 'Override' : 'Inherited'}
            </div>
          ))}
        </div>
      )}
      {opening && (
        <div className="tile">
          {mm(f.width)} mm × {mm(f.height ?? f.depth)} mm
          <small>Width × {k === 'deck' ? 'depth' : 'height'}</small>
          <h3>Materials</h3>Specification pending
        </div>
      )}
      {k === 'shell' && (
        <p>
          {m.inside.map(mm).join(' × ')} mm inside · {(mm(m.inside[0]) * mm(m.inside[1])) / 1e6} m²
        </p>
      )}
      {space &&
        space.walls.map((id) => (
          <button className="light" key={id} onClick={() => pick(id)}>
            Boundary · {objectName(m, id)}
          </button>
        ))}
      {!!children.length && <h3>Contents</h3>}
      {children.map((t) => (
        <button className="light" key={t.id} onClick={() => pick(t.id)}>
          {objectName(m, t.id)}
        </button>
      ))}
      {hosts.map(([part]) => (
        <button
          key={part}
          disabled={disabled || children.some((t) => t.fields.part === part)}
          onClick={() => {
            const id = fresh(m, part)
            apply(
              append(
                design.working,
                'fitting ' +
                  id +
                  ' part=' +
                  part +
                  ' host=' +
                  o.id +
                  (f.room ? ' room=' + f.room : ''),
              ),
              id,
            )
          }}
        >
          Add {part}
        </button>
      ))}
      {editable && !room && !plan && k !== 'roof' && (
        <button
          disabled={disabled}
          onClick={() => apply(patch(design.working, o, null), m.objects[0].id)}
        >
          <Trash2 />
          Remove {ref && k === 'view' ? String(f.kind) : member ? String(f.part) : o.kind}
        </button>
      )}
    </>
  )
}

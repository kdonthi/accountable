import { objectName } from './names'
import { members } from './placement'
import { useState } from 'react'
import type { Design, Entity } from './house'
import { append, items, mm, point, fresh, type Apply } from './edit'
const groups: Record<string, string[]> = {
  Furniture: ['Bed', 'Nightstand', 'Wardrobe', 'Sofa', 'Table', 'Stool', 'Plant', 'Rug'],
  Kitchen: ['Sink', 'KitchenSink', 'Fridge', 'Cabinet', 'Hob'],
  Bathroom: ['Shower', 'Toilet', 'Vanity'],
}
export function Add({
  design,
  o,
  mode,
  show,
  apply,
  pick,
  add,
}: {
  design: Design
  o: Entity
  mode: string
  show: (s: string) => void
  apply: Apply
  pick: (s: string) => void
  add: (kind: string, room: string) => void
}) {
  const m = design.model
  const [room, setRoom] = useState(o.kind === 'room' ? o.id : String(o.fields.room ?? ''))
  const [width, depth] = m.inside.map(mm)
  const rooms = items(m, 'room')
  function parent() {
    return (
      <label>
        Parent room
        <select value={room} onChange={(e) => setRoom(e.target.value)}>
          <option value="">House</option>
          {rooms.map((t) => (
            <option key={t.id} value={t.id}>
              {objectName(m, t.id)}
            </option>
          ))}
        </select>
      </label>
    )
  }
  if (mode === 'Add item') {
    const custom = Object.keys(m.classes).filter((k) => !Object.values(groups).flat().includes(k))
    return (
      <>
        {parent()}
        <h3>Structure</h3>
        <div className="choices">
          {[
            'Room',
            'Wall',
            'Auto divider',
            'Window',
            'Door',
            'Roof',
            'Deck',
            ...Object.keys(members),
          ].map((k) => (
            <button
              key={k}
              onClick={() => {
                const roof = items(m, 'roof')[0]
                if (k === 'Roof' && roof) pick(roof.id)
                else if (k === 'Room' || k === 'Roof') show(k)
                else if (k === 'Wall') show('Draw wall')
                else add(k === 'Auto divider' ? 'Wall' : k, room)
              }}
            >
              {k}
            </button>
          ))}
        </div>
        {Object.entries({ ...groups, 'Custom classes': custom }).map(
          ([name, list]) =>
            list.length > 0 && (
              <section key={name}>
                <h3>{name}</h3>
                <div className="choices">
                  {list
                    .filter((k) => Object.hasOwn(m.classes, k))
                    .map((k) => (
                      <button
                        key={k}
                        onClick={() => add(Object.hasOwn(members, k) ? 'class:' + k : k, room)}
                      >
                        {k}
                      </button>
                    ))}
                </div>
              </section>
            ),
        )}
        <small>
          Choose an item to place it automatically. Drag to adjust. Select a sink or vanity to add
          fittings.
        </small>
      </>
    )
  }
  const isWall = mode === 'Wall'
  return (
    <form
      className="fields"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget),
          get = (s: string) => Number(data.get(s))
        let source = design.working
        const id = fresh(m, isWall ? 'P' : mode)
        if (isWall) {
          source = append(
            source,
            'wall ' +
              id +
              ' from=' +
              point([get('Start X'), get('Start Y')]) +
              ' to=' +
              point([get('End X'), get('End Y')]) +
              ' part=' +
              m.wallType,
          )
        } else if (mode === 'Roof')
          source = append(source, 'roof ' + id + ' assembly=RoofA rise=' + get('Rise') + 'mm')
        apply(source, id)
      }}
    >
      <div className="choices">
        {Object.entries(
          isWall
            ? { 'Start X': width / 2, 'Start Y': 0, 'End X': width / 2, 'End Y': depth }
            : { Rise: 0 },
        ).map(([k, v]) => (
          <label key={k}>
            {k} (mm)
            <input name={k} type="number" required min="0" defaultValue={v} />
          </label>
        ))}
      </div>
      <small>
        {isWall
          ? 'Wall endpoints measured from southwest. Use Room to label the enclosed space.'
          : 'Review framing, supports and penetrations.'}
      </small>
      <button className="primary">Add {mode.toLowerCase()}</button>
    </form>
  )
}

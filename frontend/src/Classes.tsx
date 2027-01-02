import { objectName, checkText } from './names'
import { useEffect, useState } from 'react'
import { api, type Design } from './house'
import { items } from './edit'
import { Plus } from 'lucide-react'

export function Classes({
  design,
  start,
  apply,
  cancel,
}: {
  design: Design
  start: string
  apply: (body: string) => void
  cancel: () => void
}) {
  const m = design.model
  const original = m.catalog
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((s) => s.trim().replace(/^(\w+)\s+(\w+)\s+/, '$1 $2 '))
    .filter(Boolean)
  const [lines, set] = useState(original)
  const [names, remember] = useState(original)
  const [active, select] = useState(start || Object.keys(m.classes).sort()[0])
  const [mode, show] = useState('')
  const [error, fail] = useState('')
  const [preview, report] = useState<{ body: string; affected: string[]; error?: string }>()
  const body = lines.join('\n'),
    dirty = body !== original.join('\n')
  const materials: Record<string, string> = Object.fromEntries(
    names
      .filter((s) => s.startsWith('material '))
      .map((s) => [s.split(' ')[1], JSON.parse(s.split(' ').slice(2).join(' '))]),
  )
  const classes = names
    .filter((s) => s.startsWith('class '))
    .map((s) => s.split(' ')[1])
    .sort()
  const index = names.findIndex((s) => s.startsWith('class ' + active + ' '))
  const line = lines[index] ?? ''
  const props: Record<string, string> = Object.fromEntries(
    line
      .split(/\s+/)
      .slice(2)
      .map((s) => s.split('=')),
  )
  const validNames = names.every(
    (s, i) =>
      !s.startsWith('class ') ||
      (!lines[i].includes('\n') &&
        lines[i].trim().split(/\s+/).slice(0, 2).join(' ') === 'class ' + s.split(' ')[1]),
  )
  useEffect(() => {
    if (!dirty || !validNames) return
    let live = true
    const timer = setTimeout(
      () =>
        api<string[]>('/' + design.id + '/preview', {
          base: design.base,
          action: 'catalog',
          source: body,
        })
          .then((affected) => live && report({ body, affected }))
          .catch((e) => live && report({ body, affected: [], error: e.message })),
      150,
    )
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [body, design, dirty, validNames])
  const current = preview?.body === body ? preview : null
  function open(next: string) {
    fail('')
    show(next)
  }
  return (
    <>
      <div className="row">
        <button className="light" onClick={() => open('class')}>
          <Plus />
          New class
        </button>
        <button className="light" onClick={() => open('material')}>
          <Plus />
          New material
        </button>
        <span className="space" />
        <small>{dirty ? 'Pending · Apply to save in this design' : m.header.catalog}</small>
      </div>
      {mode ? (
        <form
          className="newClass"
          key={mode}
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget),
              id = String(data.get('ID')),
              name = String(data.get('Name')).trim()
            if (classes.includes(id) || Object.hasOwn(materials, id))
              return fail('Duplicate ID ' + id)
            if (mode === 'material' && !name) return fail('Enter a material name')
            if (
              mode === 'class' &&
              /^(wall|shell|room|door|window|deck|roof|view|node|fixture|fitting|faucet|trap|aerator|site|supports|assumption|house|north|south|east|west)$/i.test(
                id,
              )
            )
              return fail('Reserved item type')
            const s =
              mode === 'material'
                ? 'material ' + id + ' ' + JSON.stringify(name)
                : 'class ' +
                  id +
                  ' width=' +
                  data.get('Width') +
                  'mm depth=' +
                  data.get('Depth') +
                  'mm height=' +
                  data.get('Height') +
                  'mm material.surface=' +
                  data.get('material')
            remember([...names, s])
            set([...lines, s])
            if (mode === 'class') select(id)
            open('')
          }}
        >
          <div className="row">
            <label>
              {mode === 'class' ? 'Class' : 'Material'} ID
              <input name="ID" autoFocus required pattern="[A-Za-z][A-Za-z0-9_]*" />
            </label>
            {mode === 'material' ? (
              <label>
                Display name
                <input name="Name" required />
              </label>
            ) : (
              <label>
                Surface material
                <select name="material" required>
                  {Object.entries(materials)
                    .reverse()
                    .map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                </select>
              </label>
            )}
          </div>
          {mode === 'class' && (
            <div className="row">
              {['Width', 'Depth', 'Height'].map((k) => (
                <label key={k}>
                  {k} (mm)
                  <input name={k} type="number" min="1" required />
                </label>
              ))}
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="row">
            <small>Start with a letter. Use letters, numbers and underscores.</small>
            <button type="button" onClick={() => open('')}>
              Cancel
            </button>
            <button className="primary">Add {mode}</button>
          </div>
        </form>
      ) : (
        <div className="classGrid">
          <div>
            {classes.map((k) => (
              <button key={k} aria-pressed={active === k} onClick={() => select(k)}>
                {k}
                <small>{items(m, 'fixture').filter((o) => o.fields.part === k).length}</small>
              </button>
            ))}
          </div>
          <section>
            <div className="row">
              <h2>{active}</h2>
              <small>Defaults for this design</small>
            </div>
            <label>
              Class definition
              <textarea
                spellCheck={false}
                value={line}
                onChange={(e) => set(lines.map((s, i) => (i === index ? e.target.value : s)))}
              />
            </label>
            <small>Use whole millimetres. List allowed material IDs with the default first.</small>
            <div className="row">
              {['width', 'depth', 'height'].map((k) => (
                <div className="tile" key={k}>
                  <small>{k}</small>
                  {props[k]}
                </div>
              ))}
            </div>
            {Object.entries(props)
              .filter(([k]) => k.startsWith('material.'))
              .map(([k, v]) => (
                <div className="row" key={k}>
                  <small>{k.slice(9)}</small>
                  {Object.hasOwn(materials, v?.split(',')[0])
                    ? materials[v.split(',')[0]]
                    : 'Unknown'}
                </div>
              ))}
            <details>
              <summary>Available material IDs</summary>
              {Object.entries(materials).map(([k, v]) => (
                <p key={k}>
                  {k} · {v}
                </p>
              ))}
            </details>
            <div className="tile" aria-live="polite">
              {!validNames
                ? 'Keep existing class IDs'
                : !dirty
                  ? 'Edit a definition to preview its effects.'
                  : !current
                    ? 'Checking…'
                    : (current.error && checkText(design.model, current.error)) ||
                      'Material updates for ' +
                        (current.affected.map((id) => objectName(design.model, id)).join(', ') ||
                          'no placed items') +
                        '. New dimensions apply to future placements. Existing sizes and individual choices stay in place.'}
            </div>
            <div className="row">
              <button className="light" onClick={cancel}>
                Cancel
              </button>
              <span className="space" />
              <button
                disabled={!dirty}
                onClick={() => {
                  set(original)
                  remember(original)
                  select(start || Object.keys(m.classes).sort()[0])
                }}
              >
                Revert edits
              </button>
              <button
                className="primary"
                disabled={!dirty || !current || !!current.error || !validNames}
                onClick={() => apply(body)}
              >
                Apply changes
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

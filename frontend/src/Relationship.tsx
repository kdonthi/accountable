import { objectName } from './names'
import type { Design } from './house'
import { find } from './edit'
import { choices, linkSource, pathLength, physical, points, type Link, type Point } from './network'
import { Route } from 'lucide-react'
export function Relationship({
  design: d,
  link: l,
  edit,
  pick,
  save,
  cancel,
  review,
  draw,
  drawing,
  bend,
}: {
  design: Design
  link: Link
  edit: (v: Link) => void
  pick: (id: string) => void
  save: (remove?: boolean) => void
  cancel: () => void
  review: (source: string, summary: string) => void
  draw: () => void
  drawing: boolean
  bend: number
}) {
  const m = d.model,
    { rules, links } = m.systems,
    r = rules[l.service]
  const pairs = choices(m, l.service, l.id)
  const sources = Array.from(new Set(pairs.map((p) => p.source)))
  const targets = pairs.filter((p) => p.source === l.source).map((p) => p.target)
  const existing = links.some((x) => x.id === l.id)
  const coords = l.path.length
    ? l.path
    : l.via
      ? [...points(m, l, 2).slice(0, 1), [...l.via, 0] as Point, points(m, l, 2)[1]]
      : []
  const route = physical(r, l)
  function update(values: Record<string, string>) {
    const next = { ...l, values }
    if (!physical(r, next)) next.path = []
    edit(next)
  }
  function change(key: 'source' | 'target', id: string) {
    const target = key === 'target' ? id : pairs.find((p) => p.source === id)!.target
    const next = { ...l, [key]: id, target, path: [], via: undefined, stale: false }
    if (key === 'source' && l.service === 'Power') next.values = { ...next.values, Circuit: '1' }
    edit(next)
  }
  const endpoint = (key: 'source' | 'target', ids: string[]) => {
    const label = key === 'source' ? 'From' : 'To'
    return (
      <label>
        {label}
        <select aria-label={label} value={l[key]} onChange={(e) => change(key, e.target.value)}>
          {ids.map((id) => (
            <option key={id} value={id}>
              {objectName(m, id)}
            </option>
          ))}
        </select>
      </label>
    )
  }
  function setPath(path: Point[]) {
    edit({ ...l, path, via: undefined, stale: false })
  }
  return (
    <>
      <h2>
        {bend >= 0 ? 'Bend ' + (bend + 1) : existing ? 'Edit relationship' : 'New relationship'}
      </h2>
      <small>
        {l.service} · {r.system}
      </small>
      <small>Choose compatible ports here or on the drawing during preview.</small>
      {endpoint('source', sources)}
      <b className="verb">→ {r.verb}</b>
      {endpoint('target', targets)}
      {Object.entries(r.fields).map(([k, opts]) => {
        const choices =
          k === 'Circuit'
            ? Array.from({ length: Number(find(m, l.source)?.fields.circuits ?? 1) }, (_, i) =>
                String(i + 1),
              )
            : opts
        return (
          <label key={k}>
            {k}
            {choices.length ? (
              <select
                aria-label={k}
                value={l.values[k] ?? ''}
                onChange={(e) => {
                  const values = { ...l.values }
                  if (e.target.value) values[k] = e.target.value
                  else delete values[k]
                  update(values)
                }}
              >
                {k !== 'Circuit' && <option value="">Unset</option>}
                {choices.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                min="0"
                step="any"
                placeholder="Unset"
                value={l.values[k] ?? ''}
                onChange={(e) => {
                  const values = { ...l.values }
                  if (e.target.value) values[k] = e.target.value
                  else delete values[k]
                  update(values)
                }}
              />
            )}
          </label>
        )
      })}
      {route && (
        <>
          <b>Physical route</b>
          <small>
            {l.stale
              ? 'Stale · endpoint moved. Replace this path.'
              : l.path.length
                ? pathLength(l.path) + ' mm · draft centerline'
                : 'Missing path · no measured length'}
          </small>
          <div className="row">
            {['Across first', 'Along first'].map((label, i) => (
              <button className="light" key={label} onClick={() => setPath(points(m, l, i))}>
                {label}
              </button>
            ))}
          </div>
          <button className="light" onClick={draw}>
            <Route />
            {drawing ? 'Finish sketch' : 'Draw route'}
          </button>
          {drawing && <small>Click the plan to add bends in order. Finish sketch to review.</small>}
          {coords.length > 0 && (
            <>
              <small>East / north / height (mm) · L1</small>
              {coords.map((p, i) => {
                const middle = i > 0 && i < coords.length - 1
                return (
                  <div key={i} className={bend === i - 1 && middle ? 'focusBend' : ''}>
                    <small>{middle ? 'Bend ' + i : i ? 'End' : 'Start'}</small>
                    <div className="row">
                      {p.map((v, j) => (
                        <input
                          key={j}
                          aria-label={['East', 'North', 'Height'][j] + ' point ' + i}
                          type="number"
                          value={v}
                          disabled={!middle && j < 2}
                          onChange={(e) => {
                            const path = structuredClone(coords)
                            path[i][j] = Number(e.target.value)
                            setPath(path)
                          }}
                        />
                      ))}
                      {middle && (
                        <button
                          aria-label={'Remove bend ' + i}
                          onClick={() => setPath(coords.filter((_, k) => k !== i))}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
              <button onClick={() => setPath([])}>Clear path</button>
            </>
          )}
        </>
      )}
      <button className="accent" onClick={() => save()}>
        {existing ? 'Save changes' : 'Create relationship'}
      </button>
      {route && l.path.length > 0 && (
        <button
          className="light"
          onClick={() =>
            review(
              linkSource(d, l),
              l.service +
                ' · ' +
                objectName(m, l.source) +
                ' → ' +
                objectName(m, l.target) +
                ' · ' +
                pathLength(l.path) +
                ' mm',
            )
          }
        >
          Review proposed route
        </button>
      )}
      <button className="light" onClick={cancel}>
        Cancel
      </button>
      {existing && <button onClick={() => save(true)}>Remove relationship</button>}
      {['source', 'target'].map((key, i) => {
        const o = find(m, i ? l.target : l.source)!
        return (
          <button className="light" key={key} onClick={() => pick(o.id)}>
            {i ? 'To' : 'From'} · {objectName(m, o.id)}
          </button>
        )
      })}
    </>
  )
}

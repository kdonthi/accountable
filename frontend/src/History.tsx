import { useEffect, useState } from 'react'
import { api, changes, type Design, type Snapshot } from './house'
import { Plan } from './Plan'

export function History({ design, restore }: { design: Design; restore: (n: number) => void }) {
  const [left, setLeft] = useState(Math.max(1, design.head - 1))
  const [right, setRight] = useState(design.head)
  const [pair, setPair] = useState<Snapshot[]>()
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  useEffect(() => {
    let live = true
    setConfirm(false)
    setPair(undefined)
    setError('')
    Promise.all([left, right].map((n) => api<Snapshot>('/' + design.id + '/revisions/' + n)))
      .then((p) => {
        if (live) setPair(p)
      })
      .catch((e) => {
        if (live) setError(e.message)
      })
    return () => {
      live = false
    }
  }, [design.id, left, right])
  const diff = pair ? changes(pair[0], pair[1]) : []
  return (
    <>
      <p>Compare saved revisions. Restore creates a new commit and keeps the full history.</p>
      {error && <p role="alert">{error}</p>}
      {[left, right].map((n, i) => (
        <section className="version" key={i}>
          <select
            aria-label={i ? 'Compare to' : 'Compare from'}
            value={n}
            onChange={(e) => (i ? setRight : setLeft)(Number(e.target.value))}
          >
            {design.history.map((v) => (
              <option key={v.number} value={v.number}>
                Rev {v.number} · {v.summary}
              </option>
            ))}
          </select>
          {pair && <Plan model={pair[i].model} />}
        </section>
      ))}
      {pair && (
        <div className="diff">{diff.length ? diff.map((d) => <p key={d}>{d}</p>) : 'Same design'}</div>
      )}
      {design.dirty ? (
        <p>Save working edits before restoring.</p>
      ) : (
        <button
          className="primary"
          disabled={!pair || left === design.head}
          onClick={() => (confirm ? restore(left) : setConfirm(true))}
        >
          {confirm ? 'Confirm restore' : 'Restore revision ' + left}
        </button>
      )}
    </>
  )
}

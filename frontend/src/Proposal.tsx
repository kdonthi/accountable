import { objectName, checkText } from './names'
import { useEffect, useRef, useState } from 'react'
import { api, type Design, type Model } from './house'
import { place } from './placement'
import { center, find, items, append, point, fresh, takeoff } from './edit'
import { enable, choices as compatible, blankLink, linkSource, points } from './network'
import { Plan } from './Plan'
export type Proposal = { source?: string; summary: string }
const choices = ['Toilet', 'Shower', 'Vanity', 'Light', 'Diffuser']
export function ProposalReview({
  design: d,
  proposal,
  approve,
  busy,
}: {
  design: Design
  proposal: Proposal
  approve: (s: string, summary: string) => void
  busy: boolean
}) {
  const [connect, include] = useState(true)
  const [imported, markImported] = useState(false)
  const [reading, read] = useState(false)
  const [invalid, reject] = useState('')
  const latestFile = useRef(0)
  async function loadSuggestion(file: File) {
    const version = ++latestFile.current
    read(true)
    reject('')
    try {
      // Suggestions provide intent only. Never accept executable steps, coordinates or approval.
      if (file.size > 8192) throw Error()
      const input = JSON.parse(await file.text())
      if (latestFile.current !== version) return
      if (
        !Array.isArray(input) ||
        !input.length ||
        !input.every((p) => choices.includes(p)) ||
        new Set(input).size !== input.length
      )
        throw Error()
      set(choices.filter((p) => input.includes(p)))
      markImported(true)
    } catch {
      if (latestFile.current === version)
        reject('Use a JSON list of unique items from the options below.')
    } finally {
      if (latestFile.current === version) read(false)
    }
  }
  const [keep, set] = useState(choices),
    [reverse, flip] = useState(false)
  const rooms = items(d.model, 'room')
  const [room, select] = useState(
    rooms.find((o) => String(o.fields.use).toLowerCase().includes('bath'))?.id ?? '',
  )
  const [preview, show] = useState<{ source: string; model: Model; summary: string }>()
  const [error, fail] = useState('')
  const [retry, again] = useState(0)
  useEffect(() => {
    let live = true
    show(undefined)
    fail('')
    const check = (source: string) =>
      api<Model>('/' + d.id + '/preview', { base: d.base, action: 'approve', source })
    async function build() {
      let source = proposal.source ?? d.working,
        model = d.model,
        summary = proposal.summary
      if (!proposal.source) {
        if (!keep.length) throw Error('Select at least one component.')
        const added: string[] = []
        const order = reverse ? [...keep].reverse() : keep
        for (const part of order) {
          if (!live) return
          if (['Light', 'Diffuser'].includes(part)) {
            added.push(fresh(model, part))
            const name = part === 'Light' ? 'Electrical' : 'HVAC'
            const at = room ? center(find(model, room)!) : [5500, 1100]
            source = enable(source, model, [...new Set([...model.systems.names, name])])
            source = append(
              source,
              'node ' +
                fresh(model, part) +
                ' part=' +
                part +
                ' at=' +
                point([Math.max(0, at[0] - (part === 'Light' ? 0 : 400)), at[1]]) +
                (room ? ' room=' + room : ''),
            )
          } else {
            const p = place({ working: source, model }, part, model.objects[0], room)
            if (!p)
              throw Error(
                'No free footprint for ' + part + '. Change the layout or omit that item.',
              )
            added.push(p.id)
            source = p.source
          }
          model = await check(source)
        }
        if (connect) {
          for (const id of added) {
            const part = String(find(model, id)!.fields.part)
            const services =
              part === 'Light'
                ? ['Power']
                : part === 'Diffuser'
                  ? ['Supply air']
                  : ['Cold water', 'Hot water', 'Waste', 'Vent']
            for (const service of services) {
              if (!live) return
              const rule = model.systems.rules[service]
              const valid = compatible(model, service).filter(
                (pair) => pair.source === id || pair.target === id,
              )
              const pair =
                valid.find((p) =>
                  ['Tee', 'Branch'].includes(String(find(model, p.source)!.fields.part)),
                ) ?? valid[0]
              if (!pair) continue
              const link = { ...blankLink(model, service, id)!, ...pair }
              link.path = points(model, link, reverse ? 1 : 0)
              const names = [...new Set([...model.systems.names, rule.system])]
              source = enable(linkSource({ ...d, model, working: source }, link), model, names)
              model = await check(source)
            }
          }
        }
        summary +=
          (imported ? ' · imported suggestion' : '') +
          ' · ' +
          order.join(', ') +
          ' · ' +
          (room ? objectName(model, room) : 'open space')
      } else model = await check(source)
      if (source === d.working) throw Error('No changes to review.')
      if (live) show({ source, model, summary })
    }
    build().catch((e) => {
      if (live) fail(e.message)
    })
    return () => {
      live = false
    }
  }, [d, proposal, room, reverse, keep, retry, connect, imported])
  return (
    <>
      <p>
        Local proposal · Check fit and quantities before approval. No changes until you approve.
      </p>
      {!proposal.source && (
        <>
          <details>
            <summary>Review an AI suggestion</summary>
            <small>
              Load a JSON list such as ["Toilet", "Shower", "Light"]. Workbench checks placement and
              recalculates routes locally.
            </small>
            <input
              type="file"
              aria-label="Suggested components"
              accept=".json"
              disabled={reading}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void loadSuggestion(file)
                e.target.value = ''
              }}
            />
          </details>
          {invalid && (
            <p role="alert">
              {invalid} <button onClick={() => reject('')}>Keep current choices</button>
            </p>
          )}
          <label>
            Space
            <select value={room} onChange={(e) => select(e.target.value)}>
              <option value="">Open floor</option>
              {rooms.map((o) => (
                <option key={o.id} value={o.id}>
                  {objectName(d.model, o.id)}
                </option>
              ))}
            </select>
          </label>
          <div className="row">
            <button aria-pressed={!reverse} onClick={() => flip(false)}>
              Fixtures first
            </button>
            <button aria-pressed={reverse} onClick={() => flip(true)}>
              Vanity first
            </button>
          </div>
          <label className="row">
            <input type="checkbox" checked={connect} onChange={() => include(!connect)} />
            Suggest routes to existing equipment
          </label>
          {choices.map((p) => (
            <label className="row" key={p}>
              <input
                type="checkbox"
                checked={keep.includes(p)}
                onChange={() =>
                  set(choices.filter((x) => (x === p ? !keep.includes(x) : keep.includes(x))))
                }
              />
              {p}
            </label>
          ))}
        </>
      )}
      {error ? (
        <>
          <p role="alert">{error}</p>
          <button onClick={() => again(retry + 1)}>Recalculate</button>
        </>
      ) : !preview ? (
        <p>Recalculating…</p>
      ) : (
        <>
          <b>{preview.summary}</b>
          {!proposal.source && (
            <div style={{ height: 150 }}>
              <Plan model={preview.model} />
            </div>
          )}
          <small>
            Fixture and member count · {takeoff(d.model).reduce((a, [, n]) => a + n, 0)} →{' '}
            {takeoff(preview.model).reduce((a, [, n]) => a + n, 0)}
          </small>
          {Object.entries(preview.model.systems.lengths).map(([s, n]) => (
            <small key={s}>
              {s} · {Math.round(d.model.systems.lengths[s] ?? 0)} → {Math.round(n)} mm routed
            </small>
          ))}
          {preview.model.objects
            .filter((o) => !find(d.model, o.id))
            .map((o) => (
              <small key={o.id}>
                {objectName(preview.model, o.id)} · {center(o).join(', ')} mm ·{' '}
                {Object.values(o.materials ?? {}).join(', ') || 'Check equipment selection'}
              </small>
            ))}
          {preview.model.systems.links
            .filter(
              (l) =>
                !d.model.systems.links.some(
                  (old) => old.id === l.id && JSON.stringify(old.path) === JSON.stringify(l.path),
                ),
            )
            .map((l) => (
              <small key={l.id}>
                {objectName(preview.model, l.id)} · {l.path.length - 1} segments
              </small>
            ))}
          <small>
            Check service connections, finishes, clearances, penetrations and sizing separately.
          </small>
          {preview.model.gaps
            .filter((g) => !d.model.gaps.includes(g))
            .map((g) => (
              <small key={g}>{checkText(preview.model, g)}</small>
            ))}
          {d.dirty && <p>Pending manual changes will be saved as a separate revision first.</p>}
          <button
            className="primary"
            disabled={busy || reading || !!invalid}
            onClick={() => approve(preview.source, preview.summary)}
          >
            {d.dirty ? 'Save manual edits and approve batch' : 'Approve batch'}
          </button>
        </>
      )}
    </>
  )
}

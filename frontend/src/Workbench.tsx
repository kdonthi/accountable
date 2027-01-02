import { ObjectHeading } from './ObjectHeading'
import { useDraftPreview } from './useDraftPreview'
import { objectName, checkText, roomOf } from './names'
import { Advanced } from './Advanced'
import { SystemsWorkspace } from './Systems'
import { ProposalReview, type Proposal } from './Proposal'
import { hints, endpoints } from './network'
import { automatic, routeLength } from './diagram'
import { MarkProperties } from './DiagramLayer'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Box,
  Check,
  CodeXml,
  Copy,
  Download,
  History as Clock,
  House,
  LayoutGrid,
  MapPin,
  Plus,
  Redo,
  Undo,
  Upload,
  X,
} from 'lucide-react'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/jetbrains-mono'
import './workbench.css'
import { api, format, type Design, type Entry } from './house'
import { Canvas } from './Canvas'
import { Classes } from './Classes'
import { place } from './placement'
import { RoomPicker } from './RoomTools'
import { deleteRoom, initialBox, type RoomAction } from './rooms'
import { Add } from './Add'
import { Properties } from './Properties'
import { find, items, title, patchGeometry, move, takeoff, sizes } from './edit'
import { List, TriangleAlert, Pencil } from 'lucide-react'
import './editor.css'
import { History } from './History'

function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

function Workbench() {
  const [proposal, propose] = useState<Proposal>({ summary: 'Bathroom layout' })
  function review(source?: string, summary = 'Bathroom layout') {
    propose({ source, summary })
    show('Review proposal')
  }
  const [design, setDesign] = useState<Design>()
  const [library, setLibrary] = useState<Entry[]>([])
  const [dialog, setDialog] = useState('')
  const [tab, setTab] = useState('Properties')
  const [selected, select] = useState('W1')
  const [stale, setStale] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [summary, setSummary] = useState('')
  const text = useRef<HTMLTextAreaElement>(null)
  const [serviceStart, requestService] = useState<string>()
  const [view, setView] = useState('Plan')
  const [projection, preview] = useState<Design['model']>()
  const [editing, setEditing] = useState(false)
  const [start, setStart] = useState('')
  const [wallTool, setWallTool] = useState(false)
  const [roomAction, roomTool] = useState<RoomAction>()
  function startRoom(action: RoomAction) {
    setDialog('')
    setView('Plan')
    roomTool(action)
  }
  const [collapsed, collapse] = useState(false)
  const pending = !!design && draft !== design.working
  const [original, showOriginal] = useState(false)
  const draftPreview = useDraftPreview(design, draft, pending && tab === 'DSL' && !stale)
  const drawing = (!original && draftPreview?.model) || projection
  async function run(action: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setBusy(false)
    }
  }
  function receive(d: Design, reopen = false) {
    roomTool(undefined)
    setWallTool(false)
    preview(undefined)
    setDesign(d)
    showOriginal(false)
    setEditing(false)
    setDialog('')
    setName('')
    setSummary('')
    localStorage.setItem('lastHouse', d.id)
    const stored = reopen ? sessionStorage.getItem('draft:' + d.id) : null
    const saved = stored ? JSON.parse(stored) : null
    setStale(!!saved && saved.base !== d.base && saved.text !== d.working)
    setDraft(saved?.text ?? d.working)
    if (reopen) {
      requestService(undefined)
      select('W1')
      setView('Plan')
      collapse(false)
      setTab(saved !== null ? 'DSL' : 'Properties')
    }
  }
  async function open(id: string) {
    receive(await api<Design>('/' + id), true)
  }
  useEffect(() => {
    run(async () => {
      const entries = await api<Entry[]>()
      const last =
        entries.find((h) => h.id === localStorage.getItem('lastHouse')) ??
        entries.find((h) => h.name === 'Drift / 01') ??
        entries[0]
      if (last) await open(last.id)
      else setDialog('Library')
    })
  }, [])
  function show(value: string) {
    setWallTool(false)
    setError('')
    roomTool(undefined)
    setDialog(value)
  }
  function add(kind: string, room = '') {
    if (!design || !item || locked) return
    const placed = place(design, kind, item, room)
    if (!placed) {
      const suggestion =
        kind === 'Wall'
          ? 'Draw a shorter wall with the Wall tool.'
          : room
            ? 'Choose House or another room, or move an item first.'
            : 'Move an item or choose a smaller size.'
      setError('No clear space found for ' + kind + '. ' + suggestion)
      return
    }
    if (view === 'Systems') setView('Plan')
    apply(placed.source, placed.id)
  }
  function canvasAction(action: string) {
    if (action === 'Draw wall') {
      setView('Plan')
      setDialog('')
      setWallTool(true)
      return
    }
    if (action === 'Window' || action === 'Door')
      add(action, item?.kind === 'room' ? item.id : String(item?.fields.room ?? ''))
    else show(action)
  }
  function edit(value: string) {
    if (!design) return
    setError('')
    showOriginal(false)
    setDraft(value)
    if (value === design.working) {
      sessionStorage.removeItem('draft:' + design.id)
      setStale(false)
    } else
      sessionStorage.setItem(
        'draft:' + design.id,
        JSON.stringify({ base: stale ? null : design.base, text: value }),
      )
  }
  function mutate(action: string, extra: object = {}, id?: string) {
    if (!design) return
    run(async () => {
      const updated = await api<Design>('/' + design.id, { action, base: design.base, ...extra })
      sessionStorage.removeItem('draft:' + design.id)
      receive(updated, action === 'copy')
      if (id) pick(id, true)
    })
  }
  function apply(source: string, id?: string) {
    if (pending || busy || (editing && (id || tab !== 'Properties'))) return
    mutate('apply', { source }, id)
  }
  function classes(id = '') {
    setStart(id)
    show('Fixture classes')
  }
  function switchTo(v: string) {
    if (editing) {
      setError('Apply or discard pending edits first.')
      return
    }
    if (v === 'Systems') {
      requestService(undefined)
      collapse(false)
      setTab('Properties')
    }
    roomTool(undefined)
    if (v === 'Compare') {
      if (!locked) show('History')
      else setError('Finish your pending changes before comparing.')
    } else {
      setView(v)
      const link = design?.model.systems.links.find((l) => l.id === selected.split('#')[0])
      if (v !== 'Systems' && link) pick(link.source)
    }
  }
  function pick(id: string, force = false) {
    if (editing && !force && id !== selected) {
      setError('Apply or discard Properties changes before selecting another item.')
      setTab('Properties')
      return
    }
    setError('')
    collapse(false)
    setDialog('')
    roomTool(undefined)
    select(id)
    setTab('Properties')
  }
  function libraryOpen() {
    run(async () => {
      setLibrary(await api<Entry[]>())
      show('Library')
    })
  }
  function importFile(file?: File) {
    if (!file) return
    run(async () => {
      const bundle = JSON.parse(await file.text())
      receive(await api<Design>('', { name: bundle?.name, bundle }), true)
    })
  }
  const model = design?.model
  const derived =
    model && selected.startsWith('@') ? automatic(model).find((o) => o.id === selected) : undefined
  const item = derived ?? model?.objects.find((o) => o.id === selected) ?? model?.objects[0]
  const locked = pending || busy || editing || !!roomAction
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        dialog ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      )
        return
      if (view === 'Systems') return
      if (e.key === 'Escape') {
        setWallTool(false)
        roomTool(undefined)
        setError('')
      }
      if (!design || !item || locked || (e.target instanceof HTMLButtonElement && e.key === ' '))
        return
      if (
        item.kind === 'room' &&
        !wallTool &&
        tab === 'Properties' &&
        !collapsed &&
        !e.repeat &&
        ['Backspace', 'Delete'].includes(e.key)
      ) {
        e.preventDefault()
        apply(deleteRoom(design, item), model!.objects[0].id)
        return
      }
      const step = e.shiftKey ? 100 : 10
      const delta: Record<string, number[]> = {
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
      }
      if (Object.hasOwn(delta, e.key)) {
        const [x, y] = delta[e.key],
          change = move(design.model, item, x, y)
        if (item.line && Object.keys(change).length) {
          e.preventDefault()
          apply(patchGeometry(design, item, change))
        }
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })
  const panel = (t: string) => {
    setTab(t)
    collapse(false)
  }
  const paths = model?.objects.filter((t) => t.kind === 'mark' && t.fields.route) ?? []
  const checks = (model?.gaps.length ?? 0) + 2
  const alert = error && (
    <p role="alert">{model && tab !== 'DSL' ? checkText(model, error) : error}</p>
  )
  return (
    <main>
      <header>
        <strong>
          <House />
          Houseform
        </strong>
        <i />
        <button
          aria-label="Library"
          title="Library"
          disabled={editing || busy}
          onClick={libraryOpen}
        >
          <LayoutGrid />
        </button>
        <b title={design?.name}>{design?.name}</b>
        <small>
          <Pencil />
          {busy
            ? 'Working…'
            : pending
              ? 'Text draft'
              : design?.dirty
                ? 'Unsaved edits'
                : 'Saved locally'}
        </small>
        <div id="viewTabs" />
        <button
          aria-label="Browse"
          title="Browse"
          disabled={editing}
          onClick={() => show('Browse')}
        >
          <List />
        </button>
        <button aria-label="Classes" title="Classes" disabled={locked} onClick={() => classes()}>
          <Box />
        </button>
        <button aria-label="DSL" title="DSL" onClick={() => panel('DSL')}>
          <CodeXml />
        </button>
        <button className="checks" onClick={() => panel('Review')}>
          <TriangleAlert />
          {checks} checks
        </button>
        <button
          title="History"
          aria-label="History"
          disabled={!design || locked}
          onClick={() => show('History')}
        >
          <Clock />
        </button>
        <div className="group">
          <button
            aria-label="Undo"
            title="Undo"
            disabled={!design?.undo || locked}
            onClick={() => mutate('undo')}
          >
            <Undo />
          </button>
          <button
            aria-label="Redo"
            title="Redo"
            disabled={!design?.redo || locked}
            onClick={() => mutate('redo')}
          >
            <Redo />
          </button>
        </div>
        <button
          aria-label="Export"
          title="Export"
          className="light"
          disabled={!design || locked}
          onClick={() => show('Export')}
        >
          <Download />
        </button>
        <button
          className="primary"
          disabled={!design?.dirty || locked}
          onClick={() => show('Save revision')}
        >
          Save
        </button>
      </header>
      {!dialog && alert}
      {design && model && item && (
        <>
          <div className="workspace">
            {view === 'Systems' ? (
              <SystemsWorkspace
                key={design.id}
                start={serviceStart}
                design={drawing ? { ...design, model: drawing } : design}
                selected={selected}
                pick={pick}
                apply={(source, id) => {
                  if (!pending && !busy) mutate('apply', { source }, id)
                }}
                review={review}
                switchTo={switchTo}
                panel={panel}
                tab={tab}
                disabled={pending || busy}
                dirty={setEditing}
              />
            ) : (
              <Canvas
                key={design.id}
                design={drawing ? { ...design, model: drawing } : design}
                o={drawing?.objects.find((t) => t.id === item.id) ?? item}
                selected={item.id}
                view={view}
                switchTo={switchTo}
                pick={pick}
                apply={apply}
                wallTool={wallTool}
                setWallTool={setWallTool}
                roomAction={roomAction}
                roomTool={roomTool}
                busy={busy}
                show={canvasAction}
                locked={locked}
              />
            )}
            {view !== 'Systems' && collapsed && (
              <button onClick={() => collapse(false)}>Properties</button>
            )}
            {(view !== 'Systems' || tab !== 'Properties') && (
              <aside hidden={collapsed} className={tab === 'DSL' ? 'coding' : ''}>
                <nav>
                  {['Properties', 'DSL', 'Review'].map((t) => (
                    <button key={t} aria-pressed={tab === t} onClick={() => panel(t)}>
                      {t === 'DSL' && <CodeXml />}
                      {t}
                    </button>
                  ))}
                </nav>
                {editing && tab !== 'Properties' && (
                  <button className="notice" onClick={() => panel('Properties')}>
                    Pending edits · Return to Properties
                  </button>
                )}
                {pending && tab !== 'DSL' && (
                  <button className="notice" onClick={() => setTab('DSL')}>
                    Text draft pending · Return to DSL
                  </button>
                )}
                <section hidden={tab !== 'Properties'} className="inspector">
                  <div className="row">
                    {derived ? (
                      <h2>{title(item)}</h2>
                    ) : (
                      <ObjectHeading
                        key={item.id + ':' + design.base}
                        design={design}
                        item={item}
                        apply={apply}
                        disabled={locked}
                      />
                    )}
                    <button aria-label="Collapse Properties" onClick={() => collapse(true)}>
                      <X />
                    </button>
                  </div>
                  <select
                    aria-label="Selected object"
                    value={item.id}
                    onChange={(e) => pick(e.target.value)}
                  >
                    {derived && <option value={derived.id}>{title(derived)}</option>}
                    {model.objects.map((t) => (
                      <option key={t.id} value={t.id}>
                        {objectName(model, t.id)}
                      </option>
                    ))}
                  </select>
                  {model.systems.links
                    .filter((l) => l.source === item.id || l.target === item.id)
                    .map((l) => (
                      <button
                        key={l.id}
                        className="light"
                        disabled={locked}
                        onClick={() => {
                          requestService(l.service)
                          setView('Systems')
                          pick(l.id)
                        }}
                      >
                        {objectName(model, l.id)}
                      </button>
                    ))}
                  {item.kind === 'room' && String(item.fields.use).startsWith('bath') && (
                    <button className="light" disabled={locked} onClick={() => review()}>
                      Propose bathroom
                    </button>
                  )}
                  <fieldset disabled={pending || busy || !!roomAction}>
                    {item.kind === 'mark' ? (
                      <MarkProperties
                        key={design.id + ':' + design.base + ':' + item.id}
                        design={design}
                        o={item}
                        apply={apply}
                        lock={setEditing}
                        preview={preview}
                      />
                    ) : (
                      <Properties
                        key={design.id + ':' + design.base + ':' + item.id}
                        design={design}
                        o={item}
                        pick={pick}
                        apply={apply}
                        editClass={() => classes(String(item.fields.part))}
                        disabled={locked}
                        enclose={(boundaryOnly = false) =>
                          startRoom({
                            room: item.id,
                            box: initialBox(model, item),
                            boundaryOnly,
                          })
                        }
                        add={add}
                        lock={setEditing}
                      />
                    )}
                  </fieldset>
                  {!derived && <Advanced id={item.id} />}
                  <button
                    className="primary"
                    disabled={pending || !item.line}
                    onClick={() => {
                      setTab('DSL')
                      requestAnimationFrame(() => {
                        const lines = design.working.split('\n')
                        const start = lines.slice(0, item.line - 1).join('\n').length + 1
                        text.current?.focus()
                        text.current?.setSelectionRange(start, start + lines[item.line - 1].length)
                      })
                    }}
                  >
                    <CodeXml />
                    Edit in DSL
                  </button>
                  <h3>Document</h3>
                  <small>
                    {model.header.catalog} · {model.header.template}
                  </small>
                  <small>
                    {model.header.datum ?? 'SW finished floor'} · {model.header.units ?? 'mm'}
                  </small>
                </section>
                {tab === 'DSL' && (
                  <>
                    <div className="row">
                      <h2>Design text</h2>
                      <small>
                        {pending
                          ? stale || draftPreview?.error
                            ? 'Current design'
                            : draftPreview?.model
                              ? original
                                ? 'Current design'
                                : 'Preview · Not applied'
                              : 'Checking draft…'
                          : 'In sync'}
                      </small>
                    </div>
                    {stale && (
                      <div className="notice">
                        This draft started on an older revision. Review the newer plan before
                        applying.
                        <button
                          onClick={() => {
                            setStale(false)
                            sessionStorage.setItem(
                              'draft:' + design.id,
                              JSON.stringify({ base: design.base, text: draft }),
                            )
                          }}
                        >
                          Use draft over current plan
                        </button>
                      </div>
                    )}
                    <textarea
                      ref={text}
                      aria-label="Design text"
                      spellCheck={false}
                      value={draft}
                      disabled={busy || editing || !!roomAction}
                      onChange={(e) => edit(e.target.value)}
                    />
                    {draftPreview?.error && (
                      <div className="notice" role="alert">
                        {draftPreview.error}
                      </div>
                    )}
                    {draftPreview?.model && (
                      <section className="draftChanges">
                        <div className="row">
                          <b>Proposed changes</b>
                          <button
                            type="button"
                            className="light"
                            onClick={() => showOriginal(!original)}
                          >
                            {original ? 'Show preview' : 'Show current design'}
                          </button>
                        </div>
                        <ul>
                          {draftPreview.summary?.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </section>
                    )}
                    <div className="row">
                      <button disabled={!pending || busy} onClick={() => edit(design.working)}>
                        Discard
                      </button>
                      <button
                        className="primary"
                        disabled={!draftPreview?.model || busy || stale || editing}
                        onClick={() => mutate('apply', { source: draft })}
                      >
                        <Check />
                        Apply draft
                      </button>
                    </div>
                  </>
                )}
                {tab === 'Review' && (
                  <>
                    {paths.length > 0 && (
                      <>
                        <h2>Life safety · Draft</h2>
                        <small>
                          Sketch distances to the exit. Recheck paths after layout edits.
                        </small>
                        {paths.map((t) => (
                          <button key={t.id} className="pathKey" onClick={() => pick(t.id)}>
                            <span className={String(t.fields.route)} />
                            {t.fields.route === 'evacuation' ? 'Outdoor route' : title(t)}{' '}
                            <b>{routeLength(model, t)}</b>
                          </button>
                        ))}
                        <h3>Nominal openings</h3>
                        {items(model, 'door').map((t) => (
                          <button key={t.id} className="light" onClick={() => pick(t.id)}>
                            {objectName(model, t.id)} · {Number(t.fields.width) / 1000} mm
                          </button>
                        ))}
                      </>
                    )}
                    <button disabled={locked} className="primary" onClick={() => review()}>
                      Propose bathroom
                    </button>
                    <h2>Design basis</h2>
                    <p className="notice">{model.assumption}</p>
                    {model.gaps.map((g) => (
                      <p className="notice" key={g}>
                        {checkText(model, g)}
                      </p>
                    ))}
                    {model.objects
                      .filter((o) => o.kind === 'assumption')
                      .map((o) => (
                        <p key={o.id}>{String(o.fields.text)}</p>
                      ))}
                    <p>Draft only. Site, structural design and regulatory checks require review.</p>
                  </>
                )}
              </aside>
            )}
          </div>
          <footer>
            <MapPin /> Monterey County, CA <i />
            40 ft high cube
            <i />
            Draft · Assumed dimensions
            <span className="space" />
            <small>Revision {design.head}</small>
            <Box /> Local workspace
          </footer>
        </>
      )}
      {dialog && (
        <Dialog title={dialog} close={() => show('')}>
          {alert}
          {dialog === 'Fixture classes' && design && (
            <Classes
              design={design}
              start={start}
              cancel={() => show('')}
              apply={(source) => mutate('catalog', { source })}
            />
          )}
          {dialog === 'Review proposal' && design && (
            <ProposalReview
              design={design}
              proposal={proposal}
              busy={busy}
              approve={(source, summary) => mutate('approve', { source, summary })}
            />
          )}
          {dialog === 'Room' && <RoomPicker choose={startRoom} />}
          {['Add item', 'Wall', 'Roof'].includes(dialog) && design && item && (
            <Add
              add={add}
              design={design}
              o={item}
              mode={dialog}
              show={canvasAction}
              apply={apply}
              pick={pick}
            />
          )}
          {dialog === 'Browse' && model && (
            <>
              <h3>Rooms</h3>
              {items(model, 'room').map((r) => (
                <details key={r.id}>
                  <summary>{objectName(model, r.id)}</summary>
                  {[r, ...model.objects.filter((t) => roomOf(model, t) === r.id)].map((t) => (
                    <button key={t.id} onClick={() => pick(t.id)}>
                      {objectName(model, t.id)}
                    </button>
                  ))}
                </details>
              ))}
              <h3>Systems</h3>
              {model.systems.names.map((n) => (
                <details key={n}>
                  <summary>{n === 'Plumbing' ? 'Plumbing · Water supply' : n}</summary>
                  {[
                    ...new Set(
                      Object.keys(model.systems.rules)
                        .filter((s) => model.systems.rules[s].system === n)
                        .flatMap((s) => endpoints(model, s)),
                    ),
                  ].map((o) => (
                    <button
                      key={o.id}
                      onClick={() => {
                        requestService(
                          Object.keys(model.systems.rules).find(
                            (s) =>
                              model.systems.rules[s].system === n &&
                              endpoints(model, s).includes(o),
                          ),
                        )
                        setView('Systems')
                        pick(o.id)
                      }}
                    >
                      {objectName(model, o.id)}
                    </button>
                  ))}
                </details>
              ))}
              <details>
                <summary>Item schedule</summary>
                {model.objects
                  .filter((t) => !['mark', 'view', 'axis'].includes(t.kind))
                  .map((t) => (
                    <button key={t.id} onClick={() => pick(t.id)}>
                      {objectName(model, t.id)}
                      {t.kind === 'member' && <small>{sizes(t)}</small>}
                      {t.materials && (
                        <small>
                          {sizes(t)} ·{' '}
                          {Object.values(t.materials)
                            .map((id) => model.materials[id])
                            .join(', ')}
                        </small>
                      )}
                      {['window', 'door'].includes(t.kind) && (
                        <small>
                          {format(t.fields.width)} × {format(t.fields.height)} ·{' '}
                          {String(t.fields.wall)} + {format(t.fields.offset)}
                        </small>
                      )}
                    </button>
                  ))}
              </details>
              <details>
                <summary>Material takeoff</summary>
                {Object.entries(model.systems.lengths).map(([s, n]) => (
                  <p key={s}>
                    {s} · {Math.round(n)} mm routed
                  </p>
                ))}
                {takeoff(model).map(([k, n]) => (
                  <p key={k}>
                    {n} × {k}
                  </p>
                ))}
              </details>
            </>
          )}
          {dialog === 'Library' && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  run(async () => receive(await api<Design>('', { name }), true))
                }}
              >
                <input
                  aria-label="Design name"
                  placeholder="Name the empty container"
                  value={name}
                  maxLength={150}
                  onChange={(e) => setName(e.target.value)}
                />
                <button disabled={!name.trim() || busy} className="primary">
                  <Plus />
                  New design
                </button>
              </form>
              <details>
                <summary>Construction examples</summary>
                <p>Each example opens as an editable copy. Dimensions are illustrative.</p>
                {model?.systems.available.map((name, i) => (
                  <button
                    key={name}
                    className="library"
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const sample = await api<Design>('', {
                          name: name + ' study',
                          example: name,
                        })
                        receive(sample, true)
                        select(i === 0 ? 'Sink1' : sample.model.systems.links[0].source)
                        setView('Systems')
                      })
                    }
                  >
                    {name} study<small>{hints[i]}</small>
                  </button>
                ))}
                {[
                  ['egress', 'Egress & evacuation plan', 'Trace exit paths in Review', ''],
                  [
                    'bearings',
                    'Posts and beam',
                    'Layers → Dimensions shows the beam span',
                    'Header',
                  ],
                  [
                    'overhead',
                    'Overhead and openings',
                    'Raise the cut to 2100 mm to reveal the soffit',
                    'Plan',
                  ],
                  [
                    'references',
                    'Sections and elevations',
                    'Follow A–A′ east and E1 north',
                    'LivingCut',
                  ],
                  [
                    'alignment',
                    'Grid alignment check',
                    'Snap the right post to 2 / B, then hide the grid',
                    'MovePost',
                  ],
                ].map(([example, name, hint, focus], step) => (
                  <button
                    key={example}
                    className="library"
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        receive(
                          await api<Design>('', {
                            name: example === 'egress' ? 'Egress study' : name,
                            example,
                          }),
                          true,
                        )
                        if (focus) select(focus)
                        else setTab('Review')
                      })
                    }
                  >
                    {step > 0 && step + ' · '}
                    {name}
                    <small>{hint}</small>
                  </button>
                ))}
              </details>
              <h3>Local designs</h3>
              {library.map((h) => (
                <button
                  key={h.id}
                  className="library"
                  disabled={busy}
                  onClick={() => run(() => open(h.id))}
                >
                  {h.name}
                  <small>Rev {h.head}</small>
                </button>
              ))}
              <div className="row">
                <button
                  className="light"
                  disabled={!design || locked}
                  onClick={() => mutate('copy')}
                >
                  <Copy />
                  Copy current design
                </button>
                <label className="file">
                  <Upload />
                  Import bundle
                  <input
                    type="file"
                    accept=".json"
                    aria-label="Import bundle"
                    disabled={busy}
                    onChange={(e) => {
                      importFile(e.target.files?.[0])
                      e.target.value = ''
                    }}
                  />
                </label>
              </div>
            </>
          )}
          {dialog === 'Save revision' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                mutate('save', { summary })
              }}
            >
              <input
                aria-label="Decision summary"
                autoFocus
                placeholder="What changed and why?"
                maxLength={500}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
              <button className="primary" disabled={!summary.trim() || busy}>
                Commit changes
              </button>
            </form>
          )}
          {dialog === 'History' && design && (
            <History design={design} restore={(number) => mutate('restore', { number })} />
          )}
          {dialog === 'Export' && design && (
            <>
              <p>
                Export revision {design.head}. Import the bundle through Library to reopen it with
                the same resources.
              </p>
              {design.dirty && (
                <p className="notice">Working edits are excluded. Save first to include them.</p>
              )}
              <div className="row">
                {['Bundle', 'DSL', 'Catalog'].map((label) => (
                  <button
                    className="light"
                    key={label}
                    onClick={() =>
                      run(async () => {
                        const bundle = await api<{
                          source: string
                          resources: Record<string, string>
                        }>('/' + design.id + '/revisions/' + design.head + '/export')
                        download(
                          design.name +
                            (label === 'DSL'
                              ? '.home'
                              : label === 'Catalog'
                                ? '.catalog'
                                : '.house.json'),
                          label === 'DSL'
                            ? bundle.source
                            : label === 'Catalog'
                              ? Object.values(bundle.resources).find((s) =>
                                  s.trimStart().startsWith('catalog '),
                                )!
                              : JSON.stringify(bundle, null, 2),
                        )
                      })
                    }
                  >
                    <Download />
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </Dialog>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Workbench />)

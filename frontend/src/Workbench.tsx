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
  Save,
  Undo,
  Upload,
  X,
} from 'lucide-react'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/jetbrains-mono'
import './workbench.css'
import { api, format, type Design, type Entry } from './house'
import { Plan } from './Plan'
import { History } from './History'

function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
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
  const pending = !!design && draft !== design.working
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
    setDesign(d)
    setDialog('')
    setName('')
    setSummary('')
    localStorage.setItem('lastHouse', d.id)
    const stored = reopen ? sessionStorage.getItem('draft:' + d.id) : null
    const saved = stored ? JSON.parse(stored) : null
    setStale(!!saved && saved.base !== d.base && saved.text !== d.working)
    setDraft(saved?.text ?? d.working)
    if (reopen) {
      select('W1')
      setTab(saved !== null ? 'DSL' : 'Properties')
    }
  }
  async function open(id: string) {
    receive(await api<Design>('/' + id), true)
  }
  useEffect(() => {
    run(async () => {
      const entries = await api<Entry[]>()
      const last = entries.find((h) => h.id === localStorage.getItem('lastHouse')) ?? entries[0]
      if (last) await open(last.id)
      else setDialog('Library')
    })
  }, [])
  function show(value: string) {
    setError('')
    setDialog(value)
  }
  function edit(value: string) {
    if (!design) return
    setError('')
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
  function mutate(action: string, extra: object = {}) {
    if (!design) return
    run(async () => {
      const updated = await api<Design>('/' + design.id, { action, base: design.base, ...extra })
      sessionStorage.removeItem('draft:' + design.id)
      receive(updated, action === 'copy')
    })
  }
  function pick(id: string) {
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
  const item = model?.objects.find((o) => o.id === selected) ?? model?.objects[0]
  const locked = pending || busy
  const alert = error && <p role="alert">{error}</p>
  return (
    <main>
      <header>
        <strong>
          <House />
          Houseform
        </strong>
        <i />
        <button onClick={libraryOpen}>
          <LayoutGrid />
          Library
        </button>
        <b>{design?.name}</b>
        <small>
          {busy
            ? 'Working…'
            : pending
              ? 'Text draft'
              : design?.dirty
                ? 'Unsaved edits'
                : 'Saved locally'}
        </small>
        <span className="space" />
        <button onClick={() => setTab('DSL')}>
          <CodeXml />
          DSL
        </button>
        <button disabled={!design || locked} onClick={() => show('History')}>
          <Clock />
          History
        </button>
        <div className="group">
          <button disabled={!design?.undo || locked} onClick={() => mutate('undo')}>
            <Undo />
            Undo
          </button>
          <button disabled={!design?.redo || locked} onClick={() => mutate('redo')}>
            <Redo />
            Redo
          </button>
        </div>
        <button className="light" disabled={!design || locked} onClick={() => show('Export')}>
          <Download />
          Export
        </button>
        <button
          className="primary"
          disabled={!design?.dirty || locked}
          onClick={() => show('Save revision')}
        >
          <Save />
          Save
        </button>
      </header>
      {!dialog && alert}
      {design && model && item && (
        <>
          <div className="workspace">
            <section className="paper">
              <div className="row">
                <b className="tag">Floor plan</b>
                <button className="light" disabled={locked} onClick={() => show('History')}>
                  <Copy />
                  Compare
                </button>
                <span className="space" />
                <small>
                  Revision {design.head}
                  {design.dirty ? ' + working edits' : ''}
                </small>
              </div>
              <Plan model={model} active={item.id} pick={pick} />
              <div className="row rooms">
                {model.objects
                  .filter((o) => o.kind === 'room')
                  .map((o) => (
                    <button key={o.id} onClick={() => pick(o.id)}>
                      {String(o.fields.label ?? o.id)}
                    </button>
                  ))}
                <span className="space" />
                <button onClick={() => setTab('DSL')}>
                  <CodeXml />
                  Edit design text
                </button>
              </div>
            </section>
            <aside className={tab === 'DSL' ? 'coding' : ''}>
              <nav>
                {['Properties', 'DSL', 'Review'].map((t) => (
                  <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
                    {t === 'DSL' && <CodeXml />}
                    {t}
                  </button>
                ))}
              </nav>
              {pending && tab !== 'DSL' && (
                <button className="notice" onClick={() => setTab('DSL')}>
                  Text draft pending · Return to DSL
                </button>
              )}
              {tab === 'Properties' && (
                <>
                  <h2>{String(item.fields.part ?? item.kind)}</h2>
                  <select
                    aria-label="Selected object"
                    value={item.id}
                    onChange={(e) => pick(e.target.value)}
                  >
                    {model.objects.map((o) => (
                      <option value={o.id} key={o.id}>
                        {o.id} · {o.kind}
                      </option>
                    ))}
                  </select>
                  <h3>Saved properties</h3>
                  {Object.entries(item.fields).map(([key, val]) => (
                    <div key={key} className="property">
                      <small>{key}</small>
                      <code>{format(val)}</code>
                    </div>
                  ))}
                  {Object.entries(item.materials ?? {}).map(([role, id]) => (
                    <div className="property" key={role}>
                      <small>{role}</small>
                      {model.materials[id]}
                    </div>
                  ))}
                  <button
                    className="primary"
                    disabled={pending}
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
                </>
              )}
              {tab === 'DSL' && (
                <>
                  <div className="row">
                    <h2>Design text</h2>
                    <small>{pending ? 'Draft · Plan unchanged' : 'In sync'}</small>
                  </div>
                  {stale && (
                    <div className="notice">
                      This draft started on an older revision. Review the newer plan before applying.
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
                    disabled={busy}
                    onChange={(e) => edit(e.target.value)}
                  />
                  <div className="row">
                    <button disabled={!pending || busy} onClick={() => edit(design.working)}>
                      Discard
                    </button>
                    <button
                      className="primary"
                      disabled={!pending || busy || stale}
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
                  <h2>Design basis</h2>
                  <p className="notice">{model.assumption}</p>
                  {model.gaps.map((g) => (
                    <p className="notice" key={g}>
                      {g}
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
          </div>
          <footer>
            <MapPin /> Monterey County, CA <i />
            40 ft high cube
            <i />
            Draft · Assumed dimensions
            <span className="space" />
            <Box /> Local workspace
          </footer>
        </>
      )}
      {dialog && (
        <Dialog title={dialog} close={() => show('')}>
          {alert}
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
              <h3>Local designs</h3>
              {library.map((h) => (
                <button
                  key={h.id}
                  className="library"
                  disabled={busy}
                  onClick={() => run(() => open(h.id))}
                >
                  {h.name}
                  <small>
                    Rev {h.head} · {h.id.slice(0, 6)}
                  </small>
                </button>
              ))}
              <div className="row">
                <button className="light" disabled={!design || locked} onClick={() => mutate('copy')}>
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
                Export revision {design.head}. Import the bundle through Library to reopen it with the
                same resources.
              </p>
              {design.dirty && (
                <p className="notice">Working edits are excluded. Save first to include them.</p>
              )}
              <div className="row">
                {['Bundle', 'DSL'].map((label) => (
                  <button
                    className="light"
                    key={label}
                    onClick={() =>
                      run(async () => {
                        const bundle = await api<{ source: string }>(
                          '/' + design.id + '/revisions/' + design.head + '/export',
                        )
                        download(
                          design.name + (label === 'DSL' ? '.home' : '.house.json'),
                          label === 'DSL' ? bundle.source : JSON.stringify(bundle, null, 2),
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

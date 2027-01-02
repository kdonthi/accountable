import { ViewTabs } from './ViewTabs'
import { ObjectHeading } from './ObjectHeading'
import { objectName, checkText, roomOf } from './names'
import { Advanced } from './Advanced'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  ChevronUp,
  Droplet,
  Thermometer,
  ArrowDownToLine,
  ArrowUpFromLine,
  Plug,
  Lightbulb,
  Droplets,
  Zap,
  Fan,
  Wifi,
  ShieldAlert,
  Flame,
  MapPinned,
  Sun,
  Eye,
  EyeOff,
  Plus,
} from 'lucide-react'
import { ComponentIcon } from './ComponentIcon'
import { LayerMenu } from './Canvas'
import { append, find, fresh, patch, point, type XY } from './edit'
import type { Design, Entity } from './house'
import {
  choices,
  blankLink,
  enable,
  endpoints,
  linkSource,
  palette,
  parts,
  points,
  type Link,
} from './network'
import { NetworkDrawing } from './NetworkDrawing'
import { Relationship } from './Relationship'
import { place } from './placement'
import './systems.css'

const serviceIcons: Record<string, typeof Droplet> = {
  'Cold water': Droplet,
  'Hot water': Thermometer,
  Waste: ArrowDownToLine,
  Vent: ArrowUpFromLine,
  Power: Plug,
  'Lighting control': Lightbulb,
}
const icons = [Droplets, Zap, Fan, Wifi, ShieldAlert, Flame, MapPinned, Sun]
const separate = (system: string) => ['Energy', 'Site utilities'].includes(system)

type Props = {
  design: Design
  selected: string
  pick: (id: string) => void
  apply: (source: string, id?: string) => void
  review: (source: string, summary: string) => void
  switchTo: (v: string) => void
  panel: (v: string) => void
  tab: string
  disabled: boolean
  dirty: (b: boolean) => void
  start?: string
}
export function SystemsWorkspace({
  design: d,
  selected,
  pick,
  apply,
  review,
  switchTo,
  panel,
  tab,
  disabled,
  dirty,
  start,
}: Props) {
  const m = d.model,
    { rules, names, links, available, lengths } = m.systems
  const services = (name: string) => Object.keys(rules).filter((k) => rules[k].system === name)
  const [current, set] = useState(
    () =>
      start ||
      links.find((l) => l.id === selected)?.service ||
      names.flatMap(services).find((s) => endpoints(m, s).some((o) => o.id === selected)) ||
      '',
  )
  const service = names.includes(rules[current]?.system) ? current : services(names[0])[0]
  const rule = rules[service],
    system = rule?.system
  const [gallery, show] = useState(false),
    [layers, see] = useState<string[]>([]),
    [hide, hideActive] = useState(false)
  const [spec, update] = useState<Record<string, string>>()
  const [draft, edit] = useState<Link>(),
    [tool, placing] = useState(''),
    [drawing, draw] = useState(false)
  const [notice, say] = useState('')
  const [key, anchor] = selected.split('#')
  useEffect(() => {
    if (start) set(start)
  }, [start])
  const existing = links.find((x) => x.id === key && x.service === service)
  const link = draft ?? existing
  const nodes = service ? endpoints(m, service) : []
  const item = nodes.find((o) => o.id === selected)
  const canSee = names.filter((n) => n === system || (!separate(system) && !separate(n)))
  const overlay = layers.filter((n) => canSee.includes(n) && n !== system)
  const visible = [...overlay.flatMap(services), ...(hide || !rule ? [] : [service])]
  const scope = links.filter((l) => l.service === service)
  function cancel() {
    update(undefined)
    edit(undefined)
    dirty(false)
    placing('')
    draw(false)
    say('')
  }
  useEffect(() => {
    cancel()
  }, [d.base])
  function guard() {
    if (draft || spec) {
      say('Save or cancel pending edits before switching.')
      return false
    }
    return !disabled
  }
  function choose(s: string, id?: string) {
    if (!guard()) return
    cancel()
    show(false)
    hideActive(false)
    set(s)
    const list = endpoints(m, s)
    pick(id ?? list.find((o) => o.id === selected)?.id ?? list[0]?.id ?? m.objects[0].id)
  }
  function add(n: string) {
    show(false)
    if (names.includes(n)) return choose(services(n)[0])
    cancel()
    set(services(n)[0])
    hideActive(false)
    apply(enable(d.working, m, [...names, n]), m.objects[0].id)
  }
  function change(l: Link) {
    edit(l)
    dirty(true)
    hideActive(false)
    say('')
  }
  const availablePairs = useMemo(() => (service ? choices(m, service) : []), [m, service])
  function connectionHint(s: string, focus?: Entity) {
    const items = endpoints(m, s)
    const { pairs, unique } = rules[s]
    if (!items.length) {
      const [source, targets] = Object.entries(pairs)[0]
      const example =
        source === targets[0] ? 'two ' + source + ' devices' : source + ' and ' + targets[0]
      return `Add two components for ${s} first. Try ${example} from the toolbar below.`
    }
    if (!focus && items.length === 1) focus = items[0]
    if (!focus)
      return `No new connections are available for ${s}. Add another component or select an existing line to edit it.`
    const part = String(focus.fields.part)
    const upstream = Object.keys(pairs).find((k) => pairs[k].includes(part))
    const downstream = pairs[part]?.[0]
    const canBranch = unique === 'target' ? downstream : upstream
    if (
      unique &&
      !canBranch &&
      links.some((edge) => edge.service === s && edge[unique] === focus.id)
    ) {
      return `${objectName(m, focus.id)} already has a connection for ${s}. Select its line to edit it.`
    }
    return `For ${s}, add another component to connect to ${objectName(m, focus.id)}. Try ${canBranch ?? downstream ?? upstream}.`
  }
  function newRelationship(focus?: Entity) {
    const available = focus
      ? availablePairs.some((p) => p.source === focus.id || p.target === focus.id)
      : availablePairs.length > 0
    const hint = available ? undefined : connectionHint(service, focus)
    const id = focus ? 'componentHint' : 'serviceHint'
    return (
      <div
        className="relationshipAction"
        tabIndex={hint ? 0 : undefined}
        aria-describedby={hint ? id : undefined}
      >
        <button
          className="accent"
          disabled={!available || !!draft || !!spec || disabled}
          aria-describedby={hint ? id : undefined}
          onClick={() => create(service, focus)}
        >
          <Plus /> New relationship
        </button>
        {hint && (
          <span id={id} role="tooltip">
            {hint}
          </span>
        )}
      </div>
    )
  }
  function create(s: string, focus?: Entity) {
    if (!guard()) return
    const l = blankLink(m, s, focus?.id ?? selected)
    if (!l || (focus && l.source !== focus.id && l.target !== focus.id)) {
      say(connectionHint(s, focus))
      return
    }
    choose(s, l.source)
    change(l)
  }
  function save(remove = false) {
    if (!link) return
    apply(
      linkSource(d, link, remove),
      remove
        ? link.source
        : link.field.startsWith('cold.')
          ? 'Legacy_' + link.id.replace('>', '_')
          : link.id,
    )
  }
  function select(id: string) {
    if (draft && nodes.some((o) => o.id === id)) {
      const possible = choices(m, service, draft.id)
      const next =
        possible.find((p) => p.source === draft.source && p.target === id) ??
        possible.find((p) => p.source === id && p.target === draft.target)
      if (!next) {
        say(
          'This port cannot connect to the other endpoint. Choose a compatible From or To option.',
        )
        return
      }
      if (next.source === draft.source && next.target === draft.target) return
      change({ ...draft, ...next, path: [], via: undefined, stale: false })
      draw(false)
      return
    }
    if (!guard()) return
    cancel()
    pick(id)
  }
  function put(xy: XY) {
    if (drawing && link) {
      const path = link.path.slice()
      path.splice(-1, 0, [...xy, path[0][2]])
      change({ ...link, path })
    } else if (tool) {
      const id = fresh(m, tool)
      apply(
        append(
          d.working,
          'node ' +
            id +
            ' part=' +
            tool +
            ' at=' +
            point(xy) +
            (tool === 'Panel' ? ' circuits=1' : ''),
        ),
        id,
      )
    }
  }
  function toggle(n: string) {
    see(layers.includes(n) ? layers.filter((x) => x !== n) : [...layers, n])
  }
  const layerName = (n: string) => (n === system ? n + ' · ' + service.toLowerCase() : n)
  const theme = (n: string) =>
    ({ '--accent': palette[available.indexOf(n)] ?? '#087cb5' }) as CSSProperties
  function icon(n: string) {
    const Icon = icons[available.indexOf(n)]
    return (
      <span className="trade">
        <Icon />
      </span>
    )
  }
  const props = (o: Entity) => {
    const part = String(o.fields.part),
      related = links.filter((l) => l.source === o.id || l.target === o.id)
    const room = roomOf(m, o)
    const location = room ? objectName(m, room) : 'Not set'
    function row(l: Link) {
      const out = l.source === o.id
      return (
        <button key={l.id} className="relationRow" onClick={() => choose(l.service, l.id)}>
          <span>{l.service}</span> {l.service === 'Alarm interconnect' ? '↔' : out ? '→' : '←'}{' '}
          <b>{objectName(m, out ? l.target : l.source)}</b>
        </button>
      )
    }
    const power = related.find((l) => l.service === 'Power' && l.target === o.id)
    const panelNode = power && find(m, power.source)
    const values: Record<string, string> = spec ?? JSON.parse(String(o.fields.spec ?? '{}'))
    const fields = m.systems.specs[part]
    function field(k: string, x: string) {
      const v = { ...values }
      if (x) v[k] = x
      else delete v[k]
      update(v)
      dirty(true)
    }
    const panelView = part === 'Panel' && system === 'Electrical'
    const relevant = services(system).filter((s) => parts(rules[s]).includes(part))
    return (
      <>
        <ObjectHeading
          key={o.id + ':' + d.base}
          design={d}
          item={o}
          apply={apply}
          disabled={disabled || !!spec}
        />
        <select aria-label="Selected object" value={o.id} onChange={(e) => select(e.target.value)}>
          {nodes.map((n) => (
            <option value={n.id} key={n.id}>
              {objectName(m, n.id)}
            </option>
          ))}
        </select>
        <small>{separate(system) ? 'Diagram position only' : 'Location: ' + location}</small>
        {fields && o.kind === 'node' && (
          <div className="fields">
            <h3>Specifications</h3>
            {Object.entries(fields).map(([k, options]) => (
              <label key={k}>
                {k}
                {options.length ? (
                  <select
                    aria-label={k}
                    value={values[k] ?? ''}
                    onChange={(e) => field(k, e.target.value)}
                  >
                    <option value="">Unset</option>
                    {options.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    aria-label={k}
                    value={values[k] ?? ''}
                    placeholder="Unset"
                    onChange={(e) => field(k, e.target.value)}
                  />
                )}
              </label>
            ))}
            {spec && (
              <>
                <button
                  className="accent"
                  onClick={() =>
                    apply(
                      patch(d.working, o, { spec: JSON.stringify(JSON.stringify(values)) }),
                      o.id,
                    )
                  }
                >
                  Apply specifications
                </button>
                <button onClick={cancel}>Cancel</button>
              </>
            )}
          </div>
        )}
        <fieldset disabled={!!spec}>
          {panelView ? (
            <>
              <h3>Circuits</h3>
              {Array.from({ length: Number(o.fields.circuits ?? 1) }, (_, i) => (
                <details key={i} open>
                  <summary>Circuit {i + 1}</summary>
                  {related
                    .filter((l) => l.service === 'Power' && Number(l.values.Circuit) === i + 1)
                    .map((l) => (
                      <button className="relationRow" key={l.id} onClick={() => select(l.target)}>
                        {objectName(m, l.target)}
                      </button>
                    ))}
                </details>
              ))}
              <button
                className="light"
                onClick={() =>
                  apply(
                    patch(d.working, o, { circuits: String(Number(o.fields.circuits ?? 1) + 1) }),
                    o.id,
                  )
                }
              >
                + Add circuit
              </button>
            </>
          ) : (
            <>
              {panelNode && (
                <>
                  <h3>Power source</h3>
                  {row(power!)}
                  <label>
                    Circuit
                    <select
                      aria-label="Circuit"
                      value={power!.values.Circuit}
                      onChange={(e) =>
                        apply(
                          linkSource(d, { ...power!, values: { Circuit: e.target.value } }),
                          o.id,
                        )
                      }
                    >
                      {Array.from({ length: Number(panelNode.fields.circuits ?? 1) }, (_, i) => (
                        <option key={i}>{i + 1}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              {relevant.some((s) => s !== 'Power' || !power) && <h3>Connections</h3>}
              {relevant.map((s) => {
                const group = related.filter((l) => l.service === s && l !== power)
                if (!group.length && power && s === 'Power') return null
                return (
                  <div className="serviceGroup" key={s}>
                    {s === 'Lighting control' && (
                      <small>{part === 'Light' ? 'Controlled by' : 'Controls'}</small>
                    )}
                    {group.map(row)}
                    {!group.length && (
                      <button onClick={() => create(s, o)}>
                        <span>{s}</span> Open ›
                      </button>
                    )}
                  </div>
                )
              })}
            </>
          )}
          {related.filter((l) => rules[l.service].system !== system && l !== power).map(row)}
          {system === 'Gas' && o.kind === 'node' && (
            <label>
              Fuel
              <select
                value={String(o.fields.fuel ?? '')}
                onChange={(e) => apply(patch(d.working, o, { fuel: e.target.value }), o.id)}
              >
                <option value="">Unset</option>
                <option value="NaturalGas">Natural gas</option>
                <option>Propane</option>
              </select>
            </label>
          )}
          {newRelationship(o)}
          {o.kind === 'node' ? (
            <>
              <button onClick={() => placing('@move')}>Move component</button>
              {!related.length && (
                <button onClick={() => apply(patch(d.working, o, null), m.objects[0].id)}>
                  Remove component
                </button>
              )}
            </>
          ) : (
            <button onClick={() => switchTo('Plan')}>Edit in plan</button>
          )}
        </fieldset>
      </>
    )
  }
  return (
    <>
      <div className="systemsSide" role="group" aria-label="Systems">
        {names.map((n) => (
          <div key={n} style={theme(n)}>
            <div className="row">
              <button
                className="systemName"
                title={n}
                aria-pressed={n === system}
                onClick={() => choose(services(n)[0])}
              >
                {icon(n)}
                <span className="srOnly">{n}</span>
              </button>
              {canSee.includes(n) && (
                <button
                  title={'Show ' + n}
                  aria-label={'Show ' + n}
                  aria-pressed={n === system ? !hide : layers.includes(n)}
                  onClick={() => (n === system ? hideActive(!hide) : toggle(n))}
                >
                  {(n === system ? !hide : layers.includes(n)) ? <Eye /> : <EyeOff />}
                </button>
              )}
            </div>
          </div>
        ))}
        <button
          title="Add system"
          className="primary"
          disabled={!!draft || !!spec || disabled}
          onClick={() => show(true)}
        >
          <Plus />
          <span className="srOnly">Add system</span>
        </button>
      </div>
      <div className="paper systemsBoard" style={theme(system)}>
        <div className="networkTop">
          <div className="row">
            {rule && (
              <>
                {icon(system)}
                <b>{system}</b> /
              </>
            )}
            {rule && (
              <select
                aria-label="Active service"
                value={service}
                onChange={(e) => choose(e.target.value)}
              >
                {services(system).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
            {rule &&
              services(system).length > 1 &&
              services(system).map((s) => {
                const Icon = serviceIcons[s]
                return (
                  Icon && (
                    <button
                      key={s}
                      title={s}
                      aria-label={s}
                      aria-pressed={s === service}
                      onClick={() => choose(s)}
                    >
                      <Icon />
                    </button>
                  )
                )
              })}
            <ViewTabs view="Systems" change={(n) => guard() && switchTo(n)} />
            <span className="space" />
            {rule && (
              <LayerMenu
                disabled={false}
                layers={canSee.map(layerName)}
                hidden={canSee
                  .filter((n) => (n === system ? hide : !overlay.includes(n)))
                  .map(layerName)}
                toggle={(k) => (k === layerName(system) ? hideActive(!hide) : toggle(k))}
              />
            )}
          </div>
          {rule && (
            <small>
              {scope.length} {scope.length === 1 ? 'relationship' : 'relationships'}{' '}
              {draft
                ? ' · Preview · ' +
                  objectName(m, draft.source) +
                  ' → ' +
                  objectName(m, draft.target)
                : ''}{' '}
              {hide ? ' · Hidden' : ''}{' '}
              {lengths[service] ? ' · ' + Math.round(lengths[service]) + ' mm routed' : ''}
            </small>
          )}
        </div>
        {gallery || !rule ? (
          <div className="systemGallery">
            <h2>{rule ? 'Choose a system' : 'No systems yet'}</h2>
            <p>Choose a system to see its components and relationships.</p>
            <div>
              {available.map((n) => (
                <button key={n} disabled={disabled} style={theme(n)} onClick={() => add(n)}>
                  {icon(n)}
                  <b>{n}</b>
                  <small>{services(n).join(' · ')}</small>
                </button>
              ))}
            </div>
            {rule && <button onClick={() => show(false)}>Cancel</button>}
          </div>
        ) : (
          <NetworkDrawing
            model={m}
            service={service}
            visible={visible}
            selected={selected}
            draft={draft}
            pick={select}
            place={
              disabled
                ? undefined
                : tool === '@move' && item
                  ? (xy) => apply(patch(d.working, item, { at: point(xy) }), item.id)
                  : tool || drawing
                    ? put
                    : undefined
            }
          />
        )}
        <div className="networkBottom">
          {notice && <div role="status">{notice}</div>}
          {hide && <button onClick={() => hideActive(false)}>Reveal active service</button>}
          {tool && (
            <button onClick={cancel}>
              Click the drawing to place {tool === '@move' ? 'component' : tool} · Cancel
            </button>
          )}
          {rule && !gallery && (
            <>
              <section className="relations row">
                <button
                  className="browseLinks"
                  title="Components and relationships"
                  popoverTarget="serviceLinks"
                  disabled={!nodes.length}
                >
                  <span>
                    {existing
                      ? objectName(m, existing.source) +
                        (service === 'Alarm interconnect' ? ' ↔ ' : ' → ') +
                        objectName(m, existing.target)
                      : 'Components & relationships'}
                  </span>
                  <ChevronUp />
                </button>
                <div id="serviceLinks" popover="auto" aria-label="Components and relationships">
                  <h3>{service}</h3>
                  {nodes.map((o) => (
                    <div key={o.id}>
                      <button
                        aria-pressed={selected === o.id}
                        popoverTarget="serviceLinks"
                        popoverTargetAction="hide"
                        onClick={() => select(o.id)}
                      >
                        {objectName(m, o.id)}
                      </button>
                      {scope
                        .filter((l) => l.source === o.id)
                        .map((l) => (
                          <button
                            key={l.id}
                            className="linkChoice"
                            aria-pressed={l.id === key}
                            aria-label={
                              objectName(m, l.source) +
                              ' ' +
                              rule.verb +
                              ' ' +
                              objectName(m, l.target)
                            }
                            popoverTarget="serviceLinks"
                            popoverTargetAction="hide"
                            onClick={() => select(l.id)}
                          >
                            <span>
                              {l.service === 'Power' && 'Circuit ' + l.values.Circuit + ' '}
                              <b>{rule.verb}</b> {objectName(m, l.target)}
                            </span>
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
                {newRelationship()}
              </section>
              <div className="row strip nodeTools" role="group" aria-label={service + ' tools'}>
                <button
                  aria-label="Select"
                  aria-pressed={!tool && !draft}
                  disabled={!!draft || !!spec}
                  onClick={cancel}
                >
                  <ComponentIcon part="Select" />
                </button>
                {parts(rule).map((p) => (
                  <button
                    key={p}
                    aria-label={p
                      .replace(/([a-z])([A-Z])/g, '$1 $2')
                      .replace('COAlarm', 'CO alarm')}
                    aria-pressed={tool === p}
                    disabled={disabled || !!draft || !!spec}
                    onClick={() => {
                      say('')
                      if (!m.systems.parts.includes(p)) {
                        const placed = place(d, p, m.objects[0], '')
                        if (placed) apply(placed.source, placed.id)
                        else say('No free space. Move an item first.')
                      } else placing(p)
                    }}
                  >
                    <ComponentIcon part={p} />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {tab === 'Properties' && (
        <aside className="networkProperties" style={theme(system)}>
          <nav>
            {['Properties', 'DSL', 'Review'].map((t) => (
              <button key={t} aria-pressed={t === tab} onClick={() => panel(t)}>
                {t}
              </button>
            ))}
          </nav>
          <fieldset className="fields" disabled={disabled}>
            {link ? (
              <Relationship
                design={d}
                link={link}
                pick={select}
                edit={change}
                save={save}
                cancel={() => {
                  cancel()
                  pick(link.source)
                }}
                review={review}
                draw={() => {
                  if (!drawing) change({ ...link, path: points(m, link, 2) })
                  draw(!drawing)
                }}
                drawing={drawing}
                bend={anchor == null ? -1 : Number(anchor)}
              />
            ) : item ? (
              props(item)
            ) : (
              <>
                <h2>Properties</h2>
                <small>
                  {rule ? 'Select a component or a relationship.' : 'Choose a system to start.'}
                </small>
              </>
            )}
            {rule &&
              m.gaps
                .filter(
                  (g) => g.startsWith((item?.id ?? link?.id) + ' ·') || g.startsWith(system + ' ·'),
                )
                .map((g) => <small key={g}>{checkText(m, g)}</small>)}
            {(existing || item) && !draft && <Advanced id={(existing ?? item)!.id} />}
          </fieldset>
        </aside>
      )}
    </>
  )
}

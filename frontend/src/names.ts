import type { Entity, Model } from './house'
import { center, sides, title } from './edit'
import { occupied } from './rooms'

const rooms: Record<string, string> = { bath: 'Bathroom', sleep: 'Bedroom', living: 'Living room' }
const parts: Record<string, string> = {
  COAlarm: 'CO alarm',
  Smoke: 'smoke alarm',
  Panel: 'electrical panel',
  Inlet: 'water inlet',
  Tee: 'tee',
  HighCube40: 'container shell',
  KitchenSink: 'kitchen sink',
  WC: 'toilet',
  Fridge: 'refrigerator',
  Hob: 'cooktop',
}
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const words = (s: string) =>
  s
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .toLowerCase()

export function roomOf(m: Model, o: Entity) {
  if (o.fields.room) return String(o.fields.room)
  if (o.fields.host)
    return m.objects.find((t) => t.id === o.fields.host)?.fields.room as string | undefined
  if (!o.fields.at || !['fixture', 'node'].includes(o.kind)) return
  // Site and energy symbols have schematic positions, not physical locations.
  if (
    ['Main', 'Boundary', 'Entry', 'Solar', 'Inverter', 'Battery', 'Panel'].includes(
      String(o.fields.part),
    )
  )
    return
  return occupied(m, center(o))?.id
}

// The editor receives a new model after each edit. Keep names out of the saved DSL.
const indexes = new WeakMap<Model, Map<string, string>>()
function index(m: Model) {
  const names = new Map<string, string>()
  function assign(objects: Entity[], label: (o: Entity) => string) {
    const groups = new Map<string, string[]>()
    for (const o of objects) {
      const base = label(o)
      if (!groups.has(base)) groups.set(base, [])
      groups.get(base)!.push(o.id)
    }
    for (const [base, ids] of groups)
      ids.forEach((id, i) => names.set(id, ids.length === 1 ? base : base + ' ' + (i + 1)))
  }
  assign(
    m.objects.filter((o) => o.kind === 'room'),
    (o) => String(o.fields.label || rooms[title(o).toLowerCase()] || capitalize(words(title(o)))),
  )
  assign(
    m.objects.filter((o) => o.kind !== 'room'),
    (o) => {
      const f = o.fields
      if (f.name) return String(f.name)
      if (o.kind === 'axis') return 'Grid ' + f.label
      if (o.kind === 'view' && f.label) return capitalize(String(f.kind)) + ' ' + f.label
      if (f.label) return String(f.label)
      if (o.kind === 'wall') return 'Interior wall'
      if (f.wall)
        return (sides.includes(String(f.wall)) ? String(f.wall) : 'Interior') + ' ' + o.kind
      const type = o.kind === 'view' ? 'floor plan' : (parts[title(o)] ?? words(title(o)))
      const room = names.get(roomOf(m, o) ?? '')
      if (!room || type.startsWith(room.toLowerCase() + ' ')) return capitalize(type)
      return room + ' ' + type
    },
  )
  for (const l of m.systems.links ?? [])
    names.set(
      l.id,
      l.service +
        ' · ' +
        names.get(l.source) +
        (l.service === 'Alarm interconnect' ? ' ↔ ' : ' → ') +
        names.get(l.target),
    )
  return names
}
export function objectName(m: Model, id: string) {
  let names = indexes.get(m)
  if (!names) {
    names = index(m)
    indexes.set(m, names)
  }
  return names.get(id) ?? (sides.includes(id) ? id + ' wall' : id)
}
export function checkText(m: Model, text: string) {
  const message = text.replace(/^Line [0-9]+ · /, '')
  const i = message.indexOf(' · ')
  if (i < 0) return text
  const subject = objectName(m, message.slice(0, i))
  const detail = message.slice(i + 3)
  for (const prefix of ['Swing intersects ', 'Check bearing alignment with ']) {
    if (detail.startsWith(prefix)) {
      const targets = detail
        .slice(prefix.length)
        .split(', ')
        .map((id) => objectName(m, id))
      return subject + ' · ' + prefix + targets.join(', ')
    }
  }
  return subject + ' · ' + detail
}

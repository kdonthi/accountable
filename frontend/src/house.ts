import { objectName } from './names'
export type Fields = Record<string, string | number | number[]>
export type Entity = {
  id: string
  kind: string
  line: number
  fields: Fields
  height?: number
  collisions?: string[]
  sweep?: number[][]
  clearance?: { distance: number; target: string; points: number[][] }
  zone?: Pick<Space, 'rings' | 'bounds' | 'area'>
  materials?: Record<string, string>
}
export type Space = {
  rings: number[][][]
  bounds: number[]
  area: number
  walls: string[]
  rooms: string[]
}
export type Model = {
  systems: import('./network').Network
  spaces: Space[]
  header: Record<string, string>
  catalog: string
  classes: Record<string, Record<string, string | string[]>>
  hosts: Record<string, string[]>
  wallType: string
  objects: Entity[]
  inside: number[]
  materials: Record<string, string>
  gaps: string[]
  assumption: string
}
export type Snapshot = { source: string; model: Model }
export type Entry = { id: string; name: string; head: number }
export type Design = Entry & {
  working: string
  model: Model
  base: number
  undo: boolean
  redo: boolean
  dirty: boolean
  history: { number: number; created: string; summary: string }[]
}
export async function api<T>(path = '', body?: unknown): Promise<T> {
  const response = await fetch(
    '/api/houses' + path,
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
  )
  if (!response.ok) {
    const detail = (await response.json().catch(() => ({}))).detail
    throw Error(
      typeof detail === 'string'
        ? detail
        : response.status === 422
          ? 'Invalid design or missing bundle fields.'
          : 'Could not reach the local library.',
    )
  }
  return response.json()
}

export function changes(a: Snapshot, b: Snapshot) {
  const before = new Map(a.model.objects.map((x) => [x.id, x]))
  const after = new Map(b.model.objects.map((x) => [x.id, x]))
  const diff: string[] = []
  function compare(id: string, x: Fields, y: Fields) {
    for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) {
      if (JSON.stringify(x[key]) === JSON.stringify(y[key])) continue
      if (key === 'name') {
        diff.push('Renamed ' + objectName(a.model, id) + ' → ' + objectName(b.model, id))
        continue
      }
      if (key.startsWith('link.') || key.startsWith('cold.')) {
        const link = (s: Snapshot) =>
          s.model.systems.links.find((l) => l.source === id && l.field === key)
        const prev = link(a),
          next = link(b)
        if (!prev || !next) {
          if (next) diff.push('Connected ' + objectName(b.model, next.id))
          if (prev) diff.push('Disconnected ' + objectName(a.model, prev.id))
          continue
        }
        const name = objectName(b.model, next.id)
        if (prev.target !== next.target || prev.service !== next.service)
          diff.push(objectName(a.model, prev.id) + ' → ' + name)
        for (const k of new Set([...Object.keys(prev.values), ...Object.keys(next.values)])) {
          if (prev.values[k] !== next.values[k])
            diff.push(
              name +
                ' · ' +
                k +
                ' changed from ' +
                (prev.values[k] ?? 'unset') +
                ' to ' +
                (next.values[k] ?? 'unset'),
            )
        }
        if (JSON.stringify([prev.path, prev.via]) !== JSON.stringify([next.path, next.via]))
          diff.push(name + ' · route changed')
        continue
      }
      const display = (s: Snapshot, v: Fields[string]) =>
        typeof v === 'string' &&
        ['room', 'host', 'endHost', 'wall', 'plan', 'view', 'start', 'end'].includes(key)
          ? objectName(s.model, v)
          : format(v)
      diff.push(
        objectName(b.model, id) +
          ' · ' +
          (key === 'at' ? 'position' : key) +
          ' changed from ' +
          display(a, x[key]) +
          ' to ' +
          display(b, y[key]),
      )
    }
  }
  compare('House', a.model.header, b.model.header)
  for (const [id, item] of after) {
    const prev = before.get(id)
    if (!prev) diff.push('Added ' + objectName(b.model, id))
    else compare(id, { ...prev.fields, type: prev.kind }, { ...item.fields, type: item.kind })
  }
  for (const id of before.keys())
    if (!after.has(id)) diff.push('Removed ' + objectName(a.model, id))
  if (!diff.length && a.source !== b.source) diff.push('Source formatting or comments changed')
  return diff
}

export function format(v: Fields[string] | undefined) {
  if (v === undefined) return 'unset'
  if (typeof v === 'string') return v
  return (Array.isArray(v) ? v : [v]).map((x) => x / 1000).join(' × ') + ' mm'
}

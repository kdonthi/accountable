export type Fields = Record<string, string | number | number[]>
export type Entity = {
  id: string
  kind: string
  line: number
  fields: Fields
  materials?: Record<string, string>
}
export type Model = {
  header: Record<string, string>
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
      if (JSON.stringify(x[key]) !== JSON.stringify(y[key]))
        diff.push(id + ' · ' + key + ' changed from ' + format(x[key]) + ' to ' + format(y[key]))
    }
  }
  compare('House', a.model.header, b.model.header)
  for (const [id, item] of after) {
    const prev = before.get(id)
    if (!prev) diff.push('Added ' + id)
    else compare(id, { ...prev.fields, type: prev.kind }, { ...item.fields, type: item.kind })
  }
  for (const id of before.keys()) if (!after.has(id)) diff.push('Removed ' + id)
  if (!diff.length && a.source !== b.source) diff.push('Source formatting or comments changed')
  return diff
}

export function format(v: Fields[string] | undefined) {
  if (v === undefined) return 'unset'
  if (typeof v === 'string') return v
  return (Array.isArray(v) ? v : [v]).map((x) => x / 1000).join(' × ') + ' mm'
}

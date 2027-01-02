import type { Design, Entity, Model } from './house'
import { append, fresh, items, length, mm } from './edit'

export const floorPlan = (m: Model) => items(m, 'view').find((v) => v.fields.kind === 'plan')
export const vertical = (o: Entity) =>
  ['Vertical', 'East', 'West'].includes(String(o.fields.direction))
export function addReference(d: Design, plan: Entity, type: 'Grid' | 'Section' | 'Elevation') {
  const m = d.model
  const id = fresh(m, type)
  const axis = type === 'Grid'
  const number = Number(id.slice(type.length))
  const label =
    type === 'Elevation' ? 'E' + number : number <= 26 ? String.fromCharCode(64 + number) : id
  const direction = axis ? 'Vertical' : type === 'Section' ? 'East' : 'North'
  const step = type === 'Elevation' ? 0 : axis ? 2 : 5
  const offset = (mm(m.inside[type === 'Elevation' ? 1 : 0]) * ((step + number - 1) % 11)) / 10
  const source = append(
    d.working,
    (axis ? 'axis ' : 'view ') +
      id +
      (axis ? '' : ' kind=' + type.toLowerCase()) +
      ' plan=' +
      plan.id +
      ' label=' +
      JSON.stringify(label) +
      ' direction=' +
      direction +
      ' offset=' +
      length(offset),
  )
  return { source, id }
}

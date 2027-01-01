import { test, expect } from 'vitest'
import { changes, format, type Snapshot } from './house'

function snap(id: string, width: number): Snapshot {
  return {
    source: id,
    model: {
      header: { catalog: 'Demo@1' },
      materials: {},
      assumption: '',
      gaps: [],
      inside: [],
      objects: [{ id, kind: 'window', fields: { width }, line: 4 }],
    },
  }
}

test('compare stable IDs and exact dimensions', () => {
  expect(changes(snap('W', 1000), snap('W', 1501))).toEqual(['W · width changed from 1 mm to 1.501 mm'])
  expect(changes(snap('W', 1000), snap('D', 1000))).toEqual(['Added D', 'Removed W'])
  expect(format([0, 250000])).toBe('0 × 250 mm')
})
test('report source-only changes separately', () => {
  const a = snap('W', 1000)
  expect(changes(a, a)).toEqual([])
  expect(changes(a, { ...a, source: '# note' })).toEqual(['Source formatting or comments changed'])
})

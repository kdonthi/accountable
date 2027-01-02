import { useState } from 'react'
import { Pencil } from 'lucide-react'
import type { Design, Entity } from './house'
import { patch, type Apply } from './edit'
import { objectName } from './names'

export function ObjectHeading({
  design,
  item,
  apply,
  disabled,
}: {
  design: Design
  item: Entity
  apply: Apply
  disabled: boolean
}) {
  const name = objectName(design.model, item.id)
  const [value, edit] = useState<string>()
  const allowed = [
    'shell',
    'member',
    'wall',
    'door',
    'window',
    'fixture',
    'fitting',
    'roof',
    'deck',
    'node',
  ].includes(item.kind)
  function save(text: string) {
    if (disabled) return
    apply(patch(design.working, item, { name: text ? JSON.stringify(text) : '' }), item.id)
    edit(undefined)
  }
  if (value === undefined)
    return (
      <div className="objectHeading">
        <h2>{name}</h2>
        {allowed && (
          <button
            disabled={disabled}
            title="Rename object"
            aria-label="Rename object"
            onClick={() => edit(String(item.fields.name ?? name))}
          >
            <Pencil />
          </button>
        )}
      </div>
    )
  return (
    <form
      className="renameObject"
      onSubmit={(e) => {
        e.preventDefault()
        save(value.trim())
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          edit(undefined)
        }
      }}
    >
      <label>
        Object name
        <input
          autoFocus
          maxLength={60}
          required
          value={value}
          onFocus={(e) => e.target.select()}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <div className="row">
        <button
          className="primary"
          disabled={disabled || !value.trim() || value.trim() === String(item.fields.name ?? name)}
        >
          Save name
        </button>
        <button type="button" onClick={() => edit(undefined)}>
          Cancel
        </button>
      </div>
      {item.fields.name && (
        <button type="button" disabled={disabled} onClick={() => save('')}>
          Use generated name
        </button>
      )}
    </form>
  )
}

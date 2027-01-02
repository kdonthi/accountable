import { createPortal } from 'react-dom'

// Keep draft cancellation and navigation guards with the active editor.
export function ViewTabs({ view, change }: { view: string; change: (name: string) => void }) {
  return createPortal(
    <nav aria-label="Views">
      {['Plan', '3D', 'Systems', 'Compare'].map((name) => (
        <button key={name} aria-pressed={view === name} onClick={() => change(name)}>
          {name}
        </button>
      ))}
    </nav>,
    document.getElementById('viewTabs')!,
  )
}

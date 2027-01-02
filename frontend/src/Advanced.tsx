export function Advanced({ id }: { id: string }) {
  return (
    <details className="advancedProperties" key={id}>
      <summary>Advanced properties</summary>
      <small>Technical ID</small>
      <code>{id}</code>
    </details>
  )
}

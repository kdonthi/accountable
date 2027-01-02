import { useEffect, useState } from 'react'
import { api, changes, type Design, type Model } from './house'

type Preview = {
  design: Design
  source: string
  model?: Model
  summary?: string[]
  error?: string
}

export function useDraftPreview(design: Design | undefined, source: string, enabled: boolean) {
  const [result, setResult] = useState<Preview>()
  useEffect(() => {
    if (!design || !enabled) return
    let live = true
    const timer = setTimeout(async () => {
      try {
        const model = await api<Model>('/' + design.id + '/preview', {
          action: 'apply',
          base: design.base,
          source,
        })
        if (live)
          setResult({
            design,
            source,
            model,
            summary: changes({ source: design.working, model: design.model }, { source, model }),
          })
      } catch (e) {
        if (live) setResult({ design, source, error: (e as Error).message })
      }
    }, 250)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [design, source, enabled])
  return enabled && result && result.design === design && result.source === source
    ? result
    : undefined
}

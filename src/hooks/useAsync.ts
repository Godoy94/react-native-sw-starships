import { useCallback, useEffect, useRef, useState } from 'react'

export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
}

/**
 * Executa uma função assíncrona quando `enabled` é verdadeiro e sempre que `deps` mudam.
 * Ignora respostas de chamadas antigas e expõe `reload` para tentar novamente.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: readonly unknown[], enabled = true): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const fnRef = useRef(fn)

  useEffect(() => {
    fnRef.current = fn
  })

  useEffect(() => {
    if (!enabled) return
    let active = true
    const run = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await fnRef.current()
        if (active) setData(result)
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'Erro inesperado.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, loading: enabled && loading, error, reload }
}

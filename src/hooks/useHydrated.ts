import { useCallback, useSyncExternalStore } from 'react'

interface PersistApi {
  persist: {
    hasHydrated: () => boolean
    onFinishHydration: (fn: () => void) => () => void
  }
}

/** Aguarda a leitura do AsyncStorage antes de mostrar dados persistidos. */
export function useHydrated(store: PersistApi) {
  const subscribe = useCallback((onChange: () => void) => store.persist.onFinishHydration(onChange), [store])
  const getSnapshot = useCallback(() => store.persist.hasHydrated(), [store])
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

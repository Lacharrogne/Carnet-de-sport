import { useEffect } from 'react'

type Lock = { release: () => Promise<void> }

/**
 * Garde l'écran allumé tant que `active` (si le navigateur le permet). Le
 * navigateur relâche le verrou quand on quitte l'app : on le redemande au retour.
 */
export function useScreenAwake(active: boolean) {
  useEffect(() => {
    if (!active) return
    const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<Lock> } }
    let lock: Lock | null = null
    let stopped = false

    const acquire = () => {
      if (document.visibilityState !== 'visible') return
      nav.wakeLock
        ?.request('screen')
        .then((next) => {
          if (stopped) void next.release().catch(() => undefined)
          else lock = next
        })
        .catch(() => undefined)
    }

    acquire()
    document.addEventListener('visibilitychange', acquire)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', acquire)
      void lock?.release().catch(() => undefined)
    }
  }, [active])
}

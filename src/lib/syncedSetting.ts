import { createAccountSync } from './accountSync'

/** Champs de `next` qui diffèrent de `previous`. */
export function changedFields<T extends object>(previous: T, next: T): Partial<T> {
  const patch: Partial<T> = {}
  for (const key of Object.keys(next) as (keyof T)[]) {
    if (next[key] !== previous[key]) patch[key] = next[key]
  }
  return patch
}

type SyncedSettingOptions<T> = {
  /** Clé locale ; le dernier état confirmé est gardé sous `<clé>-synced`. */
  storageKey: string
  fallback: T
  /** Lit le compte (`null` : rien d'enregistré) ; lève une erreur si la lecture échoue. */
  load: (userId: string) => Promise<T | null>
  /** Enregistre ces champs, sans toucher aux autres ; lève une erreur en cas d'échec. */
  save: (patch: Partial<T>, userId: string) => Promise<void>
  storage?: Pick<Storage, 'getItem' | 'setItem'>
}

export type SettingState<T> = {
  value: T
  /** Un changement attend encore de partir vers le compte. */
  isWaiting: boolean
}

/**
 * Réglage d'une seule fiche (objectif, profil) gardé sur l'appareil puis envoyé
 * au compte par `accountSync` : un envoi raté repart tout seul.
 */
export function createSyncedSetting<T extends object>(options: SyncedSettingOptions<T>) {
  const { storageKey, fallback, load, save } = options
  const storage = () => options.storage ?? window.localStorage
  let state: SettingState<T> = { value: readStored() ?? fallback, isWaiting: false }
  let listener: ((state: SettingState<T>) => void) | null = null

  function readStored(): T | null {
    try {
      const stored = JSON.parse(storage().getItem(storageKey) ?? 'null') as T | null
      return stored ? { ...fallback, ...stored } : null
    } catch {
      return null
    }
  }

  const update = (next: SettingState<T>) => {
    state = next
    listener?.(state)
  }

  const store = (value: T) => {
    try {
      storage().setItem(storageKey, JSON.stringify(value))
    } catch {
      // Stockage indisponible : la valeur vaut pour cette visite.
    }
    update({ ...state, value })
  }

  const sync = createAccountSync<T, Partial<T>>({
    storageKey: `${storageKey}-synced`,
    read: () => state.value,
    write: store,
    fetch: async (userId) => {
      try {
        return (await load(userId)) ?? fallback
      } catch (error) {
        console.error(`Lecture de ${storageKey} impossible :`, error)
        return null
      }
    },
    send: async (userId, patch) => {
      try {
        await save(patch, userId)
        update({ ...state, isWaiting: false })
        return true
      } catch (error) {
        console.error(`Enregistrement de ${storageKey} impossible :`, error)
        update({ ...state, isWaiting: true })
        return false
      }
    },
    // Seuls les champs changés partent : un autre appareil a pu en régler d'autres.
    diff: (previous, next) => {
      const patch = changedFields(previous, next)
      return Object.keys(patch).length > 0 ? [patch] : []
    },
    apply: (value, patch) => ({ ...value, ...patch }),
    merge: (base, local, remote) => ({ ...remote, ...changedFields(base, local) }),
    isEmpty: () => false,
    storage: options.storage,
  })

  return {
    subscribe(next: (state: SettingState<T>) => void) {
      listener = next
      next(state)
      return () => {
        if (listener === next) listener = null
      }
    },
    /** Lit le compte de cette personne ; lève une erreur s'il est illisible. */
    async connect(userId: string): Promise<T> {
      await sync.setUser(userId)
      if (!sync.isReady(userId)) await sync.refresh(() => true)
      if (!sync.isReady(userId)) throw new Error(`Lecture de ${storageKey} impossible`)
      return state.value
    },
    /** Cette personne a déjà été lue sur cet appareil. */
    isReady: sync.isReady,
    disconnect() {
      // L'écran repasse à la démo : il ne doit plus rien recevoir de ce compte.
      listener = null
      state = { ...state, isWaiting: false }
      return sync.setUser(null)
    },
    get: () => state.value,
    set(value: T) {
      store(value)
      return sync.localChanged()
    },
    refresh: sync.refresh,
  }
}

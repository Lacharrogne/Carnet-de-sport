import { createClient, type User } from '@supabase/supabase-js'

import { isSharedDomain, sharedAuthStorage } from './sharedAuthStorage'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string

// On accepte les différents noms de clé publique selon les environnements
// (le projet commun « Les Carnets » utilise une clé publishable).
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.VITE_SUPABASE_KEY) as string

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Variables Supabase manquantes. Vérifiez VITE_SUPABASE_URL et la clé publique.',
  )
}

/** Au-delà, une lecture ou un enregistrement est considéré comme perdu. */
const REQUEST_TIMEOUT_MS = 20_000

const sessionKey = `sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token`

/**
 * Personne connectée d'après la session gardée sur l'appareil, sans réseau.
 * `null` si elle s'est déconnectée ou si sa session a été refusée.
 */
export function readStoredUser(): User | null {
  try {
    const stored = isSharedDomain()
      ? sharedAuthStorage.getItem(sessionKey)
      : window.localStorage.getItem(sessionKey)
    const user = (JSON.parse(stored ?? 'null') as { user?: User } | null)?.user
    return user?.id ? user : null
  } catch {
    return null
  }
}

/**
 * Sans réseau, une session expirée ne peut pas être renouvelée : la requête
 * partirait en anonyme et la base répondrait « aucune séance ». On la traite
 * comme une coupure. Une réponse qui ne vient pas est abandonnée.
 */
const guardedFetch: typeof fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  if (!url.includes('/rest/v1/')) return fetch(input, init)

  const isAnonymous = new Headers(init?.headers).get('Authorization') === `Bearer ${supabaseKey}`
  if (isAnonymous && readStoredUser()) {
    throw new TypeError('Failed to fetch (session à renouveler)')
  }

  const controller = new AbortController()
  const abort = () => controller.abort()
  init?.signal?.addEventListener('abort', abort)
  const timer = setTimeout(abort, REQUEST_TIMEOUT_MS)
  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } catch (error) {
    if (controller.signal.aborted && !init?.signal?.aborted) {
      throw new TypeError('Failed to fetch (délai dépassé)', { cause: error })
    }
    throw error
  } finally {
    clearTimeout(timer)
    init?.signal?.removeEventListener('abort', abort)
  }
}

// Sur `*.lescarnets.app`, la session est partagée entre les sous-domaines
// (SSO) via un cookie sur le domaine racine ; ailleurs, comportement par défaut.
const authOptions = isSharedDomain()
  ? {
      global: { fetch: guardedFetch },
      auth: {
        storage: sharedAuthStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    }
  : { global: { fetch: guardedFetch } }

export const supabase = createClient(supabaseUrl, supabaseKey, authOptions)

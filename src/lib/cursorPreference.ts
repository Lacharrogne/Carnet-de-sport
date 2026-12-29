import { useCallback, useState } from 'react'

/**
 * Préférence de curseur du Carnet de sport.
 *
 * Le curseur « Gant de boxe » fait partie de l'identité de l'app (comme le
 * gant de cuisine du Carnet de recettes). La « Basket » reste au choix, et
 * certains préfèrent le curseur système. La préférence est stockée en local
 * (par appareil) et appliquée via l'attribut `data-cursor` sur <html> : le CSS
 * (index.css) n'affiche un curseur personnalisé que pour `boxing` ou `sneaker`.
 */

export type CursorId = 'boxing' | 'sneaker' | 'default'

export interface CursorOption {
  id: CursorId
  label: string
  description: string
  /** Aperçu affiché dans le sélecteur (image dans public/). */
  previewSrc: string | null
}

export const CURSOR_OPTIONS: CursorOption[] = [
  {
    id: 'boxing',
    label: 'Gant de boxe',
    description: 'Le curseur signature du carnet.',
    previewSrc: '/cursor-boxe.png',
  },
  {
    id: 'sneaker',
    label: 'Basket',
    description: 'Pour garder le rythme.',
    previewSrc: '/cursor-basket.png',
  },
  {
    id: 'default',
    label: 'Normal',
    description: 'Le curseur classique de votre appareil.',
    previewSrc: null,
  },
]

const STORAGE_KEY = 'cs-cursor'
const DEFAULT_CURSOR: CursorId = 'boxing'

export function toCursorId(value: string | null | undefined): CursorId | null {
  return value === 'boxing' || value === 'sneaker' || value === 'default'
    ? value
    : null
}

/** Lit la préférence enregistrée (curseur signature par défaut). */
export function getStoredCursor(): CursorId {
  try {
    return toCursorId(window.localStorage.getItem(STORAGE_KEY)) ?? DEFAULT_CURSOR
  } catch {
    return DEFAULT_CURSOR
  }
}

/** Applique le curseur en posant l'attribut `data-cursor` sur <html>. */
export function applyCursor(id: CursorId): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.cursor = id
  }
}

/** Applique la préférence enregistrée — à appeler au démarrage de l'app. */
export function initCursor(): void {
  applyCursor(getStoredCursor())
}

/** Valeur courante + setter qui persiste et applique immédiatement le choix. */
export function useCursorPreference() {
  const [cursor, setCursorState] = useState<CursorId>(getStoredCursor)

  const setCursor = useCallback((id: CursorId) => {
    setCursorState(id)
    applyCursor(id)
    try {
      window.localStorage.setItem(STORAGE_KEY, id)
    } catch {
      // Stockage indisponible : le choix vaut pour la session.
    }
  }, [])

  return { cursor, setCursor }
}

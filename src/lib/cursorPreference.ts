import { useCallback, useState } from 'react'

/**
 * Préférence de curseur du Carnet de sport.
 *
 * Le curseur « Basket » fait partie de l'identité de l'app (comme le gant
 * de cuisine du Carnet de recettes), mais certains préfèrent le curseur
 * système. La préférence est stockée en local (par appareil) et appliquée via
 * l'attribut `data-cursor` sur <html> : le CSS (index.css) n'affiche le
 * curseur personnalisé que pour `html[data-cursor='sneaker']`.
 */

export type CursorId = 'sneaker' | 'default'

export interface CursorOption {
  id: CursorId
  label: string
  description: string
  /** Aperçu affiché dans le sélecteur (image dans public/). */
  previewSrc: string | null
}

export const CURSOR_OPTIONS: CursorOption[] = [
  {
    id: 'sneaker',
    label: 'Basket',
    description: 'Le curseur signature du carnet.',
    previewSrc: '/cursor-basket.png',
  },
  {
    id: 'default',
    label: 'Normal',
    description: 'Le curseur classique de ton appareil.',
    previewSrc: null,
  },
]

const STORAGE_KEY = 'cs-cursor'
const DEFAULT_CURSOR: CursorId = 'sneaker'

export function toCursorId(value: string | null | undefined): CursorId | null {
  return value === 'sneaker' || value === 'default' ? value : null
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

/**
 * Couleurs des graphiques, tirées de l'identité « Pop autocollant ».
 *
 * Palette catégorielle vérifiée (daltonisme, écart de teinte, clarté) sur
 * fond blanc, dans cet ordre : Électrique, Tomate, Pomme, Soleil foncé,
 * Bonbon. Ne pas réordonner ni en ajouter une sixième : au-delà, regrouper en
 * « Autres » (gris). Trois teintes passent sous 3:1 de contraste : elles sont
 * toujours accompagnées d'une étiquette ou d'une légende chiffrée.
 */
export const SERIES_COLORS = ['#4361ff', '#ff5b3a', '#2bc07e', '#e8a200', '#ff8ac8'] as const
export const OTHER_COLOR = '#c9bfd0'

/** Texte lisible posé sur un aplat de la palette (blanc ou encre). */
export const SERIES_TEXT = ['#ffffff', '#22183a', '#22183a', '#22183a', '#22183a'] as const

export function seriesColor(slot: number): string {
  return slot >= 0 && slot < SERIES_COLORS.length ? SERIES_COLORS[slot] : OTHER_COLOR
}

export function seriesText(slot: number): string {
  return slot >= 0 && slot < SERIES_TEXT.length ? SERIES_TEXT[slot] : '#22183a'
}

/** Rampe séquentielle Électrique (du repos à la grosse journée). */
export const ACTIVITY_RAMP = ['#f3ede6', '#dfe5ff', '#c2ccff', '#8fa2ff', '#4361ff'] as const

export const INK = '#22183a'
export const INK_SECONDARY = '#554b6a'
export const GRID = '#e4dce6'

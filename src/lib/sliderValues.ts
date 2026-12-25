import { wholeTotal } from './dbValues'
/**
 * Curseurs du formulaire de séance : lecture et écriture des valeurs.
 *
 * Les champs d'un exercice restent du texte (« 8-10 », « 70 kg », « 2 min »)
 * pour ne rien casser de l'historique. Ces fonctions traduisent ce texte en
 * position de curseur, et une position en texte propre. Tout est pur et testé.
 */

/** Premier nombre d'un texte (virgule ou point), ou `null`. */
export function firstNumberIn(text: string): number | null {
  const match = String(text ?? '').match(/\d+(?:[.,]\d+)?/)
  if (!match) return null
  const value = Number(match[0].replace(',', '.'))
  return Number.isFinite(value) ? value : null
}

/** Ramène une valeur dans [min, max] et sur le pas le plus proche. */
export function snapToStep(value: number, min: number, max: number, step: number): number {
  const clamped = Math.min(max, Math.max(min, value))
  const snapped = min + Math.round((clamped - min) / step) * step
  // Arrondi d'affichage : 0,1 + 0,2 ne doit pas donner 0,30000000000000004.
  return Math.round(Math.min(max, snapped) * 100) / 100
}

/** Courbe des longues plages (durée, distance, dénivelé, charge). */
export const LONG_RANGE_CURVE = 1.6

/**
 * Place d'une valeur sur la piste (0 à 1). Avec une courbe de plus de 1, le
 * début de la plage prend plus de place : sur 25 km, on règle 5,3 km sans
 * viser au pixel, et le bout reste accessible.
 */
export function shareOfValue(value: number, min: number, max: number, curve = 1): number {
  if (max <= min) return 0
  return Math.min(1, Math.max(0, (value - min) / (max - min))) ** (1 / curve)
}

/** L'inverse de `shareOfValue`. */
export function valueAtShare(share: number, min: number, max: number, curve = 1): number {
  return min + Math.min(1, Math.max(0, share)) ** curve * (max - min)
}

/**
 * Valeur suivante quand on garde − ou + appuyé : cran par cran d'abord, puis
 * par 5 crans sur des valeurs rondes quand la plage est longue.
 */
export function repeatTarget(value: number, direction: 1 | -1, step: number, count: number, span: number): number {
  if (count < 10 || span / step < 60) return value + direction * step
  const stride = step * 5
  const steps = value / stride
  const from = direction > 0 ? Math.floor(steps + 1e-6) : Math.ceil(steps - 1e-6)
  return (from + direction) * stride
}

/** Nombre à la française, sans zéro inutile : 62.5 → « 62,5 », 60 → « 60 ». */
export function frenchNumber(value: number): string {
  return String(Math.round(value * 100) / 100).replace('.', ',')
}

/**
 * Le texte tapé dit-il plus que le curseur ? « 8-10 », « max » ou « 27:58 »
 * oui : on les affiche tels quels. « 72.5 », « 70 kg » ou « 2min » non : on
 * affiche la valeur mise en forme (« 72,5 kg », « 2 min »).
 */
export function textSaysMore(text: string, value: number, formatted: string): boolean {
  const squash = (raw: string) => raw.toLowerCase().replace(/\s+/g, '').replace('.', ',')
  const trimmed = String(text ?? '').trim()
  if (!trimmed || squash(trimmed) === squash(formatted)) return false
  const plain = trimmed.match(/^(\d+(?:[.,]\d+)?)\s*(kg|reps?|s|sec|min)?$/i)
  return !(plain && Number(plain[1].replace(',', '.')) === value)
}

// ---------------------------------------------------------------------------
// Repos
// ---------------------------------------------------------------------------

export const REST_MIN = 5
export const REST_MAX = 300
export const REST_STEP = 5

/** Texte de repos en secondes (« 2 min », « 1 min 30 », « 90 s », « 90 »). `null` si vide. */
export function parseRest(text: string): number | null {
  const value = String(text ?? '').toLowerCase().trim()
  if (!value) return null
  const minutes = value.match(/(\d+)\s*(min|mn|m\b|'|’)/)
  if (minutes) {
    const after = value.slice((minutes.index ?? 0) + minutes[0].length).match(/\d+/)
    return Number(minutes[1]) * 60 + (after ? Number(after[0]) : 0)
  }
  return firstNumberIn(value)
}

/** 90 → « 1 min 30 », 120 → « 2 min », 45 → « 45 s ». */
export function formatRest(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  if (total < 60) return `${total} s`
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return rest === 0 ? `${minutes} min` : `${minutes} min ${String(rest).padStart(2, '0')}`
}

/**
 * Repos tel que noté, pour l'affichage : « 90 » → « 1 min 30 » (un nombre
 * seul au-delà de 10 est en secondes), « 2 » → « 2 min », le reste tel quel.
 */
export function displayRest(text: string | number | null | undefined): string {
  const trimmed = String(text ?? '').trim()
  if (!trimmed) return '—'
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const value = Number(trimmed.replace(',', '.'))
    return value <= 10 ? `${frenchNumber(value)} min` : formatRest(value)
  }
  // Séance en direct : le repos est gardé en secondes (« 85 s »).
  const seconds = trimmed.match(/^(\d+)\s*s$/)
  if (seconds) return formatRest(Number(seconds[1]))
  return trimmed
}

/** Charge telle que notée, pour l'affichage : « 0 » → « Poids du corps », « 62.5 » → « 62,5 kg ». */
export function displayWeight(text: string | number | null | undefined): string {
  const trimmed = String(text ?? '').trim()
  if (!trimmed) return '—'
  if (/poids du corps|pdc/i.test(trimmed)) return 'Poids du corps'
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const value = Number(trimmed.replace(',', '.'))
    return value === 0 ? 'Poids du corps' : `${frenchNumber(value)} kg`
  }
  return trimmed
}

// ---------------------------------------------------------------------------
// Durée de séance (minutes)
// ---------------------------------------------------------------------------

/** 45 → « 45 min », 90 → « 1 h 30 », 120 → « 2 h ». */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, wholeTotal(minutes))
  if (total < 60) return `${total} min`
  const hours = Math.floor(total / 60)
  const rest = total % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`
}

/** Durée d'une séance, secondes comprises : 27.97 → « 27 min 58 s », 61.5 → « 1 h 01 min 30 s ». */
export function formatExactDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes * 60))
  const seconds = total % 60
  if (seconds === 0) return formatDuration(total / 60)
  const whole = Math.floor(total / 60)
  const tail = `${String(seconds).padStart(2, '0')} s`
  if (whole < 60) return whole === 0 ? `${seconds} s` : `${whole} min ${tail}`
  return `${Math.floor(whole / 60)} h ${String(whole % 60).padStart(2, '0')} min ${tail}`
}

// ---------------------------------------------------------------------------
// Zones : ce que la valeur choisie veut dire
// ---------------------------------------------------------------------------

export type SliderZone = { label: string; tone: 'calm' | 'mid' | 'hot' }

/** Repères usuels en musculation : force, prise de muscle, endurance. */
export function repsZone(reps: number): SliderZone {
  if (reps <= 5) return { label: 'Force', tone: 'hot' }
  if (reps <= 12) return { label: 'Prise de muscle', tone: 'mid' }
  return { label: 'Endurance', tone: 'calm' }
}

/** Repos courts pour l'endurance, longs pour les charges lourdes. */
export function restZone(seconds: number): SliderZone {
  if (seconds < 60) return { label: 'Récup courte', tone: 'calm' }
  if (seconds <= 120) return { label: 'Récup classique', tone: 'mid' }
  return { label: 'Récup longue (lourd)', tone: 'hot' }
}

/** Repère sur le nombre de séries. */
export function setsZone(sets: number): SliderZone {
  if (sets <= 2) return { label: 'Échauffement ou rappel', tone: 'calm' }
  if (sets <= 5) return { label: 'Classique', tone: 'mid' }
  return { label: 'Gros volume', tone: 'hot' }
}

/** Comparaison avec la dernière fois, pour le petit message sous la charge. */
export function compareToLast(value: number, last: number | null): 'more' | 'same' | 'less' | null {
  if (last === null || last <= 0 || value <= 0) return null
  if (value > last) return 'more'
  if (value === last) return 'same'
  return 'less'
}

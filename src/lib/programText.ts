/**
 * Le programme d'une séance (hors musculation) reste un seul texte en base
 * (`details.exercises`), lisible tel quel partout :
 *
 *   Fractionné, Côtes
 *   Format : 8 tours, 40 s d'effort, 20 s de repos
 *   Bien s'échauffer avant.
 *
 * La première ligne vient des cartes, les lignes « Clé : … » des curseurs, le
 * reste est écrit librement. Ces fonctions font l'aller-retour. Pur et testé.
 */
import { normalizeExerciseName as normalize } from './exercisePicker'
import { formatRest, parseRest } from './sliderValues'

export type FactKey = 'Format' | 'Tenue' | 'Passages' | 'Cotation max'
const FACT_KEYS: readonly FactKey[] = ['Format', 'Tenue', 'Passages', 'Cotation max']

export type Program = {
  activities: string[]
  facts: Partial<Record<FactKey, string>>
  /** Texte libre, gardé au caractère près (la frappe en cours n'est pas retouchée). */
  notes: string
}

export function splitNames(text: string | undefined): string[] {
  return (text ?? '').split(',').map((name) => name.trim()).filter(Boolean)
}

export function parseProgram(text: string | undefined, known: readonly string[]): Program {
  const program: Program = { activities: [], facts: {}, notes: '' }
  const lines = (text ?? '').split('\n')
  const official = new Map(known.map((name) => [normalize(name), name]))

  const first = splitNames(lines[0]).map((name) => official.get(normalize(name)))
  if (first.length > 0 && first.every((name) => name !== undefined)) {
    program.activities = [...new Set(first as string[])]
    lines.shift()
  }

  while (lines.length > 0) {
    const key = FACT_KEYS.find((item) => lines[0].startsWith(`${item} : `))
    if (!key || program.facts[key] !== undefined) break
    program.facts[key] = lines[0].slice(key.length + 3)
    lines.shift()
  }

  program.notes = lines.join('\n')
  return program
}

export function buildProgram({ activities, facts, notes }: Program): string {
  const lines = activities.length > 0 ? [activities.join(', ')] : []
  for (const key of FACT_KEYS) {
    if (facts[key]) lines.push(`${key} : ${facts[key]}`)
  }
  if (notes !== '') lines.push(notes)
  return lines.join('\n')
}

/** Ajoute le nom s'il manque, le retire sinon (accents et casse ignorés). */
export function toggleName(names: readonly string[], name: string): string[] {
  const target = normalize(name)
  return names.some((item) => normalize(item) === target)
    ? names.filter((item) => normalize(item) !== target)
    : [...names, name]
}

/** Programme sur une seule ligne, pour les cartes de séance. */
export function programOneLine(text: string): string {
  return text.split('\n').map((line) => line.trim()).filter(Boolean).join(' · ')
}

// ---------------------------------------------------------------------------
// Intervalles : tours, effort, repos
// ---------------------------------------------------------------------------

export type Interval = { rounds: number; work: number; rest: number }

export const DEFAULT_INTERVAL: Interval = { rounds: 8, work: 40, rest: 20 }

export function formatInterval({ rounds, work, rest }: Interval): string {
  const effort = `${rounds} tour${rounds > 1 ? 's' : ''}, ${formatRest(work)} d'effort`
  return rest > 0 ? `${effort}, ${formatRest(rest)} de repos` : `${effort}, sans repos`
}

export function parseInterval(text: string | undefined): Interval | null {
  const parts = splitNames(text)
  const rounds = Number(parts.find((part) => /^\d+ tours?$/.test(part))?.match(/\d+/)?.[0])
  const work = parseRest(parts.find((part) => /effort/.test(part)) ?? '')
  const rest = parseRest(parts.find((part) => /de repos/.test(part)) ?? '')
  return rounds > 0 && work ? { rounds, work, rest: rest ?? 0 } : null
}

/** Durée totale en secondes ; en circuit, chaque tour passe par tous les exercices. */
export function intervalSeconds({ rounds, work, rest }: Interval, exercises = 1): number {
  return rounds * Math.max(1, exercises) * (work + rest)
}

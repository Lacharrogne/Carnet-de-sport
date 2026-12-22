import { useState } from 'react'
import { EXERCISE_LOADS, type LoadKind } from '../data/exerciseLoads'
import { EXERCISE_NAMES } from '../data/exerciseLibrary'
import { normalizeExerciseName } from './exercisePicker'

const LOAD_BY_NAME = new Map(
  (Object.keys(EXERCISE_LOADS) as LoadKind[]).flatMap((kind) =>
    Object.entries(EXERCISE_LOADS[kind]).map(([name, max]) => [normalizeExerciseName(name), { kind, max }] as const),
  ),
)
const LIBRARY = new Set(EXERCISE_NAMES.map(normalizeExerciseName))

/** Exercice de la bibliothèque sans charge habituelle (gainage, élévations…) : petites charges. */
const LIGHT = { kind: 'dumbbell', max: 40 } as const
/** Exercice tapé à la main : on ne sait pas, donc aussi haut qu'une machine à pile. */
const UNKNOWN = { kind: 'stack', max: 155 } as const

export type LoadRange = { max: number; step: number; resting: number }

/** Plus grand cran sur lequel la charge connue tombe juste (72,5 → 2,5 ; 73 → 1 ; 11,25 → 0,5 au plus fin). */
function stepFor(kind: LoadKind, reference: number): number {
  const steps = kind === 'plates' ? [2.5, 1, 0.5] : [1, 0.5]
  return steps.find((step) => Number.isInteger(Math.round((reference / step) * 1000) / 1000)) ?? 0.5
}

/**
 * Bornes du curseur de charge : le maximum habituel de l'exercice, agrandi si
 * la charge connue s'en approche. `resting` : position tant que rien n'est réglé.
 */
export function loadRange(exerciseName: string, reference: number): LoadRange {
  const key = normalizeExerciseName(exerciseName)
  const { kind, max } = LOAD_BY_NAME.get(key) ?? (LIBRARY.has(key) ? LIGHT : UNKNOWN)
  const needed = reference > max * 0.9 ? Math.ceil((reference * 1.2) / 10) * 10 : 0
  return { max: Math.max(max, needed), step: stepFor(kind, reference), resting: Math.round(max / 5) }
}

/**
 * Plage fixée à l'ouverture (elle ne bouge pas sous le doigt) ; `onTyped`
 * l'agrandit si une charge plus lourde est tapée au clavier.
 */
export function useLoadRange(exerciseName: string, reference: number) {
  const [opened, setOpened] = useState(reference)
  const range = loadRange(exerciseName, opened)
  const onTyped = (value: number | null) => {
    if (value !== null && value > range.max && value <= 1000) setOpened(value)
  }
  return { range, onTyped }
}

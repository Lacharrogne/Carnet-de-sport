/**
 * Machines à assistance (tractions et dips assistés) : le poids noté est celui
 * que la machine enlève. On progresse en en mettant moins, à l'inverse de tous
 * les autres exercices. Pur et testé.
 */
import type { StrengthExercise } from '../types/workout'
import { normalizeExerciseName } from './exercisePicker'
import { compareToLast, displayWeight, firstNumberIn, frenchNumber, weightRange, type SliderZone } from './sliderValues'

export const ASSISTED_NAMES = ['Tractions assistées', 'Dips assistés']

const ASSISTED = new Set(ASSISTED_NAMES.map(normalizeExerciseName))

/** Un cran de moins sur la pile d'une machine à assistance. */
const ASSISTANCE_STEP = 5

export function isAssisted(exerciseName: string): boolean {
  return ASSISTED.has(normalizeExerciseName(exerciseName))
}

/** Assistance un cran plus bas que la dernière fois, jamais sous zéro. */
export function lessAssistance(last: number): number {
  return Math.max(0, last - ASSISTANCE_STEP)
}

/** 25 → « 25 kg d'aide », 0 → « Sans aide ». */
export function formatAssistance(value: number): string {
  return value === 0 ? 'Sans aide' : `${frenchNumber(value)} kg d'aide`
}

/** Charge telle que notée, avec le mot « aide » sur une machine à assistance. */
export function displayLoad(exercise: Pick<StrengthExercise, 'name' | 'weight'>): string {
  if (!isAssisted(exercise.name)) return displayWeight(exercise.weight)
  if (/poids du corps|pdc/i.test(exercise.weight)) return formatAssistance(0)
  const value = /^\s*\d+([.,]\d+)?\s*(kg)?\s*$/i.test(exercise.weight) ? firstNumberIn(exercise.weight) : null
  return value === null ? displayWeight(exercise.weight) : formatAssistance(value)
}

/** Bornes du curseur : l'aide va facilement jusqu'à 80 kg, même la première fois. */
export function loadRange(reference: number, assisted: boolean) {
  return weightRange(assisted ? Math.max(50, reference) : reference)
}

/** Petit message sous le curseur : ce que la valeur change par rapport à la dernière fois. */
export function loadZone(value: number, last: number | null, assisted: boolean): SliderZone | null {
  if (last === null) return null
  if (assisted && last > 0 && value < last) {
    return { label: `${frenchNumber(last - value)} kg d'aide en moins`, tone: 'hot' }
  }
  const comparison = compareToLast(value, last)
  if (comparison === 'same') return { label: 'Comme la dernière fois', tone: 'mid' }
  if (comparison === 'more' && !assisted) {
    return { label: `+${frenchNumber(value - last)} kg sur la dernière fois`, tone: 'hot' }
  }
  return null
}

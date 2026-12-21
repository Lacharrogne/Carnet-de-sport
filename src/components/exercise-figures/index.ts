import { normalizeExerciseName } from '../../lib/exercisePicker'
import type { ExerciseFigure } from './figureTypes'
import { PECTORAUX_FIGURES } from './pectoraux'

export { ChloeFigure } from './ChloeFigure'
export type { ExerciseFigure } from './figureTypes'

/** Illustrations disponibles, par nom d'exercice de la bibliothèque. */
export const EXERCISE_FIGURES: Record<string, ExerciseFigure> = {
  ...PECTORAUX_FIGURES,
}

const byNormalizedName = new Map(
  Object.entries(EXERCISE_FIGURES).map(([name, figure]) => [normalizeExerciseName(name), figure]),
)

/** L'illustration d'un exercice, quelle que soit la casse ou l'accentuation. */
export function getExerciseFigure(name: string): ExerciseFigure | undefined {
  return byNormalizedName.get(normalizeExerciseName(name))
}

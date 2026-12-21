import { normalizeExerciseName } from '../../lib/exercisePicker'
import type { ExerciseFigure } from './figureTypes'
import { ABDOS_FIGURES } from './abdos'
import { BICEPS_FIGURES, TRICEPS_FIGURES } from './bras'
import { DOS_FIGURES } from './dos'
import { EPAULES_FIGURES } from './epaules'
import { JAMBES_FIGURES } from './jambes'
import { PECTORAUX_FIGURES } from './pectoraux'

export { ChloeFigure } from './ChloeFigure'
export type { ExerciseFigure } from './figureTypes'

/** Illustrations disponibles, par nom d'exercice de la bibliothèque. */
export const EXERCISE_FIGURES: Record<string, ExerciseFigure> = {
  ...PECTORAUX_FIGURES,
  ...DOS_FIGURES,
  ...EPAULES_FIGURES,
  ...BICEPS_FIGURES,
  ...TRICEPS_FIGURES,
  ...JAMBES_FIGURES,
  ...ABDOS_FIGURES,
}

const byNormalizedName = new Map(
  Object.entries(EXERCISE_FIGURES).map(([name, figure]) => [normalizeExerciseName(name), figure]),
)

/** L'illustration d'un exercice, quelle que soit la casse ou l'accentuation. */
export function getExerciseFigure(name: string): ExerciseFigure | undefined {
  return byNormalizedName.get(normalizeExerciseName(name))
}

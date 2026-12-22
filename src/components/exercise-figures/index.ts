import { normalizeExerciseName } from '../../lib/exercisePicker'
import type { SportCategoryId } from '../../types/workout'
import { AUTRE_FIGURES, ESCALADE_FIGURES, HIIT_FIGURES } from './activitiesAutres'
import {
  COURSE_FIGURES,
  MARCHE_FIGURES,
  RANDONNEE_FIGURES,
  TRAIL_FIGURES,
  VELO_FIGURES,
  VTT_FIGURES,
} from './activitiesDehors'
import { NATATION_FIGURES } from './activitiesEau'
import { YOGA_FIGURES } from './activitiesYoga'
import type { ExerciseFigure } from './figureTypes'
import { ABDOS_FIGURES } from './abdos'
import { BICEPS_FIGURES, TRICEPS_FIGURES } from './bras'
import { CORPS_ENTIER_FIGURES } from './corpsEntier'
import { DOS_FIGURES } from './dos'
import { EPAULES_FIGURES } from './epaules'
import { FESSIERS_FIGURES } from './fessiers'
import { MACHINE_FIGURES } from './machines'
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
  ...FESSIERS_FIGURES,
  ...ABDOS_FIGURES,
  ...CORPS_ENTIER_FIGURES,
  ...MACHINE_FIGURES,
}

const byNormalizedName = new Map(
  Object.entries(EXERCISE_FIGURES).map(([name, figure]) => [normalizeExerciseName(name), figure]),
)

/** L'illustration d'un exercice, quelle que soit la casse ou l'accentuation. */
export function getExerciseFigure(name: string): ExerciseFigure | undefined {
  return byNormalizedName.get(normalizeExerciseName(name))
}

/** Illustrations des autres sports : un même nom (« Montées ») change de dessin selon le sport. */
const ACTIVITY_FIGURES: Partial<Record<SportCategoryId, Record<string, ExerciseFigure>>> = {
  course: COURSE_FIGURES,
  trail: TRAIL_FIGURES,
  marche: MARCHE_FIGURES,
  randonnee: RANDONNEE_FIGURES,
  velo: VELO_FIGURES,
  vtt: VTT_FIGURES,
  natation: NATATION_FIGURES,
  hiit: HIIT_FIGURES,
  yoga: YOGA_FIGURES,
  escalade: ESCALADE_FIGURES,
  autre: AUTRE_FIGURES,
}

/** L'illustration d'une activité d'un sport, sinon celle de l'exercice du même nom. */
export function getActivityFigure(category: SportCategoryId, name: string): ExerciseFigure | undefined {
  return ACTIVITY_FIGURES[category]?.[name] ?? getExerciseFigure(name)
}

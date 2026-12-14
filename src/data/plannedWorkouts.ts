import type { PlannedWorkout } from '../types/plannedWorkout'
import { daysAhead } from './demoDates'

/** Séances prévues du mode démo, pour que « Prochaine séance » ne soit pas vide. */
export const DEMO_PLANNED_WORKOUTS: PlannedWorkout[] = [
  {
    id: 'demo-plan-1',
    title: 'Fractionné 8 × 400 m',
    category: 'course',
    date: daysAhead(1),
    duration: 40,
    objective: 'Gagner en vitesse',
  },
  {
    id: 'demo-plan-2',
    title: 'Bas du corps',
    category: 'musculation',
    date: daysAhead(3),
    duration: 55,
    objective: 'Squat à 92,5 kg',
  },
]

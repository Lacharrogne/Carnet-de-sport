import type { Workout } from '../types/workout'

/**
 * Pont sport → recettes : après une grosse séance (aujourd'hui ou hier), le
 * tableau de bord propose un dîner de récupération riche en protéines dans le
 * Carnet de recettes (`/recipes?tri=proteines&source=sport`).
 */
export const RECOVERY_RECIPES_PATH = '/recipes?tri=proteines&source=sport'

/** Une séance mérite-t-elle un repas de récupération ? */
export function isDemandingWorkout(workout: Workout): boolean {
  if (workout.duration >= 60) return true
  if (workout.intensity === 'Difficile' && workout.duration >= 30) return true
  if (workout.category === 'musculation' && workout.duration >= 45) return true
  return false
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * La séance exigeante la plus récente d'aujourd'hui ou d'hier, sinon `null`.
 * Les séances datées dans le futur (erreur de saisie) sont ignorées.
 */
export function getRecoveryWorkout(
  workouts: Workout[],
  now: Date = new Date(),
): { workout: Workout; when: 'today' | 'yesterday' } | null {
  const today = toLocalDateKey(now)
  const yesterdayDate = new Date(now)
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)
  const yesterday = toLocalDateKey(yesterdayDate)

  const candidates = workouts
    .filter((workout) => workout.date === today || workout.date === yesterday)
    .filter(isDemandingWorkout)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1
      return b.duration - a.duration
    })

  const workout = candidates[0]
  if (!workout) return null
  return { workout, when: workout.date === today ? 'today' : 'yesterday' }
}

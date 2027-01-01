import type {
  SportCategoryId,
  Workout,
  WorkoutIntensity,
} from '../types/workout'
import type { CalorieFormula, FitnessGoal, HealthProfile } from '../types/health'

/**
 * Valeurs MET (Metabolic Equivalent of Task) indicatives par sport. La dépense
 * énergétique se calcule ensuite : kcal ≈ MET × poids(kg) × durée(h).
 * Valeurs volontairement prudentes, alignées sur le Compendium of Physical
 * Activities. Restent une estimation, pas une mesure.
 */
const MET_BY_CATEGORY: Record<SportCategoryId, number> = {
  musculation: 5,
  course: 9.8,
  trail: 10,
  marche: 3.8,
  randonnee: 6,
  velo: 7.5,
  vtt: 8.5,
  natation: 8,
  hiit: 8,
  yoga: 3,
  escalade: 7.5,
  autre: 5,
}

/** Ajuste la dépense selon l'intensité ressentie de la séance. */
const INTENSITY_FACTOR: Record<WorkoutIntensity, number> = {
  Facile: 0.85,
  Moyenne: 1,
  Difficile: 1.2,
}

/** Estimation des calories brûlées sur une séance (kcal). */
export function estimateWorkoutCalories(
  workout: Workout,
  weightKg: number,
): number {
  if (weightKg <= 0 || workout.duration <= 0) {
    return 0
  }

  const met = MET_BY_CATEGORY[workout.category] ?? 5
  const factor = INTENSITY_FACTOR[workout.intensity] ?? 1
  const hours = workout.duration / 60

  return Math.round(met * factor * weightKg * hours)
}

/** Somme des calories brûlées sur une liste de séances. */
export function getTotalCalories(
  workouts: Workout[],
  weightKg: number,
): number {
  return workouts.reduce((total, workout) => {
    return total + estimateWorkoutCalories(workout, weightKg)
  }, 0)
}

const ACTIVITY_FACTORS: Record<HealthProfile['activityLevel'], number> = {
  sedentaire: 1.2,
  leger: 1.375,
  modere: 1.55,
  actif: 1.725,
  'tres-actif': 1.9,
}

/** Terme de la formule de Mifflin-St Jeor qui change d'une formule à l'autre. */
const FORMULA_TERMS: Record<CalorieFormula, number> = { femme: -161, homme: 5 }

/** Deux bornes en kcal, égales dès qu'une formule est choisie. */
export type CalorieRange = { low: number; high: number }

/**
 * Dépense énergétique journalière totale (TDEE) : métabolisme de base (Mifflin-
 * St Jeor) × facteur d'activité. C'est le nombre de calories de « maintien ».
 */
function maintenanceFor(profile: HealthProfile, formula: CalorieFormula): number {
  const height = Math.max(profile.height, 1)
  const weight = Math.max(profile.weight, 1)
  const age = Math.max(profile.age, 1)

  const basalMetabolicRate = 10 * weight + 6.25 * height - 5 * age + FORMULA_TERMS[formula]

  return Math.round(basalMetabolicRate * ACTIVITY_FACTORS[profile.activityLevel])
}

/** Sans formule choisie : du résultat « femme » au résultat « homme », toujours plus élevé. */
export function getMaintenanceCalories(profile: HealthProfile): CalorieRange {
  return {
    low: maintenanceFor(profile, profile.calorieFormula ?? 'femme'),
    high: maintenanceFor(profile, profile.calorieFormula ?? 'homme'),
  }
}

/** « 2 594 kcal », ou « 2 336 à 2 594 kcal » sans formule choisie. */
export function formatCalorieRange({ low, high }: CalorieRange): string {
  const format = (value: number) => new Intl.NumberFormat('fr-FR').format(value)
  return low === high ? `${format(low)}\u00a0kcal` : `${format(low)} à ${format(high)}\u00a0kcal`
}

/** D'où vient la dépense quotidienne affichée. */
export function describeFormula({ calorieFormula }: HealthProfile): string {
  return calorieFormula
    ? `La dépense quotidienne suit la formule pour ${calorieFormula === 'femme' ? 'une femme' : 'un homme'}, choisie dans votre profil.`
    : 'La dépense quotidienne va du résultat de la formule pour une femme à celui de la formule pour un homme. Pour un seul chiffre, choisissez une formule dans «\u00a0Votre profil de base\u00a0».'
}

export type CalorieTarget = {
  /** Calories de maintien (TDEE). */
  maintenance: CalorieRange
  /** Calories cibles selon l'objectif. */
  target: CalorieRange
  /** Écart quotidien vs maintien (négatif = déficit). */
  delta: number
  /** Libellé court de la stratégie. */
  label: string
}

/** Cible calorique quotidienne conseillée selon l'objectif principal. */
export function getCalorieTarget(profile: HealthProfile): CalorieTarget {
  const maintenance = getMaintenanceCalories(profile)

  const strategyByGoal: Record<FitnessGoal, { delta: number; label: string }> =
    {
      'perte-de-poids': { delta: -400, label: 'Déficit léger' },
      'prise-de-muscle': { delta: 300, label: 'Léger surplus' },
      endurance: { delta: 0, label: 'Maintien' },
      'bien-etre': { delta: 0, label: 'Maintien' },
      performance: { delta: 0, label: 'Maintien' },
    }

  const strategy = strategyByGoal[profile.goal]
  const targetFor = (calories: number) => Math.max(calories + strategy.delta, 1000)

  return {
    maintenance,
    target: { low: targetFor(maintenance.low), high: targetFor(maintenance.high) },
    delta: strategy.delta,
    label: strategy.label,
  }
}

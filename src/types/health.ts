export type FitnessGoal =
  | 'perte-de-poids'
  | 'prise-de-muscle'
  | 'endurance'
  | 'bien-etre'
  | 'performance'

export type ActivityLevel =
  | 'sedentaire'
  | 'leger'
  | 'modere'
  | 'actif'
  | 'tres-actif'

/** Formule de la dépense quotidienne : sert à ce calcul seulement. */
export type CalorieFormula = 'femme' | 'homme'

export type HealthProfile = {
  height: number
  weight: number
  age: number
  goal: FitnessGoal
  activityLevel: ActivityLevel
  /** Poids cible en kg (0 = non défini). */
  goalWeight: number
  /** `null` : pas de réponse, ou « je préfère ne pas répondre ». Migration 0042. */
  calorieFormula: CalorieFormula | null
}

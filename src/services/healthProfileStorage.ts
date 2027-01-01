import { supabase } from './supabaseClient'
import type { HealthProfile } from '../types/health'
import { wholeBetween } from '../lib/dbValues'

export const DEFAULT_HEALTH_PROFILE: HealthProfile = {
  height: 175,
  weight: 70,
  age: 25,
  goal: 'bien-etre',
  activityLevel: 'modere',
  goalWeight: 0,
  calorieFormula: null,
}

/** Rien n'a encore été rempli : taille, poids et âge sont ceux de départ, pas ceux de la personne. */
export const isDefaultProfile = (profile: HealthProfile) =>
  (['height', 'weight', 'age'] as const).every((key) => profile[key] === DEFAULT_HEALTH_PROFILE[key])

type HealthProfileRow = {
  user_id: string
  height_cm: number | null
  weight_kg: number | null
  age: number | null
  activity_level: HealthProfile['activityLevel'] | null
  main_goal: HealthProfile['goal'] | null
  goal_weight_kg: number | null
  calorie_formula?: HealthProfile['calorieFormula']
  updated_at: string
}

function mapHealthProfileRowToHealthProfile(
  row: HealthProfileRow,
): HealthProfile {
  return {
    height: row.height_cm ?? DEFAULT_HEALTH_PROFILE.height,
    weight: Number(row.weight_kg ?? DEFAULT_HEALTH_PROFILE.weight),
    age: row.age ?? DEFAULT_HEALTH_PROFILE.age,
    activityLevel:
      row.activity_level ?? DEFAULT_HEALTH_PROFILE.activityLevel,
    goal: row.main_goal ?? DEFAULT_HEALTH_PROFILE.goal,
    goalWeight: Number(row.goal_weight_kg ?? DEFAULT_HEALTH_PROFILE.goalWeight),
    calorieFormula: row.calorie_formula ?? null,
  }
}

/** Colonnes à écrire : seulement celles des champs fournis, les autres restent telles quelles. */
function mapHealthProfileToUpsert(
  profile: Partial<HealthProfile>,
  userId: string,
): Partial<HealthProfileRow> {
  const row: Partial<HealthProfileRow> = { user_id: userId, updated_at: new Date().toISOString() }
  const { height, weight, age, activityLevel, goal, goalWeight, calorieFormula } = profile

  if (height !== undefined) {
    row.height_cm = wholeBetween(height, 1, 300, DEFAULT_HEALTH_PROFILE.height)
  }
  if (weight !== undefined) row.weight_kg = weight
  if (age !== undefined) row.age = wholeBetween(age, 1, 120, DEFAULT_HEALTH_PROFILE.age)
  if (activityLevel !== undefined) row.activity_level = activityLevel
  if (goal !== undefined) row.main_goal = goal
  if (goalWeight !== undefined) {
    row.goal_weight_kg = goalWeight > 0 && goalWeight < 1000 ? goalWeight : null
  }
  if (calorieFormula !== undefined) row.calorie_formula = calorieFormula
  return row
}

export async function getRemoteHealthProfile(userId: string) {
  const { data, error } = await supabase
    .from('health_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    console.error('Erreur récupération profil santé Supabase :', error)
    throw error
  }

  if (!data) {
    return null
  }

  return mapHealthProfileRowToHealthProfile(data as HealthProfileRow)
}

export async function saveRemoteHealthProfile(
  profile: Partial<HealthProfile>,
  userId: string,
) {
  const row = mapHealthProfileToUpsert(profile, userId)

  const { error } = await supabase
    .from('health_profiles')
    .upsert(row, { onConflict: 'user_id' })

  if (error) {
    console.error('Erreur sauvegarde profil santé Supabase :', error)
    throw error
  }
}
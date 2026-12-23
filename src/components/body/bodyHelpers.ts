import { getDateKey } from '../../lib/dateKeys'
import type { BodyWeightEntry } from '../../types/bodyWeight'
import type { ActivityLevel,FitnessGoal,HealthProfile } from '../../types/health'

export const goalLabels: Record<FitnessGoal, string> = {
  'perte-de-poids': 'Perte de poids',
  'prise-de-muscle': 'Prise de muscle',
  endurance: 'Endurance',
  'bien-etre': 'Bien-être',
  performance: 'Performance',
}

export const activityLabels: Record<ActivityLevel, string> = {
  sedentaire: 'Sédentaire',
  leger: 'Activité légère',
  modere: 'Activité modérée',
  actif: 'Actif',
  'tres-actif': 'Très actif',
}

export const cardioCategories = ['course', 'natation', 'football', 'velo', 'marche']

/** Texte de projection vers l'objectif à partir du rythme observé. */
export function getWeightProjection(
  entries: BodyWeightEntry[],
  goalWeight: number,
): string | null {
  if (entries.length < 2 || goalWeight <= 0) {
    return null
  }

  const first = entries[0]
  const last = entries[entries.length - 1]
  const remaining = last.weight - goalWeight

  if (Math.abs(remaining) < 0.2) {
    return 'Objectif de poids atteint. Bravo, à toi de le stabiliser 💪'
  }

  const daysBetween =
    (new Date(`${last.date}T00:00:00`).getTime() -
      new Date(`${first.date}T00:00:00`).getTime()) /
    86_400_000

  if (daysBetween <= 0) {
    return null
  }

  const weeklyChange = ((last.weight - first.weight) / daysBetween) * 7

  const needsToLose = remaining > 0
  const goingRightWay = needsToLose ? weeklyChange < -0.05 : weeklyChange > 0.05

  if (!goingRightWay) {
    return needsToLose
      ? 'Ton rythme actuel ne descend pas vers ton objectif. Un léger déficit calorique et de la régularité aideront.'
      : 'Ton rythme actuel ne monte pas vers ton objectif. Un léger surplus calorique et du renforcement aideront.'
  }

  const weeks = Math.abs(remaining / weeklyChange)
  const targetDate = new Date(`${last.date}T00:00:00`)
  targetDate.setDate(targetDate.getDate() + Math.round(weeks * 7))

  const roundedWeeks = Math.max(1, Math.round(weeks))

  return `À ce rythme (~${formatWeight(Math.abs(weeklyChange))} kg/semaine), objectif atteint dans ~${roundedWeeks} semaine${
    roundedWeeks > 1 ? 's' : ''
  } (vers le ${formatLongDate(getDateKey(targetDate))}).`
}

export function getTodayKey() {
  return getDateKey(new Date())
}

export function formatShortDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(`${date}T00:00:00`))
}

export function formatLongDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

export function formatWeight(value: number) {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 1,
  }).format(value)
}

export function getBmiLabel(bmi: number) {
  if (bmi <= 0) return 'Non renseigné'
  if (bmi < 18.5) return 'Bas'
  if (bmi < 25) return 'Standard'
  if (bmi < 30) return 'Élevé'

  return 'Très élevé'
}

export function getEstimatedMetabolism(profile: HealthProfile) {
  const height = Math.max(profile.height, 1)
  const weight = Math.max(profile.weight, 1)
  const age = Math.max(profile.age, 1)

  const base = 10 * weight + 6.25 * height - 5 * age + 5

  const multiplierByActivity: Record<ActivityLevel, number> = {
    sedentaire: 1.2,
    leger: 1.375,
    modere: 1.55,
    actif: 1.725,
    'tres-actif': 1.9,
  }

  return Math.round(base * multiplierByActivity[profile.activityLevel])
}

export function getBodySuggestion(
  strengthWorkouts: number,
  cardioWorkouts: number,
  mobilityWorkouts: number,
) {
  if (strengthWorkouts === 0 && cardioWorkouts === 0) {
    return 'Commence par une petite séance simple : 20 minutes de marche, de mobilité ou de musculation légère.'
  }

  if (strengthWorkouts > cardioWorkouts + 2) {
    return 'Tu travailles beaucoup la force. Ajoute une séance cardio courte pour mieux équilibrer ton profil.'
  }

  if (cardioWorkouts > strengthWorkouts + 2) {
    return 'Ton cardio est bien présent. Tu pourrais ajouter une séance de renforcement pour équilibrer ton corps.'
  }

  if (mobilityWorkouts === 0) {
    return 'Tu n’as pas encore de séance mobilité. Une courte séance d’étirements pourrait améliorer ta récupération.'
  }

  return 'Ton profil est assez équilibré. Continue à varier les séances pour progresser sans te lasser.'
}

export function getGoalSuggestion(goal: FitnessGoal) {
  if (goal === 'perte-de-poids') {
    return 'Privilégie des recettes rassasiantes, riches en protéines et en légumes, tout en gardant du plaisir dans l’assiette.'
  }

  if (goal === 'prise-de-muscle') {
    return 'Pense à des repas plus riches en protéines et en glucides de qualité pour soutenir la récupération et la progression.'
  }

  if (goal === 'endurance') {
    return 'Mise sur des repas digestes, avec de bons glucides, pour garder de l’énergie sur les séances longues.'
  }

  if (goal === 'performance') {
    return 'L’objectif est de mieux organiser énergie, récupération et régularité autour de tes entraînements.'
  }

  return 'Cherche surtout une alimentation simple, régulière et agréable pour accompagner ton bien-être au quotidien.'
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value)
}

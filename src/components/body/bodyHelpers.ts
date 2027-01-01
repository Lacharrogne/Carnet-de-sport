import { getDateKey } from '../../lib/dateKeys'
import type { BodyWeightEntry } from '../../types/bodyWeight'
import type { SportCategoryId } from '../../types/workout'
import type { ActivityLevel,FitnessGoal } from '../../types/health'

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

/** Les mêmes sports que les défis cardio (HIIT compris). */
export const cardioCategories: SportCategoryId[] = [
  'course', 'trail', 'marche', 'randonnee', 'velo', 'vtt', 'natation', 'hiit',
]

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
    return 'Objectif de poids atteint. Bravo, à vous de le stabiliser 💪'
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
      ? 'Votre rythme actuel ne descend pas vers votre objectif. Un léger déficit calorique et de la régularité aideront.'
      : 'Votre rythme actuel ne monte pas vers votre objectif. Un léger surplus calorique et du renforcement aideront.'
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

export function getBodySuggestion(
  strengthWorkouts: number,
  cardioWorkouts: number,
  mobilityWorkouts: number,
) {
  if (strengthWorkouts === 0 && cardioWorkouts === 0) {
    return 'Commencez par une petite séance simple\u00a0: 20 minutes de marche, de mobilité ou de musculation légère.'
  }

  if (strengthWorkouts > cardioWorkouts + 2) {
    return 'Vous travaillez beaucoup la force. Ajoutez une séance cardio courte pour mieux équilibrer votre profil.'
  }

  if (cardioWorkouts > strengthWorkouts + 2) {
    return 'Votre cardio est bien présent. Vous pourriez ajouter une séance de renforcement pour équilibrer votre corps.'
  }

  if (mobilityWorkouts === 0) {
    return 'Vous n’avez pas encore de séance mobilité. Une courte séance d’étirements pourrait améliorer votre récupération.'
  }

  return 'Votre profil est assez équilibré. Continuez à varier les séances pour progresser sans vous lasser.'
}

export function getGoalSuggestion(goal: FitnessGoal) {
  if (goal === 'perte-de-poids') {
    return 'Privilégiez des recettes rassasiantes, riches en protéines et en légumes, tout en gardant du plaisir dans l’assiette.'
  }

  if (goal === 'prise-de-muscle') {
    return 'Pensez à des repas plus riches en protéines et en glucides de qualité pour soutenir la récupération et la progression.'
  }

  if (goal === 'endurance') {
    return 'Mise sur des repas digestes, avec de bons glucides, pour garder de l’énergie sur les séances longues.'
  }

  if (goal === 'performance') {
    return 'L’objectif est de mieux organiser énergie, récupération et régularité autour de vos entraînements.'
  }

  return 'Cherchez surtout une alimentation simple, régulière et agréable pour accompagner votre bien-être au quotidien.'
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value)
}

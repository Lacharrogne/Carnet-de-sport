import { countLabel } from '../../lib/countLabel'
import type { ReactNode } from 'react'
import { displayRest, displayWeight } from '../../lib/sliderValues'
import type { StrengthExercise,Workout } from '../../types/workout'
import {
  formatDistance,
  getElevationLabel,
  getPaceLabel,
  getSportDetailMode,
} from '../../utils/sportDetails'

export type TrendConfig = {
  icon: string
  label: string
  className: string
}

export type OtherDetailItem = {
  label: string
  value: ReactNode
}

export const trendConfig: Record<Workout['trend'], TrendConfig> = {
  progress: {
    icon: '📈',
    label: 'Progression',
    className: 'border-azur-400/20 bg-azur-400/10 text-azur-700',
  },
  stable: {
    icon: '⚖️',
    label: 'Stable',
    className: 'border-azur-400/20 bg-azur-400/10 text-azur-700',
  },
  regress: {
    icon: '📉',
    label: 'Régression',
    className: 'border-orange-400/20 bg-orange-400/10 text-orange-700',
  },
  record: {
    icon: '🔥',
    label: 'Record',
    className: 'border-red-400/20 bg-red-400/10 text-red-700',
  },
  first: {
    icon: '🌱',
    label: 'Première séance',
    className: 'border-lime-400/20 bg-lime-400/10 text-lime-700',
  },
}

export function getOtherDetailsItems(workout: Workout): OtherDetailItem[] {
  const details = workout.details

  if (!details) {
    return []
  }

  const detailMode = getSportDetailMode(workout.category)

  const exercisesLabel =
    detailMode === 'strength'
      ? 'Exercices'
      : detailMode === 'mobility'
        ? 'Programme'
        : detailMode === 'simple'
          ? 'Détails'
          : 'Programme'

  const items: Array<OtherDetailItem | null> = [
    details.exercises
      ? {
          label: exercisesLabel,
          value: details.exercises,
        }
      : null,

    details.distance
      ? {
          label: 'Distance',
          value: formatDistance(details.distance, workout.category),
        }
      : null,

    details.pace
      ? {
          label: getPaceLabel(workout.category),
          value: details.pace,
        }
      : null,

    details.swimmingStyle
      ? {
          label: 'Nage',
          value: details.swimmingStyle,
        }
      : null,

    details.elevation
      ? {
          label: getElevationLabel(workout.category),
          value: `${details.elevation} m`,
        }
      : null,

    details.bodyZones
      ? {
          label: 'Zones travaillées',
          value: details.bodyZones,
        }
      : null,

    details.position
      ? {
          label: 'Poste',
          value: details.position,
        }
      : null,

    details.goals !== undefined
      ? {
          label: 'Buts',
          value: details.goals,
        }
      : null,

    details.assists !== undefined
      ? {
          label: 'Passes',
          value: details.assists,
        }
      : null,
  ]

  return items.filter((item): item is OtherDetailItem => item !== null)
}

export function getTotalVolume(exercises: StrengthExercise[]): number {
  return exercises.reduce((total, exercise) => {
    return total + getExerciseVolume(exercise)
  }, 0)
}

export function getExerciseVolume(exercise: StrengthExercise): number {
  const sets = parseSportNumber(exercise.sets)
  const reps = parseSportNumber(exercise.reps)
  const weight = parseSportNumber(exercise.weight)

  if (!sets || !reps || !weight) {
    return 0
  }

  return sets * reps * weight
}

export function getTotalSets(exercises: StrengthExercise[]): number {
  return exercises.reduce((total, exercise) => {
    return total + parseSportNumber(exercise.sets)
  }, 0)
}

export function getHeaviestExercise(
  exercises: StrengthExercise[],
): StrengthExercise | null {
  return exercises.reduce<StrengthExercise | null>((bestExercise, exercise) => {
    const currentWeight = parseSportNumber(exercise.weight)
    const bestWeight = bestExercise ? parseSportNumber(bestExercise.weight) : 0

    if (currentWeight > bestWeight) {
      return exercise
    }

    return bestExercise
  }, null)
}

export function getBestVolumeExercise(
  exercises: StrengthExercise[],
): StrengthExercise | null {
  return exercises.reduce<StrengthExercise | null>((bestExercise, exercise) => {
    const currentVolume = getExerciseVolume(exercise)
    const bestVolume = bestExercise ? getExerciseVolume(bestExercise) : 0

    if (currentVolume > bestVolume) {
      return exercise
    }

    return bestExercise
  }, null)
}

export function getAverageReps(exercises: StrengthExercise[]): number {
  if (exercises.length === 0) {
    return 0
  }

  const totalReps = exercises.reduce((total, exercise) => {
    return total + parseSportNumber(exercise.reps)
  }, 0)

  return Math.round(totalReps / exercises.length)
}

export function getWorkoutAnalysisItems({
  workout,
  totalVolume,
  totalSets,
  heaviestExercise,
  bestVolumeExercise,
  exercisesCount,
}: {
  workout: Workout
  totalVolume: number
  totalSets: number
  heaviestExercise: StrengthExercise | null
  bestVolumeExercise: StrengthExercise | null
  exercisesCount: number
}) {
  const items: Array<{
    icon: string
    title: string
    text: string
  }> = []

  const detailMode = getSportDetailMode(workout.category)
  const details = workout.details

  if (workout.duration < 30) {
    items.push({
      icon: '⚡',
      title: 'Séance courte',
      text: 'Format rapide\u00a0: parfait pour garder le rythme même quand vous avez peu de temps.',
    })
  } else if (workout.duration >= 60) {
    items.push({
      icon: '🔥',
      title: 'Séance complète',
      text: 'Grosse séance\u00a0: vous avez pris le temps de travailler en profondeur.',
    })
  } else {
    items.push({
      icon: '✅',
      title: 'Séance équilibrée',
      text: 'Durée correcte\u00a0: bon compromis entre efficacité et régularité.',
    })
  }

  if (detailMode === 'strength' && exercisesCount > 0) {
    items.push({
      icon: '🏋️',
      title: 'Volume de travail',
      text:
        totalVolume > 0
          ? `Vous avez réalisé environ ${formatNumber(
              totalVolume,
            )} kg de volume sur ${countLabel(totalSets, 'série')}.`
          : `Vous avez réalisé ${countLabel(totalSets, 'série')} sur ${exercisesCount} exercice${
              exercisesCount > 1 ? 's' : ''
            }.`,
    })
  }

  if (detailMode === 'strength' && heaviestExercise) {
    items.push({
      icon: '💪',
      title: 'Charge la plus lourde',
      text: `${heaviestExercise.name || 'Un exercice'} ressort avec la charge la plus élevée\u00a0: ${formatWeight(
        heaviestExercise.weight,
      )}.`,
    })
  }

  if (detailMode === 'strength' && bestVolumeExercise) {
    items.push({
      icon: '📊',
      title: 'Exercice dominant',
      text: `${
        bestVolumeExercise.name || 'Un exercice'
      } représente le plus gros volume de cette séance.`,
    })
  }

  if (
    (detailMode === 'endurance' ||
      detailMode === 'bike' ||
      detailMode === 'swim') &&
    details?.distance
  ) {
    items.push({
      icon:
        detailMode === 'bike' ? '🚴' : detailMode === 'swim' ? '🏊' : '🏃',
      title: 'Distance travaillée',
      text: `Vous avez enregistré ${formatDistance(details.distance, workout.category)}, ce qui permet de suivre votre volume d’endurance.`,
    })
  }

  if (
    (detailMode === 'endurance' ||
      detailMode === 'bike' ||
      detailMode === 'climb') &&
    details?.elevation
  ) {
    items.push({
      icon: '⛰️',
      title: 'Travail en relief',
      text: `${getElevationLabel(workout.category)} indiqué\u00a0: ${
        details.elevation
      } m. Cela montre une séance plus exigeante qu’une séance plate.`,
    })
  }

  if (detailMode === 'mobility' && details?.bodyZones) {
    items.push({
      icon: '🧘',
      title: 'Mobilité ciblée',
      text: `Vous avez travaillé\u00a0: ${details.bodyZones}. C’est utile pour équilibrer votre entraînement et améliorer votre récupération.`,
    })
  }

  if (detailMode === 'climb') {
    items.push({
      icon: '🧗',
      title: 'Séance technique',
      text: 'L’escalade combine force, gainage, coordination et mental. Notez les voies ou blocs pour mieux suivre votre progression.',
    })
  }

  if (workout.trend === 'progress') {
    items.push({
      icon: '📈',
      title: 'Bonne dynamique',
      text: 'La séance est notée en progression\u00a0: vous pouvez vous appuyer dessus pour continuer à monter doucement.',
    })
  }

  if (workout.trend === 'regress') {
    items.push({
      icon: '🧠',
      title: 'Séance à analyser',
      text: 'La séance est marquée en régression\u00a0: fatigue, récupération ou intensité trop élevée peuvent expliquer ça.',
    })
  }

  if (workout.trend === 'record') {
    items.push({
      icon: '🏆',
      title: 'Record détecté',
      text: 'Très grosse séance\u00a0: pensez à bien récupérer avant de chercher à refaire mieux.',
    })
  }

  if (items.length === 0) {
    items.push({
      icon: '📝',
      title: 'Analyse en attente',
      text: 'Ajoutez plus de détails à votre séance pour obtenir une analyse plus précise.',
    })
  }

  return items.slice(0, 4)
}

export function parseSportNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) {
    return 0
  }

  const normalizedValue = String(value).trim().replace(',', '.')
  const match = normalizedValue.match(/\d+(\.\d+)?/)

  if (!match) {
    return 0
  }

  return Number(match[0])
}

export function formatDisplayValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '—'
  }

  const trimmedValue = String(value).trim()

  return trimmedValue || '—'
}

export function formatWeight(value: string | number | null | undefined): string {
  return displayWeight(value)
}

export function formatRest(value: string | number | null | undefined): string {
  return displayRest(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(value)
}

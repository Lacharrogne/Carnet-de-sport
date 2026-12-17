import type { PlannedWorkout } from '../../types/plannedWorkout'
import type {
  SportCategoryId,
  StrengthExercise,
  WorkoutDetails,
} from '../../types/workout'
import { getSportDetailMode } from '../../utils/sportDetails'

export type StrengthExerciseField = keyof Omit<StrengthExercise, 'id'>

export const strengthExerciseFieldOrder: StrengthExerciseField[] = [
  'name',
  'sets',
  'reps',
  'weight',
  'rest',
  'notes',
]

export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function createEmptyStrengthExercise(): StrengthExercise {
  return {
    id: createId(),
    name: '',
    sets: '',
    reps: '',
    weight: '',
    rest: '',
    notes: '',
  }
}

export type TextFieldProps = {
  label: string
  value: string
  placeholder: string
  onChange: (value: string) => void
  type?: 'text' | 'number'
}

export function buildWorkoutDetails({
  category,
  exercises,
  distance,
  pace,
  swimmingStyle,
  elevation,
  bodyZones,
  strengthExercises,
}: {
  category: SportCategoryId
  exercises: string
  distance: string
  pace: string
  swimmingStyle: string
  elevation: string
  bodyZones: string
  strengthExercises: StrengthExercise[]
}): WorkoutDetails | undefined {
const detailMode = getSportDetailMode(category)
  const cleanedDetails: WorkoutDetails = {}

  const cleanedExercises = exercises.trim()
  const cleanedPace = pace.trim()
  const cleanedSwimmingStyle = swimmingStyle.trim()
  const cleanedBodyZones = bodyZones.trim()
  const cleanedDistance = parseOptionalNumber(distance)
  const cleanedElevation = parseOptionalNumber(elevation)

  if (detailMode === 'strength') {
    if (cleanedBodyZones) {
      cleanedDetails.bodyZones = cleanedBodyZones
    }

    const cleanedStrengthExercises = strengthExercises
      .map((exercise) => ({
        ...exercise,
        name: exercise.name.trim(),
        sets: exercise.sets.trim(),
        reps: exercise.reps.trim(),
        weight: exercise.weight.trim(),
        rest: exercise.rest.trim(),
        notes: exercise.notes.trim(),
      }))
      .filter((exercise) => {
        return (
          exercise.name ||
          exercise.sets ||
          exercise.reps ||
          exercise.weight ||
          exercise.rest ||
          exercise.notes
        )
      })

    if (cleanedStrengthExercises.length > 0) {
      cleanedDetails.strengthExercises = cleanedStrengthExercises
    }

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'endurance' || detailMode === 'bike') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (cleanedDistance) cleanedDetails.distance = cleanedDistance
    if (cleanedPace) cleanedDetails.pace = cleanedPace
    if (cleanedElevation) cleanedDetails.elevation = cleanedElevation
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'swim') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (cleanedDistance) cleanedDetails.distance = cleanedDistance
    if (cleanedSwimmingStyle) {
      cleanedDetails.swimmingStyle = cleanedSwimmingStyle
    }
    if (cleanedPace) cleanedDetails.pace = cleanedPace
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'mobility' || detailMode === 'simple') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'climb') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (cleanedElevation) cleanedDetails.elevation = cleanedElevation
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
}

export function hasWorkoutDetails(details: WorkoutDetails) {
  return Object.values(details).some((value) => {
    if (Array.isArray(value)) {
      return value.length > 0
    }

    return value !== undefined && value !== null && value !== ''
  })
}

export function getPlannedWorkoutDetailItems(plannedWorkout: PlannedWorkout) {
  const details = plannedWorkout.details

  if (!details) {
    return []
  }

  const category = String(plannedWorkout.category)
  const items: Array<{ label: string; value: string }> = []

  if (category === 'musculation') {
    const plannedExercises = details.strengthExercises ?? []
    const exerciseNames = plannedExercises
      .map((exercise) => exercise.name.trim())
      .filter(Boolean)

    if (plannedExercises.length > 0) {
      items.push({
        label: 'Exercices',
        value: `${plannedExercises.length}`,
      })
    }

    if (exerciseNames.length > 0) {
      const visibleNames = exerciseNames.slice(0, 3).join(', ')
      const hiddenCount = exerciseNames.length - 3

      items.push({
        label: 'Programme',
        value:
          hiddenCount > 0
            ? `${visibleNames} + ${hiddenCount}`
            : visibleNames,
      })
    }

    const totalVolume = getPlannedStrengthVolume(plannedExercises)

    if (totalVolume > 0) {
      items.push({
        label: 'Volume prévu',
        value: `${formatNumber(totalVolume)} kg`,
      })
    }

    if (details.bodyZones) {
      items.push({
        label: 'Zones',
        value: truncateText(details.bodyZones),
      })
    }

    return items.slice(0, 5)
  }

  if (details.distance) {
    items.push({
      label: 'Distance',
      value: `${details.distance} ${category === 'natation' ? 'm' : 'km'}`,
    })
  }

  if (details.pace) {
    items.push({
      label: category === 'velo' || category === 'vtt' ? 'Rythme' : 'Allure',
      value: details.pace,
    })
  }

  if (details.elevation) {
    items.push({
      label: category === 'escalade' ? 'Volume' : 'Dénivelé',
      value: `${details.elevation} m`,
    })
  }

  if (details.swimmingStyle) {
    items.push({
      label: 'Nage',
      value: details.swimmingStyle,
    })
  }

  if (details.bodyZones) {
    items.push({
      label: 'Zones',
      value: truncateText(details.bodyZones),
    })
  }

  if (details.exercises) {
    items.push({
      label: 'Programme',
      value: truncateText(details.exercises),
    })
  }

  return items.slice(0, 5)
}

export function getPlannedStrengthVolume(exercises: StrengthExercise[] | undefined) {
  if (!exercises) {
    return 0
  }

  return exercises.reduce((total, exercise) => {
    return total + getPlannedExerciseVolume(exercise)
  }, 0)
}

export function getPlannedExerciseVolume(exercise: StrengthExercise) {
  const sets = parseSportNumber(exercise.sets)
  const reps = parseSportNumber(exercise.reps)
  const weight = parseSportNumber(exercise.weight)

  if (!sets || !reps || !weight) {
    return 0
  }

  return sets * reps * weight
}

export function normalizeStrengthExercises(
  exercises: StrengthExercise[] | undefined,
): StrengthExercise[] {
  if (!exercises) {
    return []
  }

  return exercises.map((exercise) => ({
    id: exercise.id ?? createId(),
    name: exercise.name ?? '',
    sets: exercise.sets ?? '',
    reps: exercise.reps ?? '',
    weight: exercise.weight ?? '',
    rest: exercise.rest ?? '',
    notes: exercise.notes ?? '',
  }))
}

export function parseOptionalNumber(value: string) {
  const cleanedValue = value.trim().replace(',', '.')

  if (!cleanedValue) {
    return undefined
  }

  const number = Number(cleanedValue)

  if (Number.isNaN(number) || number <= 0) {
    return undefined
  }

  return number
}

export function parseSportNumber(value: string | number | null | undefined) {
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

export function formatOptionalValue(value: string | number | null | undefined) {
  if (value === null || value === undefined) {
    return ''
  }

  return String(value)
}

export function truncateText(value: string, maxLength = 80) {
  if (value.length <= maxLength) {
    return value
  }

  return `${value.slice(0, maxLength).trim()}...`
}

export function getTodayDateKey() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

export function formatDuration(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) {
    return `${hours} h`
  }

  return `${hours} h ${remainingMinutes} min`
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(value)
}

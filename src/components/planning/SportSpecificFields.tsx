import { formatDecimal, parseDecimal } from '../../lib/numberInput'
import type { SportCategoryId, StrengthExercise, Workout, WorkoutDetails } from '../../types/workout'
import { getSportDetailMode } from '../../utils/sportDetails'
import { SportDetails } from '../sport-details/SportDetails'
import { ZoneChips } from '../sport-details/ZoneChips'
import { StrengthExercisesEditor } from './StrengthExercisesEditor'

type SportSpecificFieldsProps = {
  category: SportCategoryId
  /** Durée prévue en minutes, pour calculer l'allure. */
  minutes: number | undefined
  workouts: readonly Workout[]
  exercises: string
  distance: string
  pace: string
  swimmingStyle: string
  elevation: string
  bodyZones: string
  strengthExercises: StrengthExercise[]
  onExercisesChange: (value: string) => void
  onDistanceChange: (value: string) => void
  onPaceChange: (value: string) => void
  onSwimmingStyleChange: (value: string) => void
  onElevationChange: (value: string) => void
  onBodyZonesChange: (value: string) => void
  onStrengthExercisesChange: (exercises: StrengthExercise[]) => void
}

export function SportSpecificFields({
  category,
  minutes,
  workouts,
  exercises,
  distance,
  pace,
  swimmingStyle,
  elevation,
  bodyZones,
  strengthExercises,
  onExercisesChange,
  onDistanceChange,
  onPaceChange,
  onSwimmingStyleChange,
  onElevationChange,
  onBodyZonesChange,
  onStrengthExercisesChange,
}: SportSpecificFieldsProps) {
  // La page garde ses champs en texte : on traduit dans les deux sens.
  const handleChange = <Key extends keyof WorkoutDetails>(key: Key, value: WorkoutDetails[Key]) => {
    if (key === 'distance') onDistanceChange(formatDecimal(value as number | undefined))
    if (key === 'elevation') onElevationChange(formatDecimal(value as number | undefined))
    if (key === 'exercises') onExercisesChange((value as string | undefined) ?? '')
    if (key === 'pace') onPaceChange((value as string | undefined) ?? '')
    if (key === 'swimmingStyle') onSwimmingStyleChange((value as string | undefined) ?? '')
    if (key === 'bodyZones') onBodyZonesChange((value as string | undefined) ?? '')
  }

  return (
    <section className="rounded-[2rem] border border-azur-400/10 bg-azur-400/5 p-4 sm:p-5">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-azur-700">
        Détails préparés
      </p>

      <p className="mt-2 text-sm leading-6 text-slate-600">
        Prépare la séance maintenant pour ne plus avoir à tout détailler au
        moment de la validation.
      </p>

      {getSportDetailMode(category) === 'strength' ? (
        <div className="mt-5 space-y-5">
          <ZoneChips category={category} value={bodyZones} onChange={onBodyZonesChange} />

          <StrengthExercisesEditor
            exercises={strengthExercises}
            onChange={onStrengthExercisesChange}
          />
        </div>
      ) : (
        <SportDetails
          key={category}
          category={category}
          details={{
            exercises,
            distance: parseDecimal(distance),
            pace,
            swimmingStyle,
            elevation: parseDecimal(elevation),
            bodyZones,
          }}
          minutes={minutes}
          workouts={workouts}
          onChange={handleChange}
        />
      )}
    </section>
  )
}

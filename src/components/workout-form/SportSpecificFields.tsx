import { SportDetails } from '../sport-details/SportDetails'
import { ZoneChips } from '../sport-details/ZoneChips'
import { getDetailMode, type SportSpecificFieldsProps } from './workoutFormHelpers'
import { StrengthExercisesEditor } from './StrengthExercisesEditor'

export function SportSpecificFields({
  category,
  details,
  minutes,
  workouts,
  onChange,
}: SportSpecificFieldsProps) {
  return (
    <section className="rounded-[2rem] border border-azur-400/10 bg-azur-400/5 p-4 sm:p-5">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-azur-700">
        Détails de la séance
      </p>

      {getDetailMode(category) === 'strength' ? (
        <div className="mt-5 space-y-5">
          <ZoneChips
            category={category}
            value={details.bodyZones ?? ''}
            onChange={(value) => onChange('bodyZones', value)}
          />

          <StrengthExercisesEditor
            exercises={details.strengthExercises ?? []}
            onChange={(exercises) => onChange('strengthExercises', exercises)}
            workouts={workouts}
          />
        </div>
      ) : (
        <SportDetails
          key={category}
          category={category}
          details={details}
          minutes={minutes}
          workouts={workouts}
          onChange={onChange}
        />
      )}
    </section>
  )
}

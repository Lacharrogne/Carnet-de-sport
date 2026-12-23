import { estimateWorkoutCalories } from '../../services/caloriesService'
import { useBodyWeight } from '../../context/bodyWeightContext'
import { formatExactDuration } from '../../lib/sliderValues'
import type { StrengthExercise,Workout } from '../../types/workout'
import {
  getDistanceUnit,
  getElevationLabel,
  getPaceLabel,
  getSportDetailMode,
} from '../../utils/sportDetails'
import { frenchDecimals } from '../../lib/numberInput'
import {
  type TrendConfig,
  getTotalVolume,
  getTotalSets,
  getHeaviestExercise,
  getBestVolumeExercise,
  getAverageReps,
  formatNumber,
  formatWeight,
  getExerciseVolume,
} from './workoutDetailHelpers'
import { StatCard } from './DetailPanels'

export function PerformanceSummaryPanel({
  workout,
  exercises,
  trend,
}: {
  workout: Workout
  exercises: StrengthExercise[]
  trend: TrendConfig
}) {
  const detailMode = getSportDetailMode(workout.category)
  const details = workout.details

  const bodyWeight = useBodyWeight()
  const calories = estimateWorkoutCalories(workout, bodyWeight)

  const totalVolume = getTotalVolume(exercises)
  const totalSets = getTotalSets(exercises)
  const heaviestExercise = getHeaviestExercise(exercises)
  const bestVolumeExercise = getBestVolumeExercise(exercises)
  const averageReps = getAverageReps(exercises)

  return (
    <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">
        Résumé de séance
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <StatCard label="Durée" value={formatExactDuration(workout.duration)} />
        <StatCard label="Intensité" value={`${workout.intensity}`} />
        <StatCard label="Ressenti" value={`${workout.feeling}`} />

        {calories > 0 ? (
          <StatCard label="Calories" value={`${formatNumber(calories)} kcal`} />
        ) : null}

        {details?.distance ? (
          <StatCard
            label="Distance"
            value={`${frenchDecimals(details.distance)} ${getDistanceUnit(workout.category)}`}
          />
        ) : null}

        {details?.pace ? (
          <StatCard
            label={getPaceLabel(workout.category)}
            value={details.pace}
          />
        ) : null}

        {details?.elevation ? (
          <StatCard
            label={getElevationLabel(workout.category)}
            value={`${details.elevation} m`}
          />
        ) : null}

        {details?.swimmingStyle ? (
          <StatCard label="Nage" value={details.swimmingStyle} />
        ) : null}

        {exercises.length > 0 ? (
          <>
            <StatCard label="Exercices" value={`${exercises.length}`} />
            <StatCard label="Séries" value={`${totalSets}`} />

            <StatCard
              label="Volume"
              value={totalVolume > 0 ? `${formatNumber(totalVolume)} kg` : '—'}
            />

            <StatCard
              label="Charge max"
              value={
                heaviestExercise ? formatWeight(heaviestExercise.weight) : '—'
              }
            />

            <StatCard
              label="Moy. reps"
              value={averageReps > 0 ? `${averageReps} reps` : '—'}
            />
          </>
        ) : null}
      </div>

      {bestVolumeExercise ? (
        <div className="mt-5 rounded-3xl border border-azur-400/15 bg-azur-400/5 p-4">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-azur-700">
            Meilleur volume
          </p>

          <p className="mt-2 text-lg font-black text-slate-900">
            {bestVolumeExercise.name || 'Exercice sans nom'}
          </p>

          <p className="mt-1 text-sm font-bold text-slate-600">
            {formatNumber(getExerciseVolume(bestVolumeExercise))} kg estimés
          </p>
        </div>
      ) : null}

      {detailMode === 'climb' ? (
        <div className="mt-5 rounded-3xl border border-orange-400/15 bg-orange-400/5 p-4">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-700">
            Séance technique
          </p>

          <p className="mt-2 text-sm leading-6 text-slate-700">
            Pense à noter les blocs, les voies ou les cotations pour mieux
            suivre ta progression en escalade.
          </p>
        </div>
      ) : null}

      <div
        className={`mt-5 inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-black ${trend.className}`}
      >
        <span>{trend.icon}</span>
        <span>{trend.label}</span>
      </div>
    </section>
  )
}

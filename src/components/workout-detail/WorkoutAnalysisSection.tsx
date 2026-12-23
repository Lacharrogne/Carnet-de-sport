import type { StrengthExercise,Workout } from '../../types/workout'
import {
  getTotalVolume,
  getTotalSets,
  getHeaviestExercise,
  getBestVolumeExercise,
  getWorkoutAnalysisItems,
} from './workoutDetailHelpers'

export function WorkoutAnalysisSection({
  workout,
  exercises,
}: {
  workout: Workout
  exercises: StrengthExercise[]
}) {
  const totalVolume = getTotalVolume(exercises)
  const totalSets = getTotalSets(exercises)
  const heaviestExercise = getHeaviestExercise(exercises)
  const bestVolumeExercise = getBestVolumeExercise(exercises)

  const analysisItems = getWorkoutAnalysisItems({
    workout,
    totalVolume,
    totalSets,
    heaviestExercise,
    bestVolumeExercise,
    exercisesCount: exercises.length,
  })

  return (
    <section className="mt-6 bg-azur-100 rounded-3xl shadow-sm p-5 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="pop-eyebrow">
            Analyse de séance
          </p>

          <h2 className="mt-2 text-slate-900 text-2xl">
            Ce que cette séance montre
          </h2>
        </div>

        <p className="max-w-xl text-sm leading-6 text-slate-600">
          Analyse automatique basée sur la durée, la tendance et les détails
          enregistrés.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {analysisItems.map((item) => (
          <article
            key={item.title}
            className="p-5 rounded-2xl border border-slate-200 bg-white"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-azur-50 text-2xl ring-1 ring-slate-900">
              {item.icon}
            </div>

            <h3 className="mt-4 text-slate-900">{item.title}</h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {item.text}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

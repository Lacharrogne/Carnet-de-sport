import { displayLoad } from '../../lib/assistance'
import { bodyweightHint } from '../../lib/bodyweightLoad'
import type { StrengthExercise } from '../../types/workout'
import {
  getTotalVolume,
  formatNumber,
  getExerciseVolume,
  formatRest,
  formatDisplayValue,
} from './workoutDetailHelpers'
import { MiniStat } from './DetailPanels'

export function StrengthExercisesSection({
  exercises,
  loadedExercises,
}: {
  exercises: StrengthExercise[]
  loadedExercises: StrengthExercise[]
}) {
  const loadedById = new Map(loadedExercises.map((exercise) => [exercise.id, exercise]))
  const totalVolume = getTotalVolume(loadedExercises)

  return (
    <section className="overflow-hidden bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="pop-eyebrow">
            Exercices réalisés
          </p>

          <h2 className="mt-2 text-slate-900 text-2xl">
            Détail musculation
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            {exercises.length} exercice{exercises.length > 1 ? 's' : ''}{' '}
            enregistré{exercises.length > 1 ? 's' : ''}.
          </p>
        </div>

        <div className="rounded-full border border-azur-400/20 bg-white px-5 py-3 text-sm font-black text-azur-700">
          Volume estimé&nbsp;: {formatNumber(totalVolume)} kg
        </div>
      </div>

      <div className="hidden overflow-hidden md:block rounded-2xl border border-slate-200 bg-white">
        <table className="w-full table-fixed border-collapse">
          <thead className="bg-slate-50">
            <tr className="text-left text-[0.68rem] font-black uppercase tracking-[0.18em] text-slate-500">
              <th className="w-[30%] px-4 py-4">Exercice</th>
              <th className="w-[12%] px-3 py-4 text-center">Séries</th>
              <th className="w-[12%] px-3 py-4 text-center">Reps</th>
              <th className="w-[16%] px-3 py-4 text-center">Charge</th>
              <th className="w-[14%] px-3 py-4 text-center">Repos</th>
              <th className="w-[16%] px-3 py-4 text-center">Volume</th>
            </tr>
          </thead>

          <tbody>
            {exercises.map((exercise) => {
              const loaded = loadedById.get(exercise.id)
              const exerciseVolume = getExerciseVolume(loaded ?? exercise)
              const hint = bodyweightHint(exercise, loaded)

              return (
                <tr
                  key={exercise.id}
                  className="border-t border-slate-900 transition hover:bg-azur-50"
                >
                  <td className="px-4 py-4 align-middle">
                    <p className="break-words font-black text-slate-900">
                      {exercise.name || 'Exercice sans nom'}
                    </p>

                    {exercise.notes ? (
                      <p className="mt-1 break-words text-sm leading-5 text-slate-500">
                        {exercise.notes}
                      </p>
                    ) : null}
                  </td>

                  <td className="px-3 py-4 text-center font-black text-azur-800">
                    {exercise.sets || '—'}
                  </td>

                  <td className="px-3 py-4 text-center font-black text-azur-800">
                    {exercise.reps || '—'}
                  </td>

                  <td className="px-3 py-4 text-center font-black text-azur-800">
                    {displayLoad(exercise)}
                    {hint ? (
                      <span className="block text-xs font-bold text-slate-500">{hint}</span>
                    ) : null}
                  </td>

                  <td className="px-3 py-4 text-center font-black text-azur-800">
                    {formatRest(exercise.rest)}
                  </td>

                  <td className="px-3 py-4 text-center font-black text-azur-700">
                    {exerciseVolume > 0
                      ? `${formatNumber(exerciseVolume)} kg`
                      : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {exercises.map((exercise) => {
          const loaded = loadedById.get(exercise.id)
          const exerciseVolume = getExerciseVolume(loaded ?? exercise)
          const hint = bodyweightHint(exercise, loaded)

          return (
            <article
              key={exercise.id}
              className="p-4 rounded-2xl border border-slate-200 bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="break-words text-lg text-slate-900">
                    {exercise.name || 'Exercice sans nom'}
                  </h3>

                  {exercise.notes ? (
                    <p className="mt-1 break-words text-sm leading-6 text-slate-500">
                      {exercise.notes}
                    </p>
                  ) : null}
                </div>

                <div className="shrink-0 rounded-full border border-azur-400/20 bg-azur-400/10 px-3 py-1 text-xs font-black text-azur-700">
                  {exerciseVolume > 0
                    ? `${formatNumber(exerciseVolume)} kg`
                    : '—'}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <MiniStat
                  label="Séries"
                  value={formatDisplayValue(exercise.sets)}
                />

                <MiniStat
                  label="Reps"
                  value={formatDisplayValue(exercise.reps)}
                />

                <MiniStat
                  label="Charge"
                  value={hint ? `${displayLoad(exercise)} (${hint})` : displayLoad(exercise)}
                />

                <MiniStat label="Repos" value={formatRest(exercise.rest)} />
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

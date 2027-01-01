import { useMemo, useState } from 'react'

import { summarizeExercise } from '../../lib/exerciseSummary'
import { adjustSuggestions, isSuggestionActive, mainField } from '../../lib/templateAdjust'
import { formatLastPerformance, getLastKnownWeight, getLastPerformance } from '../../services/progressiveOverloadService'
import type { StrengthExercise, Workout } from '../../types/workout'
import { ChloeFigure, getExerciseFigure } from '../exercise-figures'
import { ExerciseSliders, RepsSlider, WeightSlider } from '../workout-form/ExerciseSliders'
import type { StrengthExerciseField } from '../workout-form/workoutFormHelpers'

type AdjustExerciseCardProps = {
  exercise: StrengthExercise
  workouts: Workout[]
  onField: (field: StrengthExerciseField, value: string) => void
}

/** Un exercice du modèle à régler pour aujourd'hui : la charge d'abord, le reste sur demande. */
export function AdjustExerciseCard({ exercise, workouts, onField }: AdjustExerciseCardProps) {
  const last = useMemo(() => getLastPerformance(workouts, exercise.name), [workouts, exercise.name])
  const knownWeight = useMemo(() => getLastKnownWeight(workouts, exercise.name), [workouts, exercise.name])
  // Fixé à l'ouverture : le curseur ne doit pas changer de sujet sous le doigt.
  const [main] = useState(() => mainField(exercise, last))
  const [showAll, setShowAll] = useState(false)
  const figure = getExerciseFigure(exercise.name)
  const MainSlider = main === 'weight' ? WeightSlider : RepsSlider

  return (
    <li className="min-w-0 p-3 sm:p-4 rounded-2xl border border-slate-200 bg-slate-50">
      <div className="flex items-center gap-3">
        {figure ? (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-50 p-1">
            <ChloeFigure figure={figure} animate={false} className="h-full w-full" />
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="break-words leading-tight text-slate-900">{exercise.name || 'Exercice'}</h3>
          <p className="mt-0.5 text-sm text-slate-600">{summarizeExercise(exercise) || 'À régler'}</p>
        </div>
      </div>

      {last ? (
        <p className="mt-2 text-sm text-slate-700">
          <span className="font-black text-azur-700">Dernière fois</span> (
          {new Date(last.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })})&nbsp;:{' '}
          <span className="font-bold">{formatLastPerformance(last)}</span>
        </p>
      ) : null}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {adjustSuggestions(last).map((suggestion) => {
          const active = isSuggestionActive(exercise, suggestion)
          return (
            <button
              key={suggestion.label}
              type="button"
              aria-pressed={active}
              onClick={() => onField(suggestion.field, suggestion.value)}
              className={`rounded-full border border-slate-900 px-3 py-1.5 text-xs font-black transition ${
                active ? 'bg-azur-500 text-white' : 'bg-white text-slate-800 hover:bg-azur-50'
              }`}
            >
              {suggestion.label}
            </button>
          )
        })}
      </div>

      {showAll ? (
        <ExerciseSliders exercise={exercise} last={last} knownWeight={knownWeight} onField={onField} />
      ) : (
        <div className="mt-2">
          <MainSlider exercise={exercise} last={last} knownWeight={knownWeight} onField={onField} />
        </div>
      )}

      <button
        type="button"
        aria-expanded={showAll}
        onClick={() => setShowAll(!showAll)}
        className="mt-2 rounded-full py-1.5 text-sm font-black text-azur-700 underline-offset-4 hover:underline"
      >
        {showAll ? 'Replier' : main === 'weight' ? 'Régler séries, reps et repos' : 'Régler séries, charge et repos'}
      </button>
    </li>
  )
}

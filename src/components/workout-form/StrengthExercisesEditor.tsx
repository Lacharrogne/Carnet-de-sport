import { useRef, useState, type KeyboardEvent } from 'react'
import { EXERCISE_NAMES } from '../../data/exerciseLibrary'
import type { StrengthExercise } from '../../types/workout'
import {
  formatLastPerformance,
  getLastPerformance,
  getOverloadSuggestion,
} from '../../services/progressiveOverloadService'
import {
  createId,
  createEmptyStrengthExercise,
  type StrengthExercisesEditorProps,
  type StrengthExerciseField,
  strengthExerciseFieldOrder,
} from './workoutFormHelpers'
import { ExerciseTextField } from './WorkoutFormFields'
import { frenchDecimals } from '../../lib/numberInput'
import { summarizeExercise } from '../../lib/exerciseSummary'
import { toggleExerciseInList } from '../../lib/exercisePicker'
import { ExercisePicker } from './ExercisePicker'

export function StrengthExercisesEditor({
  exercises,
  onChange,
  workouts = [],
}: StrengthExercisesEditorProps) {
  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({})
  // Un seul exercice déplié à la fois : la liste reste courte sur téléphone.
  // Au départ, on ouvre le premier exercice encore incomplet (charge vide).
  const [openId, setOpenId] = useState<string | null>(() => {
    if (exercises.length === 1) return exercises[0].id
    return exercises.find((exercise) => !exercise.weight.trim())?.id ?? null
  })
  // Séance vide : on ouvre directement les cartes d'exercices.
  const [pickerOpen, setPickerOpen] = useState(exercises.length === 0)

  const toggleFromPicker = (name: string) => {
    onChange(toggleExerciseInList(exercises, name, workouts, createId))
  }

  const closePicker = () => {
    setPickerOpen(false)
    // On déplie le premier exercice qui reste à remplir.
    setOpenId(
      exercises.find((exercise) => !exercise.reps.trim() && !exercise.weight.trim())?.id ??
        null,
    )
  }

  const getFieldKey = (exerciseId: string, field: StrengthExerciseField) => {
    return `${exerciseId}-${field}`
  }

  const focusField = (exerciseId: string, field: StrengthExerciseField) => {
    setTimeout(() => {
      const input = fieldRefs.current[getFieldKey(exerciseId, field)]

      if (!input) {
        return
      }

      input.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })

      input.focus()
      input.select()
    }, 60)
  }

  const addExercise = () => {
    const newExercise = createEmptyStrengthExercise()

    onChange([...exercises, newExercise])
    setOpenId(newExercise.id)
    focusField(newExercise.id, 'name')
  }

  const duplicateExercise = (exercise: StrengthExercise) => {
    const duplicatedExercise: StrengthExercise = {
      ...exercise,
      id: createId(),
      name: exercise.name ? `${exercise.name} copie` : '',
    }

    const exerciseIndex = exercises.findIndex((item) => {
      return item.id === exercise.id
    })

    const nextExercises = [...exercises]
    nextExercises.splice(exerciseIndex + 1, 0, duplicatedExercise)

    onChange(nextExercises)
    setOpenId(duplicatedExercise.id)
    focusField(duplicatedExercise.id, 'name')
  }

  const removeExercise = (exerciseId: string) => {
    onChange(
      exercises.filter((exercise) => {
        return exercise.id !== exerciseId
      }),
    )
  }

  const updateExercise = (
    exerciseId: string,
    field: StrengthExerciseField,
    value: string,
  ) => {
    const nextExercises = exercises.map((exercise) => {
      if (exercise.id !== exerciseId) {
        return exercise
      }

      return {
        ...exercise,
        [field]: value,
      }
    })

    onChange(nextExercises)
  }

  const handleFieldKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
    exercise: StrengthExercise,
    field: StrengthExerciseField,
  ) => {
    if (event.key !== 'Enter') {
      return
    }

    event.preventDefault()

    const currentFieldIndex = strengthExerciseFieldOrder.indexOf(field)
    const nextField = strengthExerciseFieldOrder[currentFieldIndex + 1]

    if (nextField) {
      focusField(exercise.id, nextField)
      return
    }

    addExercise()
  }

  const toggleExercise = (exerciseId: string) => {
    setOpenId((current) => (current === exerciseId ? null : exerciseId))
  }

  const fieldProps = (
    exercise: StrengthExercise,
    field: StrengthExerciseField,
  ) => ({
    value: exercise[field],
    inputRef: (node: HTMLInputElement | null) => {
      fieldRefs.current[getFieldKey(exercise.id, field)] = node
    },
    onChange: (value: string) => updateExercise(exercise.id, field, value),
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) =>
      handleFieldKeyDown(event, exercise, field),
  })

  return (
    <div>
      <datalist id="exercise-library">
        {EXERCISE_NAMES.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="flex items-end justify-between gap-3">
        <h3 className="text-xl font-black text-slate-900 sm:text-2xl">
          Exercices
          {exercises.length > 0 ? (
            <span className="ml-2 text-base font-bold text-slate-500">
              ({exercises.length})
            </span>
          ) : null}
        </h3>
      </div>

      {pickerOpen ? (
        <ExercisePicker
          exercises={exercises}
          workouts={workouts}
          onToggle={toggleFromPicker}
          onDone={closePicker}
        />
      ) : exercises.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-slate-900 bg-white p-6 text-center">
          <p className="text-sm leading-6 text-slate-600">
            Aucun exercice pour l'instant.
          </p>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="mt-4 rounded-full bg-azur-500 px-6 py-3 text-sm font-black text-white transition hover:bg-azur-600"
          >
            + Choisir des exercices
          </button>
        </div>
      ) : (
        <ol className="mt-4 space-y-2">
          {exercises.map((exercise, index) => {
            const isOpen = openId === exercise.id
            const summary = summarizeExercise(exercise)
            const last = isOpen
              ? getLastPerformance(workouts, exercise.name)
              : null

            if (!isOpen) {
              return (
                <li key={exercise.id}>
                  <button
                    type="button"
                    onClick={() => toggleExercise(exercise.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-slate-900 bg-white px-3 py-2.5 text-left transition hover:bg-azur-50"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-azur-100 text-sm font-black text-azur-700">
                      {index + 1}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-black text-slate-900">
                        {exercise.name.trim() || 'Exercice sans nom'}
                      </span>
                      <span className="block truncate text-sm text-slate-600">
                        {summary || 'À compléter'}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className="shrink-0 text-sm font-black text-azur-700"
                    >
                      Modifier
                    </span>
                  </button>
                </li>
              )
            }

            return (
              <li
                key={exercise.id}
                className="rounded-2xl border-2 border-azur-500 bg-white p-3 sm:p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-azur-500 text-sm font-black text-white">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <ExerciseTextField
                      label="Exercice"
                      placeholder="Ex : Développé couché"
                      list="exercise-library"
                      compact
                      {...fieldProps(exercise, 'name')}
                    />
                  </div>
                </div>

                {last ? (
                  <p className="mt-3 rounded-xl bg-azur-50 px-3 py-2 text-sm leading-5 text-slate-700">
                    <span className="font-black text-azur-700">
                      Dernière fois
                    </span>{' '}
                    ({new Date(last.date).toLocaleDateString('fr-FR')}) :{' '}
                    <span className="font-bold text-slate-900">
                      {formatLastPerformance(last)}
                    </span>
                    {last.oneRepMax ? (
                      <> · 1RM ≈ {frenchDecimals(last.oneRepMax)} kg</>
                    ) : null}
                    <span className="block font-bold text-azur-700">
                      {getOverloadSuggestion(last)}
                    </span>
                  </p>
                ) : null}

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <ExerciseTextField
                    label="Séries"
                    placeholder="3"
                    inputMode="numeric"
                    compact
                    {...fieldProps(exercise, 'sets')}
                  />
                  <ExerciseTextField
                    label="Reps"
                    placeholder="8-10"
                    compact
                    {...fieldProps(exercise, 'reps')}
                  />
                  <ExerciseTextField
                    label="Charge"
                    placeholder="70 kg"
                    compact
                    {...fieldProps(exercise, 'weight')}
                  />
                </div>

                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[8rem_1fr]">
                  <ExerciseTextField
                    label="Repos"
                    placeholder="2 min"
                    compact
                    {...fieldProps(exercise, 'rest')}
                  />
                  <ExerciseTextField
                    label="Note (facultatif)"
                    placeholder="Ex : bonne amplitude"
                    compact
                    {...fieldProps(exercise, 'notes')}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenId(null)}
                    className="rounded-full bg-azur-500 px-4 py-2 text-sm font-black text-white transition hover:bg-azur-600"
                  >
                    ✓ OK
                  </button>

                  <button
                    type="button"
                    onClick={() => duplicateExercise(exercise)}
                    className="rounded-full border border-slate-900 bg-white px-4 py-2 text-sm font-black text-slate-800 transition hover:bg-azur-50"
                  >
                    Dupliquer
                  </button>

                  <button
                    type="button"
                    onClick={() => removeExercise(exercise.id)}
                    className="ml-auto rounded-full px-3 py-2 text-sm font-black text-red-700 transition hover:bg-red-400/10"
                  >
                    Supprimer
                  </button>
                </div>
              </li>
            )
          })}

          <li className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="w-full rounded-2xl border border-dashed border-azur-600 bg-azur-50 px-4 py-3 text-sm font-black text-azur-700 transition hover:bg-azur-100"
            >
              + Ajouter des exercices
            </button>
            <button
              type="button"
              onClick={addExercise}
              className="rounded-2xl px-4 py-3 text-sm font-black text-slate-600 transition hover:bg-azur-50"
            >
              Saisir à la main
            </button>
          </li>
        </ol>
      )}

      {pickerOpen ? (
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Touche une carte pour l'ajouter à ta séance, touche-la encore pour la retirer.
          Séries, reps et charge reprennent ta dernière fois.
        </p>
      ) : exercises.length > 0 ? (
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Touche un exercice pour le modifier. Entrée passe au champ suivant.
        </p>
      ) : null}
    </div>
  )
}

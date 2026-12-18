import { useRef, type KeyboardEvent } from 'react'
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

export function StrengthExercisesEditor({
  exercises,
  onChange,
  workouts,
}: StrengthExercisesEditorProps) {
  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({})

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

  return (
    <div>
      <datalist id="exercise-library">
        {EXERCISE_NAMES.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div>
        <h3 className="text-2xl font-black text-slate-900">
          Exercices de musculation
        </h3>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Ajoute chaque exercice séparément pour garder une séance claire :
          développé couché, développé militaire, dips, extensions triceps...
        </p>
      </div>

      {exercises.length === 0 ? (
        <div className="mt-6 rounded-[2rem] border border-dashed border-slate-900 bg-white p-8 text-center">
          <p className="text-4xl">🏋️</p>

          <p className="mt-4 text-2xl font-black text-slate-900">
            Aucun exercice ajouté.
          </p>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Pour une séance PUSH, ajoute par exemple développé couché,
            développé militaire, dips ou extensions triceps.
          </p>

          <button
            type="button"
            onClick={addExercise}
            className="mt-6 rounded-full bg-azur-400 px-7 py-3 text-sm font-black text-white transition hover:bg-azur-400"
          >
            + Ajouter mon premier exercice
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {exercises.map((exercise, index) => (
            <article
              key={exercise.id}
              className="rounded-[2rem] border border-slate-900 bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-azur-700">
                    Exercice {index + 1}
                  </p>

                  <h4 className="mt-2 text-2xl font-black text-slate-900">
                    {exercise.name.trim() || 'Nouvel exercice'}
                  </h4>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => duplicateExercise(exercise)}
                    className="rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-sm font-black text-sky-700 transition hover:bg-sky-400/20"
                  >
                    Dupliquer
                  </button>

                  <button
                    type="button"
                    onClick={() => removeExercise(exercise.id)}
                    className="rounded-full border border-red-400/20 bg-red-400/10 px-4 py-2 text-sm font-black text-red-700 transition hover:bg-red-400/20"
                  >
                    Supprimer
                  </button>
                </div>
              </div>

              {(() => {
                const last = getLastPerformance(workouts, exercise.name)
                if (!last) return null
                return (
                  <div className="mt-4 rounded-2xl border border-azur-400/20 bg-azur-400/10 px-4 py-3 text-sm">
                    <span className="font-black text-azur-700">
                      Dernière fois
                    </span>{' '}
                    <span className="text-slate-700">
                      ({new Date(last.date).toLocaleDateString('fr-FR')})
                    </span>{' '}
                    <span className="font-bold text-slate-900">
                      {formatLastPerformance(last)}
                    </span>
                    {last.oneRepMax ? (
                      <span className="text-slate-700">
                        {' '}
                        · 1RM ≈{' '}
                        <span className="font-bold text-slate-900">
                          {frenchDecimals(last.oneRepMax)} kg
                        </span>
                      </span>
                    ) : null}
                    <span className="mt-1 block font-black text-azur-700">
                      {getOverloadSuggestion(last)}
                    </span>
                  </div>
                )
              })()}

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-4">
                <ExerciseTextField
                  label="Nom de l’exercice"
                  value={exercise.name}
                  placeholder="Ex : Développé couché"
                  list="exercise-library"
                  inputRef={(node) => {
                    fieldRefs.current[getFieldKey(exercise.id, 'name')] = node
                  }}
                  onChange={(value) =>
                    updateExercise(exercise.id, 'name', value)
                  }
                  onKeyDown={(event) =>
                    handleFieldKeyDown(event, exercise, 'name')
                  }
                />

                <ExerciseTextField
                  label="Séries"
                  value={exercise.sets}
                  placeholder="Ex : 3"
                  inputRef={(node) => {
                    fieldRefs.current[getFieldKey(exercise.id, 'sets')] = node
                  }}
                  onChange={(value) =>
                    updateExercise(exercise.id, 'sets', value)
                  }
                  onKeyDown={(event) =>
                    handleFieldKeyDown(event, exercise, 'sets')
                  }
                />

                <ExerciseTextField
                  label="Répétitions"
                  value={exercise.reps}
                  placeholder="Ex : 5 ou 8-10"
                  inputRef={(node) => {
                    fieldRefs.current[getFieldKey(exercise.id, 'reps')] = node
                  }}
                  onChange={(value) =>
                    updateExercise(exercise.id, 'reps', value)
                  }
                  onKeyDown={(event) =>
                    handleFieldKeyDown(event, exercise, 'reps')
                  }
                />

                <ExerciseTextField
                  label="Charge"
                  value={exercise.weight}
                  placeholder="Ex : 70 kg"
                  inputRef={(node) => {
                    fieldRefs.current[getFieldKey(exercise.id, 'weight')] = node
                  }}
                  onChange={(value) =>
                    updateExercise(exercise.id, 'weight', value)
                  }
                  onKeyDown={(event) =>
                    handleFieldKeyDown(event, exercise, 'weight')
                  }
                />

                <ExerciseTextField
                  label="Repos"
                  value={exercise.rest}
                  placeholder="Ex : 2 min"
                  inputRef={(node) => {
                    fieldRefs.current[getFieldKey(exercise.id, 'rest')] = node
                  }}
                  onChange={(value) =>
                    updateExercise(exercise.id, 'rest', value)
                  }
                  onKeyDown={(event) =>
                    handleFieldKeyDown(event, exercise, 'rest')
                  }
                />

                <div className="md:col-span-3">
                  <ExerciseTextField
                    label="Note sur cet exercice"
                    value={exercise.notes}
                    placeholder="Ex : dernière série difficile, bonne amplitude..."
                    inputRef={(node) => {
                      fieldRefs.current[getFieldKey(exercise.id, 'notes')] =
                        node
                    }}
                    onChange={(value) =>
                      updateExercise(exercise.id, 'notes', value)
                    }
                    onKeyDown={(event) =>
                      handleFieldKeyDown(event, exercise, 'notes')
                    }
                  />
                </div>
              </div>
            </article>
          ))}

          <button
            type="button"
            onClick={addExercise}
            className="w-full rounded-[2rem] border border-dashed border-azur-400/30 bg-azur-400/10 px-6 py-5 text-sm font-black text-azur-700 transition hover:bg-azur-400/20"
          >
            + Ajouter un exercice
          </button>
        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-slate-500">
        Astuce : appuie sur Entrée pour passer au champ suivant. Depuis le
        dernier champ, Entrée ajoute automatiquement un nouvel exercice.
      </p>
    </div>
  )
}

import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { useDialogs } from '../context/dialogContext'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { plannedFormFromTemplate } from '../lib/templateToPlanned'
import type { SportCategoryId, StrengthExercise } from '../types/workout'
import { parseDuration, sanitizeDurationInput } from '../lib/numberInput'
import {
  createId,
  buildWorkoutDetails,
  getPlannedWorkoutDetailItems,
  normalizeStrengthExercises,
  formatOptionalValue,
  getTodayDateKey,
  formatDate,
  formatDuration,
} from '../components/planning/planningHelpers'
import { SportSpecificFields } from '../components/planning/SportSpecificFields'
import { PlannedWorkoutCard } from '../components/planning/PlannedWorkoutCard'

type PlanningPageProps = {
  plannedWorkouts: PlannedWorkout[]
  /** Modèles de séance, pour pré-remplir une séance prévue en un clic. */
  templates?: WorkoutTemplate[]
  onAddPlannedWorkout: (plannedWorkout: PlannedWorkout) => void | Promise<void>
  onUpdatePlannedWorkout: (plannedWorkout: PlannedWorkout) => void | Promise<void>
  onDeletePlannedWorkout: (plannedWorkoutId: string) => void | Promise<void>
  onCompletePlannedWorkout: (plannedWorkout: PlannedWorkout) => void | Promise<void>
}

export default function PlanningPage({
  plannedWorkouts,
  templates = [],
  onAddPlannedWorkout,
  onUpdatePlannedWorkout,
  onDeletePlannedWorkout,
  onCompletePlannedWorkout,
}: PlanningPageProps) {
  const today = getTodayDateKey()

  const { alert: showAlert } = useDialogs()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<SportCategoryId>('musculation')
  const [date, setDate] = useState(today)
  const [duration, setDuration] = useState('')
  const [objective, setObjective] = useState('')

  const [exercises, setExercises] = useState('')
  const [distance, setDistance] = useState('')
  const [pace, setPace] = useState('')
  const [swimmingStyle, setSwimmingStyle] = useState('')
  const [elevation, setElevation] = useState('')
  const [bodyZones, setBodyZones] = useState('')
  const [strengthExercises, setStrengthExercises] = useState<StrengthExercise[]>(
    [],
  )

  const [editingPlannedWorkoutId, setEditingPlannedWorkoutId] = useState<
    string | null
  >(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(
    null,
  )

  const isEditing = editingPlannedWorkoutId !== null

  const sortedPlannedWorkouts = useMemo(() => {
    return [...plannedWorkouts].sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime()
    })
  }, [plannedWorkouts])

  const nextWorkout = useMemo(() => {
    return sortedPlannedWorkouts.find((plannedWorkout) => {
      return plannedWorkout.date >= today
    })
  }, [sortedPlannedWorkouts, today])

  const upcomingWorkoutsCount = useMemo(() => {
    return plannedWorkouts.filter((plannedWorkout) => {
      return plannedWorkout.date >= today
    }).length
  }, [plannedWorkouts, today])

  const overdueWorkoutsCount = useMemo(() => {
    return plannedWorkouts.filter((plannedWorkout) => {
      return plannedWorkout.date < today
    }).length
  }, [plannedWorkouts, today])

  const totalPlannedDuration = useMemo(() => {
    return plannedWorkouts.reduce((total, plannedWorkout) => {
      return total + plannedWorkout.duration
    }, 0)
  }, [plannedWorkouts])

  const resetDetailsFields = () => {
    setExercises('')
    setDistance('')
    setPace('')
    setSwimmingStyle('')
    setElevation('')
    setBodyZones('')
    setStrengthExercises([])
  }

  const resetForm = () => {
    setTitle('')
    setCategory('musculation')
    setDate(today)
    setDuration('')
    setObjective('')
    resetDetailsFields()
    setEditingPlannedWorkoutId(null)
    setAppliedTemplateId(null)
  }

  // Pré-remplit le formulaire depuis un modèle ; la date choisie est gardée.
  const applyTemplate = (template: WorkoutTemplate) => {
    const values = plannedFormFromTemplate(template, createId)

    setAppliedTemplateId(template.id)
    setTitle(values.title)
    setCategory(values.category)
    setDuration(values.duration)
    setObjective(values.objective)
    setExercises(values.exercises)
    setDistance(values.distance)
    setPace(values.pace)
    setSwimmingStyle(values.swimmingStyle)
    setElevation(values.elevation)
    setBodyZones(values.bodyZones)
    setStrengthExercises(values.strengthExercises)
  }

  const handleCategoryChange = (newCategory: SportCategoryId) => {
    setCategory(newCategory)
    resetDetailsFields()
  }

  const handleEditClick = (plannedWorkout: PlannedWorkout) => {
    const details = plannedWorkout.details

    setEditingPlannedWorkoutId(plannedWorkout.id)
    setTitle(plannedWorkout.title)
    setCategory(plannedWorkout.category)
    setDate(plannedWorkout.date)
    setDuration(String(plannedWorkout.duration))
    setObjective(plannedWorkout.objective ?? '')

    setExercises(details?.exercises ?? '')
    setDistance(formatOptionalValue(details?.distance))
    setPace(details?.pace ?? '')
    setSwimmingStyle(details?.swimmingStyle ?? '')
    setElevation(formatOptionalValue(details?.elevation))
    setBodyZones(details?.bodyZones ?? '')
    setStrengthExercises(normalizeStrengthExercises(details?.strengthExercises))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const cleanedTitle = title.trim()
    // Accepte « 45 », « 27:58 » et « 27,5 » (voir lib/numberInput).
    const cleanedDuration = parseDuration(duration)
    const cleanedObjective = objective.trim()

    if (!cleanedTitle) {
      void showAlert({ message:'Donne un nom à ta séance prévue.' })
      return
    }

    if (!date) {
      void showAlert({ message:'Choisis une date pour ta séance prévue.' })
      return
    }

    if (cleanedDuration === undefined || cleanedDuration <= 0) {
      void showAlert({ message:'Ajoute une durée valide.' })
      return
    }

    const details = buildWorkoutDetails({
      category,
      exercises,
      distance,
      pace,
      swimmingStyle,
      elevation,
      bodyZones,
      strengthExercises,
    })

    const plannedWorkoutToSave: PlannedWorkout = {
      id: editingPlannedWorkoutId ?? createId(),
      title: cleanedTitle,
      category,
      date,
      duration: cleanedDuration,
      objective: cleanedObjective,
      ...(details ? { details } : {}),
    }

    setIsSubmitting(true)

    try {
      if (isEditing) {
        await onUpdatePlannedWorkout(plannedWorkoutToSave)
      } else {
        await onAddPlannedWorkout(plannedWorkoutToSave)
      }

      resetForm()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto w-full max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
        <header className="relative overflow-hidden rounded-[2rem] border border-slate-900 bg-white p-6 shadow-2xl sm:p-8 lg:p-10">

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <p className="inline-flex rounded-full border border-azur-400/30 bg-azur-400/10 px-4 py-2 text-sm font-bold text-azur-700">
                Planning
              </p>

              <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl">
                Prépare tes prochaines séances.
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
                Planifie tes entraînements à l’avance pour transformer ton sport
                en routine claire et motivante.
              </p>
            </div>

            <div className="rounded-[2rem] border border-azur-400/20 bg-azur-400/10 p-6">
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-azur-700">
                Prochaine séance
              </p>

              {nextWorkout ? (
                <>
                  <p className="mt-4 text-3xl font-black text-slate-900">
                    {nextWorkout.title}
                  </p>

                  <p className="mt-2 text-sm text-slate-700">
                    {formatDate(nextWorkout.date)} ·{' '}
                    {formatDuration(nextWorkout.duration)}
                  </p>

                  {getPlannedWorkoutDetailItems(nextWorkout).length > 0 ? (
                    <p className="mt-4 inline-flex rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-xs font-black text-sky-700">
                      Séance déjà détaillée
                    </p>
                  ) : (
                    <p className="mt-4 inline-flex rounded-full border border-slate-900 bg-white px-4 py-2 text-xs font-black text-slate-700">
                      À détailler
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="mt-4 text-3xl font-black text-slate-900">
                    Rien de prévu
                  </p>

                  <p className="mt-2 text-sm text-slate-700">
                    Ajoute une séance pour garder le rythme.
                  </p>
                </>
              )}
            </div>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 md:grid-cols-4">
          <StatCard
            label="Séances prévues"
            value={plannedWorkouts.length.toString()}
          />

          <StatCard label="À venir" value={upcomingWorkoutsCount.toString()} />

          <StatCard
            label="À rattraper"
            value={overdueWorkoutsCount.toString()}
          />

          <StatCard
            label="Temps prévu"
            value={formatDuration(totalPlannedDuration)}
          />
        </section>

        <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <form
            onSubmit={handleSubmit}
            className={`rounded-[2rem] border p-4 transition sm:p-6 ${
              isEditing
                ? 'border-sky-400/30 bg-sky-400/10'
                : 'border-slate-900 bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.25em] text-azur-700">
                  {isEditing ? 'Modifier la séance' : 'Nouvelle séance prévue'}
                </p>

                <h2 className="mt-2 text-3xl font-black text-slate-900">
                  {isEditing
                    ? 'Ajuste ton programme.'
                    : 'Crée ton prochain objectif.'}
                </h2>
              </div>

              {isEditing ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-slate-900 bg-white px-4 py-2 text-sm font-black text-slate-800 transition hover:bg-azur-50"
                >
                  Annuler
                </button>
              ) : null}
            </div>

            <div className="mt-6 space-y-5">
              {!isEditing ? (
                templates.length > 0 ? (
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Partir d’un modèle
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {templates.map((template) => {
                        const sport = SPORT_CATEGORIES.find(
                          (item) => item.id === template.category,
                        )
                        const isApplied = appliedTemplateId === template.id

                        return (
                          <button
                            key={template.id}
                            type="button"
                            onClick={() => applyTemplate(template)}
                            aria-pressed={isApplied}
                            className={`max-w-full truncate rounded-full border-2 border-slate-900 px-4 py-2 text-sm font-black transition ${
                              isApplied
                                ? 'bg-azur-500 text-white'
                                : 'bg-white text-slate-900 hover:bg-azur-50'
                            }`}
                          >
                            {sport?.emoji ?? '✨'} {template.name}
                          </button>
                        )
                      })}
                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Le nom, le sport, la durée et les exercices sont
                      pré-remplis. Il ne reste qu’à choisir la date.
                    </p>
                  </div>
                ) : (
                  <p className="rounded-2xl bg-azur-50 px-4 py-3 text-sm leading-6 text-slate-700">
                    Astuce :{' '}
                    <Link
                      to="/templates"
                      className="font-black text-azur-700 underline"
                    >
                      crée des modèles
                    </Link>{' '}
                    (PUSH, footing…) pour planifier tes séances en un clic.
                  </p>
                )
              ) : null}

              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">
                  Nom de la séance
                </span>

                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ex : Séance jambes, footing, natation..."
                  className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">Sport</span>

                <select
                  value={category}
                  onChange={(event) =>
                    handleCategoryChange(event.target.value as SportCategoryId)
                  }
                  className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition focus:shadow-md"
                >
                  {SPORT_CATEGORIES.map((sportCategory) => (
                    <option key={sportCategory.id} value={sportCategory.id}>
                      {sportCategory.emoji} {sportCategory.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-sm font-bold text-slate-800">Date</span>

                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition focus:shadow-md"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-bold text-slate-800">
                    Durée prévue
                  </span>

                  <input
                    type="text"
                    inputMode="decimal"
                    value={duration}
                    onChange={(event) =>
                      setDuration(sanitizeDurationInput(event.target.value))
                    }
                    placeholder="Ex : 45, 27:58 ou 27,5"
                    className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
                  />
                </label>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">
                  Objectif de la séance
                </span>

                <textarea
                  value={objective}
                  onChange={(event) => setObjective(event.target.value)}
                  rows={4}
                  placeholder="Ex : Travailler les jambes, courir sans m’arrêter, améliorer mon cardio..."
                  className="w-full resize-none rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
                />
              </label>

              <SportSpecificFields
                category={category}
                exercises={exercises}
                distance={distance}
                pace={pace}
                swimmingStyle={swimmingStyle}
                elevation={elevation}
                bodyZones={bodyZones}
                strengthExercises={strengthExercises}
                onExercisesChange={setExercises}
                onDistanceChange={setDistance}
                onPaceChange={setPace}
                onSwimmingStyleChange={setSwimmingStyle}
                onElevationChange={setElevation}
                onBodyZonesChange={setBodyZones}
                onStrengthExercisesChange={setStrengthExercises}
              />

              <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
                {isSubmitting
                  ? 'Sauvegarde en cours...'
                  : isEditing
                    ? 'Enregistrer les modifications'
                    : '+ Ajouter au planning'}
              </Button>
            </div>
          </form>

          <section className="rounded-[2rem] border border-slate-900 bg-white p-6">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-azur-700">
                Séances à venir
              </p>

              <h2 className="mt-2 text-3xl font-black text-slate-900">
                Ton programme.
              </h2>
            </div>

            {sortedPlannedWorkouts.length > 0 ? (
              <div className="mt-6 space-y-4">
                {sortedPlannedWorkouts.map((plannedWorkout) => (
                  <PlannedWorkoutCard
                    key={plannedWorkout.id}
                    plannedWorkout={plannedWorkout}
                    isOverdue={plannedWorkout.date < today}
                    isEditing={plannedWorkout.id === editingPlannedWorkoutId}
                    onEdit={() => handleEditClick(plannedWorkout)}
                    onDelete={() => onDeletePlannedWorkout(plannedWorkout.id)}
                    onComplete={() => onCompletePlannedWorkout(plannedWorkout)}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-slate-900 bg-white p-8 text-center">
                <p className="text-5xl">📅</p>

                <h3 className="mt-4 text-2xl font-black text-slate-900">
                  Aucune séance prévue.
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  Planifie une séance pour garder une direction claire.
                </p>
              </div>
            )}
          </section>
        </section>
      </section>
    </main>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-4 sm:p-6">
      <p className="text-sm font-semibold text-slate-600">{label}</p>
      <p className="mt-2 text-2xl font-black text-slate-900 sm:mt-3 sm:text-3xl">{value}</p>
    </div>
  )
}

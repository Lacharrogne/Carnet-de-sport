import { useEffect, useState, type FormEvent } from 'react'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import { useDialogs } from '../context/dialogContext'
import type {
  SportCategoryId,
  Workout,
  WorkoutDetails,
  WorkoutFeeling,
  WorkoutFormValues,
  WorkoutIntensity,
  WorkoutTrend,
} from '../types/workout'
import {
  formatDecimal,
  parseDuration,
  sanitizeDurationInput,
} from '../lib/numberInput'
import {
  intensityOptions,
  feelingOptions,
  trendOptions,
  getInitialDetails,
  type WorkoutDraft,
  loadWorkoutDraft,
  saveWorkoutDraft,
  clearWorkoutDraft,
  draftHasContent,
  cleanWorkoutDetails,
} from './workout-form/workoutFormHelpers'
import { SportSpecificFields } from './workout-form/SportSpecificFields'
import { toDateKey } from '../lib/chartData'

type WorkoutFormProps = {
  initialValues?: WorkoutFormValues
  submitLabel?: string
  onSubmit: (values: WorkoutFormValues) => void
  onCancel: () => void
  /** Historique des séances, pour la surcharge progressive (dernière perf). */
  workouts?: Workout[]
}

export default function WorkoutForm({
  initialValues,
  submitLabel = 'Enregistrer la séance',
  onSubmit,
  onCancel,
  workouts = [],
}: WorkoutFormProps) {
  const { alert: showAlert } = useDialogs()
  const today = toDateKey(new Date())

  // Brouillon uniquement pour une nouvelle séance (pas en édition).
  const isNewWorkout = !initialValues
  const [draft] = useState<WorkoutDraft | null>(() =>
    isNewWorkout ? loadWorkoutDraft() : null,
  )

  const [title, setTitle] = useState(
    initialValues?.title ?? draft?.title ?? '',
  )
  const [category, setCategory] = useState<SportCategoryId>(
    initialValues?.category ?? draft?.category ?? 'musculation',
  )
  const [date, setDate] = useState(
    initialValues?.date ?? draft?.date ?? today,
  )
  const [duration, setDuration] = useState(
    initialValues?.duration
      ? formatDecimal(initialValues.duration)
      : draft?.duration ?? '',
  )
  const [intensity, setIntensity] = useState<WorkoutIntensity>(
    initialValues?.intensity ?? draft?.intensity ?? 'Moyenne',
  )
  const [feeling, setFeeling] = useState<WorkoutFeeling>(
    initialValues?.feeling ?? draft?.feeling ?? 'Bon',
  )
  const [trend, setTrend] = useState<WorkoutTrend>(
    initialValues?.trend ?? draft?.trend ?? 'first',
  )
  const [notes, setNotes] = useState(
    initialValues?.notes ?? draft?.notes ?? '',
  )
  const [improvementIdea, setImprovementIdea] = useState(
    initialValues?.improvementIdea ?? draft?.improvementIdea ?? '',
  )
  const [details, setDetails] = useState<WorkoutDetails>(
    () => draft?.details ?? getInitialDetails(initialValues),
  )

  const [showDraftNotice, setShowDraftNotice] = useState(() =>
    draftHasContent(draft),
  )

  // Sauvegarde continue du brouillon (nouvelle séance uniquement), pour
  // survivre à un rechargement de la page quand on quitte puis revient.
  useEffect(() => {
    if (!isNewWorkout) return

    const current: WorkoutDraft = {
      title,
      category,
      date,
      duration,
      intensity,
      feeling,
      trend,
      notes,
      improvementIdea,
      details,
    }

    if (draftHasContent(current)) {
      saveWorkoutDraft(current)
    }
  }, [
    isNewWorkout,
    title,
    category,
    date,
    duration,
    intensity,
    feeling,
    trend,
    notes,
    improvementIdea,
    details,
  ])

  const handleDiscardDraft = () => {
    clearWorkoutDraft()
    setShowDraftNotice(false)
    setTitle('')
    setCategory('musculation')
    setDate(today)
    setDuration('')
    setIntensity('Moyenne')
    setFeeling('Bon')
    setTrend('first')
    setNotes('')
    setImprovementIdea('')
    setDetails({})
  }

  const updateDetail = <Key extends keyof WorkoutDetails>(
    key: Key,
    value: WorkoutDetails[Key],
  ) => {
    setDetails((currentDetails) => ({
      ...currentDetails,
      [key]: value,
    }))
  }

  const handleCategoryChange = (newCategory: SportCategoryId) => {
    setCategory(newCategory)
    setDetails({})
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const cleanedTitle = title.trim()
    // Accepte « 28 », « 27:58 » et « 27,5 » (voir lib/numberInput).
    const cleanedDuration = parseDuration(duration)

    if (!cleanedTitle) {
      void showAlert({ message: 'Donne un nom à ta séance.' })
      return
    }

    if (cleanedDuration === undefined || cleanedDuration <= 0) {
      void showAlert({
        message:
          'Ajoute une durée valide — par exemple 45, 27:58 ou 27,5 minutes.',
      })
      return
    }

    onSubmit({
      title: cleanedTitle,
      category,
      date,
      duration: cleanedDuration,
      intensity,
      feeling,
      notes: notes.trim(),
      improvementIdea: improvementIdea.trim(),
      trend,
      details: cleanWorkoutDetails(category, details),
    })

    // Séance enregistrée : on efface le brouillon.
    if (isNewWorkout) {
      clearWorkoutDraft()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {showDraftNotice && (
        <div className="flex flex-col gap-2 rounded-2xl border border-azur-500/30 bg-azur-500/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-azur-800">
            ✍️ On a récupéré ta saisie en cours, tu peux continuer.
          </p>

          <button
            type="button"
            onClick={handleDiscardDraft}
            className="shrink-0 self-start rounded-full bg-azur-50 px-3 py-1.5 text-xs font-bold text-slate-800 ring-1 ring-slate-900 transition hover:bg-azur-100 sm:self-auto"
          >
            Repartir de zéro
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-slate-800">
            Nom de la séance
          </span>

          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex : Séance PUSH, footing, sortie vélo..."
            className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-slate-800">Catégorie</span>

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
            Durée en minutes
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

        <label className="block space-y-2">
          <span className="text-sm font-bold text-slate-800">Intensité</span>

          <select
            value={intensity}
            onChange={(event) =>
              setIntensity(event.target.value as WorkoutIntensity)
            }
            className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition focus:shadow-md"
          >
            {intensityOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-slate-800">Ressenti</span>

          <select
            value={feeling}
            onChange={(event) =>
              setFeeling(event.target.value as WorkoutFeeling)
            }
            className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition focus:shadow-md"
          >
            {feelingOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <SportSpecificFields
        category={category}
        details={details}
        workouts={workouts}
        onChange={updateDetail}
      />

      <label className="block space-y-2">
        <span className="text-sm font-bold text-slate-800">
          Progression ressentie
        </span>

        <select
          value={trend}
          onChange={(event) => setTrend(event.target.value as WorkoutTrend)}
          className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition focus:shadow-md"
        >
          {trendOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.emoji} {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-slate-800">
          Notes sur la séance
        </span>

        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={4}
          placeholder="Ex : Bonne séance, mais j’ai manqué d’énergie sur la fin."
          className="w-full resize-none rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-slate-800">
          Idée d’amélioration pour la prochaine fois
        </span>

        <textarea
          value={improvementIdea}
          onChange={(event) => setImprovementIdea(event.target.value)}
          rows={3}
          placeholder="Ex : Mieux gérer les temps de repos ou ajouter 5 minutes de cardio."
          className="w-full resize-none rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
        />
      </label>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-slate-900 bg-white px-6 py-3 text-sm font-black text-slate-900 transition hover:bg-azur-50"
        >
          Annuler
        </button>

        <button
          type="submit"
          className="rounded-full bg-azur-400 px-6 py-3 text-sm font-black text-white transition hover:bg-azur-400"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

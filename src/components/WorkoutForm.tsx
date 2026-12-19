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
  /**
   * « template » : création d'un modèle. On ne demande que ce qui se prépare
   * à l'avance (nom, sport, durée prévue facultative, exercices) — pas de
   * date, d'intensité, de ressenti ni de progression, et pas de brouillon.
   */
  mode?: 'workout' | 'template'
  /**
   * Garde un brouillon local de la saisie (nouvelle séance, y compris quand
   * elle part d'un modèle ou du planning). Désactivé par défaut en édition.
   */
  keepDraft?: boolean
}

export default function WorkoutForm({
  initialValues,
  submitLabel = 'Enregistrer la séance',
  onSubmit,
  onCancel,
  workouts = [],
  mode = 'workout',
  keepDraft,
}: WorkoutFormProps) {
  const isTemplate = mode === 'template'
  const { alert: showAlert } = useDialogs()
  const today = toDateKey(new Date())

  // Brouillon uniquement pour une nouvelle séance (pas en édition ni pour
  // un modèle). Il survit à un rechargement quand on quitte l'appli.
  const isNewWorkout = !isTemplate && (keepDraft ?? !initialValues)
  const draftOrigin = initialValues
    ? `${initialValues.title}|${initialValues.category}`
    : ''
  const [draft] = useState<WorkoutDraft | null>(() => {
    if (!isNewWorkout) return null
    const saved = loadWorkoutDraft()
    return saved && (saved.origin ?? '') === draftOrigin ? saved : null
  })

  const [title, setTitle] = useState(
    draft?.title ?? initialValues?.title ?? '',
  )
  const [category, setCategory] = useState<SportCategoryId>(
    draft?.category ?? initialValues?.category ?? 'musculation',
  )
  const [date, setDate] = useState(
    draft?.date ?? initialValues?.date ?? today,
  )
  const [duration, setDuration] = useState(
    draft
      ? draft.duration
      : initialValues?.duration
        ? formatDecimal(initialValues.duration)
        : '',
  )
  const [intensity, setIntensity] = useState<WorkoutIntensity>(
    draft?.intensity ?? initialValues?.intensity ?? 'Moyenne',
  )
  const [feeling, setFeeling] = useState<WorkoutFeeling>(
    draft?.feeling ?? initialValues?.feeling ?? 'Bon',
  )
  const [trend, setTrend] = useState<WorkoutTrend>(
    draft?.trend ?? initialValues?.trend ?? 'first',
  )
  const [notes, setNotes] = useState(
    draft?.notes ?? initialValues?.notes ?? '',
  )
  const [improvementIdea, setImprovementIdea] = useState(
    draft?.improvementIdea ?? initialValues?.improvementIdea ?? '',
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
      origin: draftOrigin,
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
    draftOrigin,
  ])

  const handleDiscardDraft = () => {
    // Repart de l'état initial : vierge, ou le modèle / la séance prévue.
    clearWorkoutDraft()
    setShowDraftNotice(false)
    setTitle(initialValues?.title ?? '')
    setCategory(initialValues?.category ?? 'musculation')
    setDate(initialValues?.date ?? today)
    setDuration(
      initialValues?.duration ? formatDecimal(initialValues.duration) : '',
    )
    setIntensity(initialValues?.intensity ?? 'Moyenne')
    setFeeling(initialValues?.feeling ?? 'Bon')
    setTrend(initialValues?.trend ?? 'first')
    setNotes(initialValues?.notes ?? '')
    setImprovementIdea(initialValues?.improvementIdea ?? '')
    setDetails(getInitialDetails(initialValues))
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
      void showAlert({
        message: isTemplate
          ? 'Donne un nom à ton modèle.'
          : 'Donne un nom à ta séance.',
      })
      return
    }

    // Pour un modèle, la durée prévue est facultative.
    if (isTemplate && duration.trim() === '') {
      // rien à vérifier
    } else if (cleanedDuration === undefined || cleanedDuration <= 0) {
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
      duration: cleanedDuration ?? 0,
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
            {isTemplate ? 'Nom du modèle' : 'Nom de la séance'}
          </span>

          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={
              isTemplate
                ? 'Ex : PUSH, Jambes, Footing du dimanche...'
                : 'Ex : Séance PUSH, footing, sortie vélo...'
            }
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

        <div
          className={`grid gap-3 md:col-span-2 md:gap-5 ${
            isTemplate ? 'grid-cols-1' : 'grid-cols-2'
          }`}
        >
        {isTemplate ? null : (
        <label className="block min-w-0 space-y-2">
          <span className="text-sm font-bold text-slate-800">Date</span>

          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="w-full min-w-0 rounded-2xl border-2 border-slate-900 bg-white px-3 py-3 text-slate-900 outline-none transition focus:shadow-md"
          />
        </label>
        )}

        <label className="block min-w-0 space-y-2">
          <span className="text-sm font-bold text-slate-800">
            {isTemplate ? 'Durée prévue (min, facultatif)' : 'Durée (min)'}
          </span>

          <input
            type="text"
            inputMode="decimal"
            value={duration}
            onChange={(event) =>
              setDuration(sanitizeDurationInput(event.target.value))
            }
            placeholder="Ex : 45"
            className="w-full min-w-0 rounded-2xl border-2 border-slate-900 bg-white px-3 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
          />
        </label>
        </div>

        {isTemplate ? null : (
        <div className="grid grid-cols-2 gap-3 md:col-span-2 md:gap-5">
        <label className="block min-w-0 space-y-2">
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

        <label className="block min-w-0 space-y-2">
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
        )}
      </div>

      <SportSpecificFields
        category={category}
        details={details}
        workouts={workouts}
        onChange={updateDetail}
      />

      {isTemplate ? null : (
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
      )}

      <label className="block space-y-2">
        <span className="text-sm font-bold text-slate-800">
          {isTemplate ? 'Consignes (facultatif)' : 'Notes sur la séance'}
        </span>

        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          placeholder={
            isTemplate
              ? 'Ex : échauffement 10 min, tempo lent sur la descente.'
              : 'Ex : Bonne séance, mais j’ai manqué d’énergie sur la fin.'
          }
          className="w-full resize-none rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
        />
      </label>

      {isTemplate ? null : (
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
      )}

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

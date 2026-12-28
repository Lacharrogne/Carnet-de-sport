import { getTodayDateKey } from '../lib/dateKeys'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { SPORT_CATEGORIES } from '../data/sportOptions'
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
  formatDurationInput,
  parseDuration,
} from '../lib/numberInput'
import {
  trendOptions,
  getInitialDetails,
  type WorkoutDraft,
  loadWorkoutDraft,
  saveWorkoutDraft,
  clearWorkoutDraft,
  draftDiffers,
  draftHasContent,
  cleanWorkoutDetails,
} from './workout-form/workoutFormHelpers'
import { paceToSave } from '../lib/sportSliders'
import { SportSpecificFields } from './workout-form/SportSpecificFields'
import { DurationSlider, FeelingSlider, IntensitySlider } from './workout-form/SessionSliders'
import { toDateKey } from '../lib/chartData'
import { findWorkoutErrors, firstWorkoutError } from '../lib/workoutChecks'
import { FieldError, RequiredMark } from './ui/FieldHint'
import type { PopSliderHandle } from './ui/PopSlider'

type WorkoutFormProps = {
  initialValues?: WorkoutFormValues
  submitLabel?: string
  /** Rend `false` si l'enregistrement a échoué : le brouillon est alors gardé. */
  onSubmit: (values: WorkoutFormValues) => unknown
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
  /** Reprend le brouillon gardé sur le téléphone, d'où qu'il vienne. */
  resumeDraft?: boolean
}

export default function WorkoutForm({
  initialValues,
  submitLabel = 'Enregistrer la séance',
  onSubmit,
  onCancel,
  workouts = [],
  mode = 'workout',
  keepDraft,
  resumeDraft = false,
}: WorkoutFormProps) {
  const isTemplate = mode === 'template'
  const today = toDateKey(new Date())

  // Brouillon uniquement pour une nouvelle séance (pas en édition ni pour
  // un modèle). Il survit à un rechargement quand on quitte l'appli.
  const isNewWorkout = !isTemplate && (keepDraft ?? !initialValues)
  const formOrigin = initialValues
    ? `${initialValues.title}|${initialValues.category}|${JSON.stringify(initialValues.details ?? {})}`
    : ''
  const [draft] = useState<WorkoutDraft | null>(() => {
    if (!isNewWorkout) return null
    const saved = loadWorkoutDraft()
    return saved && (resumeDraft || (saved.origin ?? '') === formOrigin) ? saved : null
  })
  const draftOrigin = resumeDraft ? (draft?.origin ?? '') : formOrigin
  // Le brouillon du téléphone vient de ce formulaire : lui seul peut l'effacer.
  const ownsDraft = useRef(draft !== null)
  const [saving, setSaving] = useState(false)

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
        ? formatDurationInput(initialValues.duration)
        : '',
  )
  const [intensity, setIntensity] = useState<WorkoutIntensity>(
    draft?.intensity ?? initialValues?.intensity ?? 'Moyenne',
  )
  const [feeling, setFeeling] = useState<WorkoutFeeling>(
    draft?.feeling ?? initialValues?.feeling ?? 'Bon',
  )
  const [chosenTrend, setTrend] = useState<WorkoutTrend | null>(
    draft?.trend ?? initialValues?.trend ?? null,
  )
  // Tant que rien n'est choisi : « Première séance » seulement si c'est la première dans ce sport.
  const trend =
    chosenTrend ?? (workouts.some((workout) => workout.category === category) ? 'stable' : 'first')
  const [notes, setNotes] = useState(
    draft?.notes ?? initialValues?.notes ?? '',
  )
  const [improvementIdea, setImprovementIdea] = useState(
    draft?.improvementIdea ?? initialValues?.improvementIdea ?? '',
  )
  const [details, setDetails] = useState<WorkoutDetails>(
    () => draft?.details ?? getInitialDetails(initialValues),
  )

  const formId = useId()
  const titleRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const durationRef = useRef<PopSliderHandle>(null)
  // Rien n'est signalé avant un premier envoi ; ensuite, un message part dès que son champ est bon.
  const [showErrors, setShowErrors] = useState(false)
  const findErrors = () => findWorkoutErrors({ title, date, duration, today: getTodayDateKey(), isTemplate })
  const errors = showErrors ? findErrors() : {}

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

    // Un formulaire prérempli mais pas touché ne remplace pas une saisie en attente.
    if (ownsDraft.current ? draftHasContent(current) : draftDiffers(current, initialValues)) {
      ownsDraft.current = true
      saveWorkoutDraft(current)
    }
  }, [
    isNewWorkout,
    initialValues,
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
    ownsDraft.current = false
    setShowDraftNotice(false)
    setShowErrors(false)
    setTitle(initialValues?.title ?? '')
    setCategory(initialValues?.category ?? 'musculation')
    setDate(initialValues?.date ?? today)
    setDuration(
      initialValues?.duration ? formatDurationInput(initialValues.duration) : '',
    )
    setIntensity(initialValues?.intensity ?? 'Moyenne')
    setFeeling(initialValues?.feeling ?? 'Bon')
    setTrend(initialValues?.trend ?? null)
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return

    const cleanedTitle = title.trim()
    // Accepte « 28 », « 27:58 » et « 27,5 » (voir lib/numberInput).
    const cleanedDuration = parseDuration(duration)

    const field = firstWorkoutError(findErrors())
    if (field) {
      flushSync(() => setShowErrors(true))
      if (field === 'duration') durationRef.current?.edit()
      else (field === 'title' ? titleRef : dateRef).current?.focus({ preventScroll: true })
      // `scroll-mt` des blocs : le champ s'arrête sous l'en-tête fixe.
      document.getElementById(`${formId}-${field}`)?.scrollIntoView({ block: 'start' })
      return
    }

    setSaving(true)
    const result = await onSubmit({
      title: cleanedTitle,
      category,
      date,
      duration: cleanedDuration ?? 0,
      intensity,
      feeling,
      notes: notes.trim(),
      improvementIdea: improvementIdea.trim(),
      trend,
      details: cleanWorkoutDetails(category, {
        ...details,
        // Allure non réglée : celle que donnent la distance et la durée.
        pace: paceToSave(category, details, cleanedDuration),
      }),
    })

    setSaving(false)

    // On n'efface le brouillon qu'une fois la séance vraiment enregistrée.
    if (isNewWorkout && ownsDraft.current && result !== false) {
      clearWorkoutDraft()
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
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
        <div id={`${formId}-title`} className="scroll-mt-[calc(6rem+env(safe-area-inset-top))]">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-slate-800">
            {isTemplate ? 'Nom du modèle' : 'Nom de la séance'}
            <RequiredMark />
          </span>

          <input
            ref={titleRef}
            aria-required
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? `${formId}-title-error` : undefined}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={
              isTemplate
                ? 'Ex : PUSH, Jambes, Footing du dimanche...'
                : 'Ex : Séance PUSH, footing, sortie vélo...'
            }
            className={`pop-field ${errors.title ? 'border-red-700' : ''}`}
          />
        </label>
        <FieldError id={`${formId}-title-error`}>{errors.title}</FieldError>
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-slate-800">Catégorie</span>

          <select
            value={category}
            onChange={(event) =>
              handleCategoryChange(event.target.value as SportCategoryId)
            }
            className="pop-field"
          >
            {SPORT_CATEGORIES.map((sportCategory) => (
              <option key={sportCategory.id} value={sportCategory.id}>
                {sportCategory.emoji} {sportCategory.label}
              </option>
            ))}
          </select>
        </label>

        {isTemplate ? null : (
        <div id={`${formId}-date`} className="scroll-mt-[calc(6rem+env(safe-area-inset-top))] md:col-span-2">
        <label className="block min-w-0 space-y-2">
          <span className="text-sm font-bold text-slate-800">Date</span>

          <input
            ref={dateRef}
            type="date"
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={errors.date ? `${formId}-date-error` : undefined}
            value={date}
            max={getTodayDateKey()}
            onChange={(event) => setDate(event.target.value)}
            className={`pop-field min-w-0 ${errors.date ? 'border-red-700' : ''}`}
          />
        </label>
        <FieldError id={`${formId}-date-error`}>{errors.date}</FieldError>
        </div>
        )}

        <div id={`${formId}-duration`} className="scroll-mt-[calc(6rem+env(safe-area-inset-top))] md:col-span-2">
          <DurationSlider
            ref={durationRef}
            value={duration}
            onChange={setDuration}
            optional={isTemplate}
            error={errors.duration}
          />
        </div>

        {isTemplate ? null : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 md:col-span-2">
          <IntensitySlider value={intensity} onChange={setIntensity} />
          <FeelingSlider value={feeling} onChange={setFeeling} />
        </div>
        )}
      </div>

      <SportSpecificFields
        category={category}
        details={details}
        minutes={parseDuration(duration)}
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
          className="pop-field"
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
          className="pop-field resize-none"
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
          className="pop-field resize-none"
        />
      </label>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="pop-btn pop-btn-secondary"
        >
          Annuler
        </button>

        <button
          type="submit"
          disabled={saving}
          className="pop-btn pop-btn-primary"
        >
          {saving ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

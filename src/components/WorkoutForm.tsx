import { getTodayDateKey } from '../lib/dateKeys'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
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
  loadOpenDraft,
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
import { invalidProps } from '../lib/fieldErrors'
import { FieldBlock, RequiredMark } from './ui/FieldHint'
import { useWorkoutErrors } from './workout-form/useWorkoutErrors'
import { describeEmptyExercises } from '../lib/workoutChecks'

type WorkoutFormProps = {
  initialValues?: WorkoutFormValues
  submitLabel?: string
  /**
   * Rend `false` si l'enregistrement a échoué : le brouillon est alors gardé.
   * `workoutId` est aussi celui du brouillon : réessayer remplace, sans doublon.
   */
  onSubmit: (values: WorkoutFormValues, workoutId: string) => unknown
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
    const saved = loadOpenDraft(workouts)
    return saved && (resumeDraft || (saved.origin ?? '') === formOrigin) ? saved : null
  })
  const draftOrigin = resumeDraft ? (draft?.origin ?? '') : formOrigin
  // Le brouillon du téléphone vient de ce formulaire : lui seul peut l'effacer.
  const ownsDraft = useRef(draft !== null)
  const [workoutId, setWorkoutId] = useState(() => draft?.id ?? crypto.randomUUID())
  const [saving, setSaving] = useState(false)
  // Dès l'envoi, plus rien n'écrit le brouillon. La page reste affichée un instant
  // après l'enregistrement : une écriture tardive le ferait revenir.
  const isLocked = useRef(false)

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

  const { errors, ids, titleRef, dateRef, durationRef, check, hide } = useWorkoutErrors({
    title,
    date,
    duration,
    kind: mode,
  })

  // Un modèle peut attendre le jour même pour ses chiffres.
  const emptyExercises = isTemplate ? null : describeEmptyExercises(details.strengthExercises)
  const emptyExercisesId = useId()

  const [showDraftNotice, setShowDraftNotice] = useState(() =>
    draftHasContent(draft),
  )

  // Sauvegarde continue du brouillon (nouvelle séance uniquement), pour
  // survivre à un rechargement de la page quand on quitte puis revient.
  useEffect(() => {
    if (!isNewWorkout || isLocked.current) return

    const current: WorkoutDraft = {
      id: workoutId,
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
    workoutId,
    // Après un échec : garde ce qui a été tapé pendant l'envoi.
    saving,
  ])

  const handleDiscardDraft = () => {
    // Repart de l'état initial : vierge, ou le modèle / la séance prévue.
    clearWorkoutDraft()
    ownsDraft.current = false
    setWorkoutId(crypto.randomUUID())
    setShowDraftNotice(false)
    hide()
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
    if (isLocked.current) return

    const cleanedTitle = title.trim()
    // Accepte « 28 », « 27:58 » et « 27,5 » (voir lib/numberInput).
    const cleanedDuration = parseDuration(duration)

    if (!check()) return

    isLocked.current = true
    setSaving(true)
    const values: WorkoutFormValues = {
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
    }

    let hasSaved = false
    try {
      hasSaved = (await onSubmit(values, workoutId)) !== false
    } finally {
      // Une nouvelle séance enregistrée quitte la page : le formulaire reste fermé
      // jusque-là. Son brouillon est effacé par `App.tsx`, une fois confirmée.
      if (!hasSaved || !isNewWorkout) {
        isLocked.current = false
        if (isNewWorkout && !loadWorkoutDraft()) ownsDraft.current = true
        setSaving(false)
      }
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
      {showDraftNotice && (
        <div className="flex flex-col gap-2 rounded-2xl border border-azur-500/30 bg-azur-500/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-azur-800">
            ✍️ On a récupéré votre saisie en cours, vous pouvez continuer.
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
        <FieldBlock id={ids.title} error={errors.title}>
        <label className="block space-y-2">
          <span className="text-sm font-bold text-slate-800">
            {isTemplate ? 'Nom du modèle' : 'Nom de la séance'}
            <RequiredMark />
          </span>

          <input
            ref={titleRef}
            aria-required
            {...invalidProps(ids.title, errors.title)}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={
              isTemplate
                ? 'Ex\u00a0: PUSH, Jambes, Footing du dimanche...'
                : 'Ex\u00a0: Séance PUSH, footing, sortie vélo...'
            }
            className={`pop-field ${errors.title ? 'border-red-700' : ''}`}
          />
        </label>
        </FieldBlock>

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
        <FieldBlock id={ids.date} error={errors.date} className="md:col-span-2">
        <label className="block min-w-0 space-y-2">
          <span className="text-sm font-bold text-slate-800">Date</span>

          <input
            ref={dateRef}
            type="date"
            {...invalidProps(ids.date, errors.date)}
            value={date}
            max={getTodayDateKey()}
            onChange={(event) => setDate(event.target.value)}
            className={`pop-field min-w-0 ${errors.date ? 'border-red-700' : ''}`}
          />
        </label>
        </FieldBlock>
        )}

        <FieldBlock id={ids.duration} className="md:col-span-2">
          <DurationSlider
            ref={durationRef}
            value={duration}
            onChange={setDuration}
            optional={isTemplate}
            error={errors.duration}
          />
        </FieldBlock>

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
              ? 'Ex\u00a0: échauffement 10 min, tempo lent sur la descente.'
              : 'Ex\u00a0: Bonne séance, mais j’ai manqué d’énergie sur la fin.'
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
          placeholder="Ex&nbsp;: Mieux gérer les temps de repos ou ajouter 5 minutes de cardio."
          className="pop-field resize-none"
        />
      </label>
      )}

      {emptyExercises ? (
        <p id={emptyExercisesId} className="rounded-2xl border border-slate-900 bg-amber-100 px-4 py-3 text-sm font-semibold leading-6 text-slate-900">
          {emptyExercises}
        </p>
      ) : null}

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
          aria-describedby={emptyExercises ? emptyExercisesId : undefined}
          className="pop-btn pop-btn-primary"
        >
          {saving ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

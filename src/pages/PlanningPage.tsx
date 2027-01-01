import { useMemo, useRef, useState, type FormEvent } from 'react'
import Mipop from '../components/Mipop'
import Button from '../components/ui/Button'
import StatCard from '../components/ui/StatCard'
import { useDialogs } from '../context/dialogContext'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { TemplateChips } from '../components/templates/TemplateChips'
import { plannedFormFromTemplate } from '../lib/templateToPlanned'
import type { SportCategoryId, StrengthExercise, Workout } from '../types/workout'
import { formatDurationInput, parseDecimal, parseDuration } from '../lib/numberInput'
import { dropComputedPace, paceToSave } from '../lib/sportSliders'
import {
  buildWorkoutDetails,
  getPlannedWorkoutDetailItems,
  normalizeStrengthExercises,
  formatOptionalValue,
  formatDate,
  formatDuration,
} from '../components/planning/planningHelpers'
import { createId } from '../components/workout-form/workoutFormHelpers'
import { getTodayDateKey } from '../lib/dateKeys'
import {
  addDays,
  applyToFollowing,
  followingInSeries,
  groupPlannedByWeek,
  lastDateOf,
  repeatWeekly,
} from '../lib/plannedSeries'
import { useWorkoutErrors } from '../components/workout-form/useWorkoutErrors'
import { FieldBlock, RequiredMark } from '../components/ui/FieldHint'
import { invalidProps } from '../lib/fieldErrors'
import { PillChoice } from '../components/planning/PillChoice'
import { DurationSlider } from '../components/workout-form/SessionSliders'
import { SportSpecificFields } from '../components/planning/SportSpecificFields'
import { PlannedWorkoutCard } from '../components/planning/PlannedWorkoutCard'

type PlanningPageProps = {
  plannedWorkouts: PlannedWorkout[]
  /** Séances faites, pour les repères « dernière fois » des curseurs. */
  workouts?: Workout[]
  /** Modèles de séance, pour pré-remplir une séance prévue en un clic. */
  templates?: WorkoutTemplate[]
  /** Résout `false` si l'enregistrement a échoué : la saisie reste à l'écran. */
  onSavePlannedWorkouts: (plannedWorkouts: PlannedWorkout[]) => Promise<boolean>
  onDeletePlannedWorkouts: (ids: string[]) => Promise<boolean>
  onCompletePlannedWorkout: (plannedWorkout: PlannedWorkout) => void | Promise<void>
}

export default function PlanningPage({
  plannedWorkouts,
  workouts = [],
  templates = [],
  onSavePlannedWorkouts,
  onDeletePlannedWorkouts,
  onCompletePlannedWorkout,
}: PlanningPageProps) {
  const today = getTodayDateKey()

  const { confirm, choose } = useDialogs()
  const formRef = useRef<HTMLFormElement>(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<SportCategoryId>('musculation')
  const [date, setDate] = useState(today)
  const [duration, setDuration] = useState('')
  const [objective, setObjective] = useState('')
  const { errors, ids, titleRef, dateRef, durationRef, check, hide } = useWorkoutErrors({
    title,
    date,
    duration,
    kind: 'planned',
  })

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

  // Nombre de semaines ajoutées après la séance (0 : une seule fois).
  const [extraWeeks, setExtraWeeks] = useState(0)
  const [scope, setScope] = useState<'one' | 'all'>('one')
  const [showsLater, setShowsLater] = useState(false)

  const isEditing = editingPlannedWorkoutId !== null
  const editedWorkout = plannedWorkouts.find((item) => item.id === editingPlannedWorkoutId)
  const following = editedWorkout ? followingInSeries(plannedWorkouts, editedWorkout) : []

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

  const groups = useMemo(() => groupPlannedByWeek(plannedWorkouts, today), [plannedWorkouts, today])
  const thisWeek = groups.soon.find((week) => week.label === 'Cette semaine')?.workouts ?? []
  const laterCount = groups.later.reduce((total, week) => total + week.workouts.length, 0)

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

  const weekDuration = thisWeek.reduce((total, workout) => total + workout.duration, 0)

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
    hide()
    setTitle('')
    setCategory('musculation')
    setDate(today)
    setDuration('')
    setObjective('')
    resetDetailsFields()
    setEditingPlannedWorkoutId(null)
    setAppliedTemplateId(null)
    setExtraWeeks(0)
    setScope('one')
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
    const details =
      plannedWorkout.details &&
      dropComputedPace(plannedWorkout.category, plannedWorkout.details, plannedWorkout.duration)

    hide()
    setEditingPlannedWorkoutId(plannedWorkout.id)
    setExtraWeeks(0)
    setScope('one')
    // Sur téléphone, le formulaire est au-dessus de la liste, hors de l'écran.
    formRef.current?.scrollIntoView({ block: 'start' })
    setTitle(plannedWorkout.title)
    setCategory(plannedWorkout.category)
    setDate(plannedWorkout.date)
    setDuration(formatDurationInput(plannedWorkout.duration))
    setObjective(plannedWorkout.objective ?? '')

    setExercises(details?.exercises ?? '')
    setDistance(formatOptionalValue(details?.distance))
    setPace(details?.pace ?? '')
    setSwimmingStyle(details?.swimmingStyle ?? '')
    setElevation(formatOptionalValue(details?.elevation))
    setBodyZones(details?.bodyZones ?? '')
    setStrengthExercises(normalizeStrengthExercises(details?.strengthExercises))
  }

  const handleDelete = async (workout: PlannedWorkout) => {
    const next = followingInSeries(plannedWorkouts, workout)

    if (next.length === 0) {
      const isConfirmed = await confirm({
        title: 'Supprimer la séance prévue',
        message: `Voulez-vous vraiment retirer «\u00a0${workout.title}\u00a0» de votre planning\u00a0?`,
        confirmLabel: 'Supprimer',
        tone: 'danger',
      })
      if (!isConfirmed) return
      if (await onDeletePlannedWorkouts([workout.id]) && workout.id === editingPlannedWorkoutId) resetForm()
      return
    }

    const answer = await choose({
      title: 'Supprimer la séance prévue',
      message: `«\u00a0${workout.title}\u00a0» revient encore ${next.length} fois après le ${formatDate(workout.date)}.`,
      choices: [
        { value: 'one', label: 'Seulement celle-ci' },
        { value: 'all', label: `Celle-ci et ${next.length > 1 ? `les ${next.length} suivantes` : 'la suivante'}` },
      ],
    })
    if (!answer) return

    const ids = [workout, ...(answer === 'all' ? next : [])].map((item) => item.id)
    if (await onDeletePlannedWorkouts(ids) && editingPlannedWorkoutId && ids.includes(editingPlannedWorkoutId)) resetForm()
  }

  const handleClearOverdue = async () => {
    const isConfirmed = await confirm({
      title: 'Retirer les séances passées',
      message: `Vos ${groups.overdue.length} séances à rattraper seront retirées du planning. Vos séances faites ne changent pas.`,
      confirmLabel: 'Tout retirer',
      tone: 'danger',
    })
    if (isConfirmed) await onDeletePlannedWorkouts(groups.overdue.map((item) => item.id))
  }

  const renderCard = (workout: PlannedWorkout) => (
    <PlannedWorkoutCard
      key={workout.id}
      plannedWorkout={workout}
      isOverdue={workout.date < today}
      isEditing={workout.id === editingPlannedWorkoutId}
      isRepeated={followingInSeries(plannedWorkouts, workout).length > 0}
      onEdit={() => handleEditClick(workout)}
      onDelete={() => handleDelete(workout)}
      onComplete={() => onCompletePlannedWorkout(workout)}
    />
  )

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const cleanedTitle = title.trim()
    // Accepte « 45 », « 27:58 » et « 27,5 » (voir lib/numberInput).
    const cleanedDuration = parseDuration(duration)
    const cleanedObjective = objective.trim()

    if (!check() || cleanedDuration === undefined) return

    const details = buildWorkoutDetails({
      category,
      exercises,
      distance,
      // Allure non réglée : celle que donnent la distance et la durée.
      pace:
        paceToSave(category, { pace, distance: parseDecimal(distance) }, cleanedDuration) ?? '',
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
      const changed = [
        plannedWorkoutToSave,
        ...(scope === 'all' && editedWorkout
          ? applyToFollowing(plannedWorkouts, editedWorkout, plannedWorkoutToSave)
          : []),
      ]
      // On prolonge après la dernière séance de la série, pas après celle-ci.
      const changedIds = new Set(changed.map((item) => item.id))
      const lastDate = lastDateOf([...changed, ...following.filter((item) => !changedIds.has(item.id))])

      const hasSaved = await onSavePlannedWorkouts([
        ...changed,
        ...repeatWeekly(plannedWorkoutToSave, extraWeeks, createId, lastDate),
      ])

      if (hasSaved) resetForm()
    } finally {
      setIsSubmitting(false)
    }
  }

  const repeatChoices =
    following.length > 0
      ? [
          { value: 0, label: 'Non' },
          ...[4, 8, 12].map((weeks) => ({ value: weeks, label: `+ ${weeks} semaines` })),
        ]
      : [
          { value: 0, label: 'Une seule fois' },
          ...[4, 8, 12].map((weeks) => ({ value: weeks - 1, label: `${weeks} semaines` })),
        ]
  const lastRepeat = addDays(following.length > 0 ? lastDateOf(following) : date || today, 7 * extraWeeks)
  const repeatHelp = extraWeeks > 0 ? `Dernière séance le ${formatDate(lastRepeat)}.` : undefined

  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">
        <header className="pop-hero">

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <p className="pop-eyebrow">
                Planning
              </p>

              <h1 className="pop-title mt-6">
                Préparez vos prochaines séances
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
                Prévoyez vos séances de la semaine. Le jour venu, vous savez déjà
                ce que vous faites.
              </p>
            </div>

            <div className="rounded-3xl border border-azur-400/20 bg-azur-400/10 p-6">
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
                    <p className="mt-4 inline-flex rounded-full border border-azur-400/20 bg-azur-400/10 px-4 py-2 text-xs font-black text-azur-700">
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
                  {/* Jamais à côté d'une séance manquée : elle reste neutre. */}
                  {plannedWorkouts.length === 0 && (
                    <Mipop nom="flemme" pose="base" decoratif immediat className="mt-3 h-auto w-48 max-w-full" />
                  )}

                  <p className="mt-3 text-3xl font-black text-slate-900">
                    Rien de prévu
                  </p>

                  <p className="mt-2 text-sm text-slate-700">
                    {plannedWorkouts.length === 0
                      ? 'Dix minutes, ça compte aussi.'
                      : 'Ajoutez une séance pour garder le rythme.'}
                  </p>
                </>
              )}
            </div>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 md:grid-cols-4">
          <StatCard
            title="Cette semaine"
            icon="📅"
            variant="blue"
            value={thisWeek.length.toString()}
          />

          <StatCard title="À venir" icon="👟" variant="emerald" value={upcomingWorkoutsCount.toString()} />

          <StatCard
            title="À rattraper"
            icon="⏳"
            variant="rose"
            value={overdueWorkoutsCount.toString()}
          />

          <StatCard
            title="Temps cette semaine"
            icon="⏱️"
            variant="violet"
            value={formatDuration(weekDuration)}
          />
        </section>

        <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className={`scroll-mt-28 self-start rounded-3xl border p-4 transition sm:p-6 ${
              isEditing
                ? 'border-slate-900 bg-azur-50'
                : 'border-slate-900 bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="pop-eyebrow">
                  {isEditing ? 'Modifier la séance' : 'Nouvelle séance prévue'}
                </p>

                <h2 className="mt-2 text-slate-900 text-2xl">
                  {isEditing
                    ? 'Ajustez votre programme.'
                    : 'Créez votre prochain objectif'}
                </h2>
              </div>

              {isEditing ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="pop-btn pop-btn-secondary pop-btn-sm"
                >
                  Annuler
                </button>
              ) : null}
            </div>

            <div className="mt-6 space-y-5">
              {!isEditing ? (
                <TemplateChips
                  templates={templates}
                  appliedId={appliedTemplateId}
                  onApply={applyTemplate}
                  hint="Le nom, le sport, la durée et les exercices sont pré-remplis. Il ne reste qu’à choisir la date."
                />
              ) : null}

              <FieldBlock id={ids.title} error={errors.title}>
              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">
                  Nom de la séance
                  <RequiredMark />
                </span>

                <input
                  ref={titleRef}
                  aria-required
                  {...invalidProps(ids.title, errors.title)}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ex&nbsp;: Séance jambes, footing, natation..."
                  className={`pop-field ${errors.title ? 'border-red-700' : ''}`}
                />
              </label>
              </FieldBlock>

              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">Sport</span>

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

              <div className="grid grid-cols-1 gap-5">
                <FieldBlock id={ids.date} error={errors.date}>
                <label className="block space-y-2">
                  <span className="text-sm font-bold text-slate-800">Date</span>

                  <input
                    ref={dateRef}
                    {...invalidProps(ids.date, errors.date)}
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className={`pop-field ${errors.date ? 'border-red-700' : ''}`}
                  />
                </label>
                </FieldBlock>

                <PillChoice
                  legend={following.length > 0 ? 'Prolonger la série' : 'Répéter chaque semaine'}
                  name="repeat"
                  value={extraWeeks}
                  onChange={setExtraWeeks}
                  choices={repeatChoices}
                  help={repeatHelp}
                />

                <FieldBlock id={ids.duration}>
                  <DurationSlider ref={durationRef} value={duration} onChange={setDuration} error={errors.duration} />
                </FieldBlock>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">
                  Objectif de la séance
                </span>

                <textarea
                  value={objective}
                  onChange={(event) => setObjective(event.target.value)}
                  rows={4}
                  placeholder="Ex&nbsp;: Travailler les jambes, courir sans m’arrêter, améliorer mon cardio..."
                  className="pop-field resize-none"
                />
              </label>

              <SportSpecificFields
                category={category}
                minutes={parseDuration(duration)}
                workouts={workouts}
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

              {following.length > 0 ? (
                <PillChoice
                  legend="Appliquer les changements à"
                  name="scope"
                  value={scope}
                  onChange={setScope}
                  columns="grid-cols-1 sm:grid-cols-2"
                  choices={[
                    { value: 'one', label: 'Cette séance' },
                    { value: 'all', label: `Celle-ci et ${following.length > 1 ? `les ${following.length} suivantes` : 'la suivante'}` },
                  ]}
                />
              ) : null}

              <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
                {isSubmitting
                  ? 'Sauvegarde en cours...'
                  : isEditing
                    ? 'Enregistrer les modifications'
                    : '+ Ajouter au planning'}
              </Button>
            </div>
          </form>

          <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
            <div>
              <p className="pop-eyebrow">
                Séances à venir
              </p>

              <h2 className="mt-2 text-slate-900 text-2xl">
                Votre programme
              </h2>
            </div>

            {sortedPlannedWorkouts.length > 0 ? (
              <div className="mt-6 space-y-8">
                {groups.overdue.length > 0 ? (
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg text-slate-900">À rattraper</h3>
                      {groups.overdue.length > 1 ? (
                        <button type="button" onClick={handleClearOverdue} className="pop-btn pop-btn-secondary pop-btn-sm">
                          Tout retirer
                        </button>
                      ) : null}
                    </div>
                    {groups.overdue.map(renderCard)}
                  </section>
                ) : null}

                {[...groups.soon, ...(showsLater || laterCount <= 3 ? groups.later : [])].map((week) => (
                  <section key={week.id} className="space-y-4">
                    <h3 className="text-lg text-slate-900">{week.label}</h3>
                    {week.workouts.map(renderCard)}
                  </section>
                ))}

                {laterCount > 3 ? (
                  <button
                    type="button"
                    aria-expanded={showsLater}
                    onClick={() => setShowsLater((isShown) => !isShown)}
                    className="pop-btn pop-btn-secondary w-full"
                  >
                    {showsLater ? 'Masquer les semaines suivantes' : `Voir les semaines suivantes (${laterCount} séances)`}
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="mt-6 p-8 text-center rounded-2xl border border-slate-200 bg-slate-50">
                <p className="text-5xl">📅</p>

                <h3 className="mt-4 text-slate-900 text-xl">
                  Aucune séance prévue
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  Planifiez une séance pour garder une direction claire.
                </p>
              </div>
            )}
          </section>
        </section>
      </section>
    </main>
  )
}

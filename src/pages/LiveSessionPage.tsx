import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useDialogs } from '../context/dialogContext'
import { displayLoad } from '../lib/assistance'
import {
  buildWorkoutValues,
  cascadeSetChange,
  countDoneSets,
  findLastPerformance,
  liveExerciseFromHistory,
  loadLiveSession,
  replaceExercise,
  saveLiveSession,
  sessionEnd,
  type LiveExercise,
  type LiveSession,
} from '../lib/liveSession'
import { formatClock, todayKey } from '../lib/clock'
import { getTodayDateKey } from '../lib/dateKeys'
import { buildStartChoices, lastTimeLabel } from '../lib/startChoices'
import { useQuickStart } from '../lib/useQuickStart'
import { playSignal, unlockSound } from '../lib/timerSound'
import { useScreenAwake } from '../lib/useScreenAwake'
import type { Workout, WorkoutFormValues } from '../types/workout'
import { PopSlider } from '../components/ui/PopSlider'
import { LiveModeTabs } from '../components/live-session/LiveModeTabs'
import { ExercisePicker } from '../components/workout-form/ExercisePicker'
import { isExerciseSelected, normalizeExerciseName } from '../lib/exercisePicker'
import { zoneForName } from '../services/muscleBalanceService'
import { LiveSetSliders } from '../components/live-session/LiveSetSliders'
import { firstNumberIn, formatRest, REST_MAX, REST_MIN, REST_STEP, restZone } from '../lib/sliderValues'
import type { WorkoutTemplate } from '../types/workoutTemplate'

type LiveSessionPageProps = {
  workouts: Workout[]
  templates: WorkoutTemplate[]
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
  /** Enregistre la séance terminée ; `false` si l'enregistrement a échoué. */
  onSave: (values: WorkoutFormValues, workoutId: string, plannedId?: string) => Promise<boolean>
}

const countLabel = (count: number) => `${count} exo${count > 1 ? 's' : ''}`

function formatShortDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

export default function LiveSessionPage({ workouts, templates, onUpdateTemplate, onSave }: LiveSessionPageProps) {
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const [session, setSession] = useState<LiveSession | null>(() => loadLiveSession())
  const [now, setNow] = useState(() => Date.now())
  const [saving, setSaving] = useState(false)
  const [freeTitle, setFreeTitle] = useState('')
  // Cartes d'exercices ouvertes : pour ajouter, ou à la place d'un exercice.
  const [picking, setPicking] = useState<'add' | { replace: string } | null>(() =>
    session?.exercises.length === 0 ? 'add' : null,
  )
  const [scrollTo, setScrollTo] = useState<string | null>(null)
  // Série dépliée par exercice (-1 : toutes repliées) ; absente = la prochaine à faire.
  const [focusSet, setFocusSet] = useState<Record<string, number>>({})

  useEffect(() => {
    document.title = 'Séance en direct · Carnet de sport'
  }, [])

  // Le bandeau de la séance se colle sous la barre du haut, dont la hauteur
  // change avec l'écran et l'encoche du téléphone.
  const [barHeight, setBarHeight] = useState(0)
  useLayoutEffect(() => {
    const measure = () => setBarHeight(document.querySelector<HTMLElement>('.pop-header')?.offsetHeight ?? 0)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // Sauvegarde continue : la séance survit à un rechargement ou à un appel.
  useEffect(() => {
    saveLiveSession(session)
  }, [session])

  // Horloge + fin du repos.
  const restEndsAt = session?.restEndsAt ?? null
  const isActive = session !== null
  const restEndsAtRef = useRef<number | null>(restEndsAt)
  useEffect(() => {
    restEndsAtRef.current = restEndsAt
  }, [restEndsAt])
  useEffect(() => {
    if (!isActive) return
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      const endsAt = restEndsAtRef.current
      if (endsAt && current >= endsAt) {
        restEndsAtRef.current = null
        playSignal('work', true)
        setSession((previous) => (previous ? { ...previous, restEndsAt: null } : previous))
      }
    }, 500)
    return () => window.clearInterval(timer)
  }, [isActive])

  useScreenAwake(isActive)

  const [today] = useState(getTodayDateKey)
  const startChoices = useMemo(
    () => buildStartChoices(workouts, templates, today, Infinity).filter((choice) => choice.category === 'musculation').slice(0, 8),
    [workouts, templates, today],
  )
  const quickStart = useQuickStart({
    workouts,
    templates,
    onUpdateTemplate,
    onStart: (next) => {
      setPicking(null)
      setSession(next)
    },
  })

  const updateExercise = (id: string, update: (exercise: LiveExercise) => LiveExercise) => {
    setSession((previous) =>
      previous
        ? { ...previous, exercises: previous.exercises.map((exercise) => (exercise.id === id ? update(exercise) : exercise)) }
        : previous,
    )
  }

  const toggleSet = (exercise: LiveExercise, index: number) => {
    // Le bip de fin de repos n'est permis que si le son a été réveillé par un toucher.
    unlockSound()
    const willBeDone = !exercise.sets[index].done
    if (willBeDone) {
      setFocusSet((previous) => {
        const next = { ...previous }
        delete next[exercise.id]
        return next
      })
    }
    setSession((previous) => {
      if (!previous) return previous
      const exercises = previous.exercises.map((item) =>
        item.id === exercise.id
          ? { ...item, sets: item.sets.map((set, i) => (i === index ? { ...set, done: willBeDone } : set)) }
          : item,
      )
      return {
        ...previous,
        exercises,
        lastDoneAt: willBeDone ? Date.now() : previous.lastDoneAt,
        restEndsAt: willBeDone ? Date.now() + exercise.restSeconds * 1000 : previous.restEndsAt,
      }
    })
  }

  // Une fois les cartes refermées, on montre l'exercice choisi.
  useEffect(() => {
    if (picking) document.getElementById('exercise-picker')?.scrollIntoView({ block: 'start' })
    else if (scrollTo) document.getElementById(`live-${scrollTo}`)?.scrollIntoView({ block: 'start' })
  }, [picking, scrollTo])

  const togglePicked = (name: string) => {
    if (!session) return
    if (picking && picking !== 'add') {
      if (isExerciseSelected(session.exercises, name)) return
      const exercises = replaceExercise(session.exercises, picking.replace, name, workouts)
      setSession({ ...session, exercises })
      setScrollTo(exercises.find((exercise) => !session.exercises.some(({ id }) => id === exercise.id))?.id ?? null)
      setPicking(null)
      return
    }
    const target = normalizeExerciseName(name)
    const present = session.exercises.find((exercise) => normalizeExerciseName(exercise.name) === target)
    if (present) {
      void removeExercise(present)
      return
    }
    const added = liveExerciseFromHistory(name, workouts)
    setSession({ ...session, exercises: [...session.exercises, added] })
    setScrollTo((current) => current ?? added.id)
  }

  const openPicker = (next: 'add' | { replace: string }) => {
    setScrollTo(null)
    setPicking(next)
  }

  const removeExercise = async (exercise: LiveExercise) => {
    const done = exercise.sets.filter((set) => set.done).length
    if (done > 0) {
      const ok = await confirm({
        title: `Retirer « ${exercise.name.trim() || 'cet exercice'} » ?`,
        message: `${done} série${done > 1 ? 's cochées seront perdues' : ' cochée sera perdue'}.`,
        confirmLabel: 'Retirer',
        cancelLabel: 'Garder',
        tone: 'danger',
      })
      if (!ok) return
    }
    setSession((previous) =>
      previous ? { ...previous, exercises: previous.exercises.filter((item) => item.id !== exercise.id) } : previous,
    )
  }

  const shiftRest = (seconds: number) => {
    unlockSound()
    setSession((previous) =>
      previous?.restEndsAt ? { ...previous, restEndsAt: Math.max(Date.now(), previous.restEndsAt + seconds * 1000) } : previous,
    )
  }

  const finish = async () => {
    if (!session || saving) return
    if (countDoneSets(session) === 0) {
      const discard = await confirm({
        title: 'Aucune série cochée',
        message: 'Coche les séries faites pour les retrouver dans ta séance. Abandonner quand même ?',
        confirmLabel: 'Abandonner la séance',
        cancelLabel: 'Continuer',
        tone: 'danger',
      })
      if (discard) setSession(null)
      return
    }
    const left = session.exercises.reduce(
      (total, exercise) => total + (exercise.name.trim() ? exercise.sets.filter((set) => !set.done).length : 0),
      0,
    )
    if (left > 0) {
      const ok = await confirm({
        title: 'Terminer la séance ?',
        message: `Il reste ${left} série${left > 1 ? 's non cochées' : ' non cochée'}. Seules les séries cochées seront enregistrées.`,
        confirmLabel: 'Terminer',
        cancelLabel: 'Continuer',
      })
      if (!ok) return
    }
    // La copie du téléphone reste en place tant que la séance n'est pas enregistrée.
    const workoutId = session.workoutId ?? crypto.randomUUID()
    const values = buildWorkoutValues(session, Date.now(), todayKey(session.startedAt))
    setSession({ ...session, workoutId, restEndsAt: null })
    setSaving(true)
    const saved = await onSave(values, workoutId, session.plannedId)
    setSaving(false)
    if (!saved) return
    setSession(null)
    saveLiveSession(null)
    navigate(`/workouts/${workoutId}`, { replace: true, state: { justSaved: true } })
  }

  const abandon = async () => {
    const ok = await confirm({
      title: 'Abandonner la séance ?',
      message: 'Les séries cochées seront perdues.',
      confirmLabel: 'Abandonner',
      cancelLabel: 'Continuer',
      tone: 'danger',
    })
    if (ok) setSession(null)
  }

  // ------------------------------------------------------------------ Départ
  if (!session) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
        <LiveModeTabs />

        <section className="bg-white rounded-3xl shadow-md p-6 md:p-8">
          <p className="pop-eyebrow">Séance en direct</p>
          <h1 className="pop-title mt-2">
            Coche tes séries, le carnet compte le repos
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
            Chaque série cochée lance le minuteur de repos, et « Terminer » enregistre la séance dans ton carnet.
          </p>

          {startChoices.length > 0 && (
            <div className="mt-5">
              <h2 className="text-lg text-slate-900 sm:text-xl">Repars d’une séance connue</h2>
              <p className="mt-1 text-sm text-slate-600">Touche une séance pour la lancer.</p>
              <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
                {startChoices.map((choice) => (
                  <li key={choice.key} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => void quickStart(choice)}
                      className="w-full rounded-2xl bg-white px-3 py-2.5 text-left ring-1 ring-slate-900 transition hover:bg-azur-50"
                    >
                      <p className="truncate font-black text-slate-900">{choice.title}</p>
                      <p className="truncate text-xs text-slate-600">
                        {countLabel(choice.exercises.length)} · {lastTimeLabel(choice.lastDate, today)}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <h2 className={`${startChoices.length > 0 ? 'mt-6' : 'mt-5'} text-lg font-black text-slate-900 sm:text-xl`}>
            {startChoices.length > 0 ? 'Ou démarre une séance libre' : 'Démarre une séance'}
          </h2>
          <form
            className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
            onSubmit={(event) => {
              event.preventDefault()
              setSession({ title: freeTitle.trim() || 'Séance de musculation', startedAt: Date.now(), exercises: [] })
              openPicker('add')
            }}
          >
            <input
              value={freeTitle}
              onChange={(event) => setFreeTitle(event.target.value)}
              placeholder="Nom de la séance (ex : Haut du corps)"
              aria-label="Nom de la séance"
              className="w-full rounded-2xl bg-white px-4 py-3.5 font-semibold text-slate-900 ring-1 ring-slate-900 outline-none placeholder:text-slate-500 focus:shadow-md"
            />
            <button type="submit" className="pop-btn pop-btn-primary">
              Démarrer
            </button>
          </form>
        </section>
      </main>
    )
  }

  // ------------------------------------------------------------------ En cours
  const doneSets = countDoneSets(session)
  const replaced = picking && picking !== 'add' ? session.exercises.find(({ id }) => id === picking.replace) : undefined
  const restLeft = restEndsAt ? Math.max(0, (restEndsAt - now) / 1000) : 0

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-40 pt-4 text-slate-900 sm:px-6">
      <header style={{ top: barHeight }} className="sticky z-20 -mx-4 border-b border-slate-900 bg-white px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-black text-slate-900">{session.title}</p>
            <p className="text-sm font-semibold text-slate-600">
              <span className="tabular-nums">{formatClock((sessionEnd(session, now) - session.startedAt) / 1000)}</span> · {doneSets} série
              {doneSets > 1 ? 's' : ''}
            </p>
          </div>
          <button type="button" onClick={() => void finish()} disabled={saving} className="pop-btn pop-btn-primary shrink-0">
            {saving ? 'Enregistrement…' : 'Terminer'}
          </button>
        </div>
      </header>

      {picking ? (
        <div id="exercise-picker" style={{ scrollMarginTop: barHeight + 72 }} className="pt-4">
          <h1 className="text-xl font-black text-slate-900">
            {replaced ? <>Remplacer «&nbsp;{replaced.name.trim() || 'cet exercice'}&nbsp;»</> : 'Choisis tes exercices'}
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {replaced
              ? 'Le nouvel exercice prend les séries qui restent. Celles déjà cochées sont gardées.'
              : 'Touche une carte pour l’ajouter. Reps et charge reprennent ta dernière fois.'}
          </p>
          <ExercisePicker
            key={replaced?.id ?? 'add'}
            exercises={session.exercises}
            workouts={workouts}
            onToggle={togglePicked}
            onDone={() => setPicking(null)}
            doneLabel={replaced ? 'Garder cet exercice' : session.exercises.length > 0 ? 'Revenir à la séance' : 'Fermer'}
            replacing={replaced ? { zone: zoneForName(replaced.name) ?? undefined } : undefined}
          />
        </div>
      ) : (
      <div className="mt-4 space-y-4">
        {session.exercises.map((exercise, exerciseIndex) => {
          const last = findLastPerformance(workouts, exercise.name)
          const lastReps = last ? firstNumberIn(last.exercise.reps) : null
          const lastWeightValue = last ? firstNumberIn(last.exercise.weight) : null
          const lastWeight = lastWeightValue && lastWeightValue > 0 ? lastWeightValue : null
          // Série ouverte : celle que la personne a touchée, sinon la première à faire.
          const chosen = focusSet[exercise.id]
          const activeSet = chosen !== undefined ? chosen : exercise.sets.findIndex((set) => !set.done)
          return (
            <section key={exercise.id} id={`live-${exercise.id}`} style={{ scrollMarginTop: barHeight + 88 }} className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
              <div className="flex items-start gap-3">
                <input
                  value={exercise.name}
                  onChange={(event) => updateExercise(exercise.id, (item) => ({ ...item, name: event.target.value }))}
                  placeholder={`Exercice ${exerciseIndex + 1} (ex : Squat)`}
                  aria-label={`Nom de l’exercice ${exerciseIndex + 1}`}
                  className="min-w-0 flex-1 rounded-xl bg-transparent px-1 py-1 text-lg font-black text-slate-900 outline-none placeholder:text-slate-500 focus:shadow-md"
                />
              </div>

              {last && (
                <p className="mt-1 px-1 text-sm font-semibold text-azur-700">
                  Dernière fois ({formatShortDate(last.date)})&nbsp;: {last.exercise.sets || '?'} × {last.exercise.reps || '?'}
                  {last.exercise.weight ? ` · ${displayLoad(last.exercise)}` : ''}
                </p>
              )}

              <div className="mt-2">
                <PopSlider
                  label="Repos entre les séries"
                  value={exercise.restSeconds}
                  min={REST_MIN}
                  max={REST_MAX}
                  step={REST_STEP}
                  format={formatRest}
                  onChange={(value) => updateExercise(exercise.id, (item) => ({ ...item, restSeconds: value }))}
                  zone={restZone}
                />
              </div>

              <ul className="mt-3 space-y-2">
                {exercise.sets.map((set, index) => {
                  const isCurrent = index === activeSet
                  const summary = [
                    set.reps.trim() ? `${set.reps.trim()} reps` : null,
                    set.weight.trim() ? displayLoad({ name: exercise.name, weight: set.weight }) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                  return (
                    <li key={index}>
                      <div
                        className={`grid grid-cols-[2.25rem_minmax(0,1fr)_3rem] items-center gap-2 rounded-2xl px-1 py-1 transition ${
                          set.done ? 'bg-emerald-400/10' : isCurrent ? 'bg-azur-50' : ''
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${
                            isCurrent ? 'bg-azur-500 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFocusSet((previous) => ({ ...previous, [exercise.id]: isCurrent ? -1 : index }))}
                          aria-expanded={isCurrent}
                          aria-label={`Série ${index + 1} : ${summary || 'à régler'}. ${isCurrent ? 'Replier' : 'Modifier'}`}
                          className="min-w-0 truncate rounded-xl px-2 py-2 text-left font-black text-slate-900 transition hover:bg-azur-50"
                        >
                          {summary || <span className="font-semibold text-slate-500">À régler</span>}
                          {!isCurrent ? <span className={`ml-2 text-xs font-bold text-azur-700 ${summary.length > 20 ? 'hidden sm:inline' : ''}`}>Modifier</span> : null}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSet(exercise, index)}
                          aria-pressed={set.done}
                          aria-label={set.done ? `Série ${index + 1} faite, annuler` : `Valider la série ${index + 1}`}
                          className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full text-lg font-black transition ${
                            set.done ? 'live-set-done bg-emerald-400 text-slate-950' : 'bg-white text-slate-600 ring-1 ring-slate-900 hover:ring-emerald-400/60'
                          }`}
                        >
                          ✓
                        </button>
                      </div>

                      {isCurrent ? (
                        <LiveSetSliders
                          key={`${exercise.id}-${index}-${exercise.name}`}
                          set={set}
                          setNumber={index + 1}
                          lastReps={lastReps}
                          lastWeight={lastWeight}
                          exerciseName={exercise.name}
                          onChange={(patch) =>
                            updateExercise(exercise.id, (item) => ({
                              ...item,
                              sets: cascadeSetChange(item.sets, index, patch),
                            }))
                          }
                          onValidate={() => toggleSet(exercise, index)}
                        />
                      ) : null}
                    </li>
                  )
                })}
              </ul>

              <div className="mt-3 flex flex-wrap items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateExercise(exercise.id, (item) => {
                      const previous = item.sets[item.sets.length - 1]
                      return { ...item, sets: [...item.sets, { reps: previous?.reps ?? '', weight: previous?.weight ?? '', done: false }] }
                    })
                  }
                  disabled={exercise.sets.length >= 12}
                  className="pop-btn pop-btn-secondary pop-btn-sm"
                >
                  + Série
                </button>
                <button
                  type="button"
                  onClick={() => updateExercise(exercise.id, (item) => ({ ...item, sets: item.sets.slice(0, -1) }))}
                  disabled={exercise.sets.length <= 1}
                  className="rounded-full px-2 py-2 text-sm font-bold text-slate-600 transition hover:text-slate-800 disabled:opacity-40"
                >
                  − Série
                </button>
                {exercise.sets.some((set) => !set.done) && exercise.name.trim() ? (
                  <button
                    type="button"
                    onClick={() => openPicker({ replace: exercise.id })}
                    className="rounded-full px-2 py-2 text-sm font-bold text-azur-700 transition hover:bg-azur-50"
                  >
                    Remplacer
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void removeExercise(exercise)}
                  className="ml-auto rounded-full px-2 py-2 text-sm font-bold text-slate-500 transition hover:text-red-700"
                >
                  Retirer
                </button>
              </div>
            </section>
          )
        })}

        <button
          type="button"
          onClick={() => openPicker('add')}
          className="w-full rounded-3xl border border-dashed border-slate-900 p-5 font-black text-slate-800 transition hover:border-azur-400/60 hover:text-slate-900"
        >
          + Ajouter un exercice
        </button>

        <button type="button" onClick={() => void abandon()} className="w-full py-3 text-sm font-bold text-slate-500 transition hover:text-red-700">
          Abandonner la séance
        </button>
      </div>
      )}

      {restEndsAt && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-azur-400/30 bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4" role="timer" aria-live="off">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">Repos</p>
              <p className="text-4xl font-black tabular-nums text-slate-900">{formatClock(restLeft)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => shiftRest(-15)} className="rounded-full bg-white px-3 py-2.5 text-sm font-black text-slate-800 shadow-sm">
                −15 s
              </button>
              <button type="button" onClick={() => shiftRest(15)} className="rounded-full bg-white px-3 py-2.5 text-sm font-black text-slate-800 shadow-sm">
                +15 s
              </button>
              <button
                type="button"
                onClick={() => setSession((previous) => (previous ? { ...previous, restEndsAt: null } : previous))}
                className="pop-btn pop-btn-primary"
              >
                Passer
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

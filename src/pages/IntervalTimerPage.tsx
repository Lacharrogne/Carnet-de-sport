import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { IntervalRunner } from '../components/live-session/IntervalRunner'
import { IntervalSetup } from '../components/live-session/IntervalSetup'
import { ChloeFigure, getActivityFigure } from '../components/exercise-figures'
import { useDialogs } from '../context/dialogContext'
import { todayKey } from '../lib/clock'
import {
  buildSteps,
  completedRounds,
  elapsedMs,
  loadTimer,
  saveTimer,
  skipBack,
  skipForward,
  startTimer,
  stepIndexAt,
  timerToWorkout,
  toggleTimer,
  type TimerConfig,
  type TimerSession,
} from '../lib/intervalTimer'
import { burstAtCenter } from '../lib/playful'
import { formatInterval } from '../lib/programText'
import { playSignal, unlockSound } from '../lib/timerSound'
import { useScreenAwake } from '../lib/useScreenAwake'
import type { Workout, WorkoutFormValues } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'

const SOUND_KEY = 'sport-timer-sound'

function readSound() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

type IntervalTimerPageProps = {
  workouts: Workout[]
  templates: WorkoutTemplate[]
  /** Enregistre la séance terminée ; `false` si l'enregistrement a échoué. */
  onSave: (values: WorkoutFormValues, workoutId: string) => Promise<boolean>
}

export default function IntervalTimerPage({ workouts, templates, onSave }: IntervalTimerPageProps) {
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const [session, setSession] = useState<TimerSession | null>(() => loadTimer())
  const [now, setNow] = useState(() => Date.now())
  const [saving, setSaving] = useState(false)
  const [sound, setSound] = useState(readSound)

  const config = session?.config
  const steps = useMemo(() => (config ? buildSteps(config) : []), [config])
  const elapsed = session ? elapsedMs(session, now) : 0
  const index = session ? stepIndexAt(steps, elapsed) : null
  const running = session !== null && session.runningSince !== null && index !== null

  useEffect(() => {
    document.title = 'Minuteur · Carnet de sport'
  }, [])

  useEffect(() => {
    saveTimer(session)
  }, [session])

  useScreenAwake(running)

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(timer)
  }, [running])

  // Signaux : à chaque changement d'étape, puis « 3, 2, 1 » avant le suivant.
  const step = index === null ? null : steps[index]
  const secondsLeft = step ? Math.ceil((step.end - elapsed) / 1000) : 0
  const countdown = running && secondsLeft <= 3 ? secondsLeft : null
  const heardStep = useRef<number | null | undefined>(undefined)
  useEffect(() => {
    if (!session) {
      heardStep.current = undefined
      return
    }
    const before = heardStep.current
    heardStep.current = index
    // Premier affichage (départ ou page rechargée) : rien à annoncer.
    if (before === undefined || before === index) return
    if (index === null) {
      playSignal('done', sound)
      burstAtCenter(['🏆', '🎉', '💪', '⚡'], 18)
    } else if (steps[index].kind !== 'prepare') {
      playSignal(steps[index].kind === 'work' ? 'work' : 'rest', sound)
    }
  }, [index, session, sound, steps])

  const soundRef = useRef(sound)
  useEffect(() => {
    soundRef.current = sound
  }, [sound])
  useEffect(() => {
    if (countdown !== null && countdown > 0) playSignal('tick', soundRef.current)
  }, [countdown])

  /** Applique une commande à l'instant présent, et réveille le son au passage. */
  const act = (update: (current: TimerSession, at: number) => TimerSession) => {
    unlockSound()
    const at = Date.now()
    setNow(at)
    setSession((current) => (current ? update(current, at) : current))
  }

  const start = (next: TimerConfig) => {
    unlockSound()
    const at = Date.now()
    setNow(at)
    setSession(startTimer(next, at))
    window.scrollTo({ top: 0 })
  }

  const toggleSound = () => {
    unlockSound()
    const next = !sound
    setSound(next)
    try {
      localStorage.setItem(SOUND_KEY, next ? 'on' : 'off')
    } catch {
      /* réglage gardé le temps de la séance */
    }
  }

  const save = async (current: TimerSession, at: number) => {
    if (saving) return
    // Le minuteur reste sur le téléphone tant que la séance n'est pas enregistrée.
    const workoutId = current.workoutId ?? crypto.randomUUID()
    setSession({ ...current, workoutId })
    setSaving(true)
    const saved = await onSave(timerToWorkout(current, at, todayKey(current.savedAt)), workoutId)
    setSaving(false)
    if (!saved) return
    setSession(null)
    saveTimer(null)
    navigate(`/workouts/${workoutId}`, { replace: true, state: { justSaved: true } })
  }

  const stop = async () => {
    if (!session) return
    // Le temps s'arrête pendant la question.
    const at = Date.now()
    const paused = session.runningSince === null ? session : toggleTimer(session, at)
    setNow(at)
    setSession(paused)

    // « Continuer » relance le temps là où il s'est arrêté.
    const resume = (current: TimerSession) => {
      if (session.runningSince === null) return
      const restartedAt = Date.now()
      setNow(restartedAt)
      setSession(toggleTimer(current, restartedAt))
    }

    const rounds = completedRounds(steps, elapsedMs(paused, at))
    if (rounds === 0) {
      const discard = await confirm({
        title: 'Arrêter le minuteur ?',
        message: 'Aucun tour n’est terminé : rien ne sera enregistré.',
        confirmLabel: 'Arrêter',
        cancelLabel: 'Continuer',
        tone: 'danger',
      })
      if (discard) setSession(null)
      else resume(paused)
      return
    }
    const finish = await confirm({
      title: 'Terminer la séance ?',
      message: `${rounds} tour${rounds > 1 ? 's terminés' : ' terminé'}. La séance sera enregistrée dans votre carnet.`,
      confirmLabel: 'Terminer',
      cancelLabel: 'Continuer',
    })
    if (finish) await save(paused, at)
    else resume(paused)
  }

  const restart = async (current: TimerSession) => {
    unlockSound()
    const ok = await confirm({
      title: 'Refaire sans enregistrer ?',
      message: 'La séance que vous venez de finir n’est pas encore dans votre carnet.',
      confirmLabel: 'Refaire',
      cancelLabel: 'Annuler',
      tone: 'danger',
    })
    if (ok) start(current.config)
  }

  if (!session) return <IntervalSetup workouts={workouts} templates={templates} onStart={start} />

  if (index === null) {
    const figure = getActivityFigure('randonnee', 'Sommet')
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
        <section className="bg-white text-center rounded-3xl shadow-md p-6 md:p-8">
          {figure ? <ChloeFigure figure={figure} animate className="mx-auto h-40 w-auto" /> : null}
          <h1 className="pop-title mt-3">Séance terminée&nbsp;!</h1>
          <p className="mt-2 font-bold text-slate-700">{formatInterval(session.config.interval)}</p>
          <button
            type="button"
            onClick={() => void save(session, Date.now())}
            disabled={saving}
            className="pop-btn pop-btn-primary pop-btn-lg mt-6 w-full"
          >
            {saving ? 'Enregistrement…' : 'Enregistrer la séance'}
          </button>
          <button type="button" onClick={() => void restart(session)} className="pop-btn pop-btn-secondary mt-3 w-full">
            Refaire la même
          </button>
          <button type="button" onClick={() => setSession(null)} className="mt-3 text-sm font-bold text-slate-600 underline">
            Fermer sans enregistrer
          </button>
        </section>
      </main>
    )
  }

  return (
    <IntervalRunner
      config={session.config}
      steps={steps}
      index={index}
      elapsed={elapsed}
      paused={session.runningSince === null}
      sound={sound}
      onToggle={() => act(toggleTimer)}
      onBack={() => act((current, at) => skipBack(current, steps, at))}
      onForward={() => act((current, at) => skipForward(current, steps, at))}
      onSound={toggleSound}
      onStop={() => void stop()}
    />
  )
}

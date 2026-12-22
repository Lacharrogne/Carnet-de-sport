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
import type { Workout } from '../types/workout'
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
}

export default function IntervalTimerPage({ workouts, templates }: IntervalTimerPageProps) {
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const [session, setSession] = useState<TimerSession | null>(() => loadTimer())
  const [now, setNow] = useState(() => Date.now())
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

  const save = (current: TimerSession, at: number) => {
    const initialValues = timerToWorkout(current, at, todayKey())
    setSession(null)
    saveTimer(null)
    navigate('/workouts/new', { state: { initialValues } })
  }

  const stop = async () => {
    if (!session) return
    // Le temps s'arrête pendant la question.
    const at = Date.now()
    const paused = session.runningSince === null ? session : toggleTimer(session, at)
    setNow(at)
    setSession(paused)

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
      return
    }
    const finish = await confirm({
      title: 'Terminer la séance ?',
      message: `${rounds} tour${rounds > 1 ? 's terminés' : ' terminé'}. Tu pourras relire la séance avant de l’enregistrer.`,
      confirmLabel: 'Terminer',
      cancelLabel: 'Continuer',
    })
    if (finish) save(paused, at)
  }

  if (!session) return <IntervalSetup workouts={workouts} templates={templates} onStart={start} />

  if (index === null) {
    const figure = getActivityFigure('randonnee', 'Sommet')
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
        <section className="rounded-[2rem] border-2 border-slate-900 bg-white p-6 text-center shadow-2xl sm:p-8">
          {figure ? <ChloeFigure figure={figure} animate className="mx-auto h-40 w-auto" /> : null}
          <h1 className="mt-3 text-3xl font-black">Séance terminée !</h1>
          <p className="mt-2 font-bold text-slate-700">{formatInterval(session.config.interval)}</p>
          <button
            type="button"
            onClick={() => save(session, Date.now())}
            className="mt-6 w-full rounded-full border-2 border-slate-900 bg-azur-500 px-6 py-4 text-lg font-black text-white shadow-md transition hover:bg-azur-600"
          >
            Relire et enregistrer
          </button>
          <button type="button" onClick={() => start(session.config)} className="mt-3 w-full rounded-full border border-slate-900 bg-white px-6 py-3 font-black text-slate-900 transition hover:bg-azur-50">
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

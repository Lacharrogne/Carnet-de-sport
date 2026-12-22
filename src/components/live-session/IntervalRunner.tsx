import { INTERVAL_ACTIVITY } from '../../data/sportActivities'
import { formatClock } from '../../lib/clock'
import type { TimerConfig, TimerStep } from '../../lib/intervalTimer'
import { ChloeFigure, getActivityFigure } from '../exercise-figures'

const RADIUS = 92
const LENGTH = 2 * Math.PI * RADIUS

const PHASES = {
  prepare: { label: 'Prépare-toi', panel: 'bg-amber-300 text-slate-900', ring: 'stroke-azur-500' },
  work: { label: 'Effort', panel: 'bg-azur-500 text-white', ring: 'stroke-amber-300' },
  rest: { label: 'Repos', panel: 'bg-azur-100 text-slate-900', ring: 'stroke-azur-400' },
} as const

const control =
  'flex h-14 items-center justify-center rounded-full border-2 border-slate-900 px-5 font-black shadow-sm transition active:translate-x-px active:translate-y-px active:shadow-none'

type IntervalRunnerProps = {
  config: TimerConfig
  steps: TimerStep[]
  index: number
  elapsed: number
  paused: boolean
  sound: boolean
  onToggle: () => void
  onBack: () => void
  onForward: () => void
  onSound: () => void
  onStop: () => void
}

/** Écran du minuteur en marche, lisible à deux mètres. */
export function IntervalRunner({
  config,
  steps,
  index,
  elapsed,
  paused,
  sound,
  onToggle,
  onBack,
  onForward,
  onSound,
  onStop,
}: IntervalRunnerProps) {
  const step = steps[index]
  const phase = PHASES[step.kind]
  // Arrondi vers le haut : l'étape s'arrête quand l'affichage atteint 0.
  const left = Math.ceil((step.end - elapsed) / 1000)
  const share = (step.end - elapsed) / (step.end - step.start)
  const totalLeft = Math.ceil((steps[steps.length - 1].end - elapsed) / 1000)
  const figure = getActivityFigure(config.category, step.activity ?? INTERVAL_ACTIVITY)
    ?? getActivityFigure('hiit', 'Montées de genoux')
  const caption =
    step.activity === null ? null : step.kind === 'work' ? step.activity : `Ensuite : ${step.activity}`

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-4 text-slate-900 sm:px-6 sm:py-8">
      <section className={`rounded-[2rem] border-2 border-slate-900 p-4 shadow-2xl transition-colors duration-300 sm:p-6 ${phase.panel}`}>
        <div className="flex items-center justify-between gap-3 text-sm font-black">
          <span>
            Tour {step.round} / {config.interval.rounds}
          </span>
          <span className="tabular-nums">Reste {formatClock(totalLeft)}</span>
        </div>

        <p className="mt-2 text-center font-display text-3xl font-bold sm:text-4xl" aria-live="polite">
          {paused ? 'En pause' : phase.label}
        </p>

        <div className="relative mx-auto mt-3 aspect-square w-full max-w-[min(18rem,38svh)]" role="timer" aria-label={`${phase.label}, temps restant`}>
          <svg viewBox="0 0 208 208" aria-hidden="true" className="h-full w-full -rotate-90">
            <circle cx={104} cy={104} r={RADIUS} fill="#FFFFFF" className="stroke-slate-900" strokeWidth={20} />
            <circle cx={104} cy={104} r={RADIUS} fill="none" className="stroke-slate-100" strokeWidth={14} />
            <circle
              cx={104}
              cy={104}
              r={RADIUS}
              fill="none"
              className={phase.ring}
              strokeWidth={14}
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - Math.max(0, Math.min(1, share)))}
            />
          </svg>
          <div className="absolute inset-[13%] flex flex-col items-center justify-center text-slate-900">
            {figure ? (
              <ChloeFigure figure={figure} animate={step.kind === 'work' && !paused} className="h-[46%] w-auto" />
            ) : null}
            <span className="font-display text-5xl font-bold leading-none tabular-nums min-[380px]:text-6xl sm:text-7xl">
              {left < 60 ? left : formatClock(left)}
            </span>
          </div>
        </div>

        <p className="mt-3 min-h-7 text-center text-lg font-black">{caption}</p>
      </section>

      <div className="mt-4 grid grid-cols-[1fr_1.6fr_1fr] gap-2">
        <button type="button" onClick={onBack} aria-label="Étape précédente" className={`${control} bg-white`}>
          <SkipIcon back />
        </button>
        <button type="button" onClick={onToggle} className={`${control} bg-azur-500 text-lg text-white`}>
          {paused ? 'Reprendre' : 'Pause'}
        </button>
        <button type="button" onClick={onForward} aria-label="Étape suivante" className={`${control} bg-white`}>
          <SkipIcon />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" aria-pressed={sound} onClick={onSound} className="rounded-full border border-slate-900 bg-white px-4 py-2.5 text-sm font-black text-slate-800 transition hover:bg-azur-50">
          {sound ? 'Son activé' : 'Son coupé'}
        </button>
        <button type="button" onClick={onStop} className="rounded-full border border-slate-900 bg-white px-4 py-2.5 text-sm font-black text-slate-800 transition hover:bg-azur-50">
          Arrêter
        </button>
      </div>
    </main>
  )
}

function SkipIcon({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-6 w-6 ${back ? '-scale-x-100' : ''}`}>
      <path d="M5 5v14l10-7L5 5Z" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
      <path d="M19 5v14" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
    </svg>
  )
}

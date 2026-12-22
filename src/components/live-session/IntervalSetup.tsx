import { useMemo, useState } from 'react'

import { SPORT_ACTIVITIES } from '../../data/sportActivities'
import { SPORT_CATEGORIES } from '../../data/sportOptions'
import {
  buildTimerChoices,
  defaultTitle,
  INTERVAL_PRESETS,
  TIMER_SPORTS,
  type TimerConfig,
  type TimerSport,
} from '../../lib/intervalTimer'
import { DEFAULT_INTERVAL, formatInterval, parseInterval, toggleName } from '../../lib/programText'
import type { Workout } from '../../types/workout'
import type { WorkoutTemplate } from '../../types/workoutTemplate'
import { ActivityCards } from '../sport-details/ActivityCards'
import { IntervalSliders } from '../sport-details/SportSliders'
import { LiveModeTabs } from './LiveModeTabs'

const chip = (active: boolean) =>
  `rounded-full border border-slate-900 px-3 py-1.5 text-sm font-black transition ${
    active ? 'bg-azur-500 text-white' : 'bg-white text-slate-800 hover:bg-azur-50'
  }`

type IntervalSetupProps = {
  workouts: Workout[]
  templates: WorkoutTemplate[]
  onStart: (config: TimerConfig) => void
}

/** Réglage de la séance : sport, format, exercices du circuit. */
export function IntervalSetup({ workouts, templates, onStart }: IntervalSetupProps) {
  const [category, setCategory] = useState<TimerSport>('hiit')
  const [activities, setActivities] = useState<string[]>([])
  const [interval, setInterval] = useState(DEFAULT_INTERVAL)
  const choices = useMemo(() => buildTimerChoices(workouts, templates), [workouts, templates])
  const isCircuit = category === 'hiit'
  const format = formatInterval(interval)

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
      <LiveModeTabs />

      <section className="rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">Minuteur</p>
        <h1 className="mt-2 text-2xl font-black leading-tight text-slate-900 sm:text-4xl">
          Règle tes tours, le minuteur fait le reste.
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
          Un bip et une vibration annoncent chaque effort et chaque repos. À la fin, la séance est
          prête à enregistrer.
        </p>

        {choices.length > 0 ? (
          <div className="mt-5">
            <h2 className="text-lg font-black text-slate-900">Relance un format connu</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {choices.map(({ key, config }) => (
                <li key={key} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onStart(config)}
                    className="w-full rounded-2xl bg-white px-3 py-2.5 text-left ring-1 ring-slate-900 transition hover:bg-azur-50"
                  >
                    <span className="block truncate font-black text-slate-900">{config.title}</span>
                    <span className="block text-xs text-slate-600">{formatInterval(config.interval)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-1 gap-6">
          <fieldset className="min-w-0">
            <legend className="text-sm font-bold text-slate-800">Sport</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TIMER_SPORTS.map((id) => {
                const sport = SPORT_CATEGORIES.find((item) => item.id === id)
                return (
                  <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)} className={chip(category === id)}>
                    {sport?.emoji} {sport?.label}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="text-sm font-bold text-slate-800">Format</legend>
            <div className="mb-3 mt-2 flex flex-wrap gap-1.5">
              {INTERVAL_PRESETS.map((preset) => {
                const active = formatInterval(preset.interval) === format
                return (
                  <button key={preset.label} type="button" aria-pressed={active} onClick={() => setInterval(preset.interval)} className={chip(active)}>
                    {preset.label}
                  </button>
                )
              })}
            </div>
            <IntervalSliders
              value={format}
              onChange={(value) => setInterval(parseInterval(value) ?? interval)}
              exercises={isCircuit ? activities.length : 1}
            />
          </fieldset>

          {isCircuit ? (
            <div>
              <ActivityCards
                category="hiit"
                title="Exercices du circuit (facultatif)"
                names={SPORT_ACTIVITIES.hiit?.names ?? []}
                selected={activities}
                onToggle={(name) => setActivities(toggleName(activities, name))}
              />
              {activities.length > 0 ? (
                <p className="mt-2 text-sm font-bold text-slate-700">
                  À chaque tour : {activities.join(', puis ')}.
                </p>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() =>
              onStart({ category, title: defaultTitle(category), activities: isCircuit ? activities : [], interval })
            }
            className="w-full rounded-full border-2 border-slate-900 bg-azur-500 px-6 py-4 text-lg font-black text-white shadow-md transition hover:bg-azur-600"
          >
            Démarrer
          </button>
        </div>
      </section>
    </main>
  )
}

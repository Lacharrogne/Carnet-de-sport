import { useState } from 'react'

import { SPORT_CATEGORIES } from '../../data/sportOptions'
import { formatDecimal, parseDecimal, sanitizeDecimalInput } from '../../lib/numberInput'
import {
  DEFAULT_INTERVAL,
  formatInterval,
  intervalSeconds,
  parseInterval,
  type Interval,
} from '../../lib/programText'
import {
  CLIMB_GRADES,
  computePace,
  distanceRange,
  distanceZone,
  elevationRange,
  elevationZone,
  formatDistance,
  formatPace,
  gradeZone,
  lastNumber,
  paceSetting,
  paceZone,
  parsePace,
} from '../../lib/sportSliders'
import { firstNumberIn, formatDuration, formatRest, LONG_RANGE_CURVE, parseRest } from '../../lib/sliderValues'
import type { SportCategoryId, Workout } from '../../types/workout'
import { PopSlider } from '../ui/PopSlider'

/** Le sport de la séance dans le bouton du curseur : il avance avec la distance. */
function SportThumb({ category }: { category: SportCategoryId }) {
  const emoji = SPORT_CATEGORIES.find((sport) => sport.id === category)?.emoji
  // Les émojis de sport regardent à gauche : on les retourne vers la droite.
  return <span className="-scale-x-100 text-base leading-none">{emoji}</span>
}

const lastTime = (text: string) => (
  <p className="mt-1 text-center text-xs font-bold text-slate-600">Dernière fois&nbsp;: {text}</p>
)

type NumberSliderProps = {
  category: SportCategoryId
  workouts: readonly Workout[]
  value: number | undefined
  onChange: (value: number | undefined) => void
}

/** Saisie au clavier d'un nombre : garde « 10, » pendant qu'on tape « 10,2 ». */
function useNumberText(value: number | undefined, onChange: (value: number | undefined) => void) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft !== null && parseDecimal(draft) === value ? draft : formatDecimal(value)
  return {
    value: text,
    inputMode: 'decimal' as const,
    onChange: (raw: string) => {
      const next = sanitizeDecimalInput(raw)
      setDraft(next)
      onChange(parseDecimal(next))
    },
  }
}

/**
 * Plus grande valeur vue depuis l'ouverture : la plage du curseur s'agrandit
 * si on tape plus loin, mais ne rétrécit jamais sous le doigt.
 */
function useHighest(value: number | undefined) {
  const [highest, setHighest] = useState(value ?? 0)
  if ((value ?? 0) > highest) setHighest(value ?? 0)
  return Math.max(highest, value ?? 0)
}

export function DistanceSlider({ category, workouts, value, onChange }: NumberSliderProps) {
  const last = lastNumber(category, workouts, 'distance')
  const highest = useHighest(value)
  const text = useNumberText(value, onChange)
  const range = distanceRange(category, highest, last)
  if (!range) return null
  const format = (next: number) => formatDistance(category, next)
  return (
    <div className="min-w-0">
      <PopSlider
        large
        label="Distance"
        value={value ?? null}
        restingValue={last ?? range.resting}
        min={range.min}
        max={range.max}
        step={range.step}
        curve={LONG_RANGE_CURVE}
        format={format}
        text={{ ...text, placeholder: String(range.resting) }}
        onChange={onChange}
        zone={(next) => distanceZone(next, range.zones)}
        marker={last ? { value: last, label: `Dernière fois\u00a0: ${format(last)}` } : null}
        thumb={() => <SportThumb category={category} />}
      />
      {last ? lastTime(format(last)) : null}
    </div>
  )
}

export function ElevationSlider({ category, workouts, value, onChange }: NumberSliderProps) {
  const last = lastNumber(category, workouts, 'elevation')
  const highest = useHighest(value)
  const text = useNumberText(value, onChange)
  const range = elevationRange(category, highest, last)
  if (!range) return null
  const climbing = category === 'escalade'
  const format = (next: number) => `${next} m`
  return (
    <div className="min-w-0">
      <PopSlider
        large
        label={climbing ? 'Mètres grimpés' : 'Dénivelé positif'}
        value={value ?? null}
        restingValue={last ?? range.resting}
        min={range.min}
        max={range.max}
        step={range.step}
        curve={LONG_RANGE_CURVE}
        format={format}
        text={{ ...text, placeholder: String(range.resting) }}
        onChange={onChange}
        zone={climbing ? undefined : (next) => elevationZone(next, range.zones)}
        marker={last ? { value: last, label: `Dernière fois\u00a0: ${format(last)}` } : null}
      />
      {last ? lastTime(format(last)) : null}
    </div>
  )
}

type PaceSliderProps = {
  category: SportCategoryId
  distance: number | undefined
  /** Durée de la séance en minutes. */
  minutes: number | undefined
  value: string
  onChange: (value: string) => void
}

/**
 * Allure ou vitesse. Sans réglage, elle se calcule avec la distance et la
 * durée ; vers la droite, on va plus vite.
 */
export function PaceSlider({ category, distance, minutes, value, onChange }: PaceSliderProps) {
  const setting = paceSetting(category)
  if (!setting) return null
  const { kind, slow, fast, step, resting } = setting
  // En secondes par km, plus petit = plus vite : on inverse l'axe du curseur.
  const sign = kind === 'speed' ? 1 : -1
  const typed = parsePace(value, kind)
  const computed = computePace(category, distance, minutes)
  const manual = value.trim() !== ''
  const current = manual ? typed : computed
  const format = (position: number) => formatPace(position * sign, kind)
  const computedText = computed === null ? null : formatPace(computed, kind)

  return (
    <div className="min-w-0">
      <PopSlider
        large
        label={kind === 'speed' ? 'Vitesse moyenne' : 'Allure'}
        value={current === null ? null : current * sign}
        restingValue={(computed ?? resting) * sign}
        min={slow * sign}
        max={fast * sign}
        step={step}
        format={format}
        text={{
          value: manual ? value : (computedText ?? ''),
          onChange,
          inputMode: 'text',
          placeholder: formatPace(resting, kind),
        }}
        onChange={(position) => onChange(format(position))}
        zone={(position) => paceZone(position * sign, setting)}
      />

      {!manual && computedText ? (
        <p className="mt-1 text-center text-xs font-bold text-slate-600">
          Calculée avec votre distance et votre durée
        </p>
      ) : null}

      {manual && computedText && typed !== null && formatPace(typed, kind) !== computedText ? (
        <p className="mt-1.5 flex justify-center">
          <button
            type="button"
            onClick={() => onChange('')}
            className="rounded-full border border-slate-900 bg-white px-3 py-1 text-xs font-black text-azur-700 transition hover:bg-azur-50"
          >
            Distance et durée donnent {computedText}&nbsp;: utiliser
          </button>
        </p>
      ) : null}
    </div>
  )
}

type IntervalSlidersProps = {
  /** Ligne « Format » du programme. */
  value: string | undefined
  onChange: (value: string) => void
  /** Exercices enchaînés à chaque tour (circuit HIIT). */
  exercises?: number
}

/** Tours, effort et repos, avec le temps total. */
export function IntervalSliders({ value, onChange, exercises = 1 }: IntervalSlidersProps) {
  const interval = parseInterval(value)
  const update = (change: Partial<Interval>) =>
    onChange(formatInterval({ ...(interval ?? DEFAULT_INTERVAL), ...change }))
  const total = interval ? intervalSeconds(interval, exercises) : 0

  return (
    <div className="min-w-0 bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm font-bold text-slate-800">
        Intervalles
        {interval ? (
          <span className="text-xs text-slate-600">
            {exercises > 1 ? `${exercises} exercices par tour, ` : ''}
            {total < 60 ? formatRest(total) : formatDuration(total / 60)} au total
          </span>
        ) : null}
      </p>

      <div className="mt-2 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3">
        <PopSlider
          label="Tours"
          value={interval?.rounds ?? null}
          restingValue={DEFAULT_INTERVAL.rounds}
          min={1}
          max={Math.max(20, interval?.rounds ?? 0)}
          step={1}
          format={String}
          onChange={(rounds) => update({ rounds })}
        />
        <PopSlider
          label="Effort"
          value={interval?.work ?? null}
          restingValue={DEFAULT_INTERVAL.work}
          min={5}
          max={Math.max(300, interval?.work ?? 0)}
          step={1}
          curve={LONG_RANGE_CURVE}
          format={formatRest}
          onChange={(work) => update({ work })}
          tone={() => 'hot'}
        />
        <PopSlider
          label="Repos"
          value={interval?.rest ?? null}
          restingValue={DEFAULT_INTERVAL.rest}
          min={0}
          max={Math.max(180, interval?.rest ?? 0)}
          step={1}
          curve={LONG_RANGE_CURVE}
          format={(rest) => (rest === 0 ? 'Sans repos' : formatRest(rest))}
          onChange={(rest) => update({ rest })}
          tone={() => 'calm'}
        />
      </div>
    </div>
  )
}

type FactSliderProps = {
  value: string | undefined
  onChange: (value: string) => void
  last?: string | null
}

/** Yoga : combien de temps chaque posture est tenue. */
export function HoldSlider({ value, onChange }: FactSliderProps) {
  return (
    <PopSlider
      large
      label="Temps par posture"
      value={parseRest(value ?? '')}
      restingValue={45}
      min={5}
      max={300}
      step={5}
      format={formatRest}
      onChange={(next) => onChange(`${formatRest(next)} par posture`)}
    />
  )
}

/** Escalade : nombre de voies ou de blocs. */
export function ClimbCountSlider({ value, onChange }: FactSliderProps) {
  const count = value ? firstNumberIn(value) : null
  return (
    <PopSlider
      large
      label="Voies ou blocs"
      value={count}
      restingValue={8}
      min={1}
      max={Math.max(30, count ?? 0)}
      step={1}
      format={String}
      onChange={(next) => onChange(`${next} ${next > 1 ? 'voies ou blocs' : 'voie ou bloc'}`)}
    />
  )
}

/** Escalade : cotation la plus dure réussie. */
export function GradeSlider({ value, onChange, last }: FactSliderProps) {
  const indexOf = (grade: string | null | undefined) =>
    CLIMB_GRADES.findIndex((item) => item === grade)
  const index = indexOf(value)
  const lastIndex = indexOf(last)
  return (
    <div className="min-w-0">
      <PopSlider
        large
        label="Cotation max"
        value={index >= 0 ? index : null}
        restingValue={lastIndex >= 0 ? lastIndex : CLIMB_GRADES.indexOf('5c')}
        min={0}
        max={CLIMB_GRADES.length - 1}
        step={1}
        format={(next) => CLIMB_GRADES[next] ?? ''}
        onChange={(next) => onChange(CLIMB_GRADES[next])}
        zone={gradeZone}
        marker={lastIndex >= 0 ? { value: lastIndex, label: `Dernière fois\u00a0: ${last}` } : null}
      />
      {lastIndex >= 0 ? lastTime(last ?? '') : null}
    </div>
  )
}

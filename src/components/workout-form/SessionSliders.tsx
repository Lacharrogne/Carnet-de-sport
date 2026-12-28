import { useState, type Ref } from 'react'
import type { WorkoutFeeling, WorkoutIntensity } from '../../types/workout'
import { PopSlider, type PopSliderHandle } from '../ui/PopSlider'
import type { SliderZone } from '../../lib/sliderValues'
import { formatDuration, LONG_RANGE_CURVE } from '../../lib/sliderValues'
import { parseDuration, sanitizeDurationInput } from '../../lib/numberInput'
import { feelingOptions, intensityOptions } from './workoutFormHelpers'

const INTENSITY_TONES: SliderZone['tone'][] = ['calm', 'mid', 'hot']
const FEELING_TONES: SliderZone['tone'][] = ['calm', 'calm', 'mid', 'mid', 'hot']

/** Éclair qui grossit avec l'intensité. */
function IntensityThumb({ level }: { level: number }) {
  const scale = [0.72, 0.88, 1.05][level] ?? 1
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true">
      <path
        d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2L13.5 2Z"
        className={`stroke-slate-900 ${level >= 2 ? 'fill-amber-300' : level === 1 ? 'fill-azur-300' : 'fill-azur-100'}`}
        strokeWidth={2}
        strokeLinejoin="round"
        transform={`translate(12 12) scale(${scale}) translate(-12 -12)`}
      />
    </svg>
  )
}

/** Visage dont la bouche passe de la grimace au grand sourire. */
function FeelingThumb({ level }: { level: number }) {
  const curve = (level - 2) * 3.2
  const happy = level >= 3
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
      <circle cx={12} cy={12} r={10} className={`stroke-slate-900 ${happy ? 'fill-amber-300' : 'fill-cream'}`} strokeWidth={2} />
      {level === 4 ? (
        <>
          <path d="M7.5 10.2q1.3-1.6 2.6 0M13.9 10.2q1.3-1.6 2.6 0" fill="none" className="stroke-slate-900" strokeWidth={1.8} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={8.8} cy={10} r={1.3} className="fill-slate-900" />
          <circle cx={15.2} cy={10} r={1.3} className="fill-slate-900" />
        </>
      )}
      <path
        d={`M8 ${15 - curve / 3} Q12 ${15 + curve} 16 ${15 - curve / 3}`}
        fill="none"
        className="stroke-slate-900"
        strokeWidth={1.9}
        strokeLinecap="round"
      />
    </svg>
  )
}

type DurationSliderProps = {
  value: string
  onChange: (value: string) => void
  optional?: boolean
  error?: string
  ref?: Ref<PopSliderHandle>
}

/** Durée de la séance : curseur à la minute jusqu'à 4 h, ou saisie libre (ex : 27:58). */
export function DurationSlider({ value, onChange, optional = false, error, ref }: DurationSliderProps) {
  const minutes = parseDuration(value)
  // Sortie de plus de 4 h : la plage s'agrandit, sans rétrécir sous le doigt.
  const [max, setMax] = useState(240)
  if (minutes !== undefined && minutes > max && minutes <= 1440) setMax(Math.ceil(minutes / 60) * 60 + 60)
  return (
    <PopSlider
      ref={ref}
      large
      required={!optional}
      error={error}
      label={optional ? 'Durée prévue (facultatif)' : 'Durée'}
      value={minutes ?? null}
      restingValue={45}
      min={1}
      max={max}
      step={1}
      curve={LONG_RANGE_CURVE}
      format={formatDuration}
      onChange={(next) => onChange(String(next))}
      text={{
        value,
        onChange: (next) => onChange(sanitizeDurationInput(next)),
        // Clavier complet : le pavé numérique du téléphone n'a pas les deux-points.
        inputMode: 'text',
        placeholder: '45',
      }}
      emptyLabel={optional ? 'Libre' : 'À régler'}
    />
  )
}

type IntensitySliderProps = { value: WorkoutIntensity; onChange: (value: WorkoutIntensity) => void }

export function IntensitySlider({ value, onChange }: IntensitySliderProps) {
  const index = Math.max(0, intensityOptions.indexOf(value))
  return (
    <PopSlider
      large
      label="Intensité"
      value={index}
      min={0}
      max={intensityOptions.length - 1}
      step={1}
      ticks
      stepButtons={false}
      format={(level) => intensityOptions[level] ?? ''}
      onChange={(level) => onChange(intensityOptions[level])}
      tone={(level) => INTENSITY_TONES[level] ?? 'mid'}
      thumb={(level) => <IntensityThumb level={level} />}
    />
  )
}

type FeelingSliderProps = { value: WorkoutFeeling; onChange: (value: WorkoutFeeling) => void }

export function FeelingSlider({ value, onChange }: FeelingSliderProps) {
  const index = Math.max(0, feelingOptions.indexOf(value))
  return (
    <PopSlider
      large
      label="Ressenti"
      value={index}
      min={0}
      max={feelingOptions.length - 1}
      step={1}
      ticks
      stepButtons={false}
      format={(level) => feelingOptions[level] ?? ''}
      onChange={(level) => onChange(feelingOptions[level])}
      tone={(level) => FEELING_TONES[level] ?? 'mid'}
      thumb={(level) => <FeelingThumb level={level} />}
    />
  )
}

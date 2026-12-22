import { useState } from 'react'
import type { StrengthExercise } from '../../types/workout'
import type { LastPerformance } from '../../services/progressiveOverloadService'
import { PopSlider } from '../ui/PopSlider'
import {
  compareToLast,
  firstNumberIn,
  formatRest,
  frenchNumber,
  parseRest,
  repsZone,
  REST_MAX,
  REST_MIN,
  REST_STEP,
  restZone,
  setsZone,
  weightRange,
} from '../../lib/sliderValues'
import type { StrengthExerciseField } from './workoutFormHelpers'

const BODYWEIGHT = 'Poids du corps'
const isBodyweight = (text: string) => /poids du corps|pdc/i.test(text)

type ExerciseSlidersProps = {
  exercise: StrengthExercise
  last: LastPerformance | null
  onField: (field: StrengthExerciseField, value: string) => void
}

/** Répétitions d'un exercice, avec le repère de la dernière fois. */
export function RepsSlider({ exercise, last, onField }: ExerciseSlidersProps) {
  return (
    <PopSlider
      label="Répétitions"
      value={firstNumberIn(exercise.reps)}
      restingValue={last?.reps || 10}
      min={1}
      max={30}
      step={1}
      format={(value) => `${value} reps`}
      onChange={(value) => onField('reps', String(value))}
      zone={repsZone}
      marker={last?.reps ? { value: last.reps, label: `Dernière fois : ${last.reps}` } : null}
      text={{
        value: exercise.reps,
        onChange: (value) => onField('reps', value),
        placeholder: '8-10',
      }}
    />
  )
}

/** Charge d'un exercice, avec le repère de la dernière fois. */
export function WeightSlider({ exercise, last, onField }: ExerciseSlidersProps) {
  const weightValue = isBodyweight(exercise.weight) ? 0 : firstNumberIn(exercise.weight)
  const lastWeight = last && last.weight > 0 ? last.weight : null

  // Plage de charge fixée à l'ouverture : elle ne doit pas bouger sous le doigt.
  const [range] = useState(() => weightRange(Math.max(lastWeight ?? 0, weightValue ?? 0)))

  return (
    <PopSlider
      label="Charge"
      value={weightValue}
      restingValue={lastWeight ?? Math.round(range.max / 4)}
      min={0}
      max={range.max}
      step={range.step}
      format={(value) => (value === 0 ? BODYWEIGHT : `${frenchNumber(value)} kg`)}
      onChange={(value) => onField('weight', value === 0 ? BODYWEIGHT : frenchNumber(value))}
      zone={(value) => {
        const comparison = compareToLast(value, lastWeight)
        if (comparison === 'more' && lastWeight !== null) {
          return { label: `+${frenchNumber(value - lastWeight)} kg sur la dernière fois`, tone: 'hot' }
        }
        if (comparison === 'same') return { label: 'Comme la dernière fois', tone: 'mid' }
        return null
      }}
      marker={lastWeight !== null ? { value: lastWeight, label: `Dernière fois : ${frenchNumber(lastWeight)} kg` } : null}
      text={{
        value: exercise.weight,
        onChange: (value) => onField('weight', value),
        inputMode: 'decimal',
        placeholder: '62,5',
      }}
    />
  )
}

/** Séries, reps, charge et repos d'un exercice, réglés au curseur. */
export function ExerciseSliders({ exercise, last, onField }: ExerciseSlidersProps) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
      <PopSlider
        label="Séries"
        value={firstNumberIn(exercise.sets)}
        restingValue={last?.sets || 3}
        min={1}
        max={10}
        step={1}
        ticks
        format={(value) => `${value} série${value > 1 ? 's' : ''}`}
        onChange={(value) => onField('sets', String(value))}
        zone={setsZone}
        marker={last?.sets ? { value: last.sets, label: `Dernière fois : ${last.sets}` } : null}
      />

      <RepsSlider exercise={exercise} last={last} onField={onField} />

      <WeightSlider exercise={exercise} last={last} onField={onField} />

      <PopSlider
        label="Repos"
        value={parseRest(exercise.rest)}
        restingValue={90}
        min={REST_MIN}
        max={REST_MAX}
        step={REST_STEP}
        format={formatRest}
        onChange={(value) => onField('rest', formatRest(value))}
        zone={restZone}
        text={{
          value: exercise.rest,
          onChange: (value) => onField('rest', value),
          placeholder: '2 min',
        }}
      />
    </div>
  )
}

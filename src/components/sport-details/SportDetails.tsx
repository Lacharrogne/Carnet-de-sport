import { useState } from 'react'

import { INTERVAL_ACTIVITY, SPORT_ACTIVITIES, SWIM_STROKES } from '../../data/sportActivities'
import {
  buildProgram,
  parseProgram,
  splitNames,
  toggleName,
  type FactKey,
  type Program,
} from '../../lib/programText'
import { lastFact } from '../../lib/sportSliders'
import type { SportCategoryId, Workout, WorkoutDetails } from '../../types/workout'
import { ActivityCards } from './ActivityCards'
import {
  ClimbCountSlider,
  DistanceSlider,
  ElevationSlider,
  GradeSlider,
  HoldSlider,
  IntervalSliders,
  PaceSlider,
} from './SportSliders'
import { ZoneChips } from './ZoneChips'

const NO_NAMES: readonly string[] = []

type SportDetailsProps = {
  category: SportCategoryId
  details: WorkoutDetails
  /** Durée de la séance en minutes, pour calculer l'allure. */
  minutes: number | undefined
  /** Séances passées, pour les repères « dernière fois ». */
  workouts: readonly Workout[]
  onChange: <Key extends keyof WorkoutDetails>(key: Key, value: WorkoutDetails[Key]) => void
}

/**
 * Détails d'une séance pour tous les sports sauf la musculation : cartes
 * illustrées, curseurs du sport, zones et précisions. Commun au formulaire de
 * séance, aux modèles et au planning. Monter avec `key={category}`.
 */
export function SportDetails({ category, details, minutes, workouts, onChange }: SportDetailsProps) {
  const group = SPORT_ACTIVITIES[category]
  const names = group?.names ?? NO_NAMES
  const program = parseProgram(details.exercises, names)
  const { activities, facts, notes } = program

  const save = (next: Partial<Program>) => onChange('exercises', buildProgram({ ...program, ...next }))
  const setFact = (key: FactKey) => (value: string) => save({ facts: { ...facts, [key]: value } })

  const toggleActivity = (name: string) => {
    const next = toggleName(activities, name)
    const keepsIntervals = category === 'hiit' || next.includes(INTERVAL_ACTIVITY)
    save({ activities: next, facts: keepsIntervals ? facts : { ...facts, Format: undefined } })
  }

  const hasIntervals =
    category === 'hiit' || activities.includes(INTERVAL_ACTIVITY) || facts.Format !== undefined
  const shared = { category, workouts }

  return (
    <div className="mt-5 grid grid-cols-1 gap-6">
      {category === 'natation' ? (
        <ActivityCards
          category={category}
          title="Nages"
          names={SWIM_STROKES}
          selected={splitNames(details.swimmingStyle)}
          onToggle={(name) =>
            onChange('swimmingStyle', toggleName(splitNames(details.swimmingStyle), name).join(', '))
          }
        />
      ) : null}

      {group ? (
        <ActivityCards
          category={category}
          title={group.title}
          names={names}
          selected={activities}
          onToggle={toggleActivity}
        />
      ) : null}

      {hasIntervals ? (
        <IntervalSliders
          value={facts.Format}
          onChange={setFact('Format')}
          exercises={category === 'hiit' ? activities.length : 1}
        />
      ) : null}

      {category === 'yoga' ? <HoldSlider value={facts.Tenue} onChange={setFact('Tenue')} /> : null}

      <div className="grid grid-cols-1 gap-x-8 gap-y-5 empty:hidden md:grid-cols-2">
        {category === 'escalade' ? (
          <>
            <ClimbCountSlider value={facts.Passages} onChange={setFact('Passages')} />
            <GradeSlider
              value={facts['Cotation max']}
              onChange={setFact('Cotation max')}
              last={lastFact(category, workouts, 'Cotation max', names)}
            />
          </>
        ) : null}
        <DistanceSlider {...shared} value={details.distance} onChange={(value) => onChange('distance', value)} />
        <PaceSlider
          category={category}
          distance={details.distance}
          minutes={minutes}
          value={details.pace ?? ''}
          onChange={(value) => onChange('pace', value)}
        />
        <ElevationSlider {...shared} value={details.elevation} onChange={(value) => onChange('elevation', value)} />
      </div>

      <ZoneChips
        category={category}
        value={details.bodyZones ?? ''}
        onChange={(value) => onChange('bodyZones', value)}
      />

      <ProgramNotes
        program={program}
        value={notes}
        onChange={(value, base) => onChange('exercises', buildProgram({ ...base, notes: value }))}
      />
    </div>
  )
}

/**
 * Texte libre du programme. Pendant la frappe, on garde les cartes et réglages
 * du début : taper « Côtes » ne doit pas vider le champ en cochant la carte.
 */
function ProgramNotes({
  program,
  value,
  onChange,
}: {
  program: Program
  value: string
  onChange: (value: string, base: Program) => void
}) {
  const [typing, setTyping] = useState<{ base: Program; text: string } | null>(null)

  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-slate-800">Précisions (facultatif)</span>
      <textarea
        value={typing?.text ?? value}
        rows={2}
        onFocus={() => setTyping({ base: program, text: value })}
        onBlur={() => setTyping(null)}
        onChange={(event) => {
          const base = typing?.base ?? program
          setTyping({ base, text: event.target.value })
          onChange(event.target.value, base)
        }}
        placeholder="Ex : parcours, matériel, déroulé de la séance"
        className="w-full resize-none rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
      />
    </label>
  )
}

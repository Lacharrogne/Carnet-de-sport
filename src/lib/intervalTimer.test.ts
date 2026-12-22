import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import {
  buildSteps,
  buildTimerChoices,
  completedRounds,
  elapsedMs,
  skipBack,
  skipForward,
  startTimer,
  stepIndexAt,
  timerToWorkout,
  toggleTimer,
  type TimerConfig,
} from './intervalTimer'

const circuit: TimerConfig = {
  category: 'hiit',
  title: 'Circuit',
  activities: ['Burpees', 'Planche'],
  interval: { rounds: 2, work: 40, rest: 20 },
}
const run: TimerConfig = { category: 'course', title: '', activities: [], interval: { rounds: 3, work: 60, rest: 0 } }

describe('déroulé', () => {
  it('enchaîne préparation, efforts et repos, sans repos final', () => {
    const steps = buildSteps(circuit)
    expect(steps.map((step) => `${step.kind} ${step.round} ${step.activity}`)).toEqual([
      'prepare 1 Burpees',
      'work 1 Burpees',
      'rest 1 Planche',
      'work 1 Planche',
      'rest 1 Burpees',
      'work 2 Burpees',
      'rest 2 Planche',
      'work 2 Planche',
    ])
    expect(steps.at(-1)?.end).toBe((10 + 4 * 40 + 3 * 20) * 1000)
  })

  it('saute les repos à zéro', () => {
    expect(buildSteps(run).map((step) => step.kind)).toEqual(['prepare', 'work', 'work', 'work'])
  })

  it('trouve l’étape, bornes comprises', () => {
    const steps = buildSteps(circuit)
    expect(stepIndexAt(steps, 0)).toBe(0)
    expect(stepIndexAt(steps, 10_000)).toBe(1)
    expect(stepIndexAt(steps, 49_999)).toBe(1)
    expect(stepIndexAt(steps, 230_000)).toBeNull()
  })
})

describe('commandes', () => {
  const steps = buildSteps(circuit)
  it('ne compte pas la pause', () => {
    const paused = toggleTimer(startTimer(circuit, 1000), 16_000)
    expect(elapsedMs(paused, 99_000)).toBe(15_000)
    expect(elapsedMs(toggleTimer(paused, 100_000), 105_000)).toBe(20_000)
  })

  it('avance et recule d’une étape', () => {
    const session = startTimer(circuit, 0)
    const next = skipForward(session, steps, 3000)
    expect(elapsedMs(next, 3000)).toBe(10_000)
    expect(elapsedMs(skipBack(next, steps, 13_000), 13_000)).toBe(10_000)
    expect(elapsedMs(skipBack(next, steps, 4000), 4000)).toBe(0)
  })
})

describe('fin de séance', () => {
  it('compte les tours entiers', () => {
    const steps = buildSteps(circuit)
    expect(completedRounds(steps, 100_000)).toBe(0)
    expect(completedRounds(steps, 110_000)).toBe(1)
    expect(completedRounds(steps, 999_000)).toBe(2)
  })

  it('remplit le formulaire, même longtemps après la fin', () => {
    const values = timerToWorkout(startTimer(circuit, 0), 5_000_000, '2026-12-22')
    expect(values).toMatchObject({ title: 'Circuit', category: 'hiit', duration: 4, date: '2026-12-22' })
    expect(values.details?.exercises).toBe("Burpees, Planche\nFormat : 2 tours, 40 s d'effort, 20 s de repos")
  })

  it('note les tours faits quand on s’arrête avant', () => {
    const values = timerToWorkout(startTimer(run, 0), 135_000, '2026-12-22')
    expect(values.title).toBe('Fractionné course')
    expect(values.details?.exercises).toBe("Fractionné\nFormat : 2 tours, 1 min d'effort, sans repos")
  })
})

describe('repartir d’un format connu', () => {
  it('prend les séances récentes puis les modèles, sans doublon', () => {
    const workout = (title: string, date: string, category: string, exercises?: string) =>
      ({ id: date, title, date, category, duration: 20, details: { exercises } }) as Workout
    const format = "Format : 8 tours, 20 s d'effort, 10 s de repos"
    const choices = buildTimerChoices(
      [
        workout('Tabata', '2026-12-01', 'hiit', `Burpees\n${format}`),
        workout('tabata', '2026-12-10', 'hiit', `Planche\n${format}`),
        workout('Footing', '2026-12-11', 'course', 'Footing'),
        workout('Bassin', '2026-12-12', 'natation', `Fractionné\n${format}`),
      ],
      [{ id: 't', name: 'Piste', category: 'course', payload: { details: { exercises: `Fractionné\n${format}` } } } as unknown as WorkoutTemplate],
    )
    expect(choices.map((choice) => choice.config.title)).toEqual(['tabata', 'Piste'])
    expect(choices[0].config.activities).toEqual(['Planche'])
    expect(choices[1].config.activities).toEqual([])
  })
})

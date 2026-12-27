import { describe, expect, it } from 'vitest'
import type { PlannedWorkout } from '../types/plannedWorkout'
import { addDays, applyToFollowing, followingInSeries, groupPlannedByWeek, lastDateOf, repeatWeekly } from './plannedSeries'

const session = (id: string, date: string, title = 'Pecs'): PlannedWorkout => ({
  id, date, title, category: 'musculation', duration: 60,
})
let n = 0
const makeId = () => `n${(n += 1)}`

describe('séances répétées', () => {
  it('garde le même jour de la semaine, même au changement d’heure et d’année', () => {
    expect(repeatWeekly(session('a', '2026-03-23'), 2, makeId).map((s) => s.date)).toEqual(['2026-03-30', '2026-04-06'])
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04')
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26')
  })

  it('retrouve les suivantes sans toucher aux autres séances ni aux passées', () => {
    const first = session('a', '2026-01-05')
    const list = [first, ...repeatWeekly(first, 3, makeId), session('b', '2026-01-19')]
    expect(followingInSeries(list, first)).toHaveLength(3)
    expect(followingInSeries(list, list[2])).toHaveLength(1)
    expect(followingInSeries(list, list[4])).toHaveLength(0)
  })

  it('reporte une modification et décale le jour des suivantes', () => {
    const first = session('a', '2026-01-05')
    const list = [first, ...repeatWeekly(first, 2, makeId)]
    const changed = applyToFollowing(list, list[1], { ...list[1], title: 'Dos', date: '2026-01-13' })
    expect(changed).toEqual([{ ...list[2], title: 'Dos', date: '2026-01-20' }])
  })

  it('prolonge après la dernière séance, dans la même série', () => {
    const first = session('a', '2026-01-05')
    const list = [first, ...repeatWeekly(first, 1, makeId)]
    const more = repeatWeekly(list[1], 1, makeId, lastDateOf(list))
    expect(more[0].date).toBe('2026-01-19')
    expect(followingInSeries([...list, ...more], first)).toHaveLength(2)
  })

  it('range par semaine, du lundi au dimanche', () => {
    const groups = groupPlannedByWeek(
      [session('d', '2026-01-19'), session('b', '2026-01-11'), session('a', '2026-01-06'), session('c', '2026-01-12')],
      '2026-01-07',
    )
    expect(groups.overdue.map((s) => s.id)).toEqual(['a'])
    expect(groups.soon.map((w) => [w.label, w.workouts[0].id])).toEqual([['Cette semaine', 'b'], ['La semaine prochaine', 'c']])
    expect(groups.later.map((w) => w.label)).toEqual(['Semaine du 19 janvier'])
  })

  it('montre la première semaine prévue quand les deux prochaines sont libres', () => {
    const groups = groupPlannedByWeek([session('a', '2026-01-26'), session('b', '2026-02-02')], '2026-01-07')
    expect(groups.soon.map((w) => w.label)).toEqual(['Semaine du 26 janvier'])
    expect(groups.later.map((w) => w.label)).toEqual(['Semaine du 2 février'])
    expect(groupPlannedByWeek([], '2026-01-07')).toEqual({ overdue: [], soon: [], later: [] })
  })
})

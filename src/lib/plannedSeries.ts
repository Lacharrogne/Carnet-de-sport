import type { PlannedWorkout } from '../types/plannedWorkout'
import { getDateKey } from './dateKeys'

/**
 * Séances prévues répétées chaque semaine. Chaque semaine est une vraie ligne
 * du planning ; le lien entre elles est dans l'identifiant : la première garde
 * le sien (`abc`), les suivantes s'appellent `abc~xxxx`.
 */
const MARK = '~'

export const seriesKey = (id: string) => id.split(MARK)[0]

function toDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Décalage en jours du calendrier : juste aussi au changement d'heure. */
export function addDays(dateKey: string, days: number) {
  const date = toDate(dateKey)
  date.setDate(date.getDate() + days)
  return getDateKey(date)
}

function daysBetween(from: string, to: string) {
  return Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000)
}

/** Les autres séances de la même série, à partir de la date de celle-ci. */
export function followingInSeries(list: PlannedWorkout[], workout: PlannedWorkout) {
  const key = seriesKey(workout.id)
  return list.filter(
    (item) => item.id !== workout.id && seriesKey(item.id) === key && item.date >= workout.date,
  )
}

/** Les `count` semaines qui suivent `workout`, à partir de `lastDate`. */
export function repeatWeekly(
  workout: PlannedWorkout,
  count: number,
  makeId: () => string,
  lastDate = workout.date,
): PlannedWorkout[] {
  return Array.from({ length: count }, (_, index) => ({
    ...workout,
    id: `${seriesKey(workout.id)}${MARK}${makeId()}`,
    date: addDays(lastDate, 7 * (index + 1)),
  }))
}

/**
 * Reporte une modification sur les séances suivantes. Changer le jour les
 * décale d'autant : du lundi au mardi, toutes passent au mardi.
 */
export function applyToFollowing(
  list: PlannedWorkout[],
  before: PlannedWorkout,
  after: PlannedWorkout,
): PlannedWorkout[] {
  const shift = daysBetween(before.date, after.date)
  return followingInSeries(list, before).map((item) => ({
    ...after,
    id: item.id,
    date: addDays(item.date, shift),
  }))
}

/** Date de la dernière séance d'une série. */
export const lastDateOf = (workouts: PlannedWorkout[]) =>
  workouts.reduce((last, item) => (item.date > last ? item.date : last), '')

export type PlannedWeek = { id: string; label: string; workouts: PlannedWorkout[] }

const mondayOf = (dateKey: string) => addDays(dateKey, -((toDate(dateKey).getDay() + 6) % 7))

/** Range le planning : à rattraper, puis une rubrique par semaine. */
export function groupPlannedByWeek(list: PlannedWorkout[], today: string) {
  const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date))
  const thisMonday = mondayOf(today)
  const nextMonday = addDays(thisMonday, 7)
  const weeks = new Map<string, PlannedWorkout[]>()

  for (const workout of sorted) {
    if (workout.date < today) continue
    const monday = mondayOf(workout.date)
    weeks.set(monday, [...(weeks.get(monday) ?? []), workout])
  }

  const toWeek = ([monday, workouts]: [string, PlannedWorkout[]]): PlannedWeek => ({
    id: monday,
    label:
      monday === thisMonday
        ? 'Cette semaine'
        : monday === nextMonday
          ? 'La semaine prochaine'
          : `Semaine du ${toDate(monday).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`,
    workouts,
  })
  const all = [...weeks].map(toWeek)
  // Rien ces deux semaines : la première semaine prévue reste visible, sinon la liste paraîtrait vide.
  const lastSoon = all[0] && all[0].id > nextMonday ? all[0].id : nextMonday

  return {
    overdue: sorted.filter((workout) => workout.date < today),
    soon: all.filter((week) => week.id <= lastSoon),
    later: all.filter((week) => week.id > lastSoon),
  }
}

import { createOfflineList } from '../lib/offlineList'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout } from '../types/workout'
import { getRemotePlannedWorkouts, sendRemotePlannedWorkouts } from './plannedWorkoutStorage'
import { getRemoteWorkouts, sendRemoteWorkouts } from './workoutStorage'

/** Séances et planning du compte, utilisables sans réseau. */
export const workoutList = createOfflineList<Workout>({
  name: 'workouts',
  load: getRemoteWorkouts,
  send: sendRemoteWorkouts,
  compare: (a, b) => b.date.localeCompare(a.date),
})

export const plannedWorkoutList = createOfflineList<PlannedWorkout>({
  name: 'planned',
  load: getRemotePlannedWorkouts,
  send: sendRemotePlannedWorkouts,
  compare: (a, b) => a.date.localeCompare(b.date),
})

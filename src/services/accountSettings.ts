import { createSyncedSetting } from '../lib/syncedSetting'
import {
  DEFAULT_HEALTH_PROFILE,
  getRemoteHealthProfile,
  saveRemoteHealthProfile,
} from './healthProfileStorage'
import { DEFAULT_WEEKLY_GOAL, getRemoteWeeklyGoal, saveRemoteWeeklyGoal } from './weeklyGoalStorage'

/** Réglages rattachés au compte, gardés sur l'appareil tant qu'ils ne sont pas partis. */
export const weeklyGoalSetting = createSyncedSetting({
  storageKey: 'cs-weekly-goal',
  fallback: DEFAULT_WEEKLY_GOAL,
  load: getRemoteWeeklyGoal,
  save: saveRemoteWeeklyGoal,
})

export const healthProfileSetting = createSyncedSetting({
  storageKey: 'cs-health-profile',
  fallback: DEFAULT_HEALTH_PROFILE,
  load: getRemoteHealthProfile,
  save: saveRemoteHealthProfile,
})

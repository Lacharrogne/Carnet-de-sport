import { supabase } from './supabaseClient'
import type { PlannedWorkout } from '../types/plannedWorkout'
import { packDuration, unpackDuration } from '../lib/dbValues'
import { diffById } from '../lib/syncDiff'

type PlannedWorkoutRow = {
  id: string
  user_id: string
  title: string
  category: PlannedWorkout['category']
  date: string
  duration: number
  objective: string | null
  notes: string | null
  improvement_idea: string | null
  details: PlannedWorkout['details'] | null
  created_at?: string
}

function mapPlannedWorkoutRowToPlannedWorkout(
  row: PlannedWorkoutRow,
): PlannedWorkout {
  const { minutes, details } = unpackDuration(row.duration, row.details)
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    date: row.date,
    duration: minutes,
    objective: row.objective ?? '',
    notes: row.notes ?? '',
    improvementIdea: row.improvement_idea ?? '',
    details,
  }
}

function mapPlannedWorkoutToInsert(
  plannedWorkout: PlannedWorkout,
  userId: string,
): PlannedWorkoutRow {
  const { minutes, details } = packDuration(plannedWorkout.duration, plannedWorkout.details)
  return {
    id: plannedWorkout.id,
    user_id: userId,
    title: plannedWorkout.title,
    category: plannedWorkout.category,
    date: plannedWorkout.date,
    duration: minutes,
    objective: plannedWorkout.objective ?? '',
    notes: plannedWorkout.notes ?? '',
    improvement_idea: plannedWorkout.improvementIdea ?? '',
    details,
  }
}

export async function getRemotePlannedWorkouts(userId: string) {
  const { data, error } = await supabase
    .from('planned_workouts')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: true })

  if (error) {
    throw error
  }

  return (data ?? []).map((row) =>
    mapPlannedWorkoutRowToPlannedWorkout(row as PlannedWorkoutRow),
  )
}

/**
 * Enregistre le planning : écrit d'abord ce qui a changé, puis supprime
 * seulement ce que la personne a enlevé. On ne renvoie jamais toute la liste,
 * sinon une ligne ajoutée depuis un autre appareil serait effacée.
 */
export async function saveRemotePlannedWorkouts(
  previous: PlannedWorkout[],
  next: PlannedWorkout[],
  userId: string,
) {
  const { changed, removedIds } = diffById(previous, next)

  if (changed.length > 0) {
    const { error } = await supabase
      .from('planned_workouts')
      .upsert(
        changed.map((item) => mapPlannedWorkoutToInsert(item, userId)),
        { onConflict: 'id' },
      )

    if (error) {
      console.error('Erreur enregistrement planning Supabase :', error)
      throw error
    }
  }

  if (removedIds.length > 0) {
    const { error } = await supabase
      .from('planned_workouts')
      .delete()
      .eq('user_id', userId)
      .in('id', removedIds)

    if (error) {
      console.error('Erreur enregistrement planning Supabase :', error)
      throw error
    }
  }
}

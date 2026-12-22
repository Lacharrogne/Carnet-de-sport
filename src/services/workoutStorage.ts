import { supabase } from './supabaseClient'
import type { Workout } from '../types/workout'
import { packDuration, unpackDuration } from '../lib/dbValues'
import { diffById } from '../lib/syncDiff'

type WorkoutRow = {
  id: string
  user_id: string
  title: string
  sport: Workout['category']
  date: string
  duration_minutes: number
  intensity: Workout['intensity']
  feeling: Workout['feeling']
  progress: Workout['trend']
  notes: string | null
  improvement: string | null
  is_record?: boolean | null
  details?: Workout['details'] | null
  source?: string | null
  external_id?: string | null
  created_at?: string
  updated_at?: string
}

function logSupabaseError(label: string, error: unknown) {
  console.error(label, error)
}

function mapWorkoutRowToWorkout(row: WorkoutRow): Workout {
  const { minutes, details } = unpackDuration(row.duration_minutes, row.details)
  return {
    id: row.id,
    title: row.title,
    category: row.sport,
    date: row.date,
    duration: minutes,
    intensity: row.intensity,
    feeling: row.feeling,
    notes: row.notes ?? '',
    improvementIdea: row.improvement ?? '',
    trend: row.progress,
    details,
    source: row.source ?? undefined,
    externalId: row.external_id ?? undefined,
  }
}

function mapWorkoutToInsert(workout: Workout, userId: string): WorkoutRow {
  const { minutes, details } = packDuration(workout.duration, workout.details)
  return {
    id: workout.id,
    user_id: userId,
    title: workout.title,
    sport: workout.category,
    date: workout.date,
    duration_minutes: minutes,
    intensity: workout.intensity,
    feeling: workout.feeling,
    progress: workout.trend,
    notes: workout.notes,
    improvement: workout.improvementIdea,
    is_record: workout.trend === 'record',
    details: details ?? {},
  }
}

export async function getRemoteWorkouts(userId: string) {
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (error) {
    logSupabaseError('Erreur récupération séances Supabase :', error)
    throw error
  }

  return (data ?? []).map((row) =>
    mapWorkoutRowToWorkout(row as WorkoutRow),
  )
}

/**
 * Enregistre les séances : écrit d'abord ce qui a changé, puis supprime
 * seulement ce que la personne a enlevé. On ne renvoie jamais toute la liste,
 * sinon une ligne ajoutée depuis un autre appareil serait effacée.
 */
export async function saveRemoteWorkouts(
  previous: Workout[],
  next: Workout[],
  userId: string,
) {
  const { changed, removedIds } = diffById(previous, next)

  if (changed.length > 0) {
    const { error } = await supabase
      .from('workouts')
      .upsert(
        changed.map((item) => mapWorkoutToInsert(item, userId)),
        { onConflict: 'id' },
      )

    if (error) {
      console.error('Erreur enregistrement séances Supabase :', error)
      throw error
    }
  }

  if (removedIds.length > 0) {
    const { error } = await supabase
      .from('workouts')
      .delete()
      .eq('user_id', userId)
      .in('id', removedIds)

    if (error) {
      console.error('Erreur enregistrement séances Supabase :', error)
      throw error
    }
  }
}

import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'

import { templateFromPlanned } from '../lib/plannedStart'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { StartSession } from './StartTemplatePage'

type StartPlannedPageProps = {
  plannedWorkouts: PlannedWorkout[]
  templates: WorkoutTemplate[]
  workouts: Workout[]
}

/** Commencer une séance du planning : réglages du jour, puis direct ou saisie. */
export default function StartPlannedPage({ plannedWorkouts, ...props }: StartPlannedPageProps) {
  const { plannedId } = useParams()
  const planned = plannedWorkouts.find((item) => item.id === plannedId)
  if (!planned) return <Navigate to="/planning" replace />
  return <StartPlanned key={planned.id} planned={planned} {...props} />
}

function StartPlanned({
  planned,
  templates,
  workouts,
}: Omit<StartPlannedPageProps, 'plannedWorkouts'> & { planned: PlannedWorkout }) {
  const [template] = useState(() => templateFromPlanned(planned, templates, workouts))
  return <StartSession template={template} workouts={workouts} plannedId={planned.id} />
}

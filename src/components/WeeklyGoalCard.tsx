import { countLabel } from '../lib/countLabel'
import { wholeTotal } from '../lib/dbValues'
import { useState } from 'react'

import type { WeeklyGoal } from '../types/weeklyGoal'
import type { Workout } from '../types/workout'

type WeeklyGoalCardProps = {
  workouts: Workout[]
  weeklyGoal: WeeklyGoal
  onWeeklyGoalChange: (weeklyGoal: WeeklyGoal) => void
}

export default function WeeklyGoalCard({
  workouts,
  weeklyGoal,
  onWeeklyGoalChange,
}: WeeklyGoalCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [targetMinutes, setTargetMinutes] = useState(
    String(weeklyGoal.targetMinutes),
  )
  const [errorMessage, setErrorMessage] = useState('')

  const weeklyMinutes = wholeTotal(getCurrentWeekDuration(workouts))
  const progress =
    weeklyGoal.targetMinutes > 0
      ? Math.min(
          Math.round((weeklyMinutes / weeklyGoal.targetMinutes) * 100),
          100,
        )
      : 0

  const remainingMinutes = Math.max(weeklyGoal.targetMinutes - weeklyMinutes, 0)
  const bonusMinutes = Math.max(weeklyMinutes - weeklyGoal.targetMinutes, 0)
  const isCompleted = weeklyMinutes >= weeklyGoal.targetMinutes

  const handleStartEditing = () => {
    setTargetMinutes(String(weeklyGoal.targetMinutes))
    setErrorMessage('')
    setIsEditing(true)
  }

  const handleCancel = () => {
    setTargetMinutes(String(weeklyGoal.targetMinutes))
    setErrorMessage('')
    setIsEditing(false)
  }

  const handleSave = () => {
    const newTarget = Math.round(Number(targetMinutes))

    if (!targetMinutes || Number.isNaN(newTarget) || newTarget <= 0) {
      setErrorMessage('Ajoutez un objectif supérieur à 0 minute.')
      return
    }

    if (newTarget > 10080) {
      setErrorMessage('Une semaine ne compte que 10 080 minutes.')
      return
    }

    onWeeklyGoalChange({
      targetMinutes: newTarget,
    })

    setErrorMessage('')
    setIsEditing(false)
  }

  return (
    <section id="objectif" className="relative scroll-mt-24 overflow-hidden bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <div className="relative grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr] xl:items-stretch">
        <div className="flex flex-col justify-between gap-7">
          <div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="pop-eyebrow">
                  Objectif hebdomadaire
                </p>

                <h2 className="mt-3 text-slate-900 text-2xl">
                  {isCompleted
                    ? 'Objectif validé cette semaine'
                    : weeklyMinutes > 0
                      ? 'Continuez sur votre lancée'
                      : 'Votre semaine n’a pas encore commencé'}
                </h2>
              </div>

              <div
                className={`w-fit rounded-2xl border px-4 py-3 ${
                  isCompleted
                    ? 'border-azur-400/25 bg-azur-400/10'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <p
                  className={`text-sm font-bold ${
                    isCompleted ? 'text-azur-700' : 'text-slate-600'
                  }`}
                >
                  Avancement
                </p>

                <p className="mt-1 text-3xl font-black text-slate-900">
                  {progress}&nbsp;%
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              {getMotivationText(isCompleted, remainingMinutes, bonusMinutes)}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-700">
                  Temps réalisé cette semaine
                </p>

                <p className="mt-2 text-4xl font-black text-slate-900">
                  {weeklyMinutes} min
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-slate-600">
                  Objectif
                </p>

                <p className="mt-2 text-2xl font-black text-azur-700">
                  {weeklyGoal.targetMinutes} min
                </p>
              </div>
            </div>

            <div className="mt-5 h-4 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  isCompleted ? 'bg-azur-400' : 'bg-azur-400'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-azur-50 px-3 py-1 text-xs font-black text-slate-900">
                Lundi → Dimanche
              </span>

              <span className="rounded-full bg-azur-50 px-3 py-1 text-xs font-black text-slate-900">
                {isCompleted
                  ? `Bonus\u00a0: +${bonusMinutes} min`
                  : `Reste\u00a0: ${remainingMinutes} min`}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-azur-200 bg-azur-50 p-5">
          {isEditing ? (
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-azur-700">
                  Modifier l’objectif
                </p>

                <label className="mt-5 block space-y-2">
                  <span className="text-sm font-bold text-slate-800">
                    Nouvel objectif en minutes
                  </span>

                  <input
                    type="number"
                    min="1"
                    value={targetMinutes}
                    onChange={(event) => {
                      setTargetMinutes(event.target.value)
                      setErrorMessage('')
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') handleSave()
                    }}
                    inputMode="numeric"
                    className="pop-field"
                    placeholder="Ex&nbsp;: 180"
                  />
                </label>

                {errorMessage ? (
                  <p className="mt-3 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm font-bold text-red-700">
                    {errorMessage}
                  </p>
                ) : null}

                <p className="mt-4 text-sm leading-6 text-slate-700">
                  Un bon objectif doit être motivant, mais atteignable. Vous pouvez
                  commencer simple puis augmenter progressivement.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleSave}
                  className="pop-btn pop-btn-primary flex-1"
                >
                  Sauvegarder
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="pop-btn pop-btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-between gap-7">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-azur-700">
                  Objectif actuel
                </p>

                <div className="mt-5 flex items-end gap-3">
                  <p className="text-6xl font-black leading-none text-slate-900">
                    {weeklyGoal.targetMinutes}
                  </p>

                  <p className="pb-2 text-lg font-bold text-slate-700">
                    min
                  </p>
                </div>

                <p className="mt-4 text-sm leading-7 text-slate-700">
                  À atteindre entre lundi et dimanche. Même les petites séances
                  comptent dans votre progression.
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartEditing}
                className="pop-btn pop-btn-secondary w-full"
              >
                Modifier l’objectif
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function getCurrentWeekDuration(workouts: Workout[]) {
  const today = new Date()
  const day = today.getDay()
  const differenceToMonday = day === 0 ? -6 : 1 - day

  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() + differenceToMonday)
  startOfWeek.setHours(0, 0, 0, 0)

  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  return workouts.reduce((total, workout) => {
    const workoutDate = new Date(`${workout.date}T00:00:00`)

    if (workoutDate >= startOfWeek && workoutDate <= endOfWeek) {
      return total + workout.duration
    }

    return total
  }, 0)
}

function getMotivationText(
  isCompleted: boolean,
  remainingMinutes: number,
  bonusMinutes: number,
) {
  if (isCompleted) {
    if (bonusMinutes > 0) {
      return `Bien joué. Vous avez dépassé votre objectif de ${countLabel(bonusMinutes, 'minute')} cette semaine.`
    }

    return 'Bien joué. Vous avez rempli votre objectif hebdomadaire, vous pouvez maintenant viser le bonus ou récupérer intelligemment.'
  }

  if (remainingMinutes <= 30) {
    return `Il ne vous reste que ${countLabel(remainingMinutes, 'minute')}. Une petite séance suffit pour valider la semaine.`
  }

  return `Il vous reste ${countLabel(remainingMinutes, 'minute')} pour atteindre votre objectif. Même une courte séance compte.`
}
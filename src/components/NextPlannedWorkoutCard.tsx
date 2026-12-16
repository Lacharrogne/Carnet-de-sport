import Button from './ui/Button'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import type { PlannedWorkout } from '../types/plannedWorkout'

type NextPlannedWorkoutCardProps = {
  plannedWorkouts: PlannedWorkout[]
}

export default function NextPlannedWorkoutCard({
  plannedWorkouts,
}: NextPlannedWorkoutCardProps) {
  const nextPlannedWorkout = getNextPlannedWorkout(plannedWorkouts)

  if (!nextPlannedWorkout) {
    return (
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-900 bg-slate-900/[0.04] p-5 shadow-2xl sm:p-6">
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-azur-400/10 blur-3xl" />

        <div className="relative">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">
            Prochaine séance
          </p>

          <h2 className="mt-3 text-2xl font-black leading-tight text-slate-900">
            Rien de prévu.
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            Planifie ta prochaine séance pour garder une direction claire.
          </p>

          <Button to="/planning" fullWidth className="mt-5">
            Planifier une séance
          </Button>
        </div>
      </section>
    )
  }

  const sportCategory = SPORT_CATEGORIES.find((category) => {
    return category.id === nextPlannedWorkout.category
  })

  const status = getTimeStatus(nextPlannedWorkout.date)
  const isLate = status === 'À rattraper'

  return (
    <section
      className={[
        'relative overflow-hidden rounded-[2rem] border p-5 shadow-2xl sm:p-6',
        isLate
          ? 'border-orange-400/25 bg-orange-400/10'
          : 'border-azur-400/20 bg-azur-100',
      ].join(' ')}
    >
      <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-azur-400/10 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 h-44 w-44 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p
              className={[
                'text-xs font-black uppercase tracking-[0.24em]',
                isLate ? 'text-orange-700' : 'text-azur-700',
              ].join(' ')}
            >
              {isLate ? 'Séance à rattraper' : 'Prochaine séance'}
            </p>

            <h2 className="mt-3 line-clamp-2 text-2xl font-black leading-tight text-slate-900">
              {nextPlannedWorkout.title}
            </h2>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-900 bg-slate-900/10 text-2xl">
            {sportCategory?.emoji ?? '🏃'}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <InfoPill>
            {sportCategory?.label ?? nextPlannedWorkout.category}
          </InfoPill>

          <InfoPill>{formatDuration(nextPlannedWorkout.duration)}</InfoPill>

          <InfoPill>{formatDate(nextPlannedWorkout.date)}</InfoPill>
        </div>

        <div
          className={[
            'mt-5 rounded-3xl border p-4',
            isLate
              ? 'border-orange-400/20 bg-orange-400/10'
              : 'border-azur-400/15 bg-azur-400/5',
          ].join(' ')}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p
                className={[
                  'text-xs font-black uppercase tracking-[0.18em]',
                  isLate ? 'text-orange-700' : 'text-azur-700',
                ].join(' ')}
              >
                Statut
              </p>

              <p className="mt-1 text-xl font-black text-slate-900">{status}</p>
            </div>

            <p className="rounded-full border border-slate-900 bg-white px-3 py-1.5 text-xs font-black text-slate-800">
              🎯 À venir
            </p>
          </div>

          {nextPlannedWorkout.objective ? (
            <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-700">
              {nextPlannedWorkout.objective}
            </p>
          ) : (
            <p className="mt-4 text-sm leading-6 text-slate-600">
              Aucun objectif précis ajouté pour le moment.
            </p>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button to="/planning" fullWidth>
            Voir le planning
          </Button>

          <Button variant="secondary" to="/workouts/new" fullWidth>
            Ajouter une séance
          </Button>
        </div>
      </div>
    </section>
  )
}

function InfoPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-slate-900 bg-slate-900/10 px-3 py-1.5 text-xs font-black text-slate-900">
      {children}
    </span>
  )
}

function getNextPlannedWorkout(plannedWorkouts: PlannedWorkout[]) {
  const today = getTodayDate()

  const sortedPlannedWorkouts = [...plannedWorkouts].sort((a, b) => {
    return (
      getDateFromString(a.date).getTime() -
      getDateFromString(b.date).getTime()
    )
  })

  const upcomingWorkout = sortedPlannedWorkouts.find((plannedWorkout) => {
    return getDateFromString(plannedWorkout.date).getTime() >= today.getTime()
  })

  if (upcomingWorkout) {
    return upcomingWorkout
  }

  return sortedPlannedWorkouts.at(-1)
}

function getTimeStatus(date: string) {
  const today = getTodayDate()
  const plannedDate = getDateFromString(date)

  const differenceInDays = Math.round(
    (plannedDate.getTime() - today.getTime()) / 86_400_000,
  )

  if (differenceInDays < 0) {
    return 'À rattraper'
  }

  if (differenceInDays === 0) {
    return 'Aujourd’hui'
  }

  if (differenceInDays === 1) {
    return 'Demain'
  }

  return `Dans ${differenceInDays} jours`
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(getDateFromString(date))
}

function formatDuration(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) {
    return `${hours} h`
  }

  return `${hours} h ${remainingMinutes} min`
}

function getTodayDate() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return today
}

function getDateFromString(date: string) {
  const parsedDate = new Date(`${date}T00:00:00`)
  parsedDate.setHours(0, 0, 0, 0)

  return parsedDate
}
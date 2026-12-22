import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import Button from '../components/ui/Button'
import NextPlannedWorkoutCard from '../components/NextPlannedWorkoutCard'
import RecoveryMealCard from '../components/RecoveryMealCard'
import WeeklyGoalCard from '../components/WeeklyGoalCard'
import WorkoutCard from '../components/WorkoutCard'
import WeeklyBarChart from '../components/charts/WeeklyBarChart'
import { getWeeklyTrends } from '../services/workoutTrendsService'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { WeeklyGoal } from '../types/weeklyGoal'
import type { Workout } from '../types/workout'
import ChloeBust from '../components/playful/ChloeBust'
import DailyReminder from '../components/playful/DailyReminder'
import { buildSportReminders } from '../lib/sportReminders'
import { buildTrialReminder } from '../lib/reminders'
import { SUBSCRIPTION_HUB_URL } from '../config/ecosystemLinks'
import FirstStepsCard from '../components/FirstStepsCard'
import { buildFirstSteps } from '../lib/firstSteps'
import { DEFAULT_WEEKLY_GOAL } from '../services/weeklyGoalStorage'

type DashboardPageProps = {
  workouts: Workout[]
  plannedWorkouts: PlannedWorkout[]
  weeklyGoal: WeeklyGoal
  onWeeklyGoalChange: (weeklyGoal: WeeklyGoal) => void
  onAddWorkoutClick: () => void
  /** Statut d'essai, pour le rappel « fin d'essai proche ». */
  trialStatus?: string
  trialDaysLeft?: number
}

export default function DashboardPage({
  workouts,
  plannedWorkouts,
  weeklyGoal,
  onWeeklyGoalChange,
  onAddWorkoutClick,
  trialStatus = 'premium',
  trialDaysLeft = 0,
}: DashboardPageProps) {
  const navigate = useNavigate()

  const today = getTodayDate()
  const startOfWeek = getStartOfWeek()
  const endOfWeek = getEndOfWeek()

  const sortedWorkouts = [...workouts].sort((a, b) => {
    return (
      getDateFromString(b.date).getTime() -
      getDateFromString(a.date).getTime()
    )
  })

  const latestWorkouts = sortedWorkouts.slice(0, 3)

  const upcomingPlannedWorkouts = plannedWorkouts
    .filter((plannedWorkout) => {
      return getDateFromString(plannedWorkout.date).getTime() >= today.getTime()
    })
    .sort((a, b) => {
      return (
        getDateFromString(a.date).getTime() -
        getDateFromString(b.date).getTime()
      )
    })

  const weeklyWorkouts = workouts.filter((workout) => {
    const workoutDate = getDateFromString(workout.date)

    return workoutDate >= startOfWeek && workoutDate <= endOfWeek
  })

  const totalWorkouts = workouts.length

  const totalDuration = workouts.reduce((total, workout) => {
    return total + workout.duration
  }, 0)

  const weeklyDuration = weeklyWorkouts.reduce((total, workout) => {
    return total + workout.duration
  }, 0)

  const recordCount = workouts.filter((workout) => {
    return workout.trend === 'record'
  }).length

  const weeklyGoalProgress =
    weeklyGoal.targetMinutes > 0
      ? Math.min(
          Math.round((weeklyDuration / weeklyGoal.targetMinutes) * 100),
          100,
        )
      : 0

  const handleOpenWorkout = (workoutId: string) => {
    navigate(`/workouts/${workoutId}`)
  }

  const trialReminder = buildTrialReminder(trialStatus, trialDaysLeft, SUBSCRIPTION_HUB_URL, {
    tutoiement: true,
  })
  const dailyReminders = [
    ...(trialReminder ? [trialReminder] : []),
    ...buildSportReminders(plannedWorkouts, workouts, weeklyGoal.targetMinutes),
  ]

  // Nouveau venu : on guide (premiers pas) et on cache les blocs qui ne
  // montreraient que des zéros.
  const isNewUser = workouts.length === 0
  const firstSteps = buildFirstSteps({
    workoutCount: workouts.length,
    plannedCount: plannedWorkouts.length,
    goalMinutes: weeklyGoal.targetMinutes,
    defaultGoalMinutes: DEFAULT_WEEKLY_GOAL.targetMinutes,
  })

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <DailyReminder reminders={dailyReminders} />
      <section className="mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <DashboardHero
          totalWorkouts={totalWorkouts}
          totalDuration={totalDuration}
          upcomingCount={upcomingPlannedWorkouts.length}
          weeklyDuration={weeklyDuration}
          weeklyTarget={weeklyGoal.targetMinutes}
          weeklyProgress={weeklyGoalProgress}
          onAddWorkoutClick={onAddWorkoutClick}
          isNewUser={isNewUser}
        />

        <FirstStepsCard steps={firstSteps} showQuickStarts={isNewUser} />

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <WeeklyGoalCard
              workouts={workouts}
              weeklyGoal={weeklyGoal}
              onWeeklyGoalChange={onWeeklyGoalChange}
            />

            {isNewUser ? null : (
              <WeeklyActivityCard
                workouts={workouts}
                weeklyTarget={weeklyGoal.targetMinutes}
              />
            )}

            <RecentWorkoutsSection
              workouts={latestWorkouts}
              onAddWorkoutClick={onAddWorkoutClick}
              onOpenWorkout={handleOpenWorkout}
            />
          </div>

          <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
            <RecoveryMealCard workouts={workouts} />

            <NextPlannedWorkoutCard plannedWorkouts={plannedWorkouts} />

            <QuickActions onAddWorkoutClick={onAddWorkoutClick} />

            {isNewUser ? null : (
              <MiniSummary
                totalWorkouts={totalWorkouts}
                totalDuration={totalDuration}
                weeklyDuration={weeklyDuration}
                weeklyWorkoutsCount={weeklyWorkouts.length}
                upcomingCount={upcomingPlannedWorkouts.length}
                recordCount={recordCount}
              />
            )}
          </aside>
        </div>
      </section>
    </main>
  )
}

function DashboardHero({
  totalWorkouts,
  totalDuration,
  upcomingCount,
  weeklyDuration,
  weeklyTarget,
  weeklyProgress,
  onAddWorkoutClick,
  isNewUser,
}: {
  totalWorkouts: number
  totalDuration: number
  upcomingCount: number
  weeklyDuration: number
  weeklyTarget: number
  weeklyProgress: number
  onAddWorkoutClick: () => void
  /** Compte tout neuf : pas de compteurs à zéro, les premiers pas prennent le relais. */
  isNewUser: boolean
}) {
  return (
    <header className="relative overflow-hidden rounded-[2rem] bg-azur-400 p-5 text-white shadow-xl sm:p-7 lg:p-8">

      <div className="relative grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-center">
        <div>
          <p className="inline-flex -rotate-2 rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-slate-900 shadow-sm">
            Carnet de sport
          </p>

          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Tes séances, ton objectif de la semaine.
          </h1>

          <p className="mt-4 max-w-2xl text-sm font-semibold leading-7 text-white sm:text-base">
            Ajoute une séance, regarde où tu en es par rapport à ton objectif
            et prépare la prochaine.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button variant="soft" size="lg" onClick={onAddWorkoutClick}>
              + Ajouter une séance
            </Button>

            <Button variant="secondary" size="lg" to="/planning">
              Voir le planning
            </Button>
          </div>

          {isNewUser ? null : (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <HeroStat
              label="Séances"
              value={totalWorkouts}
              description="dans ton carnet"
            />

            <HeroStat
              label="Temps total"
              value={formatDuration(totalDuration)}
              description="d’activité enregistrée"
            />

            <HeroStat
              label="À venir"
              value={upcomingCount}
              description={
                upcomingCount > 1 ? 'séances prévues' : 'séance prévue'
              }
            />
          </div>
          )}
        </div>

        {isNewUser ? null : (
        <div className="relative pt-24 sm:pt-28">
          {/* Chloé, la coach, encourage au-dessus de l'objectif de la semaine */}
          <ChloeBust
            emojis={['⚡', '💪', '✨']}
            className="absolute right-6 top-0 h-[8.5rem] w-auto sm:right-10 sm:h-[10rem]"
          />
          <div className="relative z-10">
            <WeekFocusCard
              weeklyDuration={weeklyDuration}
              targetMinutes={weeklyTarget}
              progress={weeklyProgress}
            />
          </div>
        </div>
        )}
      </div>
    </header>
  )
}

function WeekFocusCard({
  weeklyDuration,
  targetMinutes,
  progress,
}: {
  weeklyDuration: number
  targetMinutes: number
  progress: number
}) {
  return (
    <div className="rounded-[1.75rem] bg-white p-5 text-slate-900 shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">
            Objectif semaine
          </p>

          <p className="mt-3 text-4xl font-black text-slate-900">{progress}%</p>
        </div>

        <div className="rounded-full border border-azur-400/20 bg-azur-400/10 px-4 py-2 text-xs font-black text-azur-700">
          🎯 Focus
        </div>
      </div>

      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-azur-400"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      <p className="mt-4 text-sm leading-6 text-slate-700">
        {targetMinutes > 0 ? (
          <>
            {formatDuration(weeklyDuration)} réalisés sur{' '}
            {formatDuration(targetMinutes)} prévus.
          </>
        ) : (
          <>Définis un objectif pour mieux suivre ta semaine.</>
        )}
      </p>

      <Button variant="secondary" to="/progress" className="mt-5">
        Voir ma progression
      </Button>
    </div>
  )
}

function WeeklyActivityCard({
  workouts,
  weeklyTarget,
}: {
  workouts: Workout[]
  weeklyTarget: number
}) {
  const weeks = getWeeklyTrends(workouts, 12)
  const points = weeks.map((week) => ({
    label: week.shortLabel,
    fullLabel: week.longLabel,
    value: week.minutes,
  }))

  return (
    <Panel>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">
            Ton activité
          </p>

          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
            12 dernières semaines
          </h2>
        </div>

        <Button variant="secondary" to="/progress" className="shrink-0">
          Voir la progression
        </Button>
      </div>

      <WeeklyBarChart
        data={points}
        formatValue={(value) => formatCompactMinutes(value)}
        goal={weeklyTarget > 0 ? weeklyTarget : undefined}
        goalLabel="Objectif hebdo"
                  unit="duration"
        emptyLabel="Ajoute des séances pour voir ton activité hebdomadaire."
      />
    </Panel>
  )
}

function formatCompactMinutes(minutes: number) {
  if (minutes <= 0) {
    return '0'
  }

  if (minutes < 60) {
    return `${Math.round(minutes)} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = Math.round(minutes % 60)

  return remainingMinutes === 0
    ? `${hours} h`
    : `${hours}h${String(remainingMinutes).padStart(2, '0')}`
}

function RecentWorkoutsSection({
  workouts,
  onAddWorkoutClick,
  onOpenWorkout,
}: {
  workouts: Workout[]
  onAddWorkoutClick: () => void
  onOpenWorkout: (workoutId: string) => void
}) {
  return (
    <Panel>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">
            Dernières séances
          </p>

          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
            Ton historique récent
          </h2>
        </div>

        <Button variant="secondary" to="/workouts">
          Voir le carnet
        </Button>
      </div>

      {workouts.length > 0 ? (
        <div
          className={
            workouts.length === 1
              ? 'max-w-md'
              : 'grid gap-4 lg:grid-cols-2 2xl:grid-cols-3'
          }
        >
          {workouts.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onOpen={onOpenWorkout}
              variant="compact"
            />
          ))}
        </div>
      ) : (
        <EmptyState onAddWorkoutClick={onAddWorkoutClick} />
      )}
    </Panel>
  )
}

function QuickActions({
  onAddWorkoutClick,
}: {
  onAddWorkoutClick: () => void
}) {
  return (
    <Panel title="Actions rapides" accent="azur">
      <div className="grid grid-cols-1 gap-3">
        <button
          type="button"
          onClick={onAddWorkoutClick}
          className="rounded-3xl border border-azur-400/20 bg-azur-400/10 p-5 text-left transition hover:bg-azur-400/15"
        >
          <p className="text-base font-black text-slate-900 sm:text-lg">
            + Ajouter une séance
          </p>

          <p className="mt-1 text-sm leading-6 text-slate-600">
            Note ton entraînement du jour.
          </p>
        </button>

        <ActionLink
          to="/seance-live"
          title="Séance en direct"
          text="Muscu : coche tes séries, le repos se chronomètre."
          icon="🏋️"
        />

        <ActionLink
          to="/minuteur"
          title="Minuteur"
          text="HIIT et fractionné : effort, repos et tours annoncés par un bip."
          icon="⏱️"
        />

        <ActionLink
          to="/planning"
          title="Planning"
          text="Préparer tes prochaines séances."
          icon="📅"
        />

        <ActionLink
          to="/progress"
          title="Progression"
          text="Voir ton niveau, ton XP et tes badges."
          icon="📊"
        />

        <ActionLink
          to="/challenges"
          title="Défis"
          text="Retrouver les objectifs à compléter."
          icon="🎯"
        />
      </div>
    </Panel>
  )
}

function MiniSummary({
  totalWorkouts,
  totalDuration,
  weeklyDuration,
  weeklyWorkoutsCount,
  upcomingCount,
  recordCount,
}: {
  totalWorkouts: number
  totalDuration: number
  weeklyDuration: number
  weeklyWorkoutsCount: number
  upcomingCount: number
  recordCount: number
}) {
  return (
    <Panel title="Résumé express">
      <div className="space-y-3">
        <SummaryLine label="Séances totales" value={`${totalWorkouts}`} />

        <SummaryLine label="Temps total" value={formatDuration(totalDuration)} />

        <SummaryLine
          label="Cette semaine"
          value={`${weeklyWorkoutsCount} séance${
            weeklyWorkoutsCount > 1 ? 's' : ''
          } · ${formatDuration(weeklyDuration)}`}
        />

        <SummaryLine label="Séances à venir" value={`${upcomingCount}`} />

        <SummaryLine label="Records" value={`${recordCount} 🔥`} />
      </div>
    </Panel>
  )
}

function Panel({
  title,
  children,
  accent = 'default',
}: {
  title?: string
  children: ReactNode
  accent?: 'default' | 'azur'
}) {
  const titleColor =
    accent === 'azur' ? 'text-azur-700' : 'text-slate-500'

  return (
    <section className="rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl sm:p-6">
      {title ? (
        <p
          className={`text-xs font-black uppercase tracking-[0.24em] ${titleColor}`}
        >
          {title}
        </p>
      ) : null}

      <div className={title ? 'mt-5' : ''}>{children}</div>
    </section>
  )
}

function HeroStat({
  label,
  value,
  description,
}: {
  label: string
  value: string | number
  description: string
}) {
  return (
    <div className="rounded-3xl bg-white p-4 text-slate-900 shadow-md">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>

      <p className="mt-1 text-xs leading-5 text-slate-600">{description}</p>
    </div>
  )
}

function ActionLink({
  to,
  title,
  text,
  icon,
}: {
  to: string
  title: string
  text: string
  icon: string
}) {
  return (
    <Link
      to={to}
      className="rounded-3xl border border-slate-900 bg-white p-5 transition hover:bg-azur-50"
    >
      <div className="flex items-start gap-4">
        <p className="text-2xl">{icon}</p>

        <div>
          <p className="font-black text-slate-900">{title}</p>

          <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
        </div>
      </div>
    </Link>
  )
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-900 bg-white px-5 py-4">
      <p className="text-sm font-bold text-slate-600">{label}</p>

      <p className="text-right text-sm font-black text-slate-900">{value}</p>
    </div>
  )
}

function EmptyState({
  onAddWorkoutClick,
}: {
  onAddWorkoutClick: () => void
}) {
  return (
    <div className="rounded-[1.75rem] border border-slate-900 bg-white p-8 text-center">
      <p className="text-5xl">🌱</p>

      <h3 className="mt-4 text-2xl font-black text-slate-900">
        Aucune séance pour le moment.
      </h3>

      <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-slate-600">
        Ajoute ton premier entraînement pour commencer à construire ton
        historique.
      </p>

      <Button size="lg" onClick={onAddWorkoutClick} className="mt-6">
        Créer ma première séance
      </Button>
    </div>
  )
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

function getStartOfWeek() {
  const today = getTodayDate()
  const day = today.getDay()
  const diff = day === 0 ? -6 : 1 - day

  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() + diff)
  startOfWeek.setHours(0, 0, 0, 0)

  return startOfWeek
}

function getEndOfWeek() {
  const startOfWeek = getStartOfWeek()
  const endOfWeek = new Date(startOfWeek)

  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  return endOfWeek
}

function getDateFromString(date: string) {
  return new Date(`${date}T00:00:00`)
}
import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import { getSportProfileXp } from '../services/xpService'
import {
  getWeeklyTrends,
} from '../services/workoutTrendsService'
import {
  countPersonalRecords,
  getPersonalRecords,
} from '../services/personalRecordsService'
import {
  getExerciseProgression,
  getTrackedExercises,
} from '../services/exerciseProgressionService'
import { getTotalCalories } from '../services/caloriesService'
import { getMuscleBalance } from '../services/muscleBalanceService'
import { deltaPercent, getPeriodComparisons } from '../services/periodComparisonService'
import WeeklyBarChart from '../components/charts/WeeklyBarChart'
import TrendLineChart from '../components/charts/TrendLineChart'
import ActivityHeatmap from '../components/charts/ActivityHeatmap'
import SportMixBar from '../components/charts/SportMixBar'
import WeekdayChart from '../components/charts/WeekdayChart'
import {
  buildActivityCalendar,
  buildSportMix,
  buildWeekdayProfile,
} from '../lib/chartData'
import type { HealthProfile } from '../types/health'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { WeeklyGoal } from '../types/weeklyGoal'
import type { Workout } from '../types/workout'
import {
  type TrendMetric,
  type ProgressTab,
  type Badge,
  type CategoryStat,
  buildTrendPoints,
  formatMetricValue,
  formatCompactDuration,
  getTrendCaption,
  getTotalStrengthVolume,
  formatGlobalDistance,
  formatDuration,
  formatDate,
  formatNumber,
  getAutomaticAdvice,
  getDateFromString,
} from '../components/progress/progressHelpers'
import { getEndOfWeek, getStartOfWeek } from '../lib/dateKeys'
import {
  LevelCard,
  Panel,
  HeroStat,
  CategoryProgressCard,
  InfoCard,
  CompactStat,
  XpDetailCard,
  BadgeCard,
  EmptyText,
  MetricTab,
  WeekDeltaBadge,
  RecordSectionCard,
  ComparisonBlock,
  MuscleBalancePanel,
} from '../components/progress/ProgressCards'

type ProgressPageProps = {
  workouts: Workout[]
  plannedWorkouts: PlannedWorkout[]
  weeklyGoal: WeeklyGoal
  healthProfile: HealthProfile
}

export default function ProgressPage({
  workouts,
  plannedWorkouts,
  weeklyGoal,
  healthProfile,
}: ProgressPageProps) {
  const bodyWeight = healthProfile.weight
  const sortedWorkouts = useMemo(() => {
    return [...workouts].sort((a, b) => {
      return (
        getDateFromString(b.date).getTime() -
        getDateFromString(a.date).getTime()
      )
    })
  }, [workouts])

  const sportProfileXp = useMemo(() => {
    return getSportProfileXp({
      workouts,
      plannedWorkouts,
      weeklyGoal,
    })
  }, [workouts, plannedWorkouts, weeklyGoal])

  // Graphiques de la vue d'ensemble (calculs purs, src/lib/chartData.ts).
  const activityCalendar = useMemo(
    () => buildActivityCalendar(workouts, new Date()),
    [workouts],
  )
  const sportMix = useMemo(
    () => buildSportMix(workouts, SPORT_CATEGORIES),
    [workouts],
  )
  const weekdayProfile = useMemo(
    () => buildWeekdayProfile(workouts, new Date(), 12),
    [workouts],
  )

  const weeklyTrends = useMemo(() => {
    return getWeeklyTrends(workouts, 12, bodyWeight)
  }, [workouts, bodyWeight])

  const totalCalories = useMemo(() => {
    return getTotalCalories(workouts, bodyWeight)
  }, [workouts, bodyWeight])

  const periodComparisons = useMemo(() => {
    return getPeriodComparisons(workouts, bodyWeight)
  }, [workouts, bodyWeight])

  const muscleBalance = useMemo(() => {
    return getMuscleBalance(workouts)
  }, [workouts])

  const recordSections = useMemo(() => {
    return getPersonalRecords(workouts)
  }, [workouts])

  const recordsCount = countPersonalRecords(recordSections)

  const hasDistanceData = weeklyTrends.some((week) => week.distanceKm > 0)
  const hasStrengthData = weeklyTrends.some((week) => week.strengthVolume > 0)
  const hasCaloriesData = weeklyTrends.some((week) => week.calories > 0)

  const [trendMetric, setTrendMetric] = useState<TrendMetric>('minutes')
  const [tab, setTab] = useState<ProgressTab>('overview')

  const trackedExercises = useMemo(() => {
    return getTrackedExercises(workouts)
  }, [workouts])

  const [selectedExercise, setSelectedExercise] = useState('')
  const [exerciseMetric, setExerciseMetric] =
    useState<'oneRepMax' | 'maxWeight'>('oneRepMax')

  const activeExercise =
    selectedExercise && trackedExercises.some((e) => e.name === selectedExercise)
      ? selectedExercise
      : (trackedExercises[0]?.name ?? '')

  const exerciseProgression = useMemo(() => {
    return getExerciseProgression(workouts, activeExercise)
  }, [workouts, activeExercise])

  const totalWorkouts = workouts.length

  const totalDuration = useMemo(() => {
    return workouts.reduce((total, workout) => {
      return total + workout.duration
    }, 0)
  }, [workouts])

  const totalDistanceKm = useMemo(() => {
    return workouts.reduce((total, workout) => {
      if (workout.category === 'natation') {
        return total
      }

      return total + (workout.details?.distance ?? 0)
    }, 0)
  }, [workouts])

  const totalSwimmingDistance = useMemo(() => {
    return workouts.reduce((total, workout) => {
      if (workout.category !== 'natation') {
        return total
      }

      return total + (workout.details?.distance ?? 0)
    }, 0)
  }, [workouts])

  const totalElevation = useMemo(() => {
    return workouts.reduce((total, workout) => {
      return total + (workout.details?.elevation ?? 0)
    }, 0)
  }, [workouts])

  const totalStrengthVolume = useMemo(() => {
    return workouts.reduce((total, workout) => {
      const exercises = workout.details?.strengthExercises ?? []

      return total + getTotalStrengthVolume(exercises)
    }, 0)
  }, [workouts])

  const recordCount = useMemo(() => {
    return workouts.filter((workout) => workout.trend === 'record').length
  }, [workouts])

  const progressCount = useMemo(() => {
    return workouts.filter((workout) => workout.trend === 'progress').length
  }, [workouts])

  const regressCount = useMemo(() => {
    return workouts.filter((workout) => workout.trend === 'regress').length
  }, [workouts])

  const weeklyWorkouts = useMemo(() => {
    const startOfWeek = getStartOfWeek()
    const endOfWeek = getEndOfWeek()

    return workouts.filter((workout) => {
      const workoutDate = getDateFromString(workout.date)

      return workoutDate >= startOfWeek && workoutDate <= endOfWeek
    })
  }, [workouts])

  const weeklyDuration = useMemo(() => {
    return weeklyWorkouts.reduce((total, workout) => {
      return total + workout.duration
    }, 0)
  }, [weeklyWorkouts])

  const weeklyGoalProgress =
    weeklyGoal.targetMinutes > 0
      ? Math.min(
          Math.round((weeklyDuration / weeklyGoal.targetMinutes) * 100),
          100,
        )
      : 0

  const averageDuration =
    totalWorkouts > 0 ? Math.round(totalDuration / totalWorkouts) : 0

  const lastWorkout = sortedWorkouts[0] ?? null

  const categoryStats = useMemo<CategoryStat[]>(() => {
    return SPORT_CATEGORIES.map((category) => {
      const categoryWorkouts = workouts.filter((workout) => {
        return workout.category === category.id
      })

      const categoryDuration = categoryWorkouts.reduce((total, workout) => {
        return total + workout.duration
      }, 0)

      const categoryDistance = categoryWorkouts.reduce((total, workout) => {
        return total + (workout.details?.distance ?? 0)
      }, 0)

      const categoryElevation = categoryWorkouts.reduce((total, workout) => {
        return total + (workout.details?.elevation ?? 0)
      }, 0)

      const categoryStrengthVolume = categoryWorkouts.reduce(
        (total, workout) => {
          const exercises = workout.details?.strengthExercises ?? []

          return total + getTotalStrengthVolume(exercises)
        },
        0,
      )

      return {
        ...category,
        count: categoryWorkouts.length,
        duration: categoryDuration,
        distance: categoryDistance,
        elevation: categoryElevation,
        strengthVolume: categoryStrengthVolume,
      }
    }).sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count
      }

      return b.duration - a.duration
    })
  }, [workouts])

  const visibleCategoryStats = categoryStats.filter((category) => {
    return category.count > 0
  })

  const favoriteCategory = visibleCategoryStats[0] ?? null
  const sportsTriedCount = visibleCategoryStats.length

  const badges: Badge[] = [
    {
      icon: '🌱',
      title: 'Premier pas',
      description: 'Ajouter sa première séance.',
      unlocked: totalWorkouts >= 1,
    },
    {
      icon: '🔥',
      title: 'Record personnel',
      description: 'Avoir au moins une séance record.',
      unlocked: recordCount >= 1,
    },
    {
      icon: '📈',
      title: 'En progression',
      description: 'Avoir au moins deux séances en progression.',
      unlocked: progressCount >= 2,
    },
    {
      icon: '⏱️',
      title: 'Plus de 3 heures',
      description: 'Atteindre 180 minutes d’activité.',
      unlocked: totalDuration >= 180,
    },
    {
      icon: '🏋️',
      title: 'Régulier',
      description: 'Enregistrer au moins cinq séances.',
      unlocked: totalWorkouts >= 5,
    },
    {
      icon: '🧭',
      title: 'Explorateur',
      description: 'Pratiquer au moins trois sports différents.',
      unlocked: sportsTriedCount >= 3,
    },
    {
      icon: '⛰️',
      title: 'Ça grimpe',
      description: 'Cumuler au moins 500 m de dénivelé.',
      unlocked: totalElevation >= 500,
    },
    {
      icon: '👑',
      title: 'Machine lancée',
      description: 'Atteindre le niveau 5.',
      unlocked: sportProfileXp.level >= 5,
    },
  ]

  const unlockedBadges = badges.filter((badge) => badge.unlocked).length

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <section className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">

        <header className="pop-hero">
          <div className="relative grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-center">
            <div>
              <p className="pop-eyebrow">
                Progression globale
              </p>

              <h1 className="pop-title mt-4">
                Niveau {sportProfileXp.level}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-700 sm:text-base">
                Suivez votre XP, vos séances, vos sports les plus pratiqués, vos
                distances, votre volume d’entraînement et les badges débloqués.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
                <HeroStat label="XP total" value={sportProfileXp.totalXp.toLocaleString('fr-FR')} />

                <HeroStat label="Séances" value={totalWorkouts} />

                <HeroStat
                  label="Temps actif"
                  value={formatDuration(totalDuration)}
                />

                <HeroStat
                  label="Distance"
                  value={formatGlobalDistance(
                    totalDistanceKm,
                    totalSwimmingDistance,
                  )}
                />

                <HeroStat
                  label="Badges"
                  value={`${unlockedBadges}/${badges.length}`}
                />
              </div>
            </div>

            <LevelCard sportProfileXp={sportProfileXp} />
          </div>
        </header>

        {totalWorkouts === 0 ? (
          <section className="mt-6 rounded-3xl bg-white p-6 text-center shadow-sm md:p-8">
            <p className="text-4xl">📈</p>
            <h2 className="mt-4 text-2xl text-slate-900">Vos courbes arrivent avec votre première séance</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">
              Régularité, records, volume et comparaison des semaines se remplissent
              dès que vous enregistrez une séance.
            </p>
            <Link to="/workouts/new" className="pop-btn pop-btn-primary pop-btn-lg mt-5">
              + Ajouter ma première séance
            </Link>
          </section>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap gap-2">
              <MetricTab
                label="Vue d’ensemble"
                active={tab === 'overview'}
                onClick={() => setTab('overview')}
              />
              <MetricTab
                label="Progression"
                active={tab === 'progression'}
                onClick={() => setTab('progression')}
              />
              <MetricTab
                label="Récompenses"
                active={tab === 'rewards'}
                onClick={() => setTab('rewards')}
              />
            </div>

            {tab === 'overview' && (
              <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="min-w-0 space-y-6">
                  <Panel title="Votre régularité · 16 semaines" accent="azur">
                    <ActivityHeatmap calendar={activityCalendar} />
                  </Panel>

                  <Panel title="Comparaison de périodes">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <ComparisonBlock
                        title="Cette semaine"
                        data={periodComparisons.week}
                        showCalories={totalCalories > 0}
                        showVolume={totalStrengthVolume > 0}
                      />
                      <ComparisonBlock
                        title="Ce mois-ci"
                        data={periodComparisons.month}
                        showCalories={totalCalories > 0}
                        showVolume={totalStrengthVolume > 0}
                      />
                    </div>
                  </Panel>

                  <Panel title="Vos jours préférés">
                    <WeekdayChart profile={weekdayProfile} weeks={12} />
                  </Panel>

                  <Panel title="Chiffres clés">
                    <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                      <CompactStat
                        label="Durée moyenne"
                        value={formatDuration(averageDuration)}
                      />
                      <CompactStat
                        label="Distance totale"
                        value={formatGlobalDistance(
                          totalDistanceKm,
                          totalSwimmingDistance,
                        )}
                      />
                      <CompactStat
                        label="Dénivelé"
                        value={
                          totalElevation > 0
                            ? `${formatNumber(totalElevation)} m`
                            : '—'
                        }
                      />
                      <CompactStat
                        label="Volume muscu"
                        value={
                          totalStrengthVolume > 0
                            ? `${formatNumber(totalStrengthVolume)} kg`
                            : '—'
                        }
                      />
                      <CompactStat
                        label="Calories brûlées"
                        value={
                          totalCalories > 0
                            ? `${formatNumber(totalCalories)} kcal`
                            : '—'
                        }
                      />
                      <CompactStat
                        label="Sports testés"
                        value={`${sportsTriedCount}`}
                      />
                      <CompactStat label="Records" value={`${recordCount} 🔥`} />
                      <CompactStat
                        label="Progressions"
                        value={`${progressCount} 📈`}
                      />
                      <CompactStat
                        label="Régressions"
                        value={`${regressCount} 📉`}
                      />
                    </div>
                  </Panel>

                  <Panel title="Répartition par sport">
                    {visibleCategoryStats.length > 0 ? (
                      <div className="space-y-4">
                        {sportMix.length > 0 && (
                          <div className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
                            <p className="mb-4 font-black text-slate-900">
                              Part du temps d’entraînement
                            </p>
                            <SportMixBar mix={sportMix} />
                          </div>
                        )}

                        {visibleCategoryStats.map((category) => {
                          const percent =
                            totalWorkouts > 0
                              ? Math.round((category.count / totalWorkouts) * 100)
                              : 0

                          return (
                            <CategoryProgressCard
                              key={category.id}
                              category={category}
                              percent={percent}
                            />
                          )
                        })}
                      </div>
                    ) : (
                      <EmptyText text="Aucune séance enregistrée pour le moment." />
                    )}
                  </Panel>
                </div>

                <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
                  <Panel title="Cette semaine" accent="azur">
                    <div className="space-y-3">
                      <InfoCard
                        title="Cette semaine"
                        value={formatDuration(weeklyDuration)}
                        description={`${weeklyWorkouts.length} séance${
                          weeklyWorkouts.length > 1 ? 's' : ''
                        } enregistrée${weeklyWorkouts.length > 1 ? 's' : ''}.`}
                      />

                      <InfoCard
                        title="Objectif semaine"
                        value={
                          weeklyGoal.targetMinutes > 0
                            ? `${weeklyGoalProgress}\u00a0%`
                            : 'Non défini'
                        }
                        description={
                          weeklyGoal.targetMinutes > 0
                            ? `${formatDuration(
                                weeklyDuration,
                              )} sur ${formatDuration(weeklyGoal.targetMinutes)}.`
                            : 'Définissez un objectif pour suivre votre régularité.'
                        }
                      />

                      <InfoCard
                        title="Dernière séance"
                        value={lastWorkout ? lastWorkout.title : 'Aucune'}
                        description={
                          lastWorkout
                            ? `${formatDate(lastWorkout.date)} · ${formatDuration(
                                lastWorkout.duration,
                              )}`
                            : 'Ajoutez une séance pour commencer votre suivi.'
                        }
                      />

                      <InfoCard
                        title="Sport dominant"
                        value={
                          favoriteCategory
                            ? `${favoriteCategory.emoji} ${favoriteCategory.label}`
                            : 'Aucun'
                        }
                        description={
                          favoriteCategory
                            ? `${favoriteCategory.count} séance${
                                favoriteCategory.count > 1 ? 's' : ''
                              } enregistrée${
                                favoriteCategory.count > 1 ? 's' : ''
                              }.`
                            : 'Aucune donnée pour le moment.'
                        }
                      />
                    </div>

                    <div className="mt-5 bg-white rounded-3xl shadow-sm p-5 md:p-6">
                      <p className="font-black text-slate-900">Conseil automatique</p>

                      <p className="mt-2 text-sm leading-6 text-slate-700">
                        {getAutomaticAdvice({
                          totalWorkouts,
                          progressCount,
                          regressCount,
                          plannedWorkoutsCount: plannedWorkouts.length,
                          weeklyGoalProgress,
                        })}
                      </p>
                    </div>
                  </Panel>
                </aside>
              </div>
            )}

            {tab === 'progression' && (
              <div className="mt-6 space-y-6">
                <Panel title="Progression dans le temps" accent="azur">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      <MetricTab
                        label="Minutes"
                        active={trendMetric === 'minutes'}
                        onClick={() => setTrendMetric('minutes')}
                      />
                      <MetricTab
                        label="Séances"
                        active={trendMetric === 'sessions'}
                        onClick={() => setTrendMetric('sessions')}
                      />
                      {hasDistanceData && (
                        <MetricTab
                          label="Distance"
                          active={trendMetric === 'distance'}
                          onClick={() => setTrendMetric('distance')}
                        />
                      )}
                      {hasStrengthData && (
                        <MetricTab
                          label="Volume muscu"
                          active={trendMetric === 'strength'}
                          onClick={() => setTrendMetric('strength')}
                        />
                      )}
                      {hasCaloriesData && (
                        <MetricTab
                          label="Calories"
                          active={trendMetric === 'calories'}
                          onClick={() => setTrendMetric('calories')}
                        />
                      )}
                    </div>

                    {periodComparisons.week.previous.minutes > 0 && (
                      <WeekDeltaBadge
                        deltaPercent={deltaPercent(periodComparisons.week.current.minutes, periodComparisons.week.previous.minutes)}
                      />
                    )}
                  </div>

                  {trendMetric === 'minutes' ? (
                    <WeeklyBarChart
                      data={buildTrendPoints(weeklyTrends, 'minutes')}
                      formatValue={(value) => formatCompactDuration(value)}
                      goal={
                        weeklyGoal.targetMinutes > 0
                          ? weeklyGoal.targetMinutes
                          : undefined
                      }
                      goalLabel="Objectif hebdo"
                      unit="duration"
                    />
                  ) : (
                    <TrendLineChart
                      data={buildTrendPoints(weeklyTrends, trendMetric)}
                      formatValue={(value) => formatMetricValue(trendMetric, value)}
                    />
                  )}

                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {getTrendCaption(trendMetric)} sur les 12 dernières semaines.
                    Survole une barre ou un point pour le détail.
                  </p>
                </Panel>

                {trackedExercises.length > 0 && (
                  <Panel title="Progression par exercice" accent="azur">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <select
                        value={activeExercise}
                        onChange={(event) =>
                          setSelectedExercise(event.target.value)
                        }
                        className="pop-field"
                      >
                        {trackedExercises.map((exercise) => (
                          <option key={exercise.name} value={exercise.name}>
                            {exercise.name} ({exercise.sessions})
                          </option>
                        ))}
                      </select>

                      <div className="flex flex-wrap gap-2">
                        <MetricTab
                          label="1RM estimé"
                          active={exerciseMetric === 'oneRepMax'}
                          onClick={() => setExerciseMetric('oneRepMax')}
                        />
                        <MetricTab
                          label="Charge max"
                          active={exerciseMetric === 'maxWeight'}
                          onClick={() => setExerciseMetric('maxWeight')}
                        />
                      </div>
                    </div>

                    {exerciseProgression.length >= 2 ? (
                      <TrendLineChart
                        data={exerciseProgression.map((point) => ({
                          label: point.shortLabel,
                          fullLabel: point.longLabel,
                          value:
                            exerciseMetric === 'oneRepMax'
                              ? point.estimatedOneRepMax
                              : point.maxWeight,
                        }))}
                        formatValue={(value) => `${formatNumber(value, 1)} kg`}
                      />
                    ) : (
                      <div className="bg-white text-sm text-slate-600 rounded-3xl shadow-sm p-5 md:p-6">
                        Enregistrez au moins deux séances avec cet exercice pour
                        afficher sa courbe de progression.
                      </div>
                    )}

                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      {exerciseMetric === 'oneRepMax'
                        ? 'Force maximale estimée (formule d’Epley)'
                        : 'Charge la plus lourde soulevée'}{' '}
                      au fil de vos séances.
                    </p>
                  </Panel>
                )}

                {muscleBalance.zones.length > 0 && (
                  <Panel title="Équilibre musculaire" accent="azur">
                    <MuscleBalancePanel balance={muscleBalance} />
                  </Panel>
                )}
              </div>
            )}

            {tab === 'rewards' && (
              <div className="mt-6 space-y-6">
                {recordsCount > 0 && (
                  <Panel title="Records personnels" accent="azur">
                    <div className="mb-4 flex items-center gap-3 rounded-3xl border border-azur-400/20 bg-azur-400/10 px-4 py-3">
                      <span className="text-2xl">🏆</span>
                      <p className="text-sm font-bold text-azur-800">
                        {recordsCount} record{recordsCount > 1 ? 's' : ''} détecté
                        {recordsCount > 1 ? 's' : ''} automatiquement à partir de vos
                        séances.
                      </p>
                    </div>

                    <div className="space-y-5">
                      {recordSections.map((section) => (
                        <RecordSectionCard key={section.id} section={section} />
                      ))}
                    </div>
                  </Panel>
                )}

                <Panel title="Badges" accent="azur">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {badges.map((badge) => (
                      <BadgeCard key={badge.title} badge={badge} />
                    ))}
                  </div>
                </Panel>

                <Panel title="Détail de l’XP" accent="azur">
                  <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                    <XpDetailCard
                      label="Séances"
                      value={sportProfileXp.details.workoutXp}
                      icon="🏃"
                    />

                    <XpDetailCard
                      label="Durée"
                      value={sportProfileXp.details.durationXp}
                      icon="⏱️"
                    />

                    <XpDetailCard
                      label="Records"
                      value={sportProfileXp.details.recordXp}
                      icon="🔥"
                    />

                    <XpDetailCard
                      label="Progression"
                      value={sportProfileXp.details.progressXp}
                      icon="📈"
                    />

                    <XpDetailCard
                      label="Défis"
                      value={sportProfileXp.details.challengeXp}
                      icon="🎯"
                    />

                    <XpDetailCard
                      label="Bonus du jour"
                      value={sportProfileXp.details.missionXp}
                      icon="✅"
                    />
                  </div>
                </Panel>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}

import { wholeTotal } from '../lib/dbValues'
import { useMemo } from 'react'
import HealthyRecipeSection from '../components/HealthyRecipeSection'
import BodyMeasurements from '../components/BodyMeasurements'
import { describeFormula, formatCalorieRange, getCalorieTarget, getTotalCalories } from '../services/caloriesService'
import type { BodyWeightEntry } from '../types/bodyWeight'
import type { ActivityLevel, CalorieFormula, FitnessGoal, HealthProfile } from '../types/health'
import type { Workout } from '../types/workout'
import {
  cardioCategories,
  getBmiLabel,
  goalLabels,
  activityLabels,
  formatNumber,
  getBodySuggestion,
  getGoalSuggestion,
  formatWeight,
} from '../components/body/bodyHelpers'
import { isDefaultProfile } from '../services/healthProfileStorage'
import {
  MiniStatCard,
  HeroMetric,
  EnergyCard,
  BodyPart,
  FloatingStat,
  InfoCard,
} from '../components/body/BodyCards'
import { WeightTrackingSection } from '../components/body/WeightTrackingSection'
import { NumberField } from '../components/body/NumberField'

type BodyPageProps = {
  workouts: Workout[]
  profile: HealthProfile
  onProfileChange: (profile: HealthProfile) => void
  weightEntries: BodyWeightEntry[]
  onAddWeightEntry: (entry: BodyWeightEntry) => void
  onDeleteWeightEntry: (entryId: string) => void
}

export default function BodyPage({
  workouts,
  profile,
  onProfileChange,
  weightEntries,
  onAddWeightEntry,
  onDeleteWeightEntry,
}: BodyPageProps) {
  const bmi = useMemo(() => {
    if (profile.height <= 0 || profile.weight <= 0) {
      return 0
    }

    const heightInMeters = profile.height / 100

    return Number(
      (profile.weight / (heightInMeters * heightInMeters)).toFixed(1),
    )
  }, [profile.height, profile.weight])

  const bodyStats = useMemo(() => {
    const strengthWorkouts = workouts.filter((workout) => {
      return workout.category === 'musculation'
    }).length

    const cardioWorkouts = workouts.filter((workout) => {
      return cardioCategories.includes(workout.category)
    }).length

    const mobilityWorkouts = workouts.filter((workout) => {
      return workout.category === 'yoga'
    }).length

    const totalDuration = workouts.reduce((total, workout) => {
      return total + workout.duration
    }, 0)

    const activePillars = [
      strengthWorkouts,
      cardioWorkouts,
      mobilityWorkouts,
    ].filter((value) => value > 0).length

    const balanceScore = Math.round((activePillars / 3) * 100)

    return {
      strengthWorkouts,
      cardioWorkouts,
      mobilityWorkouts,
      totalDuration,
      balanceScore,
      strengthLevel: Math.max(1, strengthWorkouts + 1),
      cardioLevel: Math.max(1, Math.floor(cardioWorkouts / 2) + 1),
      mobilityLevel: Math.max(1, mobilityWorkouts + 1),
    }
  }, [workouts])

  const bmiLabel = getBmiLabel(bmi)

  const energy = useMemo(() => {
    const target = getCalorieTarget(profile)
    const totalBurned = getTotalCalories(workouts, profile.weight)
    const averageBurned =
      workouts.length > 0 ? Math.round(totalBurned / workouts.length) : 0

    return { ...target, totalBurned, averageBurned }
  }, [profile, workouts])

  const updateProfileField = <Key extends keyof HealthProfile>(
    key: Key,
    value: HealthProfile[Key],
  ) => {
    onProfileChange({
      ...profile,
      [key]: value,
    })
  }

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <section className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">

        <header className="pop-hero">
          <div className="relative grid grid-cols-1 gap-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
            <div>
              <p className="pop-eyebrow">
                Mon corps
              </p>

              <h1 className="pop-title mt-6">
                Visualisez votre corps comme un personnage
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-700 sm:text-lg">
                Suivez vos informations physiques, vos zones travaillées et votre objectif principal. Les données restent indicatives et ne remplacent pas un avis médical.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <MiniStatCard
                  label="Objectif"
                  value={goalLabels[profile.goal]}
                />

                <MiniStatCard
                  label="Activité"
                  value={activityLabels[profile.activityLevel]}
                />

                <MiniStatCard
                  label="Équilibre"
                  value={`${bodyStats.balanceScore}\u00a0%`}
                />
              </div>
            </div>

            <div className="rounded-3xl border border-azur-400/20 bg-azur-400/10 p-6">
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-azur-700">
                Profil actuel
              </p>

              {isDefaultProfile(profile) ? (
                <p className="mt-3 text-sm font-bold leading-6 text-slate-900">
                  Ce sont des valeurs de départ. Remplissez «&nbsp;Votre profil de base&nbsp;» plus bas pour avoir vos chiffres.
                </p>
              ) : null}

              <div className="mt-4 grid grid-cols-2 gap-3">
                <HeroMetric label="Taille" value={`${profile.height} cm`} />
                <HeroMetric label="Poids" value={`${formatWeight(profile.weight)} kg`} />
                <HeroMetric label="IMC" value={bmi.toLocaleString('fr-FR')} />
                <HeroMetric
                  label="Dépense estimée"
                  value={formatCalorieRange(energy.maintenance)}
                />
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-700">
                Ces chiffres sont des repères pour suivre votre évolution. Un jour plus lourd n’a rien de grave.
              </p>
            </div>
          </div>
        </header>

        <section className="mt-8 bg-white rounded-3xl shadow-sm p-5 md:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="pop-eyebrow">
                Énergie
              </p>

              <h2 className="mt-2 text-slate-900 text-2xl">
                Vos calories, au clair
              </h2>
            </div>

            <div className="rounded-2xl border border-azur-200 bg-azur-50 px-4 py-3">
              <p className="text-sm text-azur-700">Stratégie</p>
              <p className="mt-1 text-2xl font-black text-slate-900">
                {energy.label}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <EnergyCard
              label="Maintien (TDEE)"
              value={formatCalorieRange(energy.maintenance)}
              description="Dépense quotidienne totale estimée."
              icon="⚖️"
            />

            <EnergyCard
              label="Cible conseillée"
              value={formatCalorieRange(energy.target)}
              description={
                energy.delta === 0
                  ? 'Autour du maintien pour votre objectif.'
                  : `${energy.delta > 0 ? '+' : ''}${formatNumber(
                      energy.delta,
                    )} kcal par jour par rapport au maintien.`
              }
              icon="🎯"
              accent
            />

            <EnergyCard
              label="Brûlé par le sport"
              value={
                energy.totalBurned > 0
                  ? `${formatNumber(energy.totalBurned)} kcal`
                  : '—'
              }
              description="Cumul estimé sur toutes vos séances."
              icon="🔥"
            />

            <EnergyCard
              label="Moyenne / séance"
              value={
                energy.averageBurned > 0
                  ? `${formatNumber(energy.averageBurned)} kcal`
                  : '—'
              }
              description="Dépense moyenne par entraînement."
              icon="📊"
            />
          </div>

          <p className="mt-5 text-sm leading-6 text-slate-600">
            {describeFormula(profile)} Les calories des séances
            sont calculées à partir de votre poids, de leur durée et de
            leur intensité (méthode MET). Ces chiffres restent indicatifs
            et ne remplacent pas un suivi nutritionnel personnalisé.
          </p>
        </section>

        <WeightTrackingSection
          entries={weightEntries}
          goalWeight={profile.goalWeight}
          onGoalWeightChange={(value) =>
            updateProfileField('goalWeight', value)
          }
          onAddEntry={onAddWeightEntry}
          onDeleteEntry={onDeleteWeightEntry}
        />

        <BodyMeasurements />

        <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="pop-eyebrow">
                  Avatar corporel
                </p>

                <h2 className="mt-2 text-slate-900 text-2xl">
                  Vos zones actives
                </h2>
              </div>

              <div className="rounded-2xl border border-azur-200 bg-azur-50 px-4 py-3">
                <p className="text-sm text-azur-700">
                  Score d’équilibre
                </p>

                <p className="mt-1 text-2xl font-black text-slate-900">
                  {bodyStats.balanceScore}&nbsp;%
                </p>
              </div>
            </div>

            <div className="mt-8 flex justify-center">
              <div className="relative flex h-[440px] w-[290px] items-center justify-center bg-azur-100 sm:w-[330px] rounded-2xl border border-slate-200">
                <div className="absolute inset-8 rounded-full border border-slate-900/10" />
                <div className="absolute inset-14 rounded-full border border-slate-900/10" />

                <BodyPart
                  className="absolute top-10 h-20 w-20 rounded-full"
                  active={workouts.length > 0}
                />

                <BodyPart
                  className="absolute top-32 h-36 w-28 rounded-3xl"
                  active={bodyStats.strengthWorkouts > 0}
                />

                <BodyPart
                  className="absolute left-[68px] top-36 h-32 w-9 rotate-12 rounded-full sm:left-[88px]"
                  active={bodyStats.strengthWorkouts > 0}
                />

                <BodyPart
                  className="absolute right-[68px] top-36 h-32 w-9 -rotate-12 rounded-full sm:right-[88px]"
                  active={bodyStats.strengthWorkouts > 0}
                />

                <BodyPart
                  className="absolute bottom-16 left-[104px] h-36 w-10 rounded-full sm:left-[124px]"
                  active={bodyStats.cardioWorkouts > 0}
                />

                <BodyPart
                  className="absolute bottom-16 right-[104px] h-36 w-10 rounded-full sm:right-[124px]"
                  active={bodyStats.cardioWorkouts > 0}
                />

                <FloatingStat
                  position="right-[-16px] top-20 sm:right-[-28px]"
                  label="Force"
                  value={`Niv. ${bodyStats.strengthLevel}`}
                  color="azur"
                />

                <FloatingStat
                  position="left-[-16px] bottom-28 sm:left-[-28px]"
                  label="Cardio"
                  value={`Niv. ${bodyStats.cardioLevel}`}
                  color="sky"
                />

                <FloatingStat
                  position="right-[-12px] bottom-12 sm:right-[-22px]"
                  label="Mobilité"
                  value={`Niv. ${bodyStats.mobilityLevel}`}
                  color="violet"
                />
              </div>
            </div>

            <p className="mt-8 text-center text-sm leading-6 text-slate-700">
              Les zones s’activent selon vos séances&nbsp;: musculation pour la force, cardio pour l’endurance, mobilité pour la récupération.
            </p>
          </section>

          <div className="space-y-6">
            <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
              <p className="pop-eyebrow">
                Mes informations
              </p>

              <h2 className="mt-2 text-slate-900 text-2xl">
                Votre profil de base
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <NumberField
                  label="Taille en cm"
                  value={profile.height}
                  min={1}
                  max={300}
                  whole
                  onChange={(value) => updateProfileField('height', value)}
                />

                <NumberField
                  label="Poids en kg"
                  value={profile.weight}
                  min={1}
                  max={500}
                  onChange={(value) => updateProfileField('weight', value)}
                />

                <NumberField
                  label="Âge"
                  value={profile.age}
                  min={1}
                  max={120}
                  whole
                  onChange={(value) => updateProfileField('age', value)}
                />

                <label className="block space-y-2">
                  <span className="text-sm font-bold text-slate-800">
                    Niveau d’activité
                  </span>

                  <select
                    value={profile.activityLevel}
                    onChange={(event) =>
                      updateProfileField(
                        'activityLevel',
                        event.target.value as ActivityLevel,
                      )
                    }
                    className="pop-field"
                  >
                    {Object.entries(activityLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-5 block space-y-2">
                <span className="text-sm font-bold text-slate-800">
                  Objectif principal
                </span>

                <select
                  value={profile.goal}
                  onChange={(event) =>
                    updateProfileField(
                      'goal',
                      event.target.value as FitnessGoal,
                    )
                  }
                  className="pop-field"
                >
                  {Object.entries(goalLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mt-5 block space-y-2">
                <span className="text-sm font-bold text-slate-800">
                  Formule utilisée pour l’estimation (facultatif)
                </span>

                <select
                  value={profile.calorieFormula ?? ''}
                  onChange={(event) =>
                    updateProfileField('calorieFormula', (event.target.value || null) as CalorieFormula | null)
                  }
                  aria-describedby="calorie-formula-help"
                  className="pop-field"
                >
                  <option value="">Je préfère ne pas répondre</option>
                  <option value="femme">Femme</option>
                  <option value="homme">Homme</option>
                </select>
              </label>

              <p id="calorie-formula-help" className="mt-2 text-sm leading-6 text-slate-600">
                Ce choix sert seulement à estimer votre dépense quotidienne en calories&nbsp;; sans réponse, le
                carnet affiche une fourchette entre les deux formules.
              </p>
            </section>

            <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-azur-700">
                Analyse corporelle
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoCard
                  title="IMC indicatif"
                  value={`${bmi.toLocaleString('fr-FR')} · ${bmiLabel}`}
                  description="Un repère général, à interpréter avec prudence."
                />

                <InfoCard
                  title="Activité totale"
                  value={`${wholeTotal(bodyStats.totalDuration)} min`}
                  description="Temps total enregistré dans vos séances."
                />

                <InfoCard
                  title="Force"
                  value={`${bodyStats.strengthWorkouts} séance${
                    bodyStats.strengthWorkouts > 1 ? 's' : ''
                  }`}
                  description="Principalement lié aux séances de musculation."
                />

                <InfoCard
                  title="Cardio"
                  value={`${bodyStats.cardioWorkouts} séance${
                    bodyStats.cardioWorkouts > 1 ? 's' : ''
                  }`}
                  description="Course, marche, vélo, natation, HIIT…"
                />
              </div>

              <div className="mt-6 rounded-3xl border border-azur-400/10 bg-azur-400/5 p-5">
                <p className="font-black text-slate-900">
                  Suggestion automatique
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {getBodySuggestion(
                    bodyStats.strengthWorkouts,
                    bodyStats.cardioWorkouts,
                    bodyStats.mobilityWorkouts,
                  )}
                </p>
              </div>

              <div className="mt-4 rounded-3xl border border-azur-400/10 bg-azur-400/5 p-5">
                <p className="font-black text-slate-900">
                  Objectif nutrition
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {getGoalSuggestion(profile.goal)}
                </p>
              </div>
            </section>
          </div>
        </section>

        <HealthyRecipeSection profile={profile} />
      </section>
    </main>
  )
}

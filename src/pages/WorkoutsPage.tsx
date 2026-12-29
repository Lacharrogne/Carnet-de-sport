import Mipop from '../components/Mipop'
import UnfinishedWorkoutCard from '../components/UnfinishedWorkoutCard'
import { formatDuration } from '../lib/sliderValues'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import WorkoutCard from '../components/WorkoutCard'
import Button from '../components/ui/Button'
import StatCard from '../components/ui/StatCard'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import {
  filterWorkouts,
  NO_FILTERS,
  readWorkoutFilters,
  rememberFilters,
  SORT_OPTIONS,
  writeWorkoutFilters,
  type SortOption,
  type WorkoutFilters,
} from '../lib/workoutFilter'
import type { Workout } from '../types/workout'

type WorkoutsPageProps = {
  workouts: Workout[]
  onAddWorkoutClick: () => void
  onOpenWorkout: (workoutId: string) => void
  onEditWorkout: (workoutId: string) => void
  onDeleteWorkout: (workoutId: string) => void | Promise<void>
  onDuplicateWorkout: (workout: Workout) => void
}

export default function WorkoutsPage({
  workouts,
  onAddWorkoutClick,
  onOpenWorkout,
  onEditWorkout,
  onDeleteWorkout,
  onDuplicateWorkout,
}: WorkoutsPageProps) {
  const [params, setParams] = useSearchParams()
  const filters = readWorkoutFilters(params)
  // Le champ garde sa propre valeur : l'adresse suit, sans gêner la frappe.
  const [searchTerm, setSearchTerm] = useState(filters.search)

  const changeFilters = (change: Partial<WorkoutFilters>) => {
    if (change.search !== undefined) setSearchTerm(change.search)
    const next = writeWorkoutFilters({ ...filters, search: searchTerm, ...change })
    rememberFilters(next)
    setParams(next, { replace: true })
  }

  const filteredWorkouts = useMemo(
    () => filterWorkouts(workouts, readWorkoutFilters(params)),
    [workouts, params],
  )

  // Les chiffres du haut suivent ce qui est affiché.
  const totalDuration = filteredWorkouts.reduce((total, workout) => total + workout.duration, 0)
  const recordCount = filteredWorkouts.filter((workout) => workout.trend === 'record').length
  const averageDuration =
    filteredWorkouts.length > 0 ? Math.round(totalDuration / filteredWorkouts.length) : 0

  const hasActiveFilters = writeWorkoutFilters({ ...filters, search: searchTerm }).size > 0
  const resetFilters = () => changeFilters(NO_FILTERS)

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <section className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">

        <UnfinishedWorkoutCard workouts={workouts} />
        <header className="pop-hero">
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="pop-eyebrow">
                Carnet de séances
              </p>

              <h1 className="pop-title mt-4">
                Tout votre historique sportif
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-700 sm:text-base">
                Retrouvez vos séances, filtrez par sport, triez votre historique et
                gardez une trace claire de votre progression.
              </p>
            </div>

            <Button size="lg" onClick={onAddWorkoutClick}>
              + Ajouter une séance
            </Button>
          </div>
        </header>

        {workouts.length > 0 && (
          <>
            <section className="mt-6 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
              <StatCard
                title="Séances affichées"
                icon="📘"
                variant="blue"
                value={String(filteredWorkouts.length)}
                description={`${workouts.length} au total`}
              />

              <StatCard
                title="Temps total"
                icon="⏱️"
                variant="emerald"
                value={formatDuration(totalDuration)}
                description="des séances affichées"
              />

              <StatCard
                title="Durée moyenne"
                icon="📊"
                variant="violet"
                value={formatDuration(averageDuration)}
                description="par séance"
              />

              <StatCard
                title="Records"
                icon="🔥"
                variant="amber"
                value={`${recordCount}`}
                description="séances marquantes"
              />
            </section>

            <section className="mt-6 bg-white rounded-3xl shadow-sm p-5 md:p-6">
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_220px_220px_auto]">
                <label className="block">
                  <span className="mb-2 block text-sm font-black text-slate-700">
                    Recherche
                  </span>

                  <input
                    value={searchTerm}
                    onChange={(event) => changeFilters({ search: event.target.value })}
                    type="search"
                    placeholder="Séance, exercice, note, mois…"
                    className="pop-field"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-black text-slate-700">
                    Sport
                  </span>

                  <select
                    value={filters.category}
                    onChange={(event) =>
                      changeFilters({ category: event.target.value as WorkoutFilters['category'] })
                    }
                    className="pop-field"
                  >
                    <option value="all">Tous les sports</option>

                    {SPORT_CATEGORIES.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.emoji} {category.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-black text-slate-700">
                    Tri
                  </span>

                  <select
                    value={filters.sort}
                    onChange={(event) => changeFilters({ sort: event.target.value as SortOption })}
                    className="pop-field"
                  >
                    {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={resetFilters}
                    disabled={!hasActiveFilters}
                    className="pop-btn pop-btn-secondary pop-btn-lg w-full"
                  >
                    Réinitialiser
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => changeFilters({ category: 'all' })}
                  className={[
                    'rounded-full border px-4 py-2 text-xs font-black transition',
                    filters.category === 'all'
                      ? 'border-azur-400 bg-azur-400 text-white'
                      : 'border-slate-900 bg-white text-slate-700 hover:bg-azur-50',
                  ].join(' ')}
                >
                  Tous
                </button>

                {SPORT_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => changeFilters({ category: category.id })}
                    className={[
                      'rounded-full border px-4 py-2 text-xs font-black transition',
                      filters.category === category.id
                        ? 'border-azur-400 bg-azur-400 text-white'
                        : 'border-slate-900 bg-white text-slate-700 hover:bg-azur-50',
                    ].join(' ')}
                  >
                    {category.emoji} {category.label}
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        <section className="mt-6">
          {filteredWorkouts.length > 0 ? (
            <>
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="pop-eyebrow">
                    Historique
                  </p>

                  <h2 className="mt-2 text-slate-900 text-2xl">
                    {filteredWorkouts.length} séance
                    {filteredWorkouts.length > 1 ? 's' : ''} trouvée
                    {filteredWorkouts.length > 1 ? 's' : ''}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                {filteredWorkouts.map((workout) => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    onOpen={onOpenWorkout}
                    onEdit={onEditWorkout}
                    onDelete={onDeleteWorkout}
                    onDuplicate={onDuplicateWorkout}
                  />
                ))}
              </div>
            </>
          ) : workouts.length === 0 ? (
            <EmptyState
              mipop={{ nom: 'turbo', pose: 'base' }}
              title="Votre première séance, même courte, commence ici"
              description="Ajoutez votre première séance pour commencer à suivre votre progression, vos records et votre temps d’entraînement."
              actionLabel="+ Ajouter ma première séance"
              onAction={onAddWorkoutClick}
            />
          ) : (
            <EmptyState
              icon="🔎"
              title="Aucun entraînement trouvé"
              description="Essayez de modifier votre recherche, votre sport ou votre tri pour retrouver vos séances."
              actionLabel="Réinitialiser les filtres"
              onAction={resetFilters}
              secondary
            />
          )}
        </section>
      </section>
    </main>
  )
}

function EmptyState({
  icon,
  mipop,
  title,
  description,
  actionLabel,
  onAction,
  secondary = false,
}: {
  icon?: string
  /** Mipop affiché à la place de l'emoji. */
  mipop?: { nom: string; pose: string }
  title: string
  description: string
  actionLabel: string
  onAction: () => void
  secondary?: boolean
}) {
  return (
    <div className="bg-white text-center rounded-3xl shadow-sm p-5 md:p-6">
      {mipop ? (
        <Mipop {...mipop} decoratif className="mx-auto h-36 w-auto sm:h-48" />
      ) : (
        <p className="text-5xl">{icon}</p>
      )}

      <h2 className="mt-4 text-slate-900 text-2xl">{title}</h2>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
        {description}
      </p>

      <Button
        variant={secondary ? 'secondary' : 'primary'}
        size="lg"
        onClick={onAction}
        className="mt-6"
      >
        {actionLabel}
      </Button>
    </div>
  )
}

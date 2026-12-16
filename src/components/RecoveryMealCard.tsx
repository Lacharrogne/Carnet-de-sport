import { ECOSYSTEM_LINKS } from '../config/ecosystemLinks'
import { getRecoveryWorkout, RECOVERY_RECIPES_PATH } from '../lib/recovery'
import type { Workout } from '../types/workout'

type RecoveryMealCardProps = {
  workouts: Workout[]
}

/**
 * Après une grosse séance : un lien direct vers les recettes les plus riches
 * en protéines du Carnet de recettes. Ne s'affiche que s'il y a de quoi.
 */
export default function RecoveryMealCard({ workouts }: RecoveryMealCardProps) {
  const recovery = getRecoveryWorkout(workouts)
  if (!recovery) return null

  const { workout, when } = recovery
  const recipes = ECOSYSTEM_LINKS.recipes

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-orange-300/25 bg-gradient-to-br from-orange-400/15 via-white/[0.04] to-azur-400/10 p-5 shadow-2xl shadow-orange-400/10 sm:p-6">
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-orange-400/15 blur-3xl" />

      <div className="relative">
        <p className="text-xs font-black uppercase tracking-[0.24em] text-orange-200">
          Récupération
        </p>

        <h2 className="mt-3 text-2xl font-black leading-tight text-white">
          {when === 'today' ? 'Belle séance aujourd’hui.' : 'Grosse séance hier.'}
        </h2>

        <p className="mt-3 text-sm leading-7 text-slate-300">
          « {workout.title} » : {workout.duration} min. Un repas riche en
          protéines aide tes muscles à récupérer. Le {recipes.name} t’en
          propose, triés pour toi.
        </p>

        <a
          href={`${recipes.url}${RECOVERY_RECIPES_PATH}`}
          target="_blank"
          rel="noopener"
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-300 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-orange-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          <span aria-hidden="true">{recipes.emoji}</span>
          <span>Trouver un dîner protéiné</span>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
            <path d="M7 5h8v8M15 5l-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </section>
  )
}

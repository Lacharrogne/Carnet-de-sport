import { formatExactDuration } from '../lib/sliderValues'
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
    <section className="relative overflow-hidden bg-orange-100 rounded-3xl shadow-sm p-5 md:p-6">
      <div className="relative">
        <p className="pop-eyebrow">
          Récupération
        </p>

        <h2 className="mt-3 text-slate-900 text-2xl">
          {when === 'today' ? 'Belle séance aujourd’hui' : 'Grosse séance hier'}
        </h2>

        <p className="mt-3 text-sm leading-7 text-slate-700">
          «&nbsp;{workout.title}&nbsp;»&nbsp;: {formatExactDuration(workout.duration)}. Un repas riche en
          protéines aide vos muscles à récupérer. Le {recipes.name} vous en
          propose, triés pour vous.
        </p>

        <a
          href={`${recipes.url}${RECOVERY_RECIPES_PATH}`}
          target="_blank"
          rel="noopener"
          className="pop-btn pop-btn-secondary mt-5 w-full"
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

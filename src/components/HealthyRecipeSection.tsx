import { ECOSYSTEM_LINKS } from '../config/ecosystemLinks'
import type { HealthProfile } from '../types/health'

type HealthyRecipeSectionProps = {
  profile: HealthProfile
}

const goalRecipeAdvice: Record<HealthProfile['goal'], string> = {
  'perte-de-poids':
    'Privilégiez les recettes rassasiantes, riches en protéines et avec des légumes pour tenir sans frustration.',
  'prise-de-muscle':
    'Cherchez des repas riches en protéines, avec des glucides utiles pour l’énergie et la récupération.',
  endurance:
    'Mise sur des recettes avec de bons glucides, une digestion simple et assez d’énergie pour tenir l’effort.',
  'bien-etre':
    'Choisissez des recettes simples, équilibrées et faciles à refaire dans la semaine.',
  performance:
    'Orientez-vous vers des repas complets\u00a0: protéines, glucides, bons lipides et bonne hydratation.',
}

const goalLabels: Record<HealthProfile['goal'], string> = {
  'perte-de-poids': 'Perte de poids',
  'prise-de-muscle': 'Prise de muscle',
  endurance: 'Endurance',
  'bien-etre': 'Bien-être',
  performance: 'Performance',
}

export default function HealthyRecipeSection({
  profile,
}: HealthyRecipeSectionProps) {
  const recipeApp = ECOSYSTEM_LINKS.recipes

  return (
    <section className="mt-8 overflow-hidden bg-orange-100 rounded-3xl shadow-sm p-5 md:p-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_0.75fr] lg:items-center">
        <div>
          <p className="pop-eyebrow">
            {recipeApp.emoji} Nutrition
          </p>

          <h2 className="mt-5 text-slate-900 text-2xl">
            Reliez votre sport à votre alimentation
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-700 sm:text-base">
            Votre objectif actuel est{' '}
            <span className="font-black text-orange-700">
              {goalLabels[profile.goal]}
            </span>
            . Utilisez {recipeApp.name} pour trouver des idées de repas plus
            cohérentes avec votre progression.
          </p>

          <div className="mt-5 p-5 rounded-2xl border border-slate-200 bg-white">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-azur-700">
              Conseil rapide
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-700">
              {goalRecipeAdvice[profile.goal]}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={recipeApp.url}
              target="_blank"
              rel="noreferrer"
              className="pop-btn pop-btn-secondary"
            >
              <span>{recipeApp.emoji}</span>
              <span>Ouvrir {recipeApp.name}</span>
            </a>

            <a
              href={`${recipeApp.url}/recipes?tri=proteines`}
              target="_blank"
              rel="noreferrer"
              className="pop-btn pop-btn-secondary"
            >
              Recettes riches en protéines
            </a>
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 bg-white">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-orange-700">
            Écosystème
          </p>

          <div className="mt-5 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border border-orange-300/25 bg-orange-400/10 text-3xl">
              {recipeApp.emoji}
            </div>

            <div>
              <h3 className="text-slate-900 text-xl">
                {recipeApp.name}
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                {recipeApp.description}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3">
            <EcosystemPoint
              icon="🥗"
              title="Manger plus équilibré"
              text="Utiliser les recettes pour mieux accompagner vos séances."
            />

            <EcosystemPoint
              icon="🧊"
              title="Mode frigo"
              text="Trouver quoi cuisiner avec ce que vous avez déjà."
            />

            <EcosystemPoint
              icon="📋"
              title="Liste de courses"
              text="Préparer vos repas sans perdre de temps."
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function EcosystemPoint({
  icon,
  title,
  text,
}: {
  icon: string
  title: string
  text: string
}) {
  return (
    <div className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <div className="flex gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-azur-50 text-xl">
          {icon}
        </div>

        <div>
          <p className="font-black text-slate-900">{title}</p>
          <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
        </div>
      </div>
    </div>
  )
}
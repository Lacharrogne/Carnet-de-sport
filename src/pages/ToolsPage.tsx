import { Link } from 'react-router-dom'


type ToolCard = {
  to: string
  label: string
  description: string
  icon: string
}

const TOOLS: ToolCard[] = [
  {
    to: '/seance-live',
    label: 'Démarrer une séance',
    description:
      'La séance prévue aujourd’hui et vos modèles, à lancer tout de suite.',
    icon: '🏋️',
  },
  {
    to: '/planning',
    label: 'Planning',
    description:
      'Préparez vos prochaines séances et anticipez votre semaine d’entraînement.',
    icon: '📅',
  },
  {
    to: '/templates',
    label: 'Modèles',
    description:
      'Vos séances types (PUSH, PULL, footing…), prêtes à démarrer ou à planifier.',
    icon: '📋',
  },
  {
    to: '/progress',
    label: 'Progression',
    description: 'Votre niveau, votre XP, vos records et vos badges au même endroit.',
    icon: '📊',
  },
  {
    to: '/body',
    label: 'Profil physique',
    description: 'Votre poids, vos mensurations et vos informations santé.',
    icon: '🧍',
  },
  {
    to: '/challenges',
    label: 'Défis',
    description: 'Des objectifs à compléter et des badges pour rester motivé.',
    icon: '🎯',
  },
  {
    to: '/profile',
    label: 'Mon profil',
    description: 'Votre photo, votre pseudo, votre identité sportive et l’export de vos données.',
    icon: '🙂',
  },
]

export default function ToolsPage() {
  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <section className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">

        {/* Hero */}
        <header className="pop-hero">
          <div className="relative max-w-2xl">
            <p className="pop-eyebrow">
              Outils du carnet
            </p>
            <h1 className="pop-title mt-4">
              Tous vos outils pour progresser
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-700 sm:text-base">
              Retrouvez ici tout ce qui vous aide à vous entraîner&nbsp;: préparer vos
              séances, suivre votre progression, votre corps et vos objectifs.
            </p>
          </div>
        </header>

        {/* Cartes */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {TOOLS.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="group flex flex-col rounded-3xl bg-white p-6 shadow-md transition hover:-translate-y-0.5 hover:bg-azur-50"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-900 bg-azur-50 text-2xl">
                {tool.icon}
              </span>

              <h2 className="mt-4 text-slate-900 text-2xl">
                {tool.label}
              </h2>

              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                {tool.description}
              </p>

              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-black text-azur-700">
                Ouvrir
                <span
                  aria-hidden="true"
                  className="transition group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}

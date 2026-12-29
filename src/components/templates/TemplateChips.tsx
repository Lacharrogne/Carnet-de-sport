import { Link } from 'react-router-dom'
import { SPORT_CATEGORIES } from '../../data/sportOptions'
import type { WorkoutTemplate } from '../../types/workoutTemplate'

type TemplateChipsProps = {
  templates: WorkoutTemplate[]
  appliedId: string | null
  onApply: (template: WorkoutTemplate) => void
  hint: string
}

/** « Partir d'un modèle » : commun à l'ajout d'une séance et au planning. */
export function TemplateChips({ templates, appliedId, onApply, hint }: TemplateChipsProps) {
  if (templates.length === 0) {
    return (
      <p className="rounded-2xl bg-azur-50 px-4 py-3 text-sm leading-6 text-slate-700">
        Astuce&nbsp;:{' '}
        <Link to="/templates" className="font-black text-azur-700 underline">
          créez des modèles
        </Link>{' '}
        (PUSH, footing…) pour ne pas retaper vos séances à chaque fois.
      </p>
    )
  }

  return (
    <div>
      <p className="text-sm font-bold text-slate-800">Partir d’un modèle</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {templates.map((template) => {
          const sport = SPORT_CATEGORIES.find((item) => item.id === template.category)
          const isApplied = appliedId === template.id
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onApply(template)}
              aria-pressed={isApplied}
              className={`max-w-full truncate rounded-full border-2 border-slate-900 px-4 py-2 text-sm font-black transition ${
                isApplied ? 'bg-azur-500 text-white' : 'bg-white text-slate-900 hover:bg-azur-50'
              }`}
            >
              {sport?.emoji ?? '🏅'} {template.name}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-500">{hint}</p>
    </div>
  )
}

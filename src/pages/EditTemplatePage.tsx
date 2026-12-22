import { useNavigate, useParams, Navigate } from 'react-router-dom'

import WorkoutForm from '../components/WorkoutForm'
import Button from '../components/ui/Button'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'

type EditTemplatePageProps = {
  templates: WorkoutTemplate[]
  workouts: Workout[]
  /** Résout `false` si l'enregistrement a échoué : on reste sur le formulaire. */
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
}

export default function EditTemplatePage({ templates, workouts, onUpdateTemplate }: EditTemplatePageProps) {
  const { templateId } = useParams()
  const navigate = useNavigate()
  const template = templates.find((item) => item.id === templateId)

  if (!template) return <Navigate to="/templates" replace />

  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Button variant="secondary" size="lg" onClick={() => navigate('/templates')} className="mb-6">
          ← Retour aux modèles
        </Button>

        <section className="rounded-[2rem] border border-slate-900 bg-white p-4 shadow-2xl sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">Modifier le modèle</p>
          <h1 className="mt-2 break-words text-2xl font-black text-slate-900 sm:text-3xl">{template.name}</h1>
          <p className="mb-6 mt-2 text-sm leading-6 text-slate-600">
            Tes séances déjà enregistrées et ton planning ne changent pas.
          </p>

          <WorkoutForm
            mode="template"
            initialValues={{ ...template.payload, title: template.name, category: template.category }}
            submitLabel="Enregistrer le modèle"
            workouts={workouts}
            onCancel={() => navigate('/templates')}
            onSubmit={(values) => {
              void onUpdateTemplate({
                ...template,
                name: values.title,
                category: values.category,
                payload: { ...values, date: '' },
              }).then((saved) => {
                if (saved) navigate('/templates')
              })
            }}
          />
        </section>
      </section>
    </main>
  )
}

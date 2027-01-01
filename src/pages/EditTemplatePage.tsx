import { useNavigate, useParams, Navigate } from 'react-router-dom'

import { useTitleName } from '../lib/pageTitle'
import WorkoutForm from '../components/WorkoutForm'
import Button from '../components/ui/Button'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'

type EditTemplatePageProps = {
  templates: WorkoutTemplate[]
  /** Modèles pas encore reçus du compte. */
  isPending: boolean
  workouts: Workout[]
  /** Résout `false` si l'enregistrement a échoué : on reste sur le formulaire. */
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
}

export default function EditTemplatePage({ templates, isPending, workouts, onUpdateTemplate }: EditTemplatePageProps) {
  const { templateId } = useParams()
  const navigate = useNavigate()
  const template = templates.find((item) => item.id === templateId)
  useTitleName(template?.name)

  if (!template && isPending) return <p className="px-4 py-16 text-center font-bold text-slate-700">Chargement du modèle…</p>
  if (!template) return <Navigate to="/templates" replace />

  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Button variant="secondary" size="lg" onClick={() => navigate('/templates')} className="mb-6">
          ← Retour aux modèles
        </Button>

        <section className="bg-white rounded-3xl shadow-md p-6 md:p-8">
          <p className="pop-eyebrow">Modifier le modèle</p>
          <h1 className="pop-title mt-2 break-words">{template.name}</h1>
          <p className="mb-6 mt-2 text-sm leading-6 text-slate-600">
            Vos séances déjà enregistrées et votre planning ne changent pas.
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

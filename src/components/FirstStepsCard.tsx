import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import ChloeBust from './playful/ChloeBust'
import {
  FIRST_STEPS_DISMISSED_KEY,
  buildQuickStarts,
  shouldShowFirstSteps,
  type FirstStep,
} from '../lib/firstSteps'

function readDismissed() {
  try {
    return localStorage.getItem(FIRST_STEPS_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

function todayKey() {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/**
 * « Tes premiers pas » : en haut de l'accueil tant qu'une étape reste à faire.
 * Trois séances express préremplies permettent de noter la première séance
 * en deux tapes (le formulaire s'ouvre déjà rempli, il suffit d'enregistrer).
 */
export default function FirstStepsCard({ steps, showQuickStarts }: { steps: FirstStep[]; showQuickStarts: boolean }) {
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState(readDismissed)

  if (!shouldShowFirstSteps(steps, dismissed)) return null

  const doneCount = steps.filter((step) => step.done).length

  function dismiss() {
    setDismissed(true)
    try {
      localStorage.setItem(FIRST_STEPS_DISMISSED_KEY, '1')
    } catch {
      // Stockage indisponible : la carte se cache seulement pour cette visite.
    }
  }

  return (
    <section
      aria-labelledby="first-steps-title"
      className="relative mt-6 rounded-[2rem] border border-slate-900 bg-white p-5 shadow-xl sm:p-7"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Masquer les premiers pas"
        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-lg font-black text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
      >
        ×
      </button>

      <div className="flex items-center gap-4 pr-10">
        <ChloeBust className="h-16 w-16 shrink-0" />
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-azur-700">
            Tes premiers pas · {doneCount}/{steps.length}
          </p>
          <h2 id="first-steps-title" className="mt-1 font-display text-2xl font-bold text-slate-900">
            On démarre ensemble ?
          </h2>
        </div>
      </div>

      <ol className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {steps.map((step) => {
          const content = (
            <>
              <span className="text-2xl" aria-hidden="true">
                {step.done ? '✅' : step.emoji}
              </span>
              <span className="mt-2 block font-black text-slate-900">
                {step.title}
                {step.done ? <span className="sr-only"> (fait)</span> : null}
              </span>
              <span className="mt-1 block text-sm leading-6 text-slate-600">{step.description}</span>
            </>
          )
          const className = `block h-full rounded-[1.5rem] border p-4 text-left transition ${
            step.done
              ? 'border-azur-200 bg-azur-50'
              : 'border-transparent bg-cream shadow-md hover:-translate-y-0.5'
          }`

          return (
            <li key={step.id}>
              {step.to.startsWith('#') ? (
                <button
                  type="button"
                  className={`w-full ${className}`}
                  onClick={() => document.getElementById(step.to.slice(1))?.scrollIntoView({ behavior: 'smooth' })}
                >
                  {content}
                </button>
              ) : (
                <Link to={step.to} className={className}>
                  {content}
                </Link>
              )}
            </li>
          )
        })}
      </ol>

      {showQuickStarts ? (
        <div className="mt-5">
          <p className="text-sm font-bold text-slate-700">Ou note une séance express, déjà remplie :</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {buildQuickStarts(todayKey()).map((start) => (
              <button
                key={start.id}
                type="button"
                onClick={() => navigate('/workouts/new', { state: { initialValues: start.values } })}
                className="rounded-full border border-slate-900 bg-azur-500 px-4 py-2 text-sm font-black text-white transition hover:bg-azur-600"
              >
                <span aria-hidden="true">{start.emoji}</span> {start.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { supabase } from '../services/supabaseClient'
import {
  buildFeedbackRow,
  FEEDBACK_MESSAGE_MAX,
  type FeedbackKind,
} from '../lib/feedbackRules'

/**
 * Page « Avis » : un bug, une idée, un coup de cœur. Les avis arrivent dans
 * la table partagée `feedback` (migration 0021, dépôt vitrine-carnet) et se
 * lisent dans la console d'administration de la vitrine.
 */

const APP = 'sport' as const
const DRAFT_KEY = 'sport-feedback-draft'
const DRAFT_TTL_MS = 12 * 60 * 60 * 1000

const KINDS: { value: FeedbackKind; emoji: string; label: string; placeholder: string }[] = [
  { value: 'bug', emoji: '🐞', label: 'Un problème', placeholder: 'Que s’est-il passé ? Sur quelle page, et qu’attendais-tu ?' },
  { value: 'idea', emoji: '💡', label: 'Une idée', placeholder: 'Qu’est-ce qui t’aiderait à mieux t’entraîner ?' },
  { value: 'praise', emoji: '❤️', label: 'J’aime bien', placeholder: 'Qu’est-ce qui te plaît le plus ?' },
  { value: 'other', emoji: '💬', label: 'Autre chose', placeholder: 'Dis-nous tout.' },
]

const ERRORS = {
  'empty-message': 'Écris quelques mots avant d’envoyer.',
  'message-too-long': `Le message dépasse ${FEEDBACK_MESSAGE_MAX} caractères.`,
  'invalid-email': 'Cette adresse e-mail ne semble pas valide.',
} as const

function loadDraft(): string {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return ''
    const draft = JSON.parse(raw) as { message?: string; savedAt?: number }
    if (!draft.savedAt || Date.now() - draft.savedAt > DRAFT_TTL_MS) return ''
    return typeof draft.message === 'string' ? draft.message : ''
  } catch {
    return ''
  }
}

function saveDraft(message: string) {
  try {
    if (message.trim()) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ message, savedAt: Date.now() }))
    } else {
      localStorage.removeItem(DRAFT_KEY)
    }
  } catch {
    /* stockage indisponible (navigation privée) : tant pis pour le brouillon */
  }
}

export default function FeedbackPage({
  userId,
  userEmail,
}: {
  userId: string | null
  userEmail: string | null
}) {
  const location = useLocation()
  const fromPath = (location.state as { from?: string } | null)?.from ?? null

  const [kind, setKind] = useState<FeedbackKind>('idea')
  const [rating, setRating] = useState<number | null>(null)
  const [message, setMessage] = useState(loadDraft)
  const [wantsReply, setWantsReply] = useState(false)
  const [email, setEmail] = useState(userEmail ?? '')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Votre avis — Carnet de sport'
  }, [])

  useEffect(() => {
    saveDraft(message)
  }, [message])

  const currentKind = KINDS.find((item) => item.value === kind) ?? KINDS[1]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return

    const result = buildFeedbackRow(
      { kind, rating, message, contactEmail: wantsReply ? email : '' },
      { app: APP, userId, path: fromPath },
    )
    if (!result.ok) {
      setError(ERRORS[result.error])
      return
    }

    setStatus('sending')
    setError('')
    const { error: insertError } = await supabase.from('feedback').insert(result.row)

    if (insertError) {
      console.error(insertError)
      setStatus('idle')
      setError('L’envoi n’a pas abouti. Ton message est conservé : réessaie dans un instant.')
      return
    }

    saveDraft('')
    setMessage('')
    setRating(null)
    setStatus('sent')
  }

  if (status === 'sent') {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6 text-slate-50 sm:px-6 sm:py-10">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 sm:p-10 text-center">
          <p className="text-5xl" aria-hidden="true">💌</p>
          <h1 className="text-3xl font-black leading-tight text-white sm:text-4xl mt-4">Merci !</h1>
          <p className="text-base leading-7 text-slate-300 mx-auto mt-3 max-w-md">Ton avis est bien arrivé. Chaque message est lu, et c’est comme ça que le carnet progresse.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={() => setStatus('idle')} className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-7 py-3.5 font-black text-slate-100 transition hover:bg-white/10">
              Envoyer un autre avis
            </button>
            <Link to={fromPath ?? '/'} className="inline-flex items-center justify-center rounded-full bg-azur-400 px-7 py-3.5 font-black text-slate-950 transition hover:bg-azur-300 disabled:opacity-60">
              Retour au tableau de bord
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 text-slate-50 sm:px-6 sm:py-10">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 sm:p-10">
        <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-300">Ton avis</p>
        <h1 className="text-3xl font-black leading-tight text-white sm:text-4xl mt-3">Aide-nous à améliorer ton Carnet de sport</h1>
        <p className="text-base leading-7 text-slate-300 mt-3 max-w-2xl">Un bug, une idée, un coup de cœur ? Chaque message est lu par la personne qui fabrique Les Carnets. Deux minutes suffisent.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-7" noValidate>
          <fieldset>
            <legend className="text-sm font-black text-slate-100">De quoi veux-tu nous parler ?</legend>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {KINDS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setKind(item.value)}
                  aria-pressed={kind === item.value}
                  className={kind === item.value ? 'flex flex-col items-center gap-1 rounded-2xl bg-azur-400 px-3 py-4 text-sm font-black text-slate-950 ring-2 ring-azur-300' : 'flex flex-col items-center gap-1 rounded-2xl bg-white/5 px-3 py-4 text-sm font-bold text-slate-200 ring-1 ring-white/10 transition hover:ring-azur-400/50'}
                >
                  <span className="text-2xl" aria-hidden="true">{item.emoji}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-black text-slate-100">
              Ta note pour ce carnet <span className="text-sm font-semibold text-slate-400">(facultatif)</span>
            </legend>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(rating === value ? null : value)}
                  aria-label={`${value} sur 5`}
                  aria-pressed={rating !== null && value <= rating}
                  className={`h-11 w-11 rounded-full text-3xl leading-none transition ${
                    rating !== null && value <= rating ? 'text-amber-300' : 'text-slate-600 hover:text-amber-200'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="text-sm font-black text-slate-100">Ton message</span>
            <textarea
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                setError('')
              }}
              rows={6}
              maxLength={FEEDBACK_MESSAGE_MAX}
              placeholder={currentKind.placeholder}
              className="w-full rounded-2xl bg-slate-950/50 px-4 py-3.5 font-semibold text-slate-50 ring-1 ring-white/10 outline-none transition placeholder:text-slate-500 focus:ring-2 focus:ring-azur-400/60 mt-2 resize-y"
            />
            <span className="text-sm font-semibold text-slate-400 mt-1 block text-right">
              {message.length} / {FEEDBACK_MESSAGE_MAX}
            </span>
          </label>

          <div>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={wantsReply}
                onChange={(event) => setWantsReply(event.target.checked)}
                className="mt-1 h-5 w-5 accent-sky-400"
              />
              <span className="text-base leading-7 text-slate-300">Je souhaite une réponse par e-mail</span>
            </label>
            {wantsReply && (
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setError('')
                }}
                autoComplete="email"
                aria-label="Adresse e-mail pour la réponse"
                placeholder="prenom@exemple.fr"
                className="w-full rounded-2xl bg-slate-950/50 px-4 py-3.5 font-semibold text-slate-50 ring-1 ring-white/10 outline-none transition placeholder:text-slate-500 focus:ring-2 focus:ring-azur-400/60 mt-3"
              />
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200">
              {error}
            </p>
          )}

          <button type="submit" disabled={status === 'sending'} className="inline-flex items-center justify-center rounded-full bg-azur-400 px-7 py-3.5 font-black text-slate-950 transition hover:bg-azur-300 disabled:opacity-60 w-full sm:w-auto">
            {status === 'sending' ? 'Envoi…' : 'Envoyer mon avis'}
          </button>
        </form>
      </div>
    </main>
  )
}

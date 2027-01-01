import { useTitleName } from '../lib/pageTitle'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'

import { TermsCheckbox } from '../components/ui/TermsCheckbox'
import { VITRINE_URL } from '../config/ecosystemLinks'
import { authErrorMessage } from '../lib/authErrors'
import { readReturnPath } from '../lib/returnPath'
import { TERMS_NEEDED } from '../lib/terms'
import { signIn, signUp } from '../services/authService'

type AuthPageProps = {
  user?: User | null
  onBack?: () => void
  onAuthSuccess?: (user: User | null) => void
  onUserUpdate?: (user: User) => void
}

type AuthMode = 'sign-in' | 'sign-up'

/** `/auth?inscription` : tout bouton qui invite à créer un compte, ici ou sur lescarnets.app. */
function wantsSignUp() {
  return new URLSearchParams(window.location.search).has('inscription')
}

export default function AuthPage({
  user,
  onBack,
  onAuthSuccess,
  onUserUpdate,
}: AuthPageProps) {
  const navigate = useNavigate()
  const [returnPath] = useState(() => readReturnPath(window.location.search))

  const [mode, setMode] = useState<AuthMode>(() => (wantsSignUp() ? 'sign-up' : 'sign-in'))
  // Venu pour s'inscrire : sur téléphone, le formulaire passe avant la présentation.
  // Fixé à l'ouverture, pour que rien ne bouge en changeant d'onglet.
  const [isFormFirst] = useState(mode === 'sign-up')
  const [displayName, setDisplayName] = useState('')
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const isSignIn = mode === 'sign-in'
  useTitleName(isSignIn ? null : 'Créer un compte')

  const handleBack = () => {
    if (onBack) {
      onBack()
      return
    }

    navigate('/')
  }

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode)
    setHasAcceptedTerms(false)
    setMessage('')
    setErrorMessage('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const cleanedDisplayName = displayName.trim()
    const cleanedEmail = email.trim()
    const cleanedPassword = password.trim()

    setMessage('')
    setErrorMessage('')

    if (!isSignIn && !cleanedDisplayName) {
      setErrorMessage('Ajoutez un pseudo pour créer votre compte.')
      return
    }

    if (!cleanedEmail) {
      setErrorMessage('Ajoutez une adresse email.')
      return
    }

    if (cleanedPassword.length < 6) {
      setErrorMessage('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }

    if (!isSignIn && !hasAcceptedTerms) {
      setErrorMessage(TERMS_NEEDED)
      return
    }

    setIsLoading(true)

    try {
      if (isSignIn) {
        const data = await signIn(cleanedEmail, cleanedPassword)

        if (data.user) {
          onUserUpdate?.(data.user)
        }

        onAuthSuccess?.(data.user ?? null)
        navigate(returnPath, { replace: true })
        return
      }

      const data = await signUp(
        cleanedEmail,
        cleanedPassword,
        cleanedDisplayName,
      )

      if (data.user) {
        onUserUpdate?.(data.user)
      }

      onAuthSuccess?.(data.user ?? null)

      if (data.session) {
        navigate(returnPath, { replace: true })
        return
      }

      setMessage(
        'Compte créé\u00a0! Touchez le bouton de l’e-mail qu’on vient de vous envoyer. Il n’est pas là\u00a0? Regardez dans les indésirables.',
      )
    } catch (error) {
      console.error('Erreur authentification :', error)

      const readableMessage =
        error instanceof Error
          ? authErrorMessage(error.message)
          : 'Une erreur est survenue pendant la connexion.'

      setErrorMessage(readableMessage)
    } finally {
      setIsLoading(false)
    }
  }

  // Déjà connecté : ici, ou dans un autre onglet après l'e-mail de confirmation.
  if (user && !isLoading) return <Navigate to={returnPath} replace />

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <section className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleBack}
          className="pop-btn pop-btn-secondary mb-6"
        >
          ← Retour à l’accueil
        </button>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
          <section className="pop-hero">
            <div className="relative flex h-full flex-col justify-between gap-10">
              <div>
                <p className="pop-eyebrow">
                  Carnet de sport
                </p>

                <h1 className="pop-title mt-6">
                  {isSignIn ? 'Retrouvez votre suivi sportif partout' : 'Commencez votre carnet de sport'}
                </h1>

                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-700 sm:text-base">
                  {isSignIn
                    ? 'Connectez-vous pour sauvegarder vos séances, votre planning, votre progression, votre profil physique et vos défis.'
                    : 'Créez votre compte pour noter vos séances, prévoir votre semaine et suivre vos progrès. Vous essayez tout pendant 14 jours, sans carte bancaire.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <InfoLine icon="🏃" text="Vos séances restent enregistrées." />
                <InfoLine icon="📅" text="Votre planning vous suit partout." />
                <InfoLine
                  icon="🎯"
                  text="Vos objectifs et défis sont conservés."
                />
              </div>
            </div>
          </section>

          <section className={`bg-white rounded-3xl shadow-sm p-5 md:p-6 ${isFormFirst ? 'order-first lg:order-none' : ''}`}>
            <div className="mb-6 inline-flex rounded-full border border-slate-900 bg-white p-1.5">
              <button
                type="button"
                onClick={() => handleModeChange('sign-in')}
                className={[
                  'rounded-full px-5 py-3 text-sm font-black transition',
                  isSignIn
                    ? 'bg-azur-400 text-white'
                    : 'text-slate-700 hover:bg-azur-50 hover:text-slate-900',
                ].join(' ')}
              >
                Connexion
              </button>

              <button
                type="button"
                onClick={() => handleModeChange('sign-up')}
                className={[
                  'rounded-full px-5 py-3 text-sm font-black transition',
                  !isSignIn
                    ? 'bg-azur-400 text-white'
                    : 'text-slate-700 hover:bg-azur-50 hover:text-slate-900',
                ].join(' ')}
              >
                Inscription
              </button>
            </div>

            <div>
              <p className="pop-eyebrow">
                {isSignIn ? 'Bon retour' : 'Nouveau compte'}
              </p>

              <h2 className="mt-3 text-slate-900 text-2xl">
                {isSignIn ? 'Se connecter' : 'Créer votre compte'}
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {isSignIn
                  ? 'Entrez vos identifiants pour retrouver votre carnet.'
                  : 'Choisissez un pseudo et créez votre compte pour commencer à synchroniser vos données.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-5">
              {!isSignIn ? (
                <label className="block space-y-2">
                  <span className="text-sm font-black text-slate-800">
                    Pseudo
                  </span>

                  <input
                    type="text"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder="Ex&nbsp;: Julie, Sportif du dimanche..."
                    autoComplete="nickname"
                    className="pop-field"
                  />
                </label>
              ) : null}

              <label className="block space-y-2">
                <span className="text-sm font-black text-slate-800">
                  Adresse email
                </span>

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="exemple@mail.com"
                  autoComplete="email"
                  className="pop-field"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-black text-slate-800">
                  Mot de passe
                </span>

                <div className="pop-field flex overflow-hidden p-0 focus-within:bg-azur-50">
                  <input
                    type={isPasswordVisible ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Minimum 6 caractères"
                    autoComplete={
                      isSignIn ? 'current-password' : 'new-password'
                    }
                    className="min-w-0 flex-1 bg-transparent px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setIsPasswordVisible((currentValue) => !currentValue)
                    }
                    className="px-4 text-sm font-black text-slate-600 transition hover:text-slate-900"
                  >
                    {isPasswordVisible ? 'Masquer' : 'Voir'}
                  </button>
                </div>
              </label>

              {isSignIn && (
                <a
                  href={`${VITRINE_URL}/#mot-de-passe`}
                  className="w-fit py-1 text-sm font-black text-azur-600 underline"
                >
                  Mot de passe oublié&nbsp;?
                </a>
              )}

              {!isSignIn && (
                <TermsCheckbox checked={hasAcceptedTerms} onChange={setHasAcceptedTerms} />
              )}

              {errorMessage ? (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm font-bold text-red-700">
                  {errorMessage}
                </div>
              ) : null}

              {message ? (
                <div className="rounded-2xl border border-azur-400/20 bg-azur-400/10 px-4 py-3 text-sm font-bold text-azur-700">
                  {message}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isLoading || (!isSignIn && !hasAcceptedTerms)}
                className="pop-btn pop-btn-primary pop-btn-lg mt-2"
              >
                {isLoading
                  ? isSignIn
                    ? 'Connexion...'
                    : 'Création...'
                  : isSignIn
                    ? 'Se connecter'
                    : 'Créer mon compte'}
              </button>
            </form>

            <div className="mt-6 p-4 rounded-2xl border border-slate-200 bg-slate-50">
              <p className="text-sm font-bold leading-6 text-slate-600">
                {isSignIn ? (
                  <>
                    Pas encore de compte&nbsp;?{' '}
                    <button
                      type="button"
                      onClick={() => handleModeChange('sign-up')}
                      className="font-black text-azur-700 hover:text-azur-700"
                    >
                      Créer un compte
                    </button>
                  </>
                ) : (
                  <>
                    Vous avez déjà un compte&nbsp;?{' '}
                    <button
                      type="button"
                      onClick={() => handleModeChange('sign-in')}
                      className="font-black text-azur-700 hover:text-azur-700"
                    >
                      Se connecter
                    </button>
                  </>
                )}
              </p>
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}

function InfoLine({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-2xl">
        {icon}
      </span>

      <p className="text-sm font-bold text-slate-700">{text}</p>
    </div>
  )
}
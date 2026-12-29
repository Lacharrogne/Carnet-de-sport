import {
  getUserAvatarUrl,
  getUserDisplayName,
  getUserMetadata,
} from '../lib/userDisplay'
import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'

import { eraseUserAvatar, isAvatarTooBig, updateUserProfile, uploadUserAvatar } from '../services/authService'
import Button from '../components/ui/Button'
import { FieldBlock, RequiredMark } from '../components/ui/FieldHint'
import { goToField, invalidProps } from '../lib/fieldErrors'
import { useDialogs } from '../context/dialogContext'
import {
  exportBodyWeightToCsv,
  exportWorkoutsToCsv,
} from '../services/exportService'
import type { Workout } from '../types/workout'
import type { BodyWeightEntry } from '../types/bodyWeight'
import PlayfulToggle from '../components/playful/PlayfulToggle'
import PushCard from '../components/playful/PushCard'
import { supabase } from '../services/supabaseClient'
import RemindersToggle from '../components/playful/RemindersToggle'
import CursorSelector from '../components/settings/CursorSelector'

type ProfilePageProps = {
  user: User | null
  onUserUpdate: (user: User) => void
  workouts?: Workout[]
  bodyWeightEntries?: BodyWeightEntry[]
}

export default function ProfilePage({
  user,
  onUserUpdate,
  workouts = [],
  bodyWeightEntries = [],
}: ProfilePageProps) {
  if (!user) {
    return (
      <main className="min-h-screen px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-3xl bg-white text-center rounded-3xl shadow-md p-6 md:p-8">
          <p className="text-5xl">🔒</p>

          <h1 className="pop-title mt-4">
            Connectez-vous pour modifier votre profil
          </h1>

          <p className="mt-3 text-slate-600">
            Votre pseudo et votre photo seront utilisés dans la navigation.
          </p>

          <Link
            to="/auth"
            className="pop-btn pop-btn-primary mt-6"
          >
            Se connecter
          </Link>
        </section>
      </main>
    )
  }

  return (
    <ProfileForm
      key={user.id}
      user={user}
      onUserUpdate={onUserUpdate}
      workouts={workouts}
      bodyWeightEntries={bodyWeightEntries}
    />
  )
}

function ProfileForm({
  user,
  onUserUpdate,
  workouts,
  bodyWeightEntries,
}: {
  user: User
  onUserUpdate: (user: User) => void
  workouts: Workout[]
  bodyWeightEntries: BodyWeightEntry[]
}) {
  const initialDisplayName = getUserDisplayName(user)
  const initialAvatarUrl = getUserAvatarUrl(user)
  const initialAvatarPath = getUserAvatarPath(user)

  const { alert: showAlert } = useDialogs()
  const [displayName, setDisplayName] = useState(initialDisplayName)
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl)
  const [avatarPath, setAvatarPath] = useState(initialAvatarPath)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState(initialAvatarUrl)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [avatarHasError, setAvatarHasError] = useState(false)
  const formId = useId()
  const nameId = `${formId}-name`
  const photoId = `${formId}-photo`
  const nameRef = useRef<HTMLInputElement>(null)
  const [showNameError, setShowNameError] = useState(false)
  const nameError = showNameError && !displayName.trim() ? 'Ajoutez un pseudo pour votre profil.' : undefined
  const [photoError, setPhotoError] = useState<string>()

  const displayInitials = getInitials(displayName || user.email || 'Sportif')

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const problem = !file.type.startsWith('image/')
      ? 'Ce fichier n’est pas une image. Choisissez un JPG, un PNG ou un WebP.'
      : isAvatarTooBig(file)
        ? 'Cette image dépasse 3 Mo. Choisissez-en une plus légère.'
        : undefined
    setPhotoError(problem)
    if (problem) {
      // Sans cela, rechoisir le même fichier ne déclencherait rien.
      event.target.value = ''
      return
    }

    setAvatarFile(file)
    setAvatarHasError(false)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleRemoveAvatar = () => {
    setPhotoError(undefined)
    setAvatarFile(null)
    setAvatarUrl('')
    setAvatarPath('')
    setPreviewUrl('')
    setAvatarHasError(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const cleanedDisplayName = displayName.trim()

    if (!cleanedDisplayName) {
      setSuccessMessage('')
      flushSync(() => setShowNameError(true))
      goToField(nameId, () => nameRef.current?.focus({ preventScroll: true }))
      return
    }

    setIsSaving(true)
    setSuccessMessage('')

    try {
      let nextAvatarUrl = avatarUrl
      let nextAvatarPath = avatarPath

      if (avatarFile) {
        const uploadedAvatar = await uploadUserAvatar(user.id, avatarFile)

        nextAvatarUrl = uploadedAvatar.avatarUrl
        nextAvatarPath = uploadedAvatar.avatarPath
      }

      const updatedUser = await updateUserProfile({
        displayName: cleanedDisplayName,
        avatarUrl: nextAvatarUrl,
        avatarPath: nextAvatarPath,
      })

      const previousPath = user.user_metadata.avatar_path
      if (previousPath && previousPath !== nextAvatarPath) void eraseUserAvatar(previousPath)

      setAvatarUrl(nextAvatarUrl)
      setAvatarPath(nextAvatarPath)
      setPreviewUrl(nextAvatarUrl)
      setAvatarFile(null)
      setAvatarHasError(false)
      setSuccessMessage('Profil mis à jour avec succès.')

      onUserUpdate(updatedUser)
    } catch (error) {
      console.error('Erreur modification profil :', error)

      const message =
        error instanceof Error
          ? error.message
          : "Le profil n'a pas pu être sauvegardé."

      void showAlert({ message })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8">

        <header className="pop-hero">
          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-[1fr_300px] md:items-center">
            <div>
              <p className="pop-eyebrow">
                Profil sportif
              </p>

              <h1 className="pop-title mt-4">
                Personnalisez votre carnet
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-700 sm:text-base">
                Ajoutez un pseudo et une photo pour donner une vraie identité à
                votre espace sportif.
              </p>
            </div>

            <div className="p-5 text-center rounded-2xl border border-slate-200 bg-white">
              {previewUrl && !avatarHasError ? (
                <img
                  src={previewUrl}
                  alt={displayName}
                  onError={() => setAvatarHasError(true)}
                  className="mx-auto h-32 w-32 rounded-full border border-azur-400/20 object-cover shadow-2xl"
                />
              ) : (
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border border-azur-400/20 bg-azur-400/15 text-5xl font-black text-azur-700">
                  {displayInitials}
                </div>
              )}

              <p className="mt-4 truncate text-2xl font-black text-slate-900">
                {displayName || 'Sportif'}
              </p>

              <p className="mt-1 truncate text-sm font-bold text-slate-600">
                {user.email}
              </p>
            </div>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="mt-6 bg-white rounded-3xl shadow-sm p-5 md:p-6"
        >
          <div className="grid grid-cols-1 gap-6">
            <FieldBlock id={nameId} error={nameError}>
            <label className="block space-y-2">
              <span className="text-sm font-black text-slate-800">
                Pseudo
                <RequiredMark />
              </span>

              <input
                ref={nameRef}
                aria-required
                {...invalidProps(nameId, nameError)}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Ex : Julie, Sportif du dimanche..."
                className={`pop-field ${nameError ? 'border-red-700' : ''}`}
              />
            </label>
            </FieldBlock>

            <FieldBlock id={photoId} error={photoError} className="p-5 rounded-2xl border border-slate-200 bg-slate-50">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black text-slate-800">
                    Photo de profil
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Formats conseillés&nbsp;: JPG, PNG ou WebP. Maximum 3 Mo.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <label className="relative inline-flex cursor-pointer outline-offset-4 outline-slate-900 has-focus-visible:outline-3 items-center justify-center rounded-full bg-azur-400 px-6 py-3 text-sm font-black text-white transition hover:bg-azur-400">
                    Choisir une image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleAvatarChange}
                      {...invalidProps(photoId, photoError)}
                      className="sr-only"
                    />
                  </label>

                  {(previewUrl || avatarFile) && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="pop-btn pop-btn-danger"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </div>

              {avatarFile ? (
                <div className="mt-4 rounded-2xl border border-azur-400/20 bg-azur-400/10 px-4 py-3 text-sm font-bold text-azur-700">
                  Image sélectionnée&nbsp;: {avatarFile.name}
                </div>
              ) : null}
            </FieldBlock>

            {successMessage ? (
              <div className="rounded-2xl border border-azur-400/20 bg-azur-400/10 px-4 py-3 text-sm font-bold text-azur-700">
                {successMessage}
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" size="lg" disabled={isSaving}>
                {isSaving ? 'Sauvegarde...' : 'Enregistrer le profil'}
              </Button>

              <Button variant="secondary" size="lg" to="/challenges">
                Voir mes défis
              </Button>
            </div>
          </div>
        </form>

        <div className="mt-6 bg-white rounded-3xl shadow-sm p-5 md:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-azur-400/10 text-xl">
              📥
            </span>
            <div>
              <h2 className="text-xl text-slate-900">Mes données</h2>
              <p className="text-sm text-slate-600">
                Exportez vos séances et votre poids au format CSV (Excel,
                LibreOffice).
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => exportWorkoutsToCsv(workouts)}
              disabled={workouts.length === 0}
              className="flex-1"
            >
              ⬇️ Séances ({workouts.length})
            </Button>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => exportBodyWeightToCsv(bodyWeightEntries)}
              disabled={bodyWeightEntries.length === 0}
              className="flex-1"
            >
              ⬇️ Poids ({bodyWeightEntries.length})
            </Button>
          </div>
        </div>

        <div className="mt-6">
          <CursorSelector />
          <div className="mt-6 space-y-6">
            <PlayfulToggle />
            <RemindersToggle />
            {user && (
              <PushCard
                db={supabase}
                carnet="sport"
                userId={user.id}
                description="Le jour d’une séance prévue, une notification vous la rappelle, même carnet fermé. Rien les autres jours, ni si la séance est déjà faite."
                defaultHour={8}
              />
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

function getUserAvatarPath(user: User | null) {
  const metadata = getUserMetadata(user)

  return metadata.avatar_path || ''
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

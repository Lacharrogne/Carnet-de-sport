import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'

import { updateUserProfile, uploadUserAvatar } from '../services/authService'
import Button from '../components/ui/Button'
import { useDialogs } from '../context/dialogContext'
import {
  exportBodyWeightToCsv,
  exportWorkoutsToCsv,
} from '../services/exportService'
import type { Workout } from '../types/workout'
import type { BodyWeightEntry } from '../types/bodyWeight'
import PlayfulToggle from '../components/playful/PlayfulToggle'
import RemindersToggle from '../components/playful/RemindersToggle'
import CursorSelector from '../components/settings/CursorSelector'

type ProfilePageProps = {
  user: User | null
  onUserUpdate: (user: User) => void
  onBack: () => void
  workouts?: Workout[]
  bodyWeightEntries?: BodyWeightEntry[]
}

type UserMetadata = {
  display_name?: string
  full_name?: string
  name?: string
  avatar_url?: string
  avatar_path?: string
  picture?: string
}

export default function ProfilePage({
  user,
  onUserUpdate,
  onBack,
  workouts = [],
  bodyWeightEntries = [],
}: ProfilePageProps) {
  if (!user) {
    return (
      <main className="min-h-screen px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-3xl rounded-[2rem] border border-slate-900 bg-white p-8 text-center">
          <p className="text-5xl">🔒</p>

          <h1 className="mt-4 text-3xl font-black text-slate-900">
            Connecte-toi pour modifier ton profil.
          </h1>

          <p className="mt-3 text-slate-600">
            Ton pseudo et ta photo seront utilisés dans la navigation.
          </p>

          <Link
            to="/auth"
            className="mt-6 inline-flex rounded-full bg-azur-400 px-6 py-3 text-sm font-black text-white transition hover:bg-azur-400"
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
      onBack={onBack}
      workouts={workouts}
      bodyWeightEntries={bodyWeightEntries}
    />
  )
}

function ProfileForm({
  user,
  onUserUpdate,
  onBack,
  workouts,
  bodyWeightEntries,
}: {
  user: User
  onUserUpdate: (user: User) => void
  onBack: () => void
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

  const displayInitials = getInitials(displayName || user.email || 'Sportif')

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      void showAlert({ message:'Choisis une vraie image.' })
      return
    }

    setAvatarFile(file)
    setAvatarHasError(false)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleRemoveAvatar = () => {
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
      void showAlert({ message:'Ajoute un pseudo pour ton profil.' })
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
        <button
          type="button"
          onClick={onBack}
          className="mb-6 rounded-full border border-slate-900 bg-white px-5 py-3 text-sm font-black text-slate-800 transition hover:bg-azur-50"
        >
          ← Retour au dashboard
        </button>

        <header className="relative overflow-hidden rounded-[2rem] border border-azur-400/15 bg-azur-100 p-6 shadow-2xl sm:p-8">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-azur-400/20 blur-3xl" />
          <div className="absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-[1fr_300px] md:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">
                Profil sportif
              </p>

              <h1 className="mt-4 text-4xl font-black leading-tight text-slate-900 sm:text-5xl">
                Personnalise ton carnet.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-700 sm:text-base">
                Ajoute un pseudo et une photo pour donner une vraie identité à
                ton espace sportif.
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-slate-900 bg-white p-5 text-center">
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
          className="mt-6 rounded-[2rem] border border-slate-900 bg-white p-6 shadow-2xl sm:p-8"
        >
          <div className="grid grid-cols-1 gap-6">
            <label className="block space-y-2">
              <span className="text-sm font-black text-slate-800">Pseudo</span>

              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Ex : Maxime, Lacharrogne, Sportif du dimanche..."
                className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
              />
            </label>

            <div className="rounded-[1.75rem] border border-slate-900 bg-white p-5">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black text-slate-800">
                    Photo de profil
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Formats conseillés : JPG, PNG ou WebP. Maximum 3 Mo.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-azur-400 px-6 py-3 text-sm font-black text-white transition hover:bg-azur-400">
                    Choisir une image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>

                  {(previewUrl || avatarFile) && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="rounded-full border border-red-400/20 bg-red-400/10 px-6 py-3 text-sm font-black text-red-700 transition hover:bg-red-400/20"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </div>

              {avatarFile ? (
                <div className="mt-4 rounded-2xl border border-azur-400/20 bg-azur-400/10 px-4 py-3 text-sm font-bold text-azur-700">
                  Image sélectionnée : {avatarFile.name}
                </div>
              ) : null}
            </div>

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

        <div className="mt-6 rounded-[2rem] border border-slate-900 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-azur-400/10 text-xl">
              📥
            </span>
            <div>
              <h2 className="text-xl font-black text-slate-900">Mes données</h2>
              <p className="text-sm text-slate-600">
                Exporte tes séances et ton poids au format CSV (Excel,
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
          </div>
        </div>
      </section>
    </main>
  )
}

function getUserMetadata(user: User | null): UserMetadata {
  return (user?.user_metadata ?? {}) as UserMetadata
}

function getUserDisplayName(user: User | null) {
  const metadata = getUserMetadata(user)

  return (
    metadata.display_name ||
    metadata.full_name ||
    metadata.name ||
    user?.email?.split('@')[0] ||
    'Sportif'
  )
}

function getUserAvatarUrl(user: User | null) {
  const metadata = getUserMetadata(user)

  return metadata.avatar_url || metadata.picture || ''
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
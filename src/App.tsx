import { onReturn } from './lib/onReturn'
import { saveAdvice } from './lib/dbValues'
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import type { User } from '@supabase/supabase-js'

import AppNavigation from './components/AppNavigation'
import BottomNav from './components/BottomNav'
import InstallPrompt from './components/InstallPrompt'
import DialogProvider from './components/ui/DialogProvider'
import { useDialogs } from './context/dialogContext'
import DemoModeBanner from './components/DemoModeBanner'
import ErrorBoundary from './components/ErrorBoundary'
import Footer from './components/Footer'
import SubscriptionGate from './components/SubscriptionGate'
import TrialBanner from './components/TrialBanner'
import { BodyWeightContext, BodyWeightHistoryContext } from './context/bodyWeightContext'
import { withBodyweightLoads } from './lib/bodyweightLoad'
import { useEntitlement } from './hooks/useEntitlement'
import { ENFORCE_TRIAL } from './config/subscription'
import { WORKOUTS } from './data/workouts'

import PageLoader from './components/PageLoader'
import {
  NewWorkoutRoute,
  EditWorkoutRoute,
  WorkoutDetailRoute,
} from './components/WorkoutRoutes'

// Pages chargées à la demande : chacune part dans son propre fichier, pour que
// l'ouverture de l'app ne télécharge plus les treize pages d'un seul bloc.
const AuthPage = lazy(() => import('./pages/AuthPage'))
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'))
const IntervalTimerPage = lazy(() => import('./pages/IntervalTimerPage'))
const LiveSessionPage = lazy(() => import('./pages/LiveSessionPage'))
const BodyPage = lazy(() => import('./pages/BodyPage'))
const EditTemplatePage = lazy(() => import('./pages/EditTemplatePage'))
const StartTemplatePage = lazy(() => import('./pages/StartTemplatePage'))
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'))
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const PlanningPage = lazy(() => import('./pages/PlanningPage'))
const ProgressPage = lazy(() => import('./pages/ProgressPage'))
const WorkoutsPage = lazy(() => import('./pages/WorkoutsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const ToolsPage = lazy(() => import('./pages/ToolsPage'))

import {
  getCurrentSession,
  listenToAuthChanges,
  signOut,
} from './services/authService'
import { supabase } from './services/supabaseClient'

import { healthProfileSetting, weeklyGoalSetting } from './services/accountSettings'
import { DEFAULT_HEALTH_PROFILE } from './services/healthProfileStorage'

import {
  getRemotePlannedWorkouts,
  saveRemotePlannedWorkouts,
} from './services/plannedWorkoutStorage'

import { DEFAULT_WEEKLY_GOAL } from './services/weeklyGoalStorage'

import {
  getRemoteWorkouts,
  saveRemoteWorkouts,
} from './services/workoutStorage'

import {
  deleteRemoteBodyWeightEntry,
  getRemoteBodyWeightEntries,
  saveRemoteBodyWeightEntry,
} from './services/bodyWeightStorage'

import {
  deleteRemoteWorkoutTemplate,
  getRemoteWorkoutTemplates,
  saveRemoteWorkoutTemplate,
  updateRemoteWorkoutTemplate,
} from './services/workoutTemplateStorage'

import { DEMO_BODY_WEIGHT_ENTRIES } from './data/bodyWeightEntries'
import { DEMO_WORKOUT_TEMPLATES } from './data/workoutTemplates'
import { DEMO_PLANNED_WORKOUTS } from './data/plannedWorkouts'

import type { BodyWeightEntry } from './types/bodyWeight'
import type { HealthProfile } from './types/health'
import type { PlannedWorkout } from './types/plannedWorkout'
import type { WeeklyGoal } from './types/weeklyGoal'
import type { Workout, WorkoutFormValues } from './types/workout'
import type { WorkoutTemplate } from './types/workoutTemplate'
import { burstAtCenter, celebrate } from './lib/playful'
import { pickWorkoutCelebration } from './lib/achievements'

function App() {
  return (
    <BrowserRouter>
      <DialogProvider>
        <AppShell />
      </DialogProvider>
    </BrowserRouter>
  )
}

function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const { confirm, alert: showAlert } = useDialogs()

  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'auto',
    })
  }, [location.pathname, location.search])

  const [user, setUser] = useState<User | null>(null)
  // Compte actuellement chargé (undefined tant que la session n'est pas lue).
  const currentUserIdRef = useRef<string | null | undefined>(undefined)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [hasLoadedRemoteData, setHasLoadedRemoteData] = useState(false)
  const [syncError, setSyncError] = useState('')
  const [syncRetryKey, setSyncRetryKey] = useState(0)


  const [workouts, setWorkouts] = useState<Workout[]>(WORKOUTS)
  const [plannedWorkouts, setPlannedWorkouts] = useState<PlannedWorkout[]>(DEMO_PLANNED_WORKOUTS)
  const [weeklyGoal, setWeeklyGoal] =
    useState<WeeklyGoal>(DEFAULT_WEEKLY_GOAL)
  const [healthProfile, setHealthProfile] =
    useState<HealthProfile>(DEFAULT_HEALTH_PROFILE)
  // Réglage changé ici, pas encore arrivé sur le compte.
  const [isGoalWaiting, setIsGoalWaiting] = useState(false)
  const [isProfileWaiting, setIsProfileWaiting] = useState(false)
  const [bodyWeightEntries, setBodyWeightEntries] = useState<BodyWeightEntry[]>(
    DEMO_BODY_WEIGHT_ENTRIES,
  )
  const [templates, setTemplates] = useState<WorkoutTemplate[]>(
    DEMO_WORKOUT_TEMPLATES,
  )

  const resetDemoData = useCallback(() => {
    setWorkouts(WORKOUTS)
    setPlannedWorkouts(DEMO_PLANNED_WORKOUTS)
    setWeeklyGoal(DEFAULT_WEEKLY_GOAL)
    setHealthProfile(DEFAULT_HEALTH_PROFILE)
    setBodyWeightEntries(DEMO_BODY_WEIGHT_ENTRIES)
    setTemplates(DEMO_WORKOUT_TEMPLATES)
    setIsGoalWaiting(false)
    setIsProfileWaiting(false)
    setHasLoadedRemoteData(false)
    setSyncError('')
    void weeklyGoalSetting.disconnect()
    void healthProfileSetting.disconnect()
  }, [])

  const handleSignOut = async () => {
    await signOut()

    currentUserIdRef.current = null
    setUser(null)
    resetDemoData()
    navigate('/auth')
  }

  const handleRetrySync = () => {
    setHasLoadedRemoteData(false)
    setSyncError('')
    setSyncRetryKey((currentValue) => currentValue + 1)
  }

  useEffect(() => {
    let isMounted = true

    getCurrentSession()
      .then((session) => {
        if (!isMounted) {
          return
        }

        const currentUser = session?.user ?? null

        currentUserIdRef.current = currentUser?.id ?? null
        setUser(currentUser)

        if (!currentUser) {
          resetDemoData()
        }
      })
      .catch((error) => {
        console.error('Erreur récupération session Supabase :', error)

        if (!isMounted) {
          return
        }

        setUser(null)
        resetDemoData()
      })
      .finally(() => {
        if (!isMounted) {
          return
        }

        setIsAuthLoading(false)
      })

    const subscription = listenToAuthChanges(async (_event, session) => {
      if (!isMounted) {
        return
      }

      const nextUser = session?.user ?? null
      setIsAuthLoading(false)

      // Supabase émet un événement à chaque retour au premier plan (jeton
      // rafraîchi, « SIGNED_IN » répété). Ce n'est pas un changement de
      // compte : on garde le même utilisateur et les données déjà chargées,
      // sinon l'écran de chargement démonte la page en cours (un formulaire
      // de séance repartait en haut après un passage dans une autre appli).
      if ((currentUserIdRef.current ?? null) === (nextUser?.id ?? null)) {
        return
      }

      currentUserIdRef.current = nextUser?.id ?? null
      setUser(nextUser)
      setHasLoadedRemoteData(false)
      setSyncError('')

      if (!nextUser) {
        resetDemoData()
      }
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [resetDemoData])

  const userId = user?.id ?? null

  useEffect(() => {
    if (!userId) {
      return
    }

    const currentUserId = userId
    let isMounted = true

    async function loadUserData() {
      // Chargement résilient : une panne passagère (jeton expiré après un
      // moment d'inactivité, micro-coupure réseau) ne doit pas bloquer toute
      // l'app. On réessaie quelques fois en rafraîchissant la session.
      const maxAttempts = 3

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          // Dès le 2e essai, on force un rafraîchissement du jeton d'accès.
          if (attempt > 1) {
            await supabase.auth.getSession()
          }

          const [
            remoteWorkouts,
            remotePlannedWorkouts,
            remoteWeeklyGoal,
            remoteHealthProfile,
            remoteBodyWeightEntries,
            remoteTemplates,
          ] = await Promise.all([
            getRemoteWorkouts(currentUserId),
            getRemotePlannedWorkouts(currentUserId),
            weeklyGoalSetting.connect(currentUserId),
            healthProfileSetting.connect(currentUserId),
            // Tolérant : si la table n'existe pas encore (migration non lancée),
            // on démarre avec un historique vide plutôt que de bloquer l'app.
            getRemoteBodyWeightEntries(currentUserId).catch(() => []),
            getRemoteWorkoutTemplates(currentUserId).catch(() => []),
          ])

          if (!isMounted) {
            return
          }

          setWorkouts(remoteWorkouts)
          setPlannedWorkouts(remotePlannedWorkouts)
          setWeeklyGoal(remoteWeeklyGoal)
          setHealthProfile(remoteHealthProfile)
          setBodyWeightEntries(remoteBodyWeightEntries)
          setTemplates(remoteTemplates)
          setHasLoadedRemoteData(true)
          setSyncError('')
          return
        } catch (error) {
          console.error(
            `Erreur lors du chargement Supabase (essai ${attempt}/${maxAttempts}) :`,
            error,
          )

          if (!isMounted) {
            return
          }

          if (attempt < maxAttempts) {
            // Backoff court avant de retenter.
            await new Promise((resolve) => setTimeout(resolve, attempt * 1200))
            continue
          }

          setSyncError(
            'Impossible de charger les données Supabase pour le moment.',
          )
        }
      }
    }

    void loadUserData()

    return () => {
      isMounted = false
    }
  }, [userId, syncRetryKey])

  // Un autre appareil a pu ajouter des séances : on les relit au retour, sauf
  // si un formulaire est ouvert.
  useEffect(() => {
    if (!userId || !hasLoadedRemoteData) {
      return
    }

    return onReturn((isIdle) => {
      if (document.querySelector('form')) {
        return
      }

      Promise.all([getRemoteWorkouts(userId), getRemotePlannedWorkouts(userId)])
        .then(([remoteWorkouts, remotePlannedWorkouts]) => {
          if (isIdle() && currentUserIdRef.current === userId) {
            setWorkouts(remoteWorkouts)
            setPlannedWorkouts(remotePlannedWorkouts)
          }
        })
        .catch(() => {
          // Pas de réseau au retour : on garde ce qui est affiché.
        })
    })
  }, [userId, hasLoadedRemoteData])

  // Objectif et profil : affichés tels que l'appareil les garde, envoyés au
  // compte en arrière-plan. Un envoi raté repart au retour ou avec le réseau.
  useEffect(() => {
    if (!userId || !hasLoadedRemoteData) {
      return
    }

    const stopGoal = weeklyGoalSetting.subscribe(({ value, isWaiting }) => {
      setWeeklyGoal(value)
      setIsGoalWaiting(isWaiting)
    })
    const stopProfile = healthProfileSetting.subscribe(({ value, isWaiting }) => {
      setHealthProfile(value)
      setIsProfileWaiting(isWaiting)
    })
    const refresh = (isIdle: () => boolean) => {
      void weeklyGoalSetting.refresh(isIdle)
      void healthProfileSetting.refresh(isIdle)
    }
    const handleOnline = () => refresh(() => false)
    const stopReturn = onReturn(refresh)
    window.addEventListener('online', handleOnline)

    return () => {
      stopGoal()
      stopProfile()
      stopReturn()
      window.removeEventListener('online', handleOnline)
    }
  }, [userId, hasLoadedRemoteData])

  const changeWeeklyGoal = (goal: WeeklyGoal) => {
    if (user) void weeklyGoalSetting.set(goal)
    else setWeeklyGoal(goal)
  }

  const changeHealthProfile = (update: (current: HealthProfile) => HealthProfile) => {
    if (user) void healthProfileSetting.set(update(healthProfileSetting.get()))
    else setHealthProfile(update)
  }

  const saveWorkoutsSafely = async (
    nextWorkouts: Workout[],
    errorMessage: string,
  ) => {
    if (!user) {
      setWorkouts(nextWorkouts)
      return true
    }

    // Tant que les vraies données du compte ne sont pas chargées, l'écran peut
    // encore afficher la démo : écrire maintenant enverrait les séances
    // d'exemple dans le compte de la personne. On refuse plutôt.
    if (!hasLoadedRemoteData) {
      void showAlert({ message: "Tes séances ne sont pas encore chargées. Recharge la page puis réessaie." })
      return false
    }

    try {
      await saveRemoteWorkouts(workouts, nextWorkouts, user.id)
      setWorkouts(nextWorkouts)
      return true
    } catch (error) {
      console.error(errorMessage, error)

      void showAlert({ message: `Tes séances n'ont pas pu être enregistrées. ${saveAdvice(error)}` })

      return false
    }
  }

  const savePlannedWorkoutsSafely = async (
    nextPlannedWorkouts: PlannedWorkout[],
    errorMessage: string,
  ) => {
    if (!user) {
      setPlannedWorkouts(nextPlannedWorkouts)
      return true
    }

    // Tant que les vraies données du compte ne sont pas chargées, l'écran peut
    // encore afficher la démo : écrire maintenant enverrait les séances
    // d'exemple dans le compte de la personne. On refuse plutôt.
    if (!hasLoadedRemoteData) {
      void showAlert({ message: "Tes séances ne sont pas encore chargées. Recharge la page puis réessaie." })
      return false
    }

    try {
      await saveRemotePlannedWorkouts(plannedWorkouts, nextPlannedWorkouts, user.id)
      setPlannedWorkouts(nextPlannedWorkouts)
      return true
    } catch (error) {
      console.error(errorMessage, error)

      void showAlert({ message: `La modification du planning n'a pas pu être enregistrée. ${saveAdvice(error)}` })

      return false
    }
  }

  /** Enregistre une séance faite et la fête ; `false` si l'enregistrement a échoué. */
  const addWorkout = async (values: WorkoutFormValues, workoutId: string) => {
    const nextWorkouts = [
      { id: workoutId, ...values },
      // Même identifiant : un premier essai avait abouti sans qu'on le sache.
      ...workouts.filter((workout) => workout.id !== workoutId),
    ]

    const hasSaved = await saveWorkoutsSafely(
      nextWorkouts,
      'Erreur lors de la sauvegarde de la séance :',
    )

    if (hasSaved) {
      const achievement = pickWorkoutCelebration(
        workouts,
        nextWorkouts,
        weeklyGoal.targetMinutes,
      )
      if (achievement) {
        // Une vraie réussite (objectif, série, palier) : Chloé la fête.
        celebrate(achievement)
      } else {
        burstAtCenter(['💪', '⚡', '🔥', '🏆'], 18)
      }
    }
    return hasSaved
  }

  const handleAddWorkout = async (values: WorkoutFormValues) => {
    const hasSaved = await addWorkout(values, crypto.randomUUID())
    if (hasSaved) navigate('/workouts')
    return hasSaved
  }

  const handleEditWorkout = async (
    workoutId: string,
    values: WorkoutFormValues,
  ) => {
    const nextWorkouts = workouts.map((workout) => {
      if (workout.id !== workoutId) {
        return workout
      }

      return {
        id: workout.id,
        ...values,
      }
    })

    const hasSaved = await saveWorkoutsSafely(
      nextWorkouts,
      'Erreur lors de la modification de la séance :',
    )

    if (hasSaved) {
      navigate('/workouts')
    }
  }

  const handleDeleteWorkout = async (workoutId: string) => {
    const workoutToDelete = workouts.find((workout) => {
      return workout.id === workoutId
    })

    if (!workoutToDelete) {
      return false
    }

    const confirmed = await confirm({
      title: 'Supprimer la séance',
      message: `Voulez-vous vraiment supprimer « ${workoutToDelete.title} » ? Cette action est définitive.`,
      confirmLabel: 'Supprimer',
      tone: 'danger',
    })

    if (!confirmed) {
      return false
    }

    const nextWorkouts = workouts.filter((workout) => {
      return workout.id !== workoutId
    })

    return await saveWorkoutsSafely(
      nextWorkouts,
      'Erreur lors de la suppression de la séance :',
    )
  }

  const handleAddPlannedWorkout = async (plannedWorkout: PlannedWorkout) => {
    const nextPlannedWorkouts = [plannedWorkout, ...plannedWorkouts]

    return savePlannedWorkoutsSafely(
      nextPlannedWorkouts,
      'Erreur lors de la sauvegarde de la séance prévue :',
    )
  }

  const handleUpdatePlannedWorkout = async (
    updatedPlannedWorkout: PlannedWorkout,
  ) => {
    const nextPlannedWorkouts = plannedWorkouts.map((plannedWorkout) => {
      if (plannedWorkout.id !== updatedPlannedWorkout.id) {
        return plannedWorkout
      }

      return updatedPlannedWorkout
    })

    return savePlannedWorkoutsSafely(
      nextPlannedWorkouts,
      'Erreur lors de la modification de la séance prévue :',
    )
  }

  const handleDeletePlannedWorkout = async (plannedWorkoutId: string) => {
    const plannedWorkoutToDelete = plannedWorkouts.find((plannedWorkout) => {
      return plannedWorkout.id === plannedWorkoutId
    })

    if (!plannedWorkoutToDelete) {
      return
    }

    const confirmed = await confirm({
      title: 'Supprimer la séance prévue',
      message: `Voulez-vous vraiment retirer « ${plannedWorkoutToDelete.title} » de ton planning ?`,
      confirmLabel: 'Supprimer',
      tone: 'danger',
    })

    if (!confirmed) {
      return
    }

    const nextPlannedWorkouts = plannedWorkouts.filter((plannedWorkout) => {
      return plannedWorkout.id !== plannedWorkoutId
    })

    await savePlannedWorkoutsSafely(
      nextPlannedWorkouts,
      'Erreur lors de la suppression de la séance prévue :',
    )
  }

  const handleCompletePlannedWorkout = async (
    plannedWorkout: PlannedWorkout,
  ) => {
    const confirmed = await confirm({
      title: 'Marquer comme réalisée',
      message: `Ajouter « ${plannedWorkout.title} » à tes séances réalisées ?`,
      confirmLabel: 'Marquer réalisée',
    })

    if (!confirmed) {
      return
    }

    const completedWorkout: Workout = {
      id: crypto.randomUUID(),
      title: plannedWorkout.title,
      category: plannedWorkout.category,
      date: getTodayDateKey(),
      duration: plannedWorkout.duration,
      intensity: 'Moyenne',
      feeling: 'Bon',
      notes: plannedWorkout.objective
        ? `Objectif prévu : ${plannedWorkout.objective}`
        : '',
      improvementIdea: '',
      trend: 'stable',
      details: plannedWorkout.details,
    }

    const nextWorkouts = [completedWorkout, ...workouts]

    const nextPlannedWorkouts = plannedWorkouts.filter((item) => {
      return item.id !== plannedWorkout.id
    })

    if (!user) {
      setWorkouts(nextWorkouts)
      setPlannedWorkouts(nextPlannedWorkouts)
      navigate('/workouts')
      return
    }

    // Même garde-fou que saveWorkoutsSafely : pas d'écriture tant que les
    // vraies données n'ont pas remplacé la démo.
    if (!hasLoadedRemoteData) {
      void showAlert({ message: "Tes séances ne sont pas encore chargées. Recharge la page puis réessaie." })
      return
    }

    try {
      await Promise.all([
        saveRemoteWorkouts(workouts, nextWorkouts, user.id),
        saveRemotePlannedWorkouts(plannedWorkouts, nextPlannedWorkouts, user.id),
      ])

      setWorkouts(nextWorkouts)
      setPlannedWorkouts(nextPlannedWorkouts)

      navigate('/workouts')
    } catch (error) {
      console.error(
        'Erreur lors de la validation de la séance prévue :',
        error,
      )

      void showAlert({ message: `La séance prévue n'a pas pu être validée. ${saveAdvice(error)}` })
    }
  }

  const syncProfileWeightToLatest = (entries: BodyWeightEntry[]) => {
    if (entries.length === 0) {
      return
    }

    const latest = entries[entries.length - 1]

    changeHealthProfile((current) =>
      current.weight === latest.weight
        ? current
        : { ...current, weight: latest.weight },
    )
  }

  const handleAddWeightEntry = async (entry: BodyWeightEntry) => {
    const mergeEntries = (saved: BodyWeightEntry) =>
      [...bodyWeightEntries.filter((item) => item.date !== saved.date), saved].sort(
        (a, b) => a.date.localeCompare(b.date),
      )

    if (!user) {
      const nextEntries = mergeEntries(entry)
      setBodyWeightEntries(nextEntries)
      syncProfileWeightToLatest(nextEntries)
      return
    }

    try {
      const saved = await saveRemoteBodyWeightEntry(entry, user.id)
      const nextEntries = mergeEntries(saved)
      setBodyWeightEntries(nextEntries)
      syncProfileWeightToLatest(nextEntries)
    } catch (error) {
      console.error('Erreur lors de l’enregistrement de la pesée :', error)

      void showAlert({ message: `La pesée n'a pas pu être enregistrée. ${saveAdvice(error)}` })
    }
  }

  const handleDeleteWeightEntry = async (entryId: string) => {
    const nextEntries = bodyWeightEntries.filter((item) => item.id !== entryId)

    if (!user) {
      setBodyWeightEntries(nextEntries)
      return
    }

    try {
      await deleteRemoteBodyWeightEntry(entryId, user.id)
      setBodyWeightEntries(nextEntries)
    } catch (error) {
      console.error('Erreur lors de la suppression de la pesée :', error)

      void showAlert({ message: "La pesée n'a pas pu être supprimée. Vérifie ta connexion et réessaie." })
    }
  }

  const handleDuplicateWorkout = (workout: Workout) => {
    const initialValues: WorkoutFormValues = {
      title: workout.title ? `${workout.title} (copie)` : '',
      category: workout.category,
      date: getTodayDateKey(),
      duration: workout.duration,
      intensity: workout.intensity,
      feeling: workout.feeling,
      notes: workout.notes,
      improvementIdea: workout.improvementIdea,
      trend: 'stable',
      details: workout.details,
    }

    navigate('/workouts/new', { state: { initialValues } })
  }

  /** Résout `false` si l'enregistrement a échoué, pour garder la saisie à l'écran. */
  const handleSaveTemplate = async (
    name: string,
    values: WorkoutFormValues,
  ): Promise<boolean> => {
    const cleanName = name.trim()

    if (!cleanName) {
      return false
    }

    const template: WorkoutTemplate = {
      id: crypto.randomUUID(),
      name: cleanName,
      category: values.category,
      payload: { ...values, date: '' },
    }

    if (!user) {
      setTemplates((current) => [template, ...current])
      return true
    }

    try {
      const saved = await saveRemoteWorkoutTemplate(template, user.id)
      setTemplates((current) => [saved, ...current])
      return true
    } catch (error) {
      console.error('Erreur lors de l’enregistrement du modèle :', error)

      void showAlert({ message: "Le modèle n'a pas pu être enregistré. Vérifie ta connexion et réessaie." })
      return false
    }
  }

  const handleUpdateTemplate = async (template: WorkoutTemplate): Promise<boolean> => {
    const replace = (next: WorkoutTemplate) =>
      setTemplates((current) => current.map((item) => (item.id === next.id ? next : item)))

    if (!user) {
      replace(template)
      return true
    }

    try {
      replace(await updateRemoteWorkoutTemplate(template, user.id))
      return true
    } catch (error) {
      console.error('Erreur lors de la modification du modèle :', error)

      void showAlert({ message: "Le modèle n'a pas pu être modifié. Vérifie ta connexion et réessaie." })
      return false
    }
  }

  const handleDeleteTemplate = async (templateId: string) => {
    const nextTemplates = templates.filter((item) => item.id !== templateId)

    if (!user) {
      setTemplates(nextTemplates)
      return
    }

    try {
      await deleteRemoteWorkoutTemplate(templateId, user.id)
      setTemplates(nextTemplates)
    } catch (error) {
      console.error('Erreur lors de la suppression du modèle :', error)

      void showAlert({ message: "Le modèle n'a pas pu être supprimé. Vérifie ta connexion et réessaie." })
    }
  }

  const isLoadingRemoteData = Boolean(user && !hasLoadedRemoteData && !syncError)

  // Verrou d'abonnement par carnet (inerte tant que ENFORCE_TRIAL est false).
  const entitlement = useEntitlement(user)
  const showSubscriptionGate =
    ENFORCE_TRIAL &&
    !entitlement.loading &&
    !entitlement.hasAccess &&
    location.pathname !== '/auth'

  // Pour les statistiques : pompes, tractions, dips… comptent avec le poids
  // de la personne (pesée du jour de la séance). Jamais enregistré, jamais
  // utilisé pour préremplir un formulaire.
  const bodyWeightHistory = useMemo(
    () => ({ entries: bodyWeightEntries, fallback: healthProfile.weight }),
    [bodyWeightEntries, healthProfile.weight],
  )
  const statsWorkouts = useMemo(
    () => workouts.map((workout) => withBodyweightLoads(workout, bodyWeightEntries, healthProfile.weight)),
    [workouts, bodyWeightEntries, healthProfile.weight],
  )

  const shouldShowDemoBanner =
    !user && !isAuthLoading && location.pathname !== '/auth'

  return (
    <BodyWeightContext.Provider value={healthProfile.weight}>
    <BodyWeightHistoryContext.Provider value={bodyWeightHistory}>
      <AppNavigation
        user={user}
        isAuthLoading={isAuthLoading}
        onSignOut={handleSignOut}
      />

      {isAuthLoading ? (
        <main className="min-h-screen px-6 py-16 text-slate-900">
          <section className="mx-auto max-w-5xl bg-white text-center rounded-3xl shadow-md p-6 md:p-8">
            <img
              src="/logo-192.webp"
              alt="Carnet de sport"
              className="mx-auto h-16 w-16 object-contain"
            />

            <h1 className="pop-title mt-5">
              Préparation de ton carnet sportif...
            </h1>

            <p className="mt-3 text-slate-600">On vérifie ta session.</p>
          </section>
        </main>
      ) : isLoadingRemoteData ? (
        <main className="min-h-screen px-6 py-16 text-slate-900">
          <section className="mx-auto max-w-5xl bg-white text-center rounded-3xl shadow-md p-6 md:p-8">
            <img
              src="/logo-192.webp"
              alt="Carnet de sport"
              className="mx-auto h-16 w-16 object-contain"
            />

            <h1 className="pop-title mt-5">
              Chargement de ton carnet sportif...
            </h1>

            <p className="mt-3 text-slate-600">
              On récupère tes séances, ton planning, tes objectifs et ton profil.
            </p>
          </section>
        </main>
      ) : syncError ? (
        <main className="min-h-screen px-6 py-16 text-slate-900">
          <section className="mx-auto max-w-5xl rounded-3xl border border-red-400/20 bg-red-400/10 p-10 text-center">
            <p className="text-5xl">⚠️</p>

            <h1 className="pop-title mt-5">
              Erreur de synchronisation
            </h1>

            <p className="mt-3 text-red-800">{syncError}</p>

            <button
              type="button"
              onClick={handleRetrySync}
              className="pop-btn pop-btn-danger mt-6"
            >
              Réessayer
            </button>
          </section>
        </main>
      ) : showSubscriptionGate ? (
        <SubscriptionGate />
      ) : (
        <>
          {shouldShowDemoBanner && <DemoModeBanner />}

          {user &&
            !entitlement.loading &&
            (entitlement.status === 'trialing' ||
              entitlement.status === 'expired') &&
            location.pathname !== '/auth' && (
              <div className="mx-auto w-full max-w-6xl px-4 pt-5 md:px-8">
                <TrialBanner
                  status={entitlement.status}
                  daysLeft={entitlement.daysLeft}
                />
              </div>
            )}

          {((isGoalWaiting && location.pathname === '/') ||
            (isProfileWaiting && location.pathname === '/body')) && (
            <p
              role="status"
              className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md rounded-2xl border border-slate-900 bg-amber-100 px-4 py-3 text-sm font-semibold leading-6 text-slate-900 shadow-md lg:bottom-6"
            >
              {isGoalWaiting && location.pathname === '/' ? 'Ton nouvel objectif' : 'Ton profil modifié'} est gardé sur
              cet appareil, mais n’a pas encore pu être envoyé à ton compte. Il repartira tout seul.
            </p>
          )}

          <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  workouts={statsWorkouts}
                  plannedWorkouts={plannedWorkouts}
                  weeklyGoal={weeklyGoal}
                  onWeeklyGoalChange={changeWeeklyGoal}
                  onAddWorkoutClick={() => navigate('/workouts/new')}
                  trialStatus={user && !entitlement.loading ? entitlement.status : 'premium'}
                  trialDaysLeft={entitlement.daysLeft}
                />
              }
            />

            <Route path="/auth" element={<AuthPage />} />

            <Route
              path="/workouts"
              element={
                <WorkoutsPage
                  workouts={workouts}
                  onAddWorkoutClick={() => navigate('/workouts/new')}
                  onOpenWorkout={(workoutId) => {
                    navigate(`/workouts/${workoutId}`)
                  }}
                  onEditWorkout={(workoutId) => {
                    navigate(`/workouts/${workoutId}/edit`)
                  }}
                  onDeleteWorkout={(workoutId) => {
                    void handleDeleteWorkout(workoutId)
                  }}
                  onDuplicateWorkout={handleDuplicateWorkout}
                />
              }
            />

            <Route
              path="/workouts/new"
              element={
                <NewWorkoutRoute
                  templates={templates}
                  workouts={workouts}
                  onSubmit={handleAddWorkout}
                  onCancel={() => navigate('/workouts')}
                />
              }
            />

            <Route
              path="/workouts/:workoutId"
              element={
                <WorkoutDetailRoute
                  workouts={workouts}
                  onBack={() => navigate('/workouts')}
                  onEditWorkout={(workoutId) => {
                    navigate(`/workouts/${workoutId}/edit`)
                  }}
                  onDeleteWorkout={(workoutId) => {
                    void handleDeleteWorkout(workoutId).then((hasDeleted) => {
                      if (hasDeleted) {
                        navigate('/workouts')
                      }
                    })
                  }}
                  onDuplicate={handleDuplicateWorkout}
                  onSaveTemplate={(name, workout) => {
                    void handleSaveTemplate(
                      name,
                      workoutToFormValues(workout, ''),
                    )
                  }}
                />
              }
            />

            <Route
              path="/workouts/:workoutId/edit"
              element={
                <EditWorkoutRoute
                  workouts={workouts}
                  onSubmit={handleEditWorkout}
                  onCancel={() => navigate('/workouts')}
                />
              }
            />

            <Route
              path="/progress"
              element={
                <ProgressPage
                  workouts={statsWorkouts}
                  plannedWorkouts={plannedWorkouts}
                  weeklyGoal={weeklyGoal}
                  healthProfile={healthProfile}
                />
              }
            />

            <Route
              path="/templates"
              element={
                <TemplatesPage
                  templates={templates}
                  workouts={workouts}
                  onCreateWorkoutClick={() => navigate('/workouts/new')}
                  onStartFromTemplate={(templateId) => navigate(`/templates/${templateId}/start`)}
                  onEditTemplate={(templateId) => navigate(`/templates/${templateId}/edit`)}
                  onSaveTemplate={handleSaveTemplate}
                  onDeleteTemplate={(templateId) => {
                    void handleDeleteTemplate(templateId)
                  }}
                />
              }
            />

            <Route
              path="/templates/:templateId/start"
              element={
                <StartTemplatePage
                  templates={templates}
                  workouts={workouts}
                  onUpdateTemplate={handleUpdateTemplate}
                />
              }
            />

            <Route
              path="/templates/:templateId/edit"
              element={
                <EditTemplatePage
                  templates={templates}
                  workouts={workouts}
                  onUpdateTemplate={handleUpdateTemplate}
                />
              }
            />

            <Route
              path="/body"
              element={
                <BodyPage
                  workouts={statsWorkouts}
                  profile={healthProfile}
                  onProfileChange={(profile) => changeHealthProfile(() => profile)}
                  weightEntries={bodyWeightEntries}
                  onAddWeightEntry={handleAddWeightEntry}
                  onDeleteWeightEntry={handleDeleteWeightEntry}
                />
              }
            />

            <Route
              path="/planning"
              element={
                <PlanningPage
                  plannedWorkouts={plannedWorkouts}
                  workouts={workouts}
                  templates={templates}
                  onAddPlannedWorkout={(plannedWorkout) => handleAddPlannedWorkout(plannedWorkout)}
                  onUpdatePlannedWorkout={(plannedWorkout) => handleUpdatePlannedWorkout(plannedWorkout)}
                  onDeletePlannedWorkout={(plannedWorkoutId) => {
                    void handleDeletePlannedWorkout(plannedWorkoutId)
                  }}
                  onCompletePlannedWorkout={(plannedWorkout) => {
                    void handleCompletePlannedWorkout(plannedWorkout)
                  }}
                />
              }
            />

            <Route
  path="/profile"
  element={
    <ProfilePage
      user={user}
      onUserUpdate={setUser}
      workouts={workouts}
      bodyWeightEntries={bodyWeightEntries}
    />
  }
/>

            <Route
              path="/challenges"
              element={
                <ChallengesPage
                  workouts={statsWorkouts}
                  plannedWorkouts={plannedWorkouts}
                  weeklyGoal={weeklyGoal}
                />
              }
            />

            <Route
              path="/tools"
              element={<ToolsPage />}
            />

            <Route
              path="/seance-live"
              element={<LiveSessionPage workouts={workouts} templates={templates} onSave={addWorkout} />}
            />

            <Route
              path="/minuteur"
              element={<IntervalTimerPage workouts={workouts} templates={templates} onSave={addWorkout} />}
            />

            <Route
              path="/avis"
              element={
                <FeedbackPage
                  userId={user?.id ?? null}
                  userEmail={user?.email ?? null}
                />
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
          </ErrorBoundary>

          {location.pathname !== '/auth' && <Footer />}
          {location.pathname !== '/auth' && <InstallPrompt />}
          {location.pathname !== '/auth' && <BottomNav />}
        </>
      )}
    </BodyWeightHistoryContext.Provider>
    </BodyWeightContext.Provider>
  )
}

function workoutToFormValues(
  workout: Workout,
  date: string,
): WorkoutFormValues {
  return {
    title: workout.title,
    category: workout.category,
    date,
    duration: workout.duration,
    intensity: workout.intensity,
    feeling: workout.feeling,
    notes: workout.notes,
    improvementIdea: workout.improvementIdea,
    trend: workout.trend,
    details: workout.details,
  }
}

function getTodayDateKey() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default App
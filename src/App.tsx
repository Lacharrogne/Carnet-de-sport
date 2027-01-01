import { getTodayDateKey } from './lib/dateKeys'
import { onReturn } from './lib/onReturn'
import { usePageTitle } from './lib/pageTitle'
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
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'))
const IntervalTimerPage = lazy(() => import('./pages/IntervalTimerPage'))
const LiveSessionPage = lazy(() => import('./pages/LiveSessionPage'))
const BodyPage = lazy(() => import('./pages/BodyPage'))
const EditTemplatePage = lazy(() => import('./pages/EditTemplatePage'))
const StartPlannedPage = lazy(() => import('./pages/StartPlannedPage'))
const StartTemplatePage = lazy(() => import('./pages/StartTemplatePage'))
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'))
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const PlanningPage = lazy(() => import('./pages/PlanningPage'))
const ProgressPage = lazy(() => import('./pages/ProgressPage'))
const WorkoutsPage = lazy(() => import('./pages/WorkoutsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const ToolsPage = lazy(() => import('./pages/ToolsPage'))

import { plannedDoneBy } from './lib/plannedStart'
import {
  getCurrentSession,
  listenToAuthChanges,
  signOut,
} from './services/authService'
import { readStoredUser } from './services/supabaseClient'
import { plannedWorkoutList, workoutList } from './services/accountLists'
import { clearDraftIf } from './components/workout-form/workoutFormHelpers'
import { forgetAccountCopy, keepAccountCopy, readAccountCopy } from './lib/accountCopy'
import { prepareOffline } from './lib/offlineReady'
import OfflineNotice from './components/OfflineNotice'

import { healthProfileSetting, weeklyGoalSetting } from './services/accountSettings'
import { DEFAULT_HEALTH_PROFILE } from './services/healthProfileStorage'

import { DEFAULT_WEEKLY_GOAL } from './services/weeklyGoalStorage'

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
import { workoutsPath } from './lib/workoutFilter'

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
  usePageTitle(location.pathname)
  const { confirm, alert: showAlert } = useDialogs()

  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'auto',
    })
    // Pas à chaque filtre : ils sont dans l'adresse, et la liste remonterait en tapant.
  }, [location.pathname])

  // Session gardée sur l'appareil : l'appli s'ouvre sans attendre le réseau.
  const [user, setUser] = useState<User | null>(() => readStoredUser())
  // Compte actuellement chargé (undefined tant que la session n'est pas lue).
  const currentUserIdRef = useRef<string | null | undefined>(user?.id)
  const [isAuthLoading, setIsAuthLoading] = useState(!user)
  const [hasLoadedRemoteData, setHasLoadedRemoteData] = useState(false)
  const [syncError, setSyncError] = useState('')
  const [syncRetryKey, setSyncRetryKey] = useState(0)
  // Le compte n'a pas répondu : l'écran montre la copie de l'appareil.
  const [isOffline, setIsOffline] = useState(false)
  const [waitingChanges, setWaitingChanges] = useState({ waiting: 0, refused: 0 })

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
  // Compte dont les modèles ont été demandés, même sans réponse : avant, un modèle absent n'est pas introuvable.
  const [templatesAskedFor, setTemplatesAskedFor] = useState<string | null>(null)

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
    setIsOffline(false)
    setWaitingChanges({ waiting: 0, refused: 0 })
    workoutList.close()
    plannedWorkoutList.close()
    void weeklyGoalSetting.disconnect()
    void healthProfileSetting.disconnect()
  }, [])

  const handleSignOut = async () => {
    // Sans réseau, la demande resterait en suspens puis déconnecterait plus tard, par surprise.
    if (!navigator.onLine) {
      void showAlert({ message: 'La déconnexion a besoin du réseau. Réessayez une fois connecté.' })
      return
    }

    const { waiting } = waitingChanges
    if (waiting > 0) {
      const confirmed = await confirm({
        title: 'Se déconnecter maintenant\u00a0?',
        message: `${waiting} changement${waiting > 1 ? 's' : ''} pas encore envoyé${waiting > 1 ? 's' : ''} à votre compte. L’envoi se fera à votre prochaine connexion sur cet appareil.`,
        confirmLabel: 'Me déconnecter',
      })
      if (!confirmed) return
    }

    try {
      await signOut()
    } catch (error) {
      console.error('Erreur de déconnexion :', error)
      void showAlert({ message: 'La déconnexion a besoin du réseau. Réessayez une fois connecté.' })
      return
    }

    if (user) {
      workoutList.forget(user.id)
      plannedWorkoutList.forget(user.id)
      forgetAccountCopy('weights', user.id)
      forgetAccountCopy('templates', user.id)
    }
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

        // Session expirée et réseau absent : la personne reste connectée.
        const currentUser = session?.user ?? readStoredUser()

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

        const storedUser = readStoredUser()
        currentUserIdRef.current = storedUser?.id ?? null
        setUser(storedUser)
        if (!storedUser) resetDemoData()
      })
      .finally(() => {
        if (!isMounted) {
          return
        }

        setIsAuthLoading(false)
      })

    const subscription = listenToAuthChanges(async (event, session) => {
      if (!isMounted) {
        return
      }

      const nextUser = session?.user ?? (event === 'SIGNED_OUT' ? null : readStoredUser())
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

  /** Affiche séances et planning tels que l'appareil les connaît. */
  const showLists = useCallback(() => {
    // Le brouillon ne part qu'une fois sa séance confirmée par le compte.
    clearDraftIf(workoutList.isConfirmed)
    setWorkouts(workoutList.get())
    setPlannedWorkouts(plannedWorkoutList.get())
    const lists = [workoutList.status(), plannedWorkoutList.status()]
    setWaitingChanges({
      waiting: lists[0].waiting + lists[1].waiting,
      refused: lists[0].refused + lists[1].refused,
    })
  }, [])

  /** Envoie ce qui attend puis relit le compte ; lève une erreur s'il ne répond pas. */
  const refreshLists = useCallback(async () => {
    await Promise.all([workoutList.refresh(), plannedWorkoutList.refresh()])
  }, [])

  useEffect(() => {
    if (!userId) {
      return
    }

    const currentUserId = userId
    let isMounted = true

    // Copie de l'appareil d'abord : l'appli s'ouvre tout de suite, même sans
    // réseau, et le compte vient la compléter ensuite.
    const hasWorkouts = workoutList.open(currentUserId)
    const hasPlanned = plannedWorkoutList.open(currentUserId)
    const settings = Promise.all([
      weeklyGoalSetting.connect(currentUserId),
      healthProfileSetting.connect(currentUserId),
    ])
    const hasCopy =
      hasWorkouts &&
      hasPlanned &&
      weeklyGoalSetting.isReady(currentUserId) &&
      healthProfileSetting.isReady(currentUserId)

    const showAccount = () => {
      showLists()
      setWeeklyGoal(weeklyGoalSetting.get())
      setHealthProfile(healthProfileSetting.get())
      setHasLoadedRemoteData(true)
    }

    // Pesées et modèles : consultables sans réseau, mais pas modifiables.
    const loadSecondaryLists = () =>
      Promise.all([
        getRemoteBodyWeightEntries(currentUserId).then(
          (entries) => {
            if (isMounted) setBodyWeightEntries(entries)
          },
          () => undefined,
        ),
        getRemoteWorkoutTemplates(currentUserId).then(
          (remoteTemplates) => {
            if (isMounted) setTemplates(remoteTemplates)
          },
          () => undefined,
        ).then(() => {
          if (isMounted) setTemplatesAskedFor(currentUserId)
        }),
      ])

    async function loadUserData() {
      setBodyWeightEntries(readAccountCopy<BodyWeightEntry[]>('weights', currentUserId) ?? [])
      setTemplates(readAccountCopy<WorkoutTemplate[]>('templates', currentUserId) ?? [])
      if (hasCopy) {
        showAccount()
        if (!navigator.onLine) setIsOffline(true)
      }

      // Une panne passagère (jeton à renouveler, micro-coupure) ne doit pas
      // bloquer l'appli : on réessaie quelques fois.
      const maxAttempts = hasCopy ? 1 : 3

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          await Promise.all([
            refreshLists(),
            loadSecondaryLists(),
            attempt === 1
              ? settings
              : Promise.all([
                  weeklyGoalSetting.connect(currentUserId),
                  healthProfileSetting.connect(currentUserId),
                ]),
          ])

          if (!isMounted) {
            return
          }

          showAccount()
          setSyncError('')
          setIsOffline(false)
          void prepareOffline()
          return
        } catch (error) {
          if (!isMounted) {
            return
          }

          if (hasCopy) {
            setIsOffline(true)
            return
          }

          console.error(
            `Erreur lors du chargement Supabase (essai ${attempt}/${maxAttempts}) :`,
            error,
          )

          if (attempt < maxAttempts) {
            // Backoff court avant de retenter.
            await new Promise((resolve) => setTimeout(resolve, attempt * 1200))
            if (!isMounted) {
              return
            }
            continue
          }

          setSyncError(
            'Votre compte ne répond pas. Vérifiez votre connexion puis réessayez\u00a0: après une première ouverture avec du réseau, votre carnet s’ouvrira aussi sans.',
          )
        }
      }
    }

    settings.catch(() => undefined)
    void loadUserData()

    return () => {
      isMounted = false
    }
  }, [userId, syncRetryKey, refreshLists, showLists])

  // Pesées et modèles : la copie suit ce qui est affiché.
  useEffect(() => {
    if (userId && hasLoadedRemoteData) keepAccountCopy('weights', userId, bodyWeightEntries)
  }, [userId, hasLoadedRemoteData, bodyWeightEntries])

  useEffect(() => {
    if (userId && hasLoadedRemoteData) keepAccountCopy('templates', userId, templates)
  }, [userId, hasLoadedRemoteData, templates])

  // Au retour du réseau ou dans l'appli : envoyer ce qui attend, puis relire ce
  // qu'un autre appareil a pu ajouter.
  const hasUnsent = isOffline || waitingChanges.waiting > 0
  useEffect(() => {
    if (!userId || !hasLoadedRemoteData) {
      return
    }

    const stopWorkouts = workoutList.subscribe(showLists)
    const stopPlanned = plannedWorkoutList.subscribe(showLists)
    const refresh = () => {
      if (isOffline) {
        // Ouverte sans réseau : tout est à relire, pas seulement les séances.
        void weeklyGoalSetting.refresh(() => true)
        void healthProfileSetting.refresh(() => true)
        setSyncRetryKey((currentValue) => currentValue + 1)
        return
      }
      refreshLists().then(
        () => undefined,
        () => {
          // Toujours pas de réseau : on garde ce qui est affiché.
        },
      )
    }
    const stopReturn = onReturn(() => {
      if (!document.querySelector('form')) refresh()
    })
    window.addEventListener('online', refresh)
    // L'événement « online » manque souvent sur un réseau faible.
    const timer = hasUnsent
      ? window.setInterval(() => {
          if (document.visibilityState === 'visible' && navigator.onLine) refresh()
        }, 45_000)
      : undefined

    return () => {
      stopWorkouts()
      stopPlanned()
      stopReturn()
      window.removeEventListener('online', refresh)
      window.clearInterval(timer)
    }
  }, [userId, hasLoadedRemoteData, hasUnsent, isOffline, refreshLists, showLists])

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
      void showAlert({ message: "Vos séances ne sont pas encore chargées. Rechargez la page puis réessayez." })
      return false
    }

    try {
      await workoutList.save(workouts, nextWorkouts)
      showLists()
      return true
    } catch (error) {
      console.error(errorMessage, error)

      void showAlert({ message: `Vos séances n'ont pas pu être enregistrées. ${saveAdvice(error)}` })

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
      void showAlert({ message: "Vos séances ne sont pas encore chargées. Rechargez la page puis réessayez." })
      return false
    }

    try {
      await plannedWorkoutList.save(plannedWorkouts, nextPlannedWorkouts)
      showLists()
      return true
    } catch (error) {
      console.error(errorMessage, error)

      void showAlert({ message: `La modification du planning n'a pas pu être enregistrée. ${saveAdvice(error)}` })

      return false
    }
  }

  /** Enregistre une séance faite et la fête ; `false` si l'enregistrement a échoué. */
  const addWorkout = async (values: WorkoutFormValues, workoutId: string, plannedId?: string) => {
    const nextWorkouts = [
      { id: workoutId, ...values },
      // Même identifiant : un premier essai avait abouti sans qu'on le sache.
      ...workouts.filter((workout) => workout.id !== workoutId),
    ]

    const hasSaved = await saveWorkoutsSafely(
      nextWorkouts,
      'Erreur lors de la sauvegarde de la séance\u00a0:',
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

      // Prévue et faite : elle sort du planning, sinon elle resterait « à rattraper ».
      const planned = plannedDoneBy(plannedWorkouts, values, plannedId)
      if (planned) await handleDeletePlannedWorkouts([planned.id])
    }
    return hasSaved
  }

  const handleAddWorkout = async (values: WorkoutFormValues, workoutId: string, plannedId?: string) => {
    const hasSaved = await addWorkout(values, workoutId, plannedId)
    if (hasSaved) {
      // Démo : aucun compte ne viendra confirmer.
      if (!user) clearDraftIf((id) => id === workoutId)
      navigate('/workouts')
    }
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
      'Erreur lors de la modification de la séance\u00a0:',
    )

    if (hasSaved) {
      navigate(workoutsPath())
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
      message: `Voulez-vous vraiment supprimer «\u00a0${workoutToDelete.title}\u00a0»\u00a0? Cette action est définitive.`,
      confirmLabel: 'Supprimer',
      tone: 'danger',
    })

    if (!confirmed) {
      return false
    }

    const nextWorkouts = workouts.filter((workout) => {
      return workout.id !== workoutId
    })

    const hasDeleted = await saveWorkoutsSafely(
      nextWorkouts,
      'Erreur lors de la suppression de la séance\u00a0:',
    )
    // Supprimée avant d'être partie : son brouillon ne doit pas revenir.
    if (hasDeleted) clearDraftIf((id) => id === workoutId)
    return hasDeleted
  }

  /** Ajoute ou modifie une ou plusieurs séances prévues, en un seul envoi. */
  const handleSavePlannedWorkouts = async (changed: PlannedWorkout[]) => {
    const byId = new Map(changed.map((item) => [item.id, item]))
    // Retirée entre-temps (ici ou sur un autre appareil) : la saisie n'est pas perdue.
    const known = new Set(plannedWorkouts.map((item) => item.id))

    return savePlannedWorkoutsSafely(
      [
        ...changed.filter((item) => !known.has(item.id)),
        ...plannedWorkouts.map((item) => byId.get(item.id) ?? item),
      ],
      'Erreur lors de la sauvegarde du planning\u00a0:',
    )
  }

  const handleDeletePlannedWorkouts = async (ids: string[]) => {
    return savePlannedWorkoutsSafely(
      plannedWorkouts.filter((plannedWorkout) => !ids.includes(plannedWorkout.id)),
      'Erreur lors de la suppression du planning\u00a0:',
    )
  }

  const handleCompletePlannedWorkout = async (
    plannedWorkout: PlannedWorkout,
  ) => {
    // Validée après coup : elle a eu lieu le jour prévu, pas aujourd'hui.
    const today = getTodayDateKey()
    const isLate = plannedWorkout.date < today
    const doneOn = isLate ? plannedWorkout.date : today
    const day = new Date(`${doneOn}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

    const confirmed = await confirm({
      title: 'Marquer comme réalisée',
      message: `Ajouter «\u00a0${plannedWorkout.title}\u00a0» à vos séances, à la date ${isLate ? `du ${day}` : 'd’aujourd’hui'}\u00a0?`,
      confirmLabel: 'Marquer réalisée',
    })

    if (!confirmed) {
      return
    }

    const completedWorkout: Workout = {
      id: crypto.randomUUID(),
      title: plannedWorkout.title,
      category: plannedWorkout.category,
      date: doneOn,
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
      void showAlert({ message: "Vos séances ne sont pas encore chargées. Rechargez la page puis réessayez." })
      return
    }

    try {
      await Promise.all([
        workoutList.save(workouts, nextWorkouts),
        plannedWorkoutList.save(plannedWorkouts, nextPlannedWorkouts),
      ])
      showLists()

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
    const entry = bodyWeightEntries.find((item) => item.id === entryId)
    if (!entry) return

    const day = new Date(`${entry.date}T12:00:00`).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
    })
    const confirmed = await confirm({
      title: 'Supprimer la pesée',
      message: `Supprimer la pesée du ${day} (${String(entry.weight).replace('.', ',')} kg)\u00a0?`,
      confirmLabel: 'Supprimer',
      tone: 'danger',
    })
    if (!confirmed) return

    const nextEntries = bodyWeightEntries.filter((item) => item.id !== entryId)

    if (!user) {
      setBodyWeightEntries(nextEntries)
      syncProfileWeightToLatest(nextEntries)
      return
    }

    try {
      await deleteRemoteBodyWeightEntry(entryId, user.id)
      setBodyWeightEntries(nextEntries)
      syncProfileWeightToLatest(nextEntries)
    } catch (error) {
      console.error('Erreur lors de la suppression de la pesée :', error)

      void showAlert({ message: "La pesée n'a pas pu être supprimée. Vérifiez votre connexion et réessayez." })
    }
  }

  const handleDuplicateWorkout = (workout: Workout) => {
    const initialValues: WorkoutFormValues = {
      title: workout.title.replace(/( \(copie\))+$/, ''),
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

      void showAlert({ message: "Le modèle n'a pas pu être enregistré. Vérifiez votre connexion et réessayez." })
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

      void showAlert({ message: "Le modèle n'a pas pu être modifié. Vérifiez votre connexion et réessayez." })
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

      void showAlert({ message: "Le modèle n'a pas pu être supprimé. Vérifiez votre connexion et réessayez." })
    }
  }

  const areTemplatesPending = Boolean(user && templatesAskedFor !== user.id)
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
              Préparation de votre carnet sportif...
            </h1>

            <p className="mt-3 text-slate-600">On vérifie votre session.</p>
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
              Chargement de votre carnet sportif...
            </h1>

            <p className="mt-3 text-slate-600">
              On récupère vos séances, votre planning, vos objectifs et votre profil.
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

          {user && (
            <OfflineNotice
              isOffline={isOffline}
              waiting={waitingChanges.waiting}
              refused={waitingChanges.refused}
            />
          )}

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
              {isGoalWaiting && location.pathname === '/' ? 'Votre nouvel objectif' : 'Votre profil modifié'} est gardé sur
              cet appareil, mais n’a pas encore pu être envoyé à votre compte. Il repartira tout seul.
            </p>
          )}

          <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  workouts={workouts}
                  plannedWorkouts={plannedWorkouts}
                  weeklyGoal={weeklyGoal}
                  onWeeklyGoalChange={changeWeeklyGoal}
                  onAddWorkoutClick={() => navigate('/workouts/new')}
                  trialStatus={user && !entitlement.loading ? entitlement.status : 'premium'}
                  trialDaysLeft={entitlement.daysLeft}
                />
              }
            />

            <Route path="/auth" element={<AuthPage key={location.search} user={user} />} />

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
                  templates={templates}
                  onUpdateTemplate={handleUpdateTemplate}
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
                  isPending={areTemplatesPending}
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
                  isPending={areTemplatesPending}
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
              path="/planning/:plannedId/start"
              element={
                <StartPlannedPage plannedWorkouts={plannedWorkouts} templates={templates} workouts={workouts} />
              }
            />

            <Route
              path="/planning"
              element={
                <PlanningPage
                  plannedWorkouts={plannedWorkouts}
                  workouts={workouts}
                  templates={templates}
                  onSavePlannedWorkouts={handleSavePlannedWorkouts}
                  onDeletePlannedWorkouts={handleDeletePlannedWorkouts}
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
              element={<LiveSessionPage workouts={workouts} templates={templates} plannedWorkouts={plannedWorkouts} onUpdateTemplate={handleUpdateTemplate} onSave={addWorkout} />}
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

            <Route path="*" element={<NotFoundPage />} />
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

export default App

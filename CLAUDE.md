# Instructions de travail — Carnet de sport 🏃

Ce fichier est lu automatiquement au début de chaque session. Il contient les
règles à respecter dans ce dépôt.

Contexte de l'écosystème : voir **`ARCHITECTURE.md`** dans le dépôt
[vitrine-carnet](https://github.com/Lacharrogne/vitrine-carnet) (socle Supabase
partagé, SSO, modèle d'abonnement, garde-fous communs).

---

## ⚠️ Règle n°1 — tenir la main courante

**Tout changement doit être consigné dans `CHANGELOG.md`, dans le même commit
que le changement lui-même.** Jamais après coup, jamais « plus tard ».

Cette main courante est la mémoire du projet : une session future (assistant ou
humain) n'aura pas le contexte de celle qui a fait le changement. Le message de
commit dit *ce qui* a changé ; le CHANGELOG dit *pourquoi*, et ce que ça
implique.

Format d'une entrée — ajouter en **haut** du fichier, sous la date du jour :

```markdown
## AAAA-MM-JJ

### Titre court de la modification (#numéro de PR)

- **Ce qui change** : la modification, en une ou deux phrases concrètes.
- **Pourquoi** : le problème constaté, ou la demande à l'origine.
- **À savoir** : conséquence, limite connue, ou piège à éviter ensuite.
  *(ligne facultative, mais précieuse)*
```

Règles d'écriture : en français, du point de vue de l'utilisateur quand c'est
possible, et **sans jamais mentionner un nom de modèle d'IA**.

---

## Garde-fous de ce dépôt

À respecter pour ne pas rouvrir des bugs déjà corrigés :

- **Textes sans « effet IA »** : phrases concrètes qui disent ce que fait
  l'appli. Pas de tiret long « — » dans les textes (virgule, deux-points,
  point ou parenthèses ; « — » reste admis seul pour une case vide). Pas de
  formules creuses (« en toute sérénité », « sans prise de tête », « en un
  clic », « la puissance de… sans la complexité », « enfin », « le même
  soin », « pensé pour… pas pour… », « transformer votre… »). Pas d'emoji
  ✨ ni d'icône `Sparkles` pour décorer un titre ou un bouton.
- **Vouvoiement** dans tous les textes, comme dans les autres carnets, avec un
  ton chaleureux et sans jugement. Boutons à l'infinitif.
  `src/lib/politeTexts.test.ts` relit tous les textes.
- **Espaces insécables** avant « ? ! : ; € » » et après « « » : `&nbsp;` dans le
  JSX, `\u00a0` dans une chaîne (`src/lib/frenchSpaces.test.ts` le vérifie).
  Jamais dans un texte enregistré puis relu (`programText.ts`).
- **Aucun dialogue natif.** Zéro `window.confirm` / `prompt` / `alert` :
  utiliser le `DialogProvider` (`src/components/ui/DialogProvider.tsx`).
- **Grilles mobiles** : toujours des colonnes définies (`grid-cols-1`…), jamais
  un `grid` nu — sinon débordement horizontal et dézoom automatique sur mobile.
- **Stockage** : upsert + nettoyage ciblé, **jamais** « tout supprimer puis
  réinsérer » (ce motif a déjà causé des pertes de données).
- **Pas de colonne écrite sans migration** : un champ envoyé à Supabase doit
  exister en base.
- **PWA** : `beforeinstallprompt` se capte au chargement du module
  (`src/lib/installPrompt.ts`), jamais dans un `useEffect`.
- **Identité « Pop autocollant »** (thème **clair** depuis décembre 2026) :
  couleurs, polices et ombres passent par les jetons de `src/index.css`.
  Sur fond Électrique (`azur-400` à `600`), texte **blanc** ; texte bleu sur
  fond clair = `azur-600` ou plus foncé ; `slate` = encre. Ne pas réintroduire
  de classes « sombres » (`text-white` sur fond clair, `bg-slate-950`,
  `border-white/10`). Pas de dégradé ni de halo flou. Chloé :
  `public/chloe-buste.svg` et `public/favicon.svg` / `logo.png`.
- **Icônes** : SVG inline, pas de `lucide-react` dans ce dépôt.
- **Prix** : la seule source de vérité est `src/config.ts` du dépôt
  **vitrine-carnet**. Ne jamais réintroduire de config de prix ici.

---

## Carte du code

- **Point d'entrée** : `src/main.tsx` ; **`src/App.tsx` tient l'état global**
  (séances, planning, objectif hebdo, profil santé, pesées, modèles) et le
  passe aux pages en props, avec les routes.
- **Stockage** : `src/services/*Storage.ts` (Supabase : seules les différences calculées par `src/lib/syncDiff.ts` sont envoyées, et seules les lignes enlevées par la personne sont supprimées ; ne jamais supprimer « ce qui n'est pas à l'écran », une autre session a pu l'ajouter) ; le client Supabase et le stockage SSO sont dans
  `src/services/` (pas dans `lib/` comme ailleurs).
- **Sans réseau** : `src/lib/offlineList.ts` (testé) garde séances et planning sur l'appareil, plus les changements en attente ; branché par `src/services/accountLists.ts`. Dans `App.tsx`, enregistrer par `workoutList.save` / `plannedWorkoutList.save`, puis `showLists()`. `readStoredUser()` (`supabaseClient.ts`) donne la personne connectée sans réseau : une session vide renvoyée par Supabase ne veut **pas** dire déconnecté. Une requête sans jeton valide est bloquée par `guardedFetch`, sinon la base répondrait « aucune séance ». Pages préparées par `src/lib/offlineReady.ts`, bandeau `OfflineNotice.tsx`.
- **Mensurations hors ligne** : `src/lib/accountSync.ts` (testé, identique dans les recettes) envoie les différences avec le dernier état confirmé, gardé sur l'appareil ; branché par `src/lib/measurementsSync.ts`.
- **Afficher une donnée gardée sur l'appareil** : `useStoredValue` (`src/lib/useStoredValue.ts`, identique dans les recettes et le sport), jamais `useState` + `addEventListener` : un changement arrivé pendant l'ouverture passerait inaperçu, et l'enregistrement suivant effacerait le reste.
- **Conditions acceptées** : toute création de compte joint `acceptedTerms()` (`src/lib/terms.ts`, identique dans les 4 dépôts), derrière la case `components/ui/TermsCheckbox.tsx` (identique dans les 3 carnets). Sans elle, la base refuse le compte (migration 0039).
- **Page réservée** (le profil) : `components/AccountNeeded.tsx`, retour après connexion par `src/lib/returnPath.ts` (testé), identiques dans les recettes.
- **Mipops** (Turbo, Flemme, Chrono) : toujours par `src/components/Mipop.tsx`, fichiers et dimensions dans `src/data/mipops.json`, dessins dans `public/mipops/` (ne jamais les modifier). Un seul par écran, seulement sur un écran vide ou pour aider. Jamais à côté du poids, des mensurations ou des calories, ni pour une séance manquée, et jamais à la place de Chloé. `Mipop.tsx` et `src/lib/mipops.ts` sont identiques dans les 4 dépôts.
- **Listes longues** : Supabase rend au plus 1 000 lignes par lecture, sans prévenir. Toute liste qui grandit avec le temps se lit avec `readAllRows` (`src/lib/readAllRows.ts`, testé, identique dans les 3 carnets), triée sur une colonne unique en dernier.
- **Objectif et profil** : `src/services/accountSettings.ts` (réglages d'une seule fiche, `src/lib/syncedSetting.ts`, testé) : gardés sur l'appareil, seuls les champs changés sont envoyés, un échec est signalé puis renvoyé. Dans `App.tsx`, passer par `changeWeeklyGoal` / `changeHealthProfile`, jamais par `setWeeklyGoal` / `setHealthProfile` pour un changement fait par la personne.
- **Dépense quotidienne** : `getMaintenanceCalories` et `getCalorieTarget` (`caloriesService.ts`, testé) rendent toujours une fourchette `{ low, high }`, à afficher par `formatCalorieRange`. `calorieFormula` vaut `null` sans réponse : ne jamais en supposer une, et ne l'utiliser pour rien d'autre.
- **Valeurs envoyées à la base** : `src/lib/dbValues.ts` (testé). Les durées, l'objectif, la taille et l'âge sont des colonnes **entières** : passer par `packDuration` / `wholeBetween`, jamais un décimal brut. Message d'échec : `saveAdvice(error)`.
- **Calculs** : `src/services/*Service.ts` (séries, records, progression,
  équilibre musculaire, calories, XP…) et `src/lib/*` (séance en direct,
  récupération, mensurations), tests à côté.
- **Filtres des séances** : `src/lib/workoutFilter.ts` (testé). Ils vivent dans l'adresse ; après une modification, revenir par `workoutsPath()`. Ne jamais chercher un texte avec `includes`.
- **Noms d'exercices** : toute comparaison passe par `normalizeExerciseName` (accents, espaces), zone musculaire par `zoneForName` (testé). Distances : `formatDistance` de `src/utils/sportDetails.ts` (la natation est en mètres).
- **Erreurs d'un formulaire** : sous le champ, toutes à la fois, reliées par `aria-describedby` (`components/ui/FieldHint.tsx`), jamais dans une fenêtre. Champ : `FieldBlock` + `invalidProps` et `goToField` (`src/lib/fieldErrors.ts`). Séance, modèle et planning : `useWorkoutErrors`, règles dans `src/lib/workoutChecks.ts` (testé), avertissement non bloquant compris (`describeEmptyExercises`) ; `PopSlider` prend `error` et `required`, et `ref.edit()` ouvre sa saisie.
- **Charges au poids du corps, une seule fois** : `WorkoutCard` et la fiche ajoutent elles-mêmes le poids du corps ; leur passer `workouts`, jamais `statsWorkouts`.
- **XP et défis** : `xpService`, `missionService`, `challengeService` comptent tout l'historique, jamais le seul jour ou la seule semaine en cours, sinon le niveau redescend.
- **Petites fonctions communes** : dates du jour et de la semaine dans `src/lib/dateKeys.ts`, nombres saisis, volume et 1RM estimé dans `src/lib/sportNumbers.ts`, nom et photo dans `src/lib/userDisplay.ts`. Ne pas les réécrire dans une page.
- **Graphiques** : SVG maison dans `src/components/charts/` (couleurs dans `chartColors.ts`, largeur réelle via `useElementWidth`, bulle `ChartTooltip`), données calculées dans `src/lib/chartData.ts` (testé).
- **Morceaux de pages** : champs, cartes et fonctions propres à une page dans `src/components/planning/`, `progress/`, `workout-form/`, `body/`, `workout-detail/` ; routes de séance dans `src/components/WorkoutRoutes.tsx`.
- **Choix des exercices** : cartes illustrées `src/components/workout-form/ExercisePicker.tsx` (logique pure et testée dans `src/lib/exercisePicker.ts`). Illustrations de Chloé en pantin SVG dans `src/components/exercise-figures/` (deux positions par exercice décrites par angles avec `pose()`, un fichier par groupe musculaire dont `fessiers.ts` et `corpsEntier.ts`, plus `machines.ts` pour les machines, poulies et cadre Smith, noms identiques à `src/data/exerciseLibrary.ts`, cadre calculé par `figureGeometry.ts`). Tout nouvel exercice de la bibliothèque doit avoir son illustration, différente au repos des autres du groupe (test) ; une machine s'ajoute aussi à `MACHINES` dans `exerciseLibrary.ts` (filtre « Machines et poulies seulement »).
- **Curseurs** : `src/components/ui/PopSlider.tsx` (séries, reps, charge, repos via `workout-form/ExerciseSliders.tsx` ; durée, intensité, ressenti via `workout-form/SessionSliders.tsx` ; séance en direct via `live-session/LiveSetSliders.tsx`), conversions texte ↔ valeur dans `src/lib/sliderValues.ts` (testé).
- **Exercices en pleine séance** : `LiveSessionPage` ouvre le même `ExercisePicker` que le formulaire, pour ajouter ou remplacer ; règles dans `liveExerciseFromHistory` et `replaceExercise` de `src/lib/liveSession.ts` (testés).
- **Plage des charges** : maximum par exercice dans `src/data/exerciseLoads.ts` (toute machine doit y être, test), cran et agrandissement dans `src/lib/loadRange.ts`. Charge pas encore réglée : le curseur part de `getLastKnownWeight` (`progressiveOverloadService.ts`, testé), sinon de 0.
- **Autres sports** : `src/components/sport-details/` (cartes illustrées, curseurs, zones), commun au formulaire, aux modèles et au planning. Cartes par sport dans `src/data/sportActivities.ts`, dessins dans `exercise-figures/activities*.ts` (`rig()` place mains et pieds, test obligatoire), plages et allure calculée dans `src/lib/sportSliders.ts`, programme texte ↔ cartes et réglages dans `src/lib/programText.ts` (testés).
- **Minuteur** (`/minuteur`, HIIT et fractionné) : `src/pages/IntervalTimerPage.tsx`, écrans dans `src/components/live-session/Interval*.tsx`, déroulé pur et testé dans `src/lib/intervalTimer.ts` (horodatages, jamais de compteur), bips dans `src/lib/timerSound.ts`.
- **Séance pas enregistrée** : « Terminer » (direct et minuteur) enregistre par `addWorkout` d'`App.tsx`, puis ouvre la séance. Ne jamais effacer la copie locale (séance en direct, minuteur, brouillon) avant que l'enregistrement ait réussi. Ce qui reste sur le téléphone est listé par `src/lib/unfinishedWorkout.ts` (testé) et affiché par `src/components/UnfinishedWorkoutCard.tsx` (accueil, Séances). Brouillon du formulaire : même `id` que la future séance ; lire avec `loadOpenDraft(workouts)`, effacer avec `clearDraftIf` une fois la séance confirmée (`isConfirmed`), jamais d'après le nom.
- **Séances prévues répétées** : `src/lib/plannedSeries.ts` (testé). Une ligne par semaine, série reconnue par l'identifiant (`seriesKey`). Toute écriture du planning passe par `handleSavePlannedWorkouts` / `handleDeletePlannedWorkouts` d'`App.tsx`. Fenêtre à plusieurs réponses : `choose` de `useDialogs`.
- **Commencer une séance prévue** : `/planning/:id/start` (`StartPlannedPage`, même écran que les modèles : `StartSession`), règles dans `src/lib/plannedStart.ts` (testé). `addWorkout` d'`App.tsx` retire du planning la séance faite (`plannedId`, gardé dans la séance en direct et dans `location.state`).
- **Lancer une séance** : `src/lib/startChoices.ts` (testé, ordre des propositions) et `useQuickStart.ts` (départ direct), affichés par `components/StartWorkoutCard.tsx` sur l'écran de départ de `/seance-live` (première ligne d'Outils, jamais sur l'accueil). Le modèle passe toujours avant la dernière séance du même nom.
- **Progrès vers le modèle** : `src/lib/templateProgress.ts` (testé), carte `components/templates/TemplateProgressCard.tsx` sur la fiche de séance. Seules les hausses sont proposées : ne jamais recopier une séance entière dans un modèle.
- **Modèles** : `/templates` (liste, création), `/templates/:id/edit` (`EditTemplatePage`), `/templates/:id/start` (`StartTemplatePage` : réglages du jour avant la séance, cartes dans `src/components/templates/`), propositions de charge pures et testées dans `src/lib/templateAdjust.ts`. Pastilles « Partir d'un modèle » : `TemplateChips`, dans l'ajout de séance (via `location.state`, pour survivre à un rechargement) et le planning.
- **Poids du corps** : `src/lib/bodyweightLoad.ts` (part du corps soulevée par exercice, pesée du jour de la séance, testé). Seules les statistiques le voient : `statsWorkouts` dans `App.tsx` et `useWorkoutWithLoads` ; formulaires et stockage gardent la saisie brute.
- **Machines à assistance** (tractions et dips assistés) : `src/lib/assistance.ts`, testé. Le poids noté est l'aide de la machine : charge réelle = poids du corps moins l'aide, progression = moins d'aide. Toujours afficher une charge avec `displayLoad(exercise)`, jamais `displayWeight(exercise.weight)`, et ne jamais utiliser l'aide notée comme une charge.
- **Démo** : `src/data/*` (séances, planning et pesées d'exemple).
- **Liens vers les autres carnets** : `src/config/ecosystemLinks.ts` (un seul
  fichier).
- **Passerelle** : `RecoveryMealCard` ouvre les recettes triées par protéines.
- **Retour dans l'appli** : `src/lib/onReturn.ts` relit le compte après 30 s d'absence, sans toucher à une saisie en cours. Code identique dans les 3 carnets.
- **Rappels du jour** : `src/lib/reminders.ts` (réglage, une fois par jour) + `src/components/playful/DailyReminder.tsx`, alimentés par `src/lib/sportReminders.ts` sur la page d'accueil. Rappel affiché dans l'app.
- **Notifications** : `src/lib/push.ts` (testé), `components/playful/PushCard.tsx` et `public/push-sw.js`, identiques dans les 3 carnets. Le choix reste sur l'appareil ; ce qui est envoyé est décidé par la base (`push_messages_due`, migration 0033) et envoyé par la fonction `send-push` (dépôt vitrine-carnet). Toute déconnexion passe d'abord par `pausePush`.
- **Style commun** : `src/pop.css` (`pop-hero`, `pop-title`, `pop-eyebrow`, `pop-card`, `pop-tile`, `pop-stat`, `pop-mini`, `pop-btn*`, `pop-field`, `pop-choice`, `pop-menu*`, `pop-tabbar`), couleurs du carnet dans `--brand*` (`src/index.css`). Utiliser ces classes avant d'écrire un nouveau style de carte, de bouton ou de champ. Composants : `ui/StatCard.tsx`, `ui/PopDropdown.tsx`, `ui/NavDrawer.tsx`, barre d'onglets `BottomNav.tsx`. `pop.css` et les trois composants `ui/` sont identiques dans les 3 carnets : une modification se reporte partout.
- **Titre de l'onglet** : une page ne touche jamais `document.title`. Son titre s'ajoute à `src/lib/pageTitles.ts`, le nom de ce qu'elle montre passe par `useTitleName` (`src/lib/pageTitle.ts`, testé, identique dans les 3 carnets). Jamais de montant, de pseudo ni de donnée personnelle. Toute nouvelle page s'ajoute aussi à `e2e/titres.spec.ts`.
- **Nouvelle page** : l'ajouter à `App.tsx` **et** à `vercel.json`, sinon elle répond 404 au rechargement (`src/lib/siteRoutes.test.ts` le vérifie). Adresse inconnue : `public/404.html` (même modèle dans les 4 dépôts, aux couleurs près), et `NotFoundPage.tsx` dans l'appli.
- **Erreurs signalées** : `src/lib/errorReporting.ts` envoie les plantages et les `console.error` à la console d'administration ; `isExpected` (`errorThrottle.ts`, testé, identique dans les 4 dépôts) écarte les situations normales. Page absente après une mise en ligne : `src/lib/chunkReload.ts`, appelé par `ErrorBoundary`. Dans `vercel.json`, ne pas renvoyer `/assets/` vers `index.html`.
- **Animations ludiques** : `src/lib/playful.ts` (`data-burst`, `burstAtCenter`, `celebrate`, réglage local) et `src/components/playful/` (`ChloeBust`, `ChloePeek`, `PlayfulToggle`, `CelebrationHost` monté dans `main.tsx`). Code identique dans les 4 dépôts : une modification se reporte partout.
- **Fenêtres** : toujours par `useDialogs()`, sinon par `src/components/ui/DialogShell.tsx` (nom lu, focus gardé puis rendu, Échap ; code dans `src/hooks/useDialogA11y.ts`, les deux identiques dans les 3 carnets). Ne jamais écrire un `role="dialog"` bloquant à la main ; l'élément le moins risqué porte `data-dialog-focus`. Test clavier : `expectKeyboardDialog` (`e2e/fakeAccount.ts`).
- **Gestes importants** : `e2e/seances.spec.ts` rejoue dans un navigateur ce qui ne doit jamais casser (`npm run e2e`, contrôle « Gestes importants » sur GitHub, captures jointes en cas d'échec). `e2e/fakeAccount.ts` (fausse base en mémoire, coupure du réseau), `e2e/vite.preview.ts`, `playwright.config.ts` et `tsconfig.e2e.json` sont identiques dans les 3 carnets. Un geste corrigé après un bug mérite son test ici ; vérifier qu'il échoue quand on casse le code.

## Méthode de travail

1. Développer sur une branche, jamais directement sur `main`.
2. **Vérifier que ça compile** avant de proposer quoi que ce soit :
   ```bash
   VITE_SUPABASE_URL="https://demo.supabase.co" VITE_SUPABASE_ANON_KEY="demo" npm run build
   ```
   Puis rejouer les gestes importants : `npx playwright install chromium` (une fois), `npm run e2e`.
3. Mettre à jour `CHANGELOG.md` **dans le même commit**.
4. Ouvrir une PR, puis **vérifier chaque merge un par un** (ne pas supposer
   qu'un lot de PR est passé — cette erreur a déjà été commise).

## État connu

Les problèmes identifiés et non encore corrigés sont suivis dans les **issues
GitHub** de ce dépôt, et récapitulés dans le tableau de bord
[vitrine-carnet#10](https://github.com/Lacharrogne/vitrine-carnet/issues/10).
Consulter les issues ouvertes avant de proposer des améliorations : le socle
(SSO, paiement, entitlement) est **déjà construit et fonctionne**.

# Journal des changements — Carnet de sport 🏃

Main courante du carnet : **ce qui a été fait, quand, et pourquoi**.
Ordre antéchronologique (le plus récent en haut).

> Chaque modification est consignée ici **dans le même commit** que le
> changement. Voir `CLAUDE.md` pour le format et la règle.
>
> Ce journal démarre le 2026-08-23 ; l'historique antérieur est dans `git log`.

---

## 2027-01-01

### Les signes ? ! : ; ne passent plus seuls à la ligne (#129)

- **Ce qui change** : tous les textes utilisent une espace insécable avant ? ! : ; € » et après «, et un test le vérifie à chaque modification (`src/lib/frenchSpaces.test.ts`, repris de la vitrine).
- **Pourquoi** : sur l'accueil, le « ? » de « Combien de minutes voulez-vous bouger ? » se retrouvait seul sur sa ligne.
- **À savoir** : les débuts de notes enregistrés avec une séance (« Objectif prévu : », « Détail : ») et le programme des autres sports gardent leur espace simple : ils sont relus ensuite.

### Un modèle ouvert directement ne renvoie plus à la liste (#129)

- **Ce qui change** : « Démarrer » et « Modifier » un modèle attendent que les modèles soient arrivés du compte avant de le dire introuvable.
- **Pourquoi** : après un rechargement, si les modèles arrivaient après les séances, la page renvoyait à la liste. Trouvé en relançant les tests.

### Un exercice sans rien de noté est signalé avant d'enregistrer (#129)

- **Ce qui change** : au-dessus du bouton « Enregistrer », un message nomme les exercices sans séries, répétitions ni charge. La séance s'enregistre quand même.
- **Pourquoi** : un exercice vide passait sans qu'on le remarque, et ne comptait dans aucun progrès.
- **À savoir** : seulement pour une séance : un modèle ou une séance prévue peut attendre le jour même pour ses chiffres.

### La charge part de la dernière connue, ou de 0 (#129)

- **Ce qui change** : sur une charge pas encore réglée, « + » et « − » partent de la dernière charge notée pour cet exercice, même si elle date de plusieurs séances, et de 0 s'il n'y en a pas. Même règle dans le formulaire, les modèles et la séance en direct.
- **Pourquoi** : le premier « + » passait à 44,5 kg sur un exercice jamais chargé.

### Un titre pour une semaine pas encore commencée (#129)

- **Ce qui change** : sans aucune minute notée cette semaine, la carte de l'objectif titre « Votre semaine n’a pas encore commencé ».
- **Pourquoi** : « Continuez sur votre lancée » s'affichait à 0 %.

### « Machines et poulies seulement » (#129)

- **Ce qui change** : l'interrupteur du choix d'exercices s'appelle maintenant « Machines et poulies seulement ».
- **Pourquoi** : éteint, il laissait croire que les machines étaient cachées alors qu'elles étaient affichées.

### « sur 1 série » : le singulier est accordé (#129)

- **Ce qui change** : l'analyse d'une séance, la carte d'une séance et l'objectif de la semaine accordent « série » et « minute » avec leur nombre (`src/lib/countLabel.ts`).
- **Pourquoi** : l'analyse écrivait « sur 1 séries ».

### Chaque page a son titre d'onglet (#128)

- **Ce qui change** : l'onglet dit « Nom de la page · Carnet de sport » partout, avec le nom de la séance ou du modèle quand il y en a un.
- **Pourquoi** : seules quatre pages avaient leur titre, et la liste des séances gardait « Séance en direct » après une séance.
- **À savoir** : Les titres sont dans `src/lib/pageTitles.ts`, écrits par `src/lib/pageTitle.ts` (identique dans les 3 carnets). Un nom qui contient un montant, une adresse e-mail ou un téléphone est remplacé par le titre général. `e2e/titres.spec.ts` parcourt toutes les pages, retour arrière compris, et échoue si une page de `App.tsx` y manque.

### La dépense quotidienne suit la formule de votre choix (#127)

- **Ce qui change** : « Votre profil de base » a un champ facultatif « Formule utilisée pour l'estimation » (femme, homme, je préfère ne pas répondre). Maintien, cible et dépense estimée suivent ce choix. Sans réponse, ils donnent une fourchette entre les deux formules.
- **Pourquoi** : le carnet appliquait la formule d'un homme à tout le monde et demandait de retirer soi-même environ 260 kcal, un écart qui change en plus avec le niveau d'activité (de 200 à 315 kcal).
- **À savoir** : demande la migration `0042` et la politique de confidentialité à jour (vitrine-carnet #82), **à passer avant** la mise en ligne : sans la colonne, l'enregistrement du profil échouerait. « Je préfère ne pas répondre » n'enregistre rien et efface le choix précédent. Les profils déjà remplis passent donc à la fourchette. Les calories des séances ne dépendent pas de la formule. `TERMS_VERSION` passe à `2027-01-01`, comme la politique.

### Les derniers tutoiements passent au « vous » (#126)

- **Ce qui change** : la note des calories, les défis « Semaine variée » et « Pratiquez au moins 3 sports », et la mission « Varier les sports » vouvoient, comme le reste.
- **Pourquoi** : quatre textes avaient échappé au passage au « vous ».
- **À savoir** : `src/lib/politeTexts.test.ts` relit tous les textes du carnet et échoue si un « tu » revient. Les trois autres dépôts ont été relus aussi : rien à corriger.

### Un contour bleu montre où est le focus (#125)

- **Ce qui change** : au clavier, le bouton, le lien ou le champ qui a le focus porte un contour bleu, dans les fenêtres comme dans les pages.
- **Pourquoi** : le sport n'avait que le trait noir du navigateur, confondu avec la bordure des boutons. Avec Tab, on ne voyait pas si « Annuler » ou « Supprimer » était choisi.
- **À savoir** : le contour n'apparaît pas au toucher ni à la souris sur un bouton.

### Les fenêtres s'utilisent entièrement au clavier (#124)

- **Ce qui change** : chaque fenêtre (« Supprimer la séance », « Terminer la séance ? », menu du téléphone…) s'ouvre avec le focus sur « Annuler » ou « Fermer », garde Tab à l'intérieur, se ferme avec Échap et rend le focus au bouton d'origine. Son titre est lu par les lecteurs d'écran. Toutes passent par `components/ui/DialogShell.tsx`.
- **Pourquoi** : sur « Supprimer la séance », trois appuis sur Tab menaient au lien « Planning » du pied de page, derrière la fenêtre.
- **À savoir** : si le bouton d'origine disparaît (ligne supprimée, liste vidée), le focus va sur le titre de la page, sans faire défiler. Il attend la réponse de la base, et s'arrête dès que la personne touche l'écran ou le clavier. Le fond grisé ferme toujours la fenêtre à la souris, mais n'est plus un bouton au clavier.

## 2026-12-31

### Nouvelle version des conditions envoyée à l'inscription (#123)

- **Ce qui change** : l'inscription envoie la version `2026-12-31` au lieu de `2026-12-29`.
- **Pourquoi** : la politique de confidentialité de lescarnets.app a changé ce jour-là (vitrine-carnet #78) : elle cite la date et la version des conditions acceptées.

### Conditions à accepter à l'inscription, et le profil dit pourquoi il faut un compte (#122)

- **Ce qui change** : créer un compte demande de cocher « J'accepte les conditions d'utilisation et la politique de confidentialité » ; la version acceptée part avec l'inscription. Sans compte, « Mon profil » explique à quoi sert le compte et propose deux boutons identiques, « Créer mon carnet » et « J'ai déjà un compte », puis on revient au profil après connexion.
- **Pourquoi** : le formulaire ne mentionnait pas les conditions, contrairement à celui de lescarnets.app.
- **À savoir** : la version vit dans `src/lib/terms.ts`, identique dans les 4 dépôts. La base note la date et refuse un compte sans acceptation une fois la migration `0039` (vitrine-carnet) passée. Les comptes créés avant n'ont pas d'acceptation enregistrée. Le profil est la seule page réservée du carnet : les autres s'ouvrent en mode démo.

## 2026-12-29

### Turbo et Flemme accueillent les écrans vides (#121)

- **Ce qui change** : un Mipop remplace l'emoji quand il n'y a encore aucune séance (Séances) ou un planning vide (une séance manquée reste sans personnage).
- **Pourquoi** : ces personnages jouent déjà dans les vidéos des Carnets, et un écran vide doit donner envie de commencer.
- **À savoir** : les dessins de `public/mipops/` ne se modifient pas. `offlineReady.ts` les garde d'avance pour les écrans ouverts sans réseau. Jamais de Mipop près du poids, des mensurations ou des calories. Chloé reste la mascotte principale.

### Une séance enregistrée n'est plus signalée « pas encore enregistrée » (#120)

- **Ce qui change** : le bandeau « Séance pas encore enregistrée » ne revient plus après un enregistrement réussi. Le brouillon et la séance portent le même identifiant : « Relire et enregistrer » complète la même séance et n'en crée pas une deuxième. En cas d'échec, la saisie reste. Sans réseau, le brouillon est gardé sans bandeau (la séance est déjà dans la liste, en attente), puis effacé quand le compte l'a reçue.
- **Pourquoi** : à la première séance d'un sport, la progression passe d'elle-même de « Première séance » à « Stable » dès que la séance entre dans la liste. Le formulaire, encore affiché une fraction de seconde, y voyait une modification et réécrivait le brouillon juste après son effacement. La durée tapée sans valider n'y était pour rien.
- **À savoir** : le formulaire n'écrit plus rien dès l'envoi et n'efface pas son brouillon : `showLists` d'`App.tsx` le fait quand `workoutList.isConfirmed` le dit. Un brouillon gardé avant cette version n'a pas d'identifiant : on ne peut pas savoir s'il est déjà enregistré, il faut le supprimer à la main une fois.

## 2026-12-28

### Le Carnet de sport passe au vouvoiement (#119)

- **Ce qui change** : toute l'appli dit « vous » : pages, menus, fenêtres, messages d'erreur, rappels, défis, badges, conseils, carte des notifications, description du site et de l'appli installée. Quelques phrases sont reformulées pour rester chaleureuses, par exemple « Beau travail ! » à la place de « Tu gères ! ».
- **Pourquoi** : lescarnets.app, les recettes et le budget vouvoient déjà. On changeait de ton en passant de l'un à l'autre.
- **À savoir** : seuls les textes changent, ni les calculs ni ce que la personne a saisi. Les boutons restent à l'infinitif. L'option `tutoiement` de `PushCard` et de `buildTrialReminder` est retirée dans les 3 carnets.

### Planning et profil : erreurs affichées sous les champs (#118)

- **Ce qui change** : au planning, le nom, la date et la durée à corriger sont signalés ensemble, sous chaque champ, avec le curseur placé dans le premier. Au profil, même chose pour le pseudo ; une photo refusée (pas une image, ou plus de 3 Mo) le dit sous le bouton dès le choix du fichier.
- **Pourquoi** : ces deux pages ouvraient encore une fenêtre, une erreur à la fois. Une photo trop lourde n'était refusée qu'à l'enregistrement.
- **À savoir** : `useWorkoutErrors` est commun à la séance, au modèle et au planning. « Choisir une image » s'atteint maintenant au clavier (il était masqué). Dans les tests, une date relative se calcule à l'heure de Paris, sinon elle est fausse entre minuit et 1 h.

### Erreurs affichées sous les champs d'une séance (#117)

- **Ce qui change** : à l'enregistrement, chaque champ à corriger porte son message (nom, durée, date), tous en même temps. La page remonte au premier et y place le curseur. Un message part dès que son champ est corrigé. Le nom et la durée sont marqués « (obligatoire) » dès l'ouverture.
- **Pourquoi** : une fenêtre annonçait une seule erreur à la fois. Après « OK », la page restait en bas, plus de 1 500 px sous le champ à remplir, et la position du clavier était perdue.
- **À savoir** : le formulaire est commun à l'ajout, à la modification et aux modèles, qui en profitent aussi. Règles dans `src/lib/workoutChecks.ts` (testé).

### Page « Cette page n'existe pas » (#116)

- **Ce qui change** : une adresse inconnue affiche une page avec Chloé, un retour à l'accueil et des liens vers les trois carnets, avec un vrai code 404.
- **Pourquoi** : une adresse inconnue répondait comme une page normale (code 200), puis renvoyait à l'accueil sans explication. Les moteurs de recherche pouvaient garder de fausses pages.
- **À savoir** : `vercel.json` cite maintenant chaque page. Une nouvelle page de `App.tsx` doit y être ajoutée, sinon elle répond 404 au rechargement ; `src/lib/siteRoutes.test.ts` le vérifie.

### Exemples de pseudo fictifs (#115)

- **Ce qui change** : le champ Pseudo, à l'inscription et dans le profil, montre « Ex : Julie, Sportif du dimanche... ».
- **Pourquoi** : l'ancien exemple reprenait un vrai prénom et un vrai nom.
- **À savoir** : aucun exemple de formulaire ne doit contenir d'information personnelle.

### « Tarifs » mène aux prix (#114)

- **Ce qui change** : le lien « Tarifs » du pied de page ouvre les prix de lescarnets.app. « Mon abonnement » ouvre toujours l'espace personnel.
- **Pourquoi** : les deux liens menaient à l'espace personnel, qui demande de se connecter avant de montrer un prix.

### Depuis la démo, « Créer mon carnet » ouvre l'inscription (#113)

- **Ce qui change** : le bouton du bandeau « Mode démo » ouvre directement « Créer ton compte ». À l'inscription, la page annonce « Commence ton carnet de sport » au lieu de « Retrouve ton suivi sportif partout ». Sur téléphone, le formulaire passe avant la présentation.
- **Pourquoi** : le bouton menait à l'onglet Connexion, avec un texte écrit pour quelqu'un qui a déjà un compte.
- **À savoir** : un bouton qui invite à créer un compte pointe vers `/auth?inscription`, « Se connecter » vers `/auth`. Passer de l'une à l'autre change bien d'onglet. Test sur téléphone et ordinateur.

## 2026-12-27

### Mensurations : rien ne se perd pendant le chargement (#112)

- **Ce qui change** : une mensuration notée pendant la toute première lecture du compte est gardée avec les autres, et l'écran affiche toujours la dernière version.
- **Pourquoi** : même défaut que dans le planning des recettes, trouvé pendant un tour de vérification : un changement arrivé entre l'affichage et la mise à l'écoute passait inaperçu.
- **À savoir** : `useStoredValue` et `accountSync` sont identiques dans les recettes.

### Planning : la prochaine séance reste visible (#111)

- **Ce qui change** : quand rien n'est prévu cette semaine ni la suivante, « Ton programme » montre la première semaine où il y a une séance. Les autres restent derrière « Voir les semaines suivantes ».
- **Pourquoi** : tour du site avec le compte test. Une série dont on retirait la première séance laissait une liste vide avec un seul bouton, comme si tout avait disparu.

### « Démarrer une séance » passe dans Outils (#110)

- **Ce qui change** : la carte de départ quitte l'accueil. « Démarrer une séance » est la première ligne d'Outils, dans le menu et sur la page, et dans les actions rapides. L'écran de départ de la séance en direct devient cette liste : séance prévue aujourd'hui, modèles de tous les sports, puis séance libre.
- **Pourquoi** : retour de l'utilisateur, la carte prenait trop de place et alourdissait l'accueil.
- **À savoir** : il n'y a plus qu'un seul écran de départ (`/seance-live`). Ne pas remettre cette liste sur l'accueil.

### Lancer sa séance depuis l'accueil, garder ses progrès dans le modèle (#109)

- **Ce qui change** : l'accueil s'ouvre sur « Démarrer une séance » : la séance prévue aujourd'hui, puis les modèles, la séance faite il y a le plus longtemps en tête. Un toucher ouvre la séance en direct. Après « Terminer », la fiche propose de garder les progrès dans le modèle (charge, reps, séries), exercice par exercice. « Repars d'une séance connue » part maintenant du modèle.
- **Pourquoi** : retour d'une vraie séance à la salle. Il fallait chercher le modèle avant de lancer, et les charges montées pendant la séance n'arrivaient jamais dans le modèle. Un exercice sauté ou des reps en moins par fatigue ne doivent pas y entrer : l'ancien « Repars d'une séance connue » reprenait pourtant la dernière séance telle quelle, baisses comprises.
- **À savoir** : seules les hausses sont proposées. Une charge montée garde les reps du modèle comme objectif. Une charge tenue sur moins de la moitié des séries est montrée sans être cochée, comme les exercices ajoutés. Sans réponse, la question est posée au prochain départ. Séance et modèle sont reliés par le nom et le sport. Une séance prévue garde une copie des charges du jour où elle a été notée : elle suit les progrès entrés depuis dans le modèle.

### Moins de déploiements Vercel (#108)

- **Ce qui change** : les branches de travail `claude/…` ne créent plus d'aperçu Vercel. Seul `main` est mis en ligne.
- **Pourquoi** : le 26 décembre, la limite quotidienne de déploiements a été atteinte et une mise en ligne du Carnet de recettes a été refusée. Ces aperçus, protégés par une connexion, ne servaient pas.
- **À savoir** : réglage `git.deploymentEnabled` de `vercel.json`, le même dans les 4 dépôts. Une branche `claude/…` n'a plus de contrôle « Vercel » sur sa PR. Un déploiement refusé pour cause de limite ne repart pas seul : il faut un nouveau commit sur `main` ou « Redeploy » dans Vercel.

## 2026-12-26

### Une séance prévue sans exercice s'ouvre sur les cartes (#107)

- **Ce qui change** : démarrer en direct une séance du planning qui n'a pas d'exercice ouvre le choix en cartes illustrées.
- **Pourquoi** : elle démarrait sur un exercice sans nom, à taper au clavier, alors qu'une séance libre ouvre déjà les cartes (#106).

### Séance en direct : ajouter ou remplacer un exercice en touchant une carte (#106)

- **Ce qui change** : pendant une séance en direct, « + Ajouter un exercice » ouvre les cartes illustrées de Chloé (recherche, groupes musculaires, tes habituels). L'exercice arrive avec les reps et la charge de ta dernière fois. Un bouton « Remplacer » met un autre exercice à la place, pour les séries qui restent.
- **Pourquoi** : à la salle, il fallait taper le nom au clavier, puis tout régler. Un nom écrit autrement ne retrouvait ni la dernière charge ni le bon groupe musculaire. Et quand une machine était prise, il fallait retirer l'exercice et en recréer un en bas de la liste.
- **À savoir** : les séries déjà cochées avant un remplacement restent enregistrées sous leur exercice. Un exercice absent de la bibliothèque s'ajoute par la recherche, et le nom se modifie toujours dans la séance. Une séance libre s'ouvre directement sur les cartes.

### Séance en direct : « Terminer » reste visible en descendant (#106)

- **Ce qui change** : le chrono et le bouton « Terminer » restent affichés sous la barre du haut quand on fait défiler la séance.
- **Pourquoi** : ils se glissaient derrière cette barre, il fallait remonter tout en haut pour terminer.

### Commencer une séance prévue (#105)

- **Ce qui change** : l'accueil, le planning et le rappel du jour ont un bouton « Commencer ». Il reprend les exercices préparés, sinon ceux du modèle du même nom, sinon ceux de la dernière séance de ce nom, puis lance le direct ou le formulaire. Une fois enregistrée, la séance quitte le planning toute seule.
- **Pourquoi** : le planning n'était relié à rien. Une séance prévue puis faite en direct restait « À rattraper », et la marquer réalisée la comptait deux fois.
- **À savoir** : une séance lancée sans passer par le planning retire aussi celle du même nom et du même sport prévue ce jour-là, jamais un autre jour. Règles dans `src/lib/plannedStart.ts`. « Marquer réalisée » reste, pour une séance faite sans rien détailler. Aucun changement en base.

### Répéter une séance chaque semaine dans le planning (#104)

- **Ce qui change** : une séance prévue peut revenir chaque semaine pendant 4, 8 ou 12 semaines. Modifier ou supprimer demande si on touche seulement cette séance ou aussi les suivantes ; changer le jour décale toute la suite. Une série se prolonge depuis « Modifier ».
- **Aussi** : le planning est rangé par semaine (les plus lointaines sont repliées), les dates affichent le jour, « Tout retirer » vide les séances à rattraper, et « Modifier » amène au formulaire, qui restait hors de l'écran sur téléphone. Les chiffres du haut comptent la semaine en cours.
- **Pourquoi** : avec un programme fixe, il fallait ressaisir les mêmes séances toutes les semaines.
- **À savoir** : chaque semaine est une vraie ligne de `planned_workouts`, donc rappels, notifications et hors ligne marchent sans changement en base. Le lien entre elles est dans l'identifiant (`abc`, puis `abc~xxxx`) : `src/lib/plannedSeries.ts`.

### Un lien direct vers l'inscription (#103)

- **Ce qui change** : l'adresse `/auth?inscription` ouvre le formulaire d'inscription. Sans ce mot, la page s'ouvre toujours sur la connexion.
- **Pourquoi** : « Créer mon compte » et « Essayer gratuitement », sur lescarnets.app, menaient à l'écran de connexion. Il fallait trouver soi-même l'onglet d'inscription.
- **À savoir** : les adresses utilisées par la vitrine sont dans son `src/config.ts` (`signupUrl`).

## 2026-12-25

### Se déconnecter n'agit que sur l'appareil utilisé (#102)

- **Ce qui change** : « Se déconnecter » ferme la session de cet appareil seulement. Les quatre sites restent liés dans le même navigateur.
- **Pourquoi** : la déconnexion fermait toutes les sessions du compte. Se déconnecter sur l'ordinateur obligeait à se reconnecter sur le téléphone.
- **À savoir** : `signOut` de Supabase agit partout par défaut, toujours préciser `scope: 'local'`. Pour fermer les autres appareils (téléphone perdu), il faut changer de mot de passe depuis le Hub.

### Photo de profil effacée pour de bon (#101)

- **Ce qui change** : une photo de profil retirée ou remplacée est effacée du stockage.
- **Pourquoi** : le fichier restait stocké et visible par toute personne ayant gardé son adresse.
- **À savoir** : les photos remplacées avant cette version restent stockées. Le sport et les recettes rangent leurs photos dans le même dossier `avatars`, avec un fichier chacun.

### Boutons nommés pour les lecteurs d'écran (#100)

- **Ce qui change** : « Modifier » et « Supprimer » disent de quelle séance prévue ou de quel exercice il s'agit.
- **Pourquoi** : une liste de boutons tous annoncés « Supprimer » ne permet pas de savoir lequel on touche.

### Durées écrites partout pareil (#99)

- **Ce qui change** : l'accueil et la progression écrivent « 2 h 30 », comme les autres pages, au lieu de « 2h30 ».
- **Pourquoi** : les deux écritures se côtoyaient sur la même page.

### Séance en direct et minuteur : rien ne se perd sans demander (#98)

- **Ce qui change** :
  - Les séries cochées d'un exercice sans nom sont enregistrées sous « Exercice 2 » (son rang), au lieu de disparaître.
  - « Retirer l'exercice » demande confirmation si des séries sont cochées.
  - « Refaire la même », à la fin du minuteur, prévient que la séance finie n'est pas encore enregistrée.
  - « Continuer », après avoir touché « Arrêter », relance le minuteur ; il restait en pause.
  - Le bip de fin de repos sonne aussi sur iPhone.
  - Un repos s'affiche « 1 min 25 » dans la fiche, plus « 85 s ».
  - Avis et cartes de chiffres : plus de débordement sur petit écran avec texte agrandi.
- **Pourquoi** : troisième essai complet du site en ligne. Une touche de trop effaçait le travail d'une séance.
- **À savoir** : le son du repos passe maintenant par `src/lib/timerSound.ts`, réveillé à chaque série cochée. Le fichier créait avant un son hors de tout toucher, ce que les iPhone refusent.

### Petites corrections après un essai complet sur le site en ligne (#97)

- **Ce qui change** :
  - **Séance en direct** : « Dernière fois » remonte à la dernière séance où l'exercice a des séries notées, au lieu d'afficher « ? × ? ».
  - **Allure** : « 6 », « 5:43 » ou « 25,5 » tapés seuls s'enregistrent avec leur unité (« 6:00/km », « 25,5 km/h »).
  - **Mensurations** : les valeurs s'écrivent avec une virgule, et l'axe de la courbe ne répète plus le même nombre.
  - **Objectif de la semaine** : la touche Entrée l'enregistre.
- **Pourquoi** : le site en ligne a été essayé fonction par fonction avec un compte de test, dans les douze sports.

### Toutes les fonctions du carnet testées une par une (#96)

- **Ce qui change, côté séances** : la recherche comprend les accents, les pluriels et les mots dans le désordre (« couche devel » trouve « Développé couché »), le sport, l'intensité et le mois. Recherche, sport et tri restent en place quand on ouvre une séance, qu'on revient ou qu'on recharge. Temps total, moyenne et records suivent les séances affichées.
- **Ce qui change, côté chiffres** : la semaine et le mois en cours sont comparés au même jour de la période d'avant, plus à une période entière. Le niveau ne redescend plus la nuit et un défi gagné le reste. « Developpe couche » et « Développé couché » forment un seul exercice. « Curl » compte pour les biceps, plus pour les jambes. Trail, randonnée, VTT et HIIT comptent dans le cardio de « Mon corps ». Sur l'accueil, le volume des tractions et des pompes n'ajoute plus deux fois le poids du corps.
- **Ce qui change, côté saisie** : une séance ne peut plus être datée du futur, une séance prévue validée en retard garde son jour, « Première séance » n'est proposé que pour un nouveau sport, les mesures prises le même jour se complètent au lieu de s'effacer, une mesure impossible est signalée. Les modèles de natation affichent des mètres. L'export est tout en français et contient l'idée d'amélioration.
- **Pourquoi** : revue complète demandée, chaque page et chacun des 12 sports essayés comme un utilisateur.
- **À savoir** : la dépense quotidienne suit la formule pour un homme (le profil ne demande pas le sexe) ; la page l'écrit et donne l'écart pour une femme. L'XP affichée peut changer une fois, parce qu'elle compte maintenant tout l'historique.

### Un onglet resté ouvert récupère la nouvelle version (#95)

- **Ce qui change** : après une mise en ligne, ouvrir une page depuis un onglet resté ouvert recharge le carnet une fois, puis affiche la page. Les fichiers disparus répondent maintenant « introuvable » au lieu de la page d'accueil. Les situations normales (mot de passe faux, session expirée, réseau coupé) ne sont plus signalées comme des erreurs.
- **Pourquoi** : la console montrait « Cannot read properties of undefined (reading 'default') », « Unexpected token '<' » et « Failed to fetch dynamically imported module ». Le rechargement existait déjà, mais il retenait l'erreur et React plantait avant qu'il ait lieu.
- **À savoir** : `src/lib/chunkReload.ts` est appelé par `ErrorBoundary`, donc seulement pour une page à afficher. Un chargement en arrière-plan qui échoue ne recharge rien. La liste des situations normales est dans `isExpected` (`errorThrottle.ts`), identique dans les 4 dépôts.

### Gestes importants rejoués avant chaque fusion (#94)

- **Ce qui change** : à chaque proposition de modification, un navigateur ouvre le carnet comme sur un
  téléphone et refait les gestes qui comptent : terminer une séance lancée depuis un modèle et la retrouver, finir une séance
  sans réseau puis rouvrir le carnet, reprendre une séance en cours, supprimer une séance sans toucher
  aux autres.
  Il ouvre aussi les pages principales, qui doivent s'afficher sans erreur ni débordement.
- **Pourquoi** : les tests existants vérifient les calculs, pas ce qui se passe à l'écran. Une séance
  introuvable ou un solde faux se découvrait à l'usage.
- **À savoir** : contrôle « Gestes importants » sur GitHub, `npm run e2e` sur un ordinateur. Une base en
  mémoire remplace la vraie : aucun compte n'est touché, mais les droits et les fonctions SQL ne sont
  pas vérifiés par ces tests.

## 2026-12-24

### Notifications sur téléphone (#93)

- **Ce qui change** : le jour d'une séance prévue, une notification te la rappelle, même
  carnet fermé. Rien si la séance est déjà faite. L'heure se choisit, et l'interrupteur est coupé
  par défaut (page Profil).
- **Pourquoi** : les rappels du jour ne se voyaient qu'en ouvrant le carnet.
- **À savoir** : demande la fonction `send-push` et la migration `0033` (dépôt
  vitrine-carnet) ; sans elles, rien n'est proposé. Le réglage vaut pour un
  appareil. Sur iPhone, le carnet doit être sur l'écran d'accueil. Se
  déconnecter arrête les envois sur l'appareil.

## 2026-12-23

### Grand ménage : pages découpées, fonctions en double regroupées (#92)

- **Ce qui change** : rien à l'écran. La page Corps passe de 1 127 à
  environ 500 lignes et le détail d'une séance de 1 082 à 224 : leurs morceaux
  ont chacun leur fichier. Les dates, le volume, le 1RM estimé et le nom de la
  personne sont calculés à un seul endroit.
- **Pourquoi** : le calcul d'une date de calendrier existait en sept exemplaires. Une
  correction faite à un endroit pouvait en oublier six autres.
- **À savoir** : les champs prévus pour Strava ne sont plus lus par l'appli. Les
  colonnes correspondantes restent en base, sans effet.

### Plus de 1 000 séances ou pesées : rien ne disparaît (#91)

- **Ce qui change** : séances, planning et pesées sont lus en entier, même au-delà
  de 1 000 lignes.
- **Pourquoi** : la base rend au plus 1 000 lignes par lecture, sans le dire. Les
  pesées et le planning étant lus du plus ancien au plus récent, ce sont les
  nouvelles entrées qui auraient cessé de s'afficher.
- **À savoir** : `src/lib/readAllRows.ts` (testé), identique dans les trois
  carnets. Toute nouvelle liste qui grandit avec le temps passe par lui.

### Pesées et mesures : une confirmation avant de supprimer (#90)

- **Ce qui change** : supprimer une pesée ou des mensurations demande
  confirmation, avec la date. Sans aucune séance, Séances et Progrès invitent à
  ajouter la première, sans compteurs à zéro ni filtres.
- **Pourquoi** : la croix est petite, et un toucher de travers effaçait la pesée
  pour de bon. Un nouveau compte voyait des filtres qui ne filtraient rien avant
  le bouton utile.

### Titres et menus lisibles par un lecteur d'écran (#89)

- **Ce qui change** : les titres des modèles et des exercices suivent l'ordre de la page, les menus du pied de page et le bandeau de démo ont un nom.
- **Pourquoi** : contrôle automatique d'accessibilité passé sur toutes les pages, sur téléphone.

### Déconnexion et pages manquantes, sans réseau (#88)

- **Ce qui change** : sans réseau, « Se déconnecter » dit tout de suite que ce
  n'est pas possible. Progrès, corps, défis, outils, profil et modification d'un
  modèle s'ouvrent aussi hors ligne. Une page pas gardée sur l'appareil affiche
  « Page indisponible sans réseau » au lieu de « Oups, un petit accroc ».
- **Pourquoi** : la déconnexion restait en suspens puis se faisait plus tard, au
  retour du réseau. Défaut trouvé dans le budget, présent ici aussi.

### Le carnet s'ouvre et enregistre sans réseau (#87)

- **Ce qui change** : après une première ouverture en ligne, l'appli s'ouvre
  tout de suite sur la dernière copie du carnet, même sans réseau. Séances et
  planning s'enregistrent alors sur l'appareil et partent vers le compte au
  retour du réseau. Un bandeau dit combien de changements attendent.
- **Pourquoi** : à la salle, un réseau faible bloquait l'appli sur « Erreur de
  synchronisation ». Avec une session de plus d'une heure, elle affichait même
  la démo à la place du carnet, et la page gardée hors ligne restait celle du
  jour de l'installation.
- **À savoir** : une valeur refusée par la base est toujours signalée tout de
  suite, seul un réseau absent met en attente. Pesées et modèles se consultent
  hors ligne, mais ne se modifient pas. Si la même séance est modifiée sur deux
  appareils, le dernier envoi l'emporte. À la déconnexion, la copie est effacée,
  les changements en attente restent rangés pour cette personne.

### L'objectif et le profil ne se perdent plus sans réseau (#86)

- **Ce qui change** : si l'objectif de la semaine ou le profil ne peut pas être
  envoyé au compte, un message le dit, la valeur reste sur l'appareil et repart
  toute seule au retour du réseau ou à la réouverture.
- **Pourquoi** : l'envoi se faisait en arrière-plan. En cas d'échec, l'écran
  montrait la nouvelle valeur et l'ancienne revenait à la visite suivante.
- **À savoir** : seuls les champs modifiés sont envoyés. Avant, une pesée sur un
  téléphone renvoyait toute la fiche et pouvait annuler un objectif réglé sur un
  autre appareil. Ouvrir l'appli n'écrit plus rien dans ces deux tables : un
  compte qui n'a rien réglé n'y a donc pas de ligne, et la lecture fournit les
  valeurs par défaut.

### Les mensurations notées sans réseau ne se perdent plus (#85)

- **Ce qui change** : une mensuration ajoutée ou supprimée hors ligne part vers
  le compte dès que le réseau revient, même si l'appli a été fermée. La page se
  met aussi à jour quand un autre appareil a ajouté une mesure. La mention
  « Enregistré sur cet appareil », devenue fausse, disparaît.
- **Pourquoi** : un envoi raté n'était jamais retenté, et le compte écrasait la
  mesure à la réouverture. Sur un appareil partagé, les mensurations d'une
  personne pouvaient aussi rejoindre le compte vide de la suivante.
- **À savoir** : `src/lib/accountSync.ts` garde sur l'appareil le dernier état
  confirmé par le compte et son propriétaire. Fichier identique dans le carnet
  de recettes : une modification se reporte dans les deux.


### Une séance en direct terminée ne peut plus se perdre (#84)

- **Ce qui change** : « Terminer » enregistre tout de suite la séance dans le
  carnet, puis l'ouvre pour ajuster la durée, l'intensité ou le ressenti. Même
  chose pour le minuteur. S'il reste des séries non cochées, l'appli demande
  confirmation. L'accueil et la page Séances affichent « Séance pas encore
  enregistrée » quand une séance attend sur le téléphone.
- **Pourquoi** : une séance faite à la salle n'apparaissait nulle part.
  « Terminer » ouvrait seulement un long formulaire prérempli, avec le bouton
  d'enregistrement tout en bas : en quittant avant, rien n'était enregistré et
  rien ne le signalait.
- **À savoir** : la copie du téléphone ne s'efface qu'après l'enregistrement
  réussi, y compris pour le brouillon du formulaire (il partait même quand le
  réseau manquait). Un nouvel essai reprend le même identifiant, donc pas de
  doublon. Une séance avec au moins une série cochée n'expire plus après 12 h ;
  si « Terminer » a été oublié, elle s'arrête à la dernière série cochée. Un
  formulaire prérempli mais pas touché ne remplace plus un brouillon en attente.

### Le même style visuel dans les trois carnets (#83)

- **Ce qui change** : barre du haut, menus déroulants, menu mobile, barre
  d'onglets, bandeaux de page, cartes, chiffres clés, boutons, champs et listes
  de choix ont maintenant la même forme, les mêmes tailles et les mêmes ombres
  dans les recettes, le budget et le sport. Seule la couleur change.
- **Dans ce carnet** : barre d'onglets en bas de l'écran sur téléphone (sauf
  pendant une séance en direct ou un minuteur), chiffres côte à côte au lieu
  d'être empilés, fonds gris des défis débloqués remplacés, bouton « Retour au
  dashboard » enlevé des pages déjà présentes dans le menu.
- **Pourquoi** : en passant d'un carnet à l'autre, les arrondis, les ombres, les
  menus et les boutons différaient, et des cartes encadrées s'empilaient les
  unes dans les autres.
- **À savoir** : ces styles vivent dans `src/pop.css`, **identique dans les trois
  dépôts** : une modification se reporte partout, comme pour
  `ui/PopDropdown.tsx`, `ui/NavDrawer.tsx` et `ui/StatCard.tsx`. Une carte posée
  dans une carte devient d'office une tuile sans ombre.

### Mot de passe oublié et messages de connexion en français (#82)

- **Ce qui change** : l'écran de connexion a un lien « Mot de passe oublié ? » qui ouvre la page de `lescarnets.app`. Les refus de connexion s'affichent en français.
- **Pourquoi** : une personne qui oubliait son mot de passe restait bloquée, avec un message en anglais (« Invalid login credentials »).
- **À savoir** : la page est dans le dépôt vitrine, car le compte est commun aux trois carnets. Traductions dans `src/lib/authErrors.ts` : un message inconnu est affiché tel quel.

### Message d'inscription plus clair (#81)

- **Ce qui change** : après une inscription, le message dit de toucher le bouton de l'e-mail reçu et de regarder dans les indésirables s'il n'est pas là.
- **Pourquoi** : les e-mails de confirmation peuvent arriver dans les indésirables, et rien ne le disait.

### Les séances se mettent à jour au retour dans l'appli (#80)

- **Ce qui change** : quand on revient dans l'appli, les séances et le planning ajoutés sur un autre appareil apparaissent sans recharger la page.
- **Pourquoi** : le carnet n'était lu qu'à l'ouverture, un onglet laissé ouvert restait en retard.
- **À savoir** : `src/lib/onReturn.ts` (identique dans les trois carnets) : après 30 secondes d'absence, relecture discrète, abandonnée si une fenêtre ou un champ est actif, ou si la personne touche l'écran pendant la lecture. Rien n'est relu tant qu'un formulaire est ouvert.

## 2026-12-22

### Deux appareils ouverts n'effacent plus de séances (#79)

- **Ce qui change** : enregistrer une séance sur le téléphone ne supprime plus celle ajoutée entre-temps sur l'ordinateur, pareil pour le planning. La date d'une séance s'écrit « Mardi 22 décembre » et non « Décembre ».
- **Pourquoi** : chaque enregistrement renvoyait tout le carnet, puis supprimait en base les séances absentes de l'écran. Une séance ajoutée ailleurs passait pour une séance supprimée.
- **À savoir** : `diffById` (`src/lib/syncDiff.ts`, testé) compare l'état d'avant et celui d'après : seules les séances modifiées sont envoyées, seules celles que la personne a enlevées sont supprimées. Une séance ajoutée ailleurs s'affiche après un rechargement. Les séances déjà effacées ainsi ne peuvent pas être retrouvées par l'appli.

### Durées totales justes et comparaisons plus claires (#78)

- **Ce qui change** : le temps total est le même partout (« 1 h 17 » et « 77 min », plus « 1 h 18 » d'un côté et « 77 min » de l'autre). La page Progression n'affiche plus « 2 h 27.97 ». Les comparaisons disent « par rapport à la semaine précédente », sans pourcentage quand il n'y a rien à comparer.
- **Pourquoi** : essai complet sur la vraie base. Depuis que les secondes sont gardées, chaque écran arrondissait à sa façon, et une première semaine affichait « +100 % ».
- **À savoir** : tout total de minutes passe par `wholeTotal` avant l'affichage. Une minute entamée ne compte pas, pour ne pas annoncer un objectif atteint trop tôt.

### Séances avec des secondes acceptées, curseurs plus précis (#77)

- **Ce qui change** : une séance de 25:23 s'enregistre, dans les séances comme dans le planning, et ses secondes sont gardées et affichées (« 25 min 23 s »). Les curseurs avancent plus finement : durée à la minute, distance à 100 m (25 m en natation), dénivelé au mètre (5 m sur les longs parcours), allure à la seconde, vitesse à 0,1 km/h, charge au demi-kilo, repos par 5 s, intervalles à la seconde. Les petites valeurs prennent plus de place sur la piste ; − et + avancent d'un cran, puis accélèrent si on les garde appuyés.
- **Pourquoi** : la modification d'une séance échouait avec « Vérifie ta connexion » alors que la connexion marchait. La base ne prend que des minutes entières et refusait « 25,38 ».
- **À savoir** : la durée exacte est rangée dans `details.exactDuration`, la colonne reste entière (aucune migration) ; tout passe par `src/lib/dbValues.ts`. Même contrôle pour l'objectif hebdo, la taille, l'âge, la pesée et les mensurations, dont certains échouaient sans aucun message. Le planning garde la saisie si l'enregistrement échoue, le poids cible accepte la virgule, et les messages d'échec ne parlent de connexion que si c'est la cause.

### Modèles dans l'ajout de séance, et curseurs de charge à la hauteur des machines (#76)

- **Ce qui change** : la page « Ajouter une séance » propose tes modèles en haut du formulaire, un toucher remplit le nom, la durée et les exercices. Le curseur de charge va maintenant jusqu'au maximum habituel de chaque exercice (200 kg pour les dips à la machine, 155 kg pour les tirages, 500 kg pour la presse à cuisses…) et avance de 1 kg sur les machines à pile, pour tomber juste sur 73 kg.
- **Pourquoi** : on ne pouvait pas partir d'un modèle depuis l'ajout de séance, et tous les curseurs s'arrêtaient à 40 kg tant qu'aucune charge n'était connue.
- **À savoir** : les maximums sont dans `src/data/exerciseLoads.ts`, tirés des fiches de fabricants (pile lourde) ou d'une machine voisine quand la fiche n'a pas été trouvée. Une valeur tapée plus haut agrandit le curseur. Si une saisie est déjà commencée, une confirmation est demandée avant de la remplacer par un modèle. Aucune migration.

### Tractions et dips assistés, comptés dans le bon sens (#75)

- **Ce qui change** : deux exercices de plus, « Tractions assistées » et « Dips assistés », illustrés à genoux sur la plateforme. Tu notes l'aide de la machine (« 25 kg d'aide ») ; le volume, les records et les graphiques comptent ton poids moins cette aide. Le carnet propose d'enlever 5 kg d'aide au lieu d'ajouter du poids, dans le formulaire, les modèles et la séance en direct, où la série la moins aidée est retenue.
- **Pourquoi** : sur ces machines, plus on met de poids, plus c'est facile. Sans règle à part, les records et les objectifs auraient été à l'envers.
- **À savoir** : sans pesée ni poids dans le profil, ces exercices ne comptent pas dans le volume ni les records, plutôt que d'y compter l'aide. Corrigé au passage : sur téléphone, le détail d'une séance oubliait le poids du corps dans le volume de chaque exercice (tractions, pompes, dips), alors que l'ordinateur le comptait. Aucune migration.

### 40 machines de musculation en plus, et un filtre pour les trouver (#74)

- **Ce qui change** : 40 machines, poulies et exercices au cadre Smith rejoignent le choix d'exercices, dans tous les groupes musculaires (tirages prise serrée, supination, à un bras, rowing assis, pull-over, développés incliné et décliné à la machine, Smith, presse horizontale, belt squat, hip thrust machine…). Chacune a son illustration animée, avec une pile de poids qui se soulève. Un interrupteur « Machines et poulies » filtre le groupe affiché ou la recherche, et chercher « machine » trouve aussi celles dont le nom ne le dit pas (pec deck, leg extension).
- **Pourquoi** : demande d'ajouter des machines, par exemple de tirage et de pectoraux.
- **À savoir** : aucun exercice existant n'est renommé, l'historique reste intact. Les machines à assistance (tractions et dips assistés) ne sont pas ajoutées : plus on met de poids, plus c'est facile, donc les records et « +2,5 kg » seraient à l'envers. Quatre anciennes cartes changent d'image au repos, car elles étaient identiques à une voisine (développé couché prise serrée, redressement assis, toes to bar, arraché). Aucune migration.

### Modifier un modèle, et ajuster ses charges avant de démarrer (#73)

- **Ce qui change** : chaque modèle a un bouton « Modifier » (nom, sport, exercices, durée, consignes). « Démarrer » ouvre d'abord un écran de réglage : pour chaque exercice, la dernière fois, deux propositions (même charge, ou un cran de plus) et le curseur ; séries, reps et repos se déplient. Pour les autres sports, on règle la durée et le programme. Une case permet de garder ces réglages dans le modèle. En musculation, on part ensuite en direct ou on note la séance faite. La liste des modèles affiche aussi les charges.
- **Pourquoi** : un modèle ne pouvait qu'être supprimé puis recréé, et le démarrer reprenait ses valeurs sans rien proposer.
- **À savoir** : une charge vide dans le modèle est remplie avec la dernière fois. Modifier un modèle ne change ni les séances enregistrées, ni le planning. Le brouillon d'une séance n'est repris que si les réglages de départ sont identiques, sinon les nouvelles charges seraient ignorées. Si l'enregistrement d'un modèle échoue, le formulaire reste ouvert avec la saisie. Aucune migration.

### Minuteur pour le HIIT et le fractionné (#72)

- **Ce qui change** : une nouvelle page « Minuteur », accessible depuis l'accueil et depuis la séance en direct, déroule effort, repos et tours. On choisit le sport (HIIT, course, trail, vélo, VTT), un format tout prêt (Tabata, 30/30…) ou réglé au curseur, et les exercices du circuit en HIIT. Pendant la séance : grand compte à rebours, Chloé qui fait l'exercice en cours ou montre le suivant, bips et vibrations (« 3, 2, 1 », début d'effort, début de repos), pause, étape précédente ou suivante, son à couper. À la fin, le formulaire s'ouvre prérempli. Un format déjà fait ou un modèle se relance d'un toucher.
- **Pourquoi** : la séance en direct ne servait qu'à la musculation.
- **À savoir** : si on s'arrête avant la fin, seuls les tours terminés sont notés. Le temps suit l'horloge du téléphone : une page rechargée reprend au bon endroit (12 h), mais les bips ne sonnent pas écran verrouillé ou appli en arrière-plan, d'où l'écran gardé allumé. Le téléphone n'autorise le son qu'après un toucher. La natation n'est pas proposée. Rien ne change en base.

### Tous les sports : cartes illustrées et curseurs (#71)

- **Ce qui change** : les 11 sports autres que la musculation ont à leur tour des cartes à toucher avec Chloé (footing, côtes, home trainer, crawl, burpees, chien tête en bas, moulinette, boxe…), soit 94 cartes. Distance, dénivelé, allure ou vitesse se règlent au curseur, avec le repère de la dernière fois dans ce sport. L'allure se calcule toute seule avec la distance et la durée ; on peut toujours la régler. Le HIIT et le fractionné ont des curseurs tours, effort et repos avec le temps total, le yoga un temps par posture, l'escalade le nombre de voies et la cotation max. Les zones travaillées se choisissent en pastilles, musculation comprise. Le planning et les modèles ont les mêmes écrans, et la durée du planning passe au curseur.
- **Pourquoi** : demande d'étendre à tous les sports les cartes et curseurs de la musculation ; ces sports n'avaient que des champs de texte.
- **À savoir** : rien ne change en base. Cartes et réglages s'écrivent dans le programme (`details.exercises`) en texte lisible : une ligne de noms, des lignes « Format : 8 tours, 40 s d'effort, 20 s de repos », puis les précisions. Un ancien texte libre reste intact dans « Précisions ». Une allure enregistrée qui ne fait que redire distance et durée est de nouveau calculée quand on modifie la séance. La séance en direct reste réservée à la musculation.

## 2026-12-21

### Exercices au poids du corps : ton poids compte dans les statistiques (#70)

- **Ce qui change** : pompes, tractions, dips, pistol squat (et leurs variantes) comptent désormais avec ton poids dans le volume, les records, la progression et l'équilibre musculaire. Le poids pris est celui de ta pesée du jour de la séance ou d'avant, sinon ta première pesée, sinon le poids du profil. Un lest noté s'ajoute (tractions « 10 » = ton poids + 10 kg). Sur le détail d'une séance et sur les cartes, la charge affiche « Poids du corps » avec « ≈ 72,6 kg avec ton poids » en dessous. Au passage, un repos noté « 90 » s'affiche « 1 min 30 » (il s'affichait « 90 min ») et une charge à 0 s'affiche « Poids du corps » (au lieu de « 0 kg »).
- **Pourquoi** : demande que « Poids du corps » se calcule avec le poids entré par l'utilisateur, au lieu de compter pour 0 kg.
- **À savoir** : la part du corps soulevée suit les mesures usuelles (pompes 64 %, inclinées 50 %, déclinées 70 %, tractions et dips environ 100 %, tractions australiennes 55 %) dans `BODYWEIGHT_SHARE` (`src/lib/bodyweightLoad.ts`, testé). Seuls ces exercices sont concernés : un squat noté « 20 kg » parle des haltères, rien n'y est ajouté. Rien n'est enregistré : `App.tsx` passe une copie enrichie (`statsWorkouts`) aux pages Accueil, Progrès, Défis et Corps ; le formulaire, la séance en direct, l'export et « Dernière fois » gardent la saisie brute. Détail et cartes passent par `useWorkoutWithLoads` (`bodyWeightContext.ts`). Une nouvelle pesée met à jour les anciennes statistiques.

### Séance en direct : curseurs pour reps, charge et repos (#69)

- **Ce qui change** : en séance en direct, la série en cours s'ouvre avec deux curseurs (répétitions, charge) et un gros bouton « Série faite ». Une fois validée, la suivante s'ouvre toute seule ; les autres restent en ligne compacte (« 6 reps · 72,5 kg »), qu'on touche pour les modifier. Le repos de chaque exercice se règle aussi au curseur, au lieu d'une liste déroulante. Changer la charge ou les reps de la série en cours met à jour les séries suivantes pas encore faites qui avaient la même valeur. Le losange jaune de la dernière fois et la fête quand on le dépasse sont repris.
- **Pourquoi** : demande d'avoir les curseurs aussi pendant la séance, où l'on saisit au pouce entre deux séries.
- **À savoir** : une seule série dépliée à la fois pour garder l'écran court. Charge à 0 = poids du corps, écrite « 0 », que le résumé de fin de séance lit déjà comme « sans charge ». Report sur les séries suivantes : `cascadeSetChange` dans `src/lib/liveSession.ts` (testé).

### Curseurs pour séries, reps, charge, repos, durée, intensité et ressenti (#68)

- **Ce qui change** : dans une séance, séries, répétitions, charge et repos se règlent au curseur, avec des boutons − et + (maintenus, ils accélèrent). La durée, l'intensité et le ressenti de la séance aussi : l'intensité a un éclair qui grossit, le ressenti un visage qui sourit plus ou moins. La valeur saute à chaque cran, une bulle suit le doigt, et un repère dit ce que la valeur veut dire (« Force », « Prise de muscle », « Récup longue »…). Un losange jaune marque la dernière fois ; le dépasser en charge fait jaillir 💪🔥⭐ et affiche « +2,5 kg sur la dernière fois ». Toucher la valeur permet de la taper (« 8-10 », « 62,5 », « 27:58 »).
- **Pourquoi** : demande de rendre la saisie plus rapide au pouce, plus visuelle et plus ludique que des champs texte.
- **À savoir** : les champs restent du texte en base, aucune migration : le curseur écrit « 62,5 », « 1 min 30 », « Poids du corps » (charge à 0), que les calculs relisent déjà. Logique pure et testée dans `src/lib/sliderValues.ts` (le repos écrit est relu à l'identique par la séance en direct). Le composant `src/components/ui/PopSlider.tsx` pose un vrai `<input type="range">` transparent sur le dessin : clavier et lecteur d'écran marchent. Animations coupées par « réduire les animations » et par le réglage ludique ; la vibration n'existe que sur Android. La plage de charge est fixée à l'ouverture de l'exercice (selon la dernière fois) pour ne pas bouger sous le doigt.

### 114 exercices illustrés, avec Fessiers et Corps entier (#67)

- **Ce qui change** : la bibliothèque passe de 47 à 114 exercices, chacun avec Chloé qui fait le mouvement. Deux groupes apparaissent : **Fessiers** (hip thrust, pont fessier, kickback, ruade arrière, abducteurs…) et **Corps entier** (burpees, kettlebell swing, thruster, wall ball, box jump, mountain climbers, jumping jacks, corde à sauter, épaulé, arraché, marche du fermier). Les autres groupes s'enrichissent aussi : variantes aux haltères, à la poulie et à la machine, pompes inclinées, déclinées, piquées, diamant, squat avant, goblet, bulgare, pistol, nordic curl, crunch inversé, V-up, dead bug, toes to bar, etc. Sur mobile, les boutons de groupe sont un peu plus petits pour tenir sur quatre lignes.
- **Pourquoi** : demande d'avoir le plus d'exercices possible. La liste vient des exercices courants en salle, au poids du corps et en cross-training, recoupés sur des sites de référence (Decathlon Conseil Sport, Toute la nutrition, MuscleWiki, Basic-Fit…).
- **À savoir** : aucun ancien nom n'a changé, pour que l'historique, les records et les progrès retrouvent leurs séances. Seul le **Hip thrust** change de groupe (Jambes vers Fessiers) : les séances passées qui en contiennent comptent désormais pour les fessiers dans l'équilibre musculaire. Le groupe « Corps entier » (`FULL_BODY_ZONE`) n'est jamais signalé comme « négligé ». Nouveaux accessoires dessinables : kettlebell, médecine-ball et corde à sauter (`figureTypes.ts`). Avec l'ancrage par défaut (pied au sol), Chloé est placée autour de x = 0 : le matériel doit se positionner par rapport aux articulations (`j.hip[0] + …`), sinon il sort du cadre.

### Choisir ses exercices en cartes illustrées (#66)

- **Ce qui change** : dans une séance de musculation, les exercices se choisissent dans des cartes rangées par groupe musculaire (Pectoraux, Dos, Épaules, Biceps, Triceps, Jambes, Abdominaux), avec une recherche qui fouille tous les groupes et un onglet « Tes habituels » (les exercices que tu fais le plus). Un toucher ajoute l'exercice, un second le retire. Séries, reps, charge et repos reprennent ta dernière fois. Les 47 exercices de la bibliothèque montrent Chloé qui fait le mouvement en deux positions. « Saisir à la main » reste possible, et un exercice absent de la liste s'ajoute depuis la recherche.
- **Pourquoi** : demande de rendre l'ajout d'exercices plus visuel et plus rapide qu'une saisie au clavier. Un essai sur les pectoraux a validé le dessin avant les autres groupes.
- **À savoir** : Chloé est un « pantin » SVG (`src/components/exercise-figures/`, un fichier par groupe). Une illustration se décrit par angles avec `pose()` (`poseBuilder.ts`) : les longueurs du buste et des membres restent fixes, donc les proportions aussi. Le cadre de chaque carte est calculé (`figureGeometry.ts`) : Chloé et son matériel centrés, sol en bas, ce qui passe sous le sol est coupé. Les tests vérifient que chaque exercice de `exerciseLibrary.ts` a son illustration : ajouter ou renommer un exercice oblige à dessiner ou renommer la sienne. L'animation ne tourne qu'au survol, au focus clavier et quelques secondes après un ajout, et jamais avec « réduire les animations ». Sur mobile, les boutons de groupe passent à la ligne au lieu de défiler, pour que les 8 restent visibles.

## 2026-12-19

### Barre de navigation et objectif hebdo : textes plus directs (#65)

- **Ce qui change** : le sous-titre du logo devient « Séances et progrès » (au lieu de « Suivi sportif & motivation ») et la carte d'objectif hebdomadaire dit « Continue sur ta lancée. » (au lieu de « Garde ta dynamique active. »).
- **Pourquoi** : ces deux phrases sont apparues sur la capture d'écran de la vitrine en la refaisant ; elles sonnaient comme un texte généré.
- **À savoir** : ces textes sont ceux de la capture « sport » de la vitrine (vitrine-carnet#42).

### Textes réécrits pour ne plus faire « généré par IA » (#64)

- **Ce qui change** : les textes sont plus concrets et décrivent ce que fait l'appli. Les tirets longs « — » sont remplacés par une ponctuation normale, et les formules creuses (« en toute sérénité », « sans prise de tête », « en un clic », « la puissance d'un tableur… », « le même soin ») sont retirées. Les halos flous décoratifs restés dans le code sont supprimés. Zones touchées : Pied de page (son slogan vouvoyait), accueil, planning, défis, profil physique, modèles, et l'icône par défaut ✨ remplacée par 🏅.
- **Pourquoi** : demande explicite. Aucun carnet ne doit donner l'impression d'avoir été écrit par une IA, ce qui serait un signal d'alerte pour les visiteurs.
- **À savoir** : la règle « Textes sans effet IA » est ajoutée dans `CLAUDE.md`. Le « — » reste admis seul pour une case vide dans un tableau.

### Chloé n'a plus la tête coupée quand elle saute (#63)

- **Ce qui change** : en bas de page, Chloé n'est plus coupée qu'en bas, derrière le bloc. Quand on la touche et qu'elle saute, sa tête reste entière.
- **Pourquoi** : retour sur téléphone : pendant l'animation, le haut de sa tête était tronqué, dans les 4 carnets.
- **À savoir** : le cadre `.chloe-peek-frame` utilise `clip-path: inset(-200% -100% 0 -100%)` au lieu de `overflow: hidden`. Le correctif est identique dans les 4 dépôts.

### Séance en direct : une seule liste de départ, sans doublons (#62)

- **Ce qui change** :
  - Le choix « Repars d'une séance connue » n'affiche plus deux fois la même séance (« Legs » faite le 18 déc. + modèle « Legs »). Il propose une seule entrée par nom.
  - Les choix s'affichent en petites tuiles sur deux colonnes, placées en haut, avant la séance libre.
- **Pourquoi** : sur téléphone, la liste empilait les dernières séances puis les modèles du même nom, en grosses cartes. C'était long et confus.
- **À savoir** :
  - Quand une séance du même nom a déjà été faite, on repart d'elle (vraies charges) plutôt que du modèle.
  - Les modèles jamais faits viennent ensuite, avec 8 choix au maximum.
  - Logique pure dans `buildRestartChoices` (`src/lib/liveSession.ts`), testée.

### Saisie de séance sur téléphone, modèles dans le planning, modèles allégés (#61)

- **Ce qui change** :
  - Revenir dans l'appli après être allé consulter une note ne recharge plus le formulaire : on reste où on était, sans remonter en haut.
  - La liste d'exercices est compacte : un seul exercice déplié à la fois, les autres tiennent sur une ligne (« 4 × 8 · 70 kg · repos 2 min »). Séries, reps et charge sont côte à côte. Le planning utilise le même éditeur.
  - Formulaire de séance plus court sur mobile : date et durée côte à côte, intensité et ressenti aussi.
  - Le planning propose « Partir d'un modèle » : un clic pré-remplit le nom, le sport, la durée, les consignes et les exercices, et il ne reste qu'à choisir la date.
  - Créer un modèle ne demande plus que le nom, le sport, une durée prévue facultative, les exercices et des consignes facultatives. Plus de date, d'intensité, de ressenti, de progression ni d'idée d'amélioration.
  - Une séance démarrée depuis un modèle ou depuis le planning garde aussi son brouillon.
- **Pourquoi** : retours d'utilisation sur téléphone. La saisie était laborieuse, la liste longue, et l'appli revenait en haut à chaque aller-retour vers une note. Les modèles étaient inutilisables pour planifier, et leur création demandait des informations qui n'ont pas de sens avant d'avoir fait la séance.
- **À savoir** :
  - Le retour en haut venait des événements d'authentification que Supabase envoie au retour au premier plan (rafraîchissement du jeton). Ils remplaçaient l'utilisateur, ce qui réaffichait l'écran de chargement et rechargeait toutes les données. `App.tsx` ignore désormais ces événements quand l'utilisateur n'a pas changé (`currentUserIdRef`), et le chargement dépend de `user.id`, pas de l'objet.
  - Un brouillon n'est repris que pour la même origine (`origin` = « titre|catégorie » du modèle ou de la séance prévue).
  - Un modèle sans durée est enregistré avec `duration: 0` (champ JSON existant, aucune migration) ; la carte du modèle masque alors la durée.
  - Logique pure testée : `src/lib/exerciseSummary.ts` et `src/lib/templateToPlanned.ts`.

## 2026-12-18

### Rechargement automatique après une mise en ligne (#60)

- **Ce qui change** : un onglet resté ouvert pendant une mise en ligne se recharge tout seul une fois au lieu de planter en changeant de page.
- **Pourquoi** : audit avec un compte réel ; le journal d'erreurs de la console d'administration montrait « Failed to fetch dynamically imported module ».
- **À savoir** : `src/lib/chunkReload.ts` écoute `vite:preloadError` (rechargement au plus une fois toutes les 10 s).

### Audit : corrections de petits défauts (#59)

- **Ce qui change** :
  - Les nombres s'affichent à la française : « 5,6 km », « 72,5 kg », IMC « 22,9 », « 2 594 kcal ».
  - Formulaire de séance : le titre « Exercices de musculation » n'est plus collé au champ « Zones travaillées » (les champs prennent toute la largeur).
  - La date proposée pour une nouvelle séance, une mensuration ou un export est la date locale : juste après minuit, ce n'est plus celle de la veille.
  - La touche Échap ferme le menu mobile.
- **Pourquoi** : audit complet des carnets.
- **À savoir** : nouvelles fonctions `frenchDecimals` (`src/lib/numberInput.ts`, testée) et `useEscapeKey` (`src/lib/useEscapeKey.ts`) ; pour la date du jour, utiliser `toDateKey` de `src/lib/chartData.ts`.

### Progression : des graphiques clairs et dans le thème (#58)

- **Ce qui change** : la vue d’ensemble de la page Progression gagne trois graphiques. « Ta régularité » est un calendrier des 16 dernières semaines (une case par jour, plus elle est bleue plus la journée a été chargée), avec jours actifs, série en cours et meilleure série. « Tes jours préférés » montre les minutes par jour de la semaine et met en avant le jour fort. Une barre découpée « Part du temps d’entraînement » s’ajoute à la répartition par sport. Les graphiques existants (activité hebdo, progression par exercice) sont redessinés : barres plus fines, ligne d’objectif nommée et chiffrée par-dessus les barres, graduations en heures rondes, voile plein à la place du dégradé, dernière étiquette qui n’est plus coupée. Ils se dessinent maintenant à la largeur réelle de l’écran : sur téléphone, le texte n’est plus minuscule. Une bulle donne le détail au survol.
- **Pourquoi** : demande de visuels analytiques plus clairs, plus impactants et en rapport avec l’identité.
- **À savoir** : calculs purs et testés dans `src/lib/chartData.ts`. Couleurs dans `src/components/charts/chartColors.ts` : palette de 5 teintes de l’identité vérifiée pour le daltonisme, dans cet ordre ; au-delà de 5 sports, le reste est regroupé en « Autres » (gris). Ne pas ajouter de sixième teinte ni de dégradé.

## 2026-12-17

### Avis : accord pour être affiché sur le site des Carnets (#57)

- **Ce qui change** : la page « Avis » propose une case « J’accepte que mon avis soit affiché sur le site des Carnets (sans mon e-mail) », avec un prénom ou pseudo facultatif (40 caractères). Rien n’est publié automatiquement : l’équipe choisit ensuite, dans la console d’administration, quels avis consentants apparaissent sur la page d’accueil de la vitrine.
- **Pourquoi** : rendre la vitrine plus convaincante avec de vrais avis d’utilisateurs, sans jamais en afficher un sans l’accord de son auteur.
- **À savoir** : les colonnes `public_consent` et `public_name` viennent de la migration 0023 (dépôt vitrine-carnet). Tant qu’elle n’est pas appliquée, l’envoi réessaie automatiquement sans ces champs (erreur `PGRST204`/`42703`) : le message n’est jamais perdu, seul l’accord de publication l’est. `src/lib/feedbackRules.ts` reste identique dans les trois carnets.

### Premiers pas : un accueil qui guide au lieu d'afficher des zéros (#56)

- **Ce qui change** : sur un compte tout neuf, l'accueil n'affiche plus les compteurs à zéro (séances, temps total, objectif à 0 %, activité, résumé express). À la place, une carte « Tes premiers pas » avec Chloé propose trois étapes cochées automatiquement (noter sa première séance, choisir son objectif de la semaine, planifier la prochaine séance) et trois séances express déjà remplies (marche, footing, renfo) : un tap ouvre le formulaire prérempli, il ne reste qu'à enregistrer.
- **Pourquoi** : améliorer les cinq premières minutes de l'essai ; un écran plein de zéros n'aide pas à démarrer.
- **À savoir** : la carte reste visible jusqu'à ce que les trois étapes soient faites, ou qu'on la ferme (clé `cs-first-steps-dismissed` en `localStorage`). L'étape « objectif » se coche dès que l'objectif diffère de la valeur par défaut (180 min). Logique pure et testée dans `src/lib/firstSteps.ts`.

### Plus rapide et plus lisible : audit vitesse et accessibilité (#55)

- **Ce qui change** : les polices Fredoka et Nunito sont hébergées par l'app (`public/fonts`, licence OFL jointe) au lieu d'être chargées chez Google ; le logo affiché est une petite version WebP (`logo-192.webp`, 10 Ko au lieu de 52 Ko) ; un `robots.txt` est ajouté ; le service worker garde polices et logo pour le hors-ligne (version de cache incrémentée). Contrastes : `orange-700` assombri pour rester lisible sur les pastilles orangées. Le logo à côté du nom « Carnet de sport » a un texte alternatif vide, pour ne pas être lu deux fois.
- **Pourquoi** : audit Lighthouse et axe des pages. La feuille de polices Google bloquait l'affichage (jusqu'à 0,9 s) et envoyait l'adresse IP des visiteurs à Google, un point sensible au regard du RGPD. Le contrôle d'accessibilité relevait des textes sous le contraste minimal (4,5:1) et des champs sans nom lisible par un lecteur d'écran.
- **À savoir** : ne pas remettre de lien vers fonts.googleapis.com. Une nouvelle graisse se déclare dans le bloc `@font-face` en fin de `src/index.css` (les fichiers couvrent déjà 400 à 900). Pour un texte gris secondaire, utiliser `slate-500`/`stone-500` minimum : `-400` est réservé aux icônes et bordures.

### Code allégé : Planning, Progression et formulaire de séance découpés (#54)

- **Ce qui change** : les champs, éditeurs d'exercices, cartes et fonctions de calcul de `PlanningPage`, `ProgressPage` et `WorkoutForm` vivent désormais dans `src/components/planning/`, `src/components/progress/` et `src/components/workout-form/`. Les trois routes de séance (nouvelle, détail, modification) sortent de `App.tsx` vers `src/components/WorkoutRoutes.tsx`.
- **Pourquoi** : ces fichiers dépassaient 1 200 à 1 600 lignes, chaque retouche devenait risquée. Rien ne change à l'écran : le code a été déplacé, pas réécrit.
- **À savoir** : Planning passe de 1 633 à 467 lignes, Progression de 1 500 à 784, le formulaire de séance de 1 377 à 384. Le formulaire de séance et le Planning ont chacun leur propre version de `SportSpecificFields` / `StrengthExercisesEditor` (déjà différentes avant) : les fusionner serait une vraie réécriture, laissée pour plus tard.

### Fin d'essai plus claire

- **Ce qui change** : dans les 3 derniers jours d'essai, le bandeau dit « Plus que 2 jours d'essai : abonne-toi pour garder ton carnet », et Chloé le rappelle une fois par jour dans les rappels du jour.
- **Pourquoi** : la fin d'essai arrivait sans prévenir ; les derniers jours sont ceux où l'on décide.
- **À savoir** : seuil et texte communs aux 3 carnets (`TRIAL_ENDING_DAYS`, `buildTrialReminder` dans `src/lib/reminders.ts`).

### Rappels du jour avec Chloé

- **Ce qui change** : une fois par jour, à l'ouverture de l'accueil, Chloé surgit en bas de l'écran avec un « petit rappel du jour » : séance prévue aujourd'hui ou demain, et le week-end les minutes qui manquent pour l'objectif de la semaine. Chaque rappel est un lien. Un interrupteur « Rappels du jour » (activé par défaut) permet de les couper.
- **Pourquoi** : donner une raison de revenir chaque jour et éviter les oublis.
- **À savoir** : c'est un rappel **dans l'app**, visible quand on l'ouvre. Une vraie notification sur téléphone fermé demanderait un serveur d'envoi (clés, fonction planifiée), non mis en place. Logique pure et testée dans `src/lib/sportReminders.ts` ; socle commun `src/lib/reminders.ts` et `src/components/playful/DailyReminder.tsx` (identiques dans les 3 carnets).

### Vérification mobile : petits défauts corrigés

- **Ce qui change** :
  - **Menu mobile** : la bande en haut du menu est un aplat crème au lieu d'un dégradé (règle de l'identité), et ne mord plus sur le contenu à l'ouverture.
  - **Profil** : le choix du curseur est masqué sur les écrans tactiles.
- **Pourquoi** : revue complète du carnet en taille téléphone (360 et 390 px). Aucune page ne déborde en largeur.

### Les erreurs de sauvegarde remontent enfin au suivi d'erreurs

- **Ce qui change** : en production, chaque `console.error` (sauvegarde ratée, synchro en échec, lecture refusée…) est désormais envoyé dans `client_errors`, avec son contexte (« Erreur lors de la sauvegarde — Failed to fetch »). Les erreurs Supabase (objets `{ message, code }`) sont lues correctement. Une même erreur vue deux fois (ErrorBoundary puis console) ne part qu'une fois.
- **Pourquoi** : le suivi d'erreurs ne voyait que les plantages. Les échecs rattrapés dans des `catch`, ceux qu'un utilisateur subit sans rien dire, restaient invisibles.
- **À savoir** : la console du navigateur garde son comportement. Le plafond de 10 envois par session et l'anti-doublon d'une minute s'appliquent toujours ; la logique de lecture est pure et testée (`fromConsoleArgs` dans `src/lib/errorThrottle.ts`, identique dans les 4 dépôts).

## 2026-12-16

### Nouveau curseur signature : le gant de boxe

- **Ce qui change** : le curseur par défaut devient un gant de boxe bleu Électrique, manchette crème, qui frappe en haut à gauche (`public/cursor-boxe.png`). La « Basket » et le curseur normal restent au choix dans le Profil.
- **Pourquoi** : demande d'un curseur gant (boxe ou baseball). La boxe a été retenue : plus lisible à 32 px et dans le ton « coach » du carnet.
- **À savoir** : ceux qui avaient déjà choisi la basket la gardent (préférence locale `cs-cursor`). Point actif du curseur : le haut du poing (4, 8).

### Chloé fête tes réussites sportives

- **Ce qui change** : à l'ajout d'une séance, Chloé surgit en bas de l'écran pour fêter l'objectif de la semaine atteint, une série de jours d'affilée (3, 7, 14, 30, 60, 100) ou un palier de séances (10, 25, 50, 100, 200, 365, 500). Une seule fête à la fois, la plus marquante d'abord ; sinon, la petite explosion habituelle.
- **Pourquoi** : fêter les vraies réussites pour entretenir la motivation.
- **À savoir** : la logique est pure et testée dans `src/lib/achievements.ts` ; l'affichage passe par `celebrate()` et `CelebrationHost`. Rien ne s'affiche si « Animations ludiques » est coupé.

### Curseur « basket »

- **Ce qui change** : nouveau curseur signature, une basket Électrique à bande
  Soleil, pointe vers le haut. Il est actif par défaut, comme le gant de cuisine
  du Carnet de recettes. On peut revenir au curseur normal en bas du profil
  (« Curseur de la souris »).
- **Pourquoi** : donner au sport son petit clin d'œil, comme le gant de cuisine
  des recettes.
- **À savoir** : le choix est enregistré sur l'appareil (clé locale
  `cs-cursor`) et n'est pas synchronisé sur le compte. L'image est
  `public/cursor-basket.png` (32 px, point actif au bout de la semelle,
  4 px × 9 px). Les champs de saisie gardent le curseur texte.

### Animations ludiques : Chloé vivante et explosions d'emoji

- **Ce qui change** : Chloé la coach sautille au survol, avec éclairs et
  biceps, et surgit au-dessus du pied de page en faisant défiler (« Allez, on
  bouge ! »…). L'enregistrement d'une séance fait exploser 💪⚡🔥🏆, et
  « Terminer » une séance en direct lance trophées et confettis.
  L'interrupteur se trouve en bas du profil.
- **Pourquoi** : rendre les carnets plus vivants et mignons, dans l'esprit du
  curseur « gant de cuisine » : de petites surprises qui récompensent les
  gestes du quotidien.
- **À savoir** : réglage « Animations ludiques » (activé par défaut, clé locale
  `lescarnets-playful`). « Réduire les animations » du système coupe tout.
  Aucun son. Les explosions se déclarent avec `data-burst="🍓,🧁"` (option
  `data-burst-count`) ou `burstAtCenter([...])` après un enregistrement réussi.
  Le code de `src/lib/playful.ts` et de `src/components/playful/` est
  identique dans les 4 dépôts.

### Chasse aux derniers restes de l'ancienne identité

- **Ce qui change** : les fonds translucides hérités du thème sombre (voile
  d'encre à 4–10 %, qui donnait un beige grisâtre) deviennent des aplats francs :
  blanc pour les cartes, crème clair pour les encadrés, bleu Électrique très
  clair pour les pastilles et les survols. Les champs et les listes déroulantes
  sont blancs, avec un contour encre de 2 px et un relief « autocollant » au
  focus. L'en-tête et le menu mobile sont un aplat crème sans flou. Le bandeau
  « Mode démo » passe en Soleil, avec un bouton Électrique. Le symbole « ▦ » du
  lien « Les Carnets » est remplacé par une vraie icône en grille (SVG).
  L'invitation à installer l'app affiche le badge rond de Chloé.
- **Pourquoi** : après le passage au thème clair, ces détails gardaient l'aspect
  terne et vitreux de l'ancien thème sombre.
- **À savoir** : nouveau jeton `cream` (#FFF6E9) dans `src/index.css`. Ne pas
  réintroduire de `bg-slate-900/[0.0x]` : utiliser `bg-white`, `bg-slate-50` ou
  `bg-azur-50`.

### Le carnet passe en clair : identité « Pop autocollant » et nouvelle Chloé

- **Ce qui change** : le carnet quitte le thème sombre et rejoint les autres :
  fond crème à petits points, texte et contours encre (#22183A), couleur reine
  Électrique (#4361FF), titres en Fredoka et chiffres en Nunito, cartes et
  boutons façon autocollant (contour encre + ombre pleine décalée), graphiques
  en bleu et jaune Soleil. Chloé est redessinée (version vectorielle, en
  bandeau avec sa gourde) : nouveau logo, nouvelles icônes d'app, et elle
  encourage au-dessus de l'objectif de la semaine sur le tableau de bord.
- **Pourquoi** : une identité commune aux quatre carnets, avec une couleur vive
  par carnet ; le sombre isolait le sport du reste de la famille.
- **À savoir** : la conversion a remplacé chaque classe « sombre » par son
  équivalent clair (`text-white` → encre, `bg-slate-950` → blanc,
  `border-white/10` → contour encre…). Le nom de jeton `azur` est conservé
  mais vaut désormais Électrique. Sur fond Électrique, le texte est blanc.

### Grand ménage du code

- **Ce qui change** : suppression de 10 fichiers jamais chargés (anciens
  calendrier d'activité, missions du jour, cartes motivation / série / défi,
  statistiques avancées, profil sportif et son stockage) et de 5 fonctions
  inutilisées ; les deux fichiers `ecosystemLinks.ts` (dans `config/` et
  `data/`) n'en font plus qu'un, dans `config/`. Ajout d'une « Carte du code »
  dans `CLAUDE.md`.
- **Pourquoi** : rendre le dépôt plus lisible — moins de fausses pistes en
  cherchant où vit une fonctionnalité.
- **À savoir** : aucun changement visible pour l'utilisateur.

## 2026-12-15

### Séance en direct : chaque série cochée, le repos chronométré

- **Ce qui change** : nouvelle page `/seance-live` (lien « Séance en direct » sur le tableau de bord). On part d'une séance libre, d'une séance passée ou d'un modèle ; on coche chaque série (reps et charge modifiables), ce qui lance le minuteur de repos (réglable par exercice, ±15 s, « Passer », vibration et bip à la fin). Chaque exercice rappelle ce qui a été fait la dernière fois. L'écran reste allumé pendant la séance si le navigateur le permet. « Terminer » ouvre le formulaire habituel déjà rempli (durée réelle, séries faites, reps moyennes, charge maximale, détail série par série en note) : on relit et on enregistre.
- **Pourquoi** : étape 3 du plan « Les Carnets 2027 » — c'est la fonction phare des applis de musculation de référence ; jusqu'ici, la muscu se saisissait après coup, de mémoire.
- **À savoir** : aucun changement de base. Le résumé respecte le format texte existant de `strengthExercises`, donc records, volume et progression continuent de fonctionner. La charge retenue est la **charge maximale** (celle des records). La séance en cours est gardée en `localStorage` 12 h (`sport-live-session`) : elle survit à un rechargement ou à un appel. Logique dans `src/lib/liveSession.ts` (testée).

## 2026-12-15

### Nouvelle page « Avis »

- **Ce qui change** : une page `/avis`, accessible par « Donner mon avis » dans le pied de page : nature du retour (problème, idée, j'aime bien, autre), note facultative de 1 à 5, message (brouillon gardé 12 h), e-mail facultatif pour obtenir une réponse. Au tutoiement, comme le reste du carnet.
- **Pourquoi** : le suivi d'erreurs dit ce qui plante ; seuls les avis disent ce qui manque ou déçoit. Décision : une page par carnet plutôt qu'une seule sur la vitrine, pour qu'on puisse réagir là où on est.
- **À savoir** : les avis vont dans la table partagée `feedback` — **la migration 0021 (dépôt vitrine-carnet) doit être exécutée dans Supabase**, sinon l'envoi échoue avec un message d'erreur (le texte saisi est conservé). Seul le chemin de la page d'origine est enregistré, jamais les paramètres d'URL. `src/lib/feedbackRules.ts` est identique dans les trois carnets : le modifier partout à la fois.


### Après une grosse séance, un dîner protéiné en un geste

- **Ce qui change** : le tableau de bord affiche une carte « Récupération » quand une séance exigeante a été faite aujourd'hui ou hier (≥ 60 min, ou ≥ 30 min en intensité « Difficile », ou ≥ 45 min de musculation). Le bouton ouvre le Carnet de recettes trié par protéines. Le bouton « Voir des idées healthy » de la page Corps, qui filtrait sur un paramètre que les recettes ignorent, pointe maintenant vers ce même tri.
- **Pourquoi** : deuxième pont entre les carnets (étape 2 du plan « Les Carnets 2027 ») — le sport nourrit les recettes.
- **À savoir** : règle et seuils dans `src/lib/recovery.ts` (testés). Le lien `/recipes?tri=proteines&source=sport` est lu par le Carnet de recettes : le changer des deux côtés à la fois.


## 2026-12-14

### Une démo vivante, datée par rapport à aujourd'hui

- **Ce qui change** : les données d'exemple du mode démo couvrent désormais cinq semaines d'entraînement **calculées à partir de la date du jour** (`data/demoDates.ts`) : 12 séances variées (musculation avec charges en progression, course avec distances, vélo, yoga), un historique de poids jusqu'à hier, et deux séances prévues dans les jours qui viennent. « Foot entre amis », rangé par erreur en course à pied, disparaît.
- **Pourquoi** : les dates étaient figées en mai 2026. Quelques mois plus tard, un visiteur voyait « 0 séance cette semaine », une distance vide et « Rien de prévu » — l'inverse de ce qui donne envie.
- **À savoir** : la démo affiche maintenant le niveau, les records, la progression au développé couché et au squat, et une courbe d'activité qui monte.

### Garde-fou : jamais de séances d'exemple dans un vrai compte

- **Ce qui change** : tant que les vraies données d'une personne connectée ne sont pas chargées, toute écriture de séances (ajout, modification, validation d'une séance prévue) est refusée avec un message clair.
- **Pourquoi** : si le chargement échouait, l'écran gardait la démo ; une modification aurait alors enregistré **toutes les séances d'exemple** dans le compte de la personne. Le risque existait avant cette version ; une démo plus riche l'aurait aggravé.
- **À savoir** : principe déjà en vigueur ailleurs — on n'écrit jamais sur la foi d'une lecture qui a échoué.

## 2026-09-04

### La virgule est enfin acceptée dans les champs chiffrés

- **Ce qui change** : distance, dénivelé, poids, mensurations et durée
  acceptent désormais la **virgule** — celle du pavé numérique d'un clavier
  français. La durée comprend en plus l'écriture d'un chronomètre : `27:58`
  vaut 27 min 58 s, en complément de `28` et `27,5`.
- **Pourquoi** : saisir « 4,31 » km était **impossible**. Le navigateur
  refusait la valeur avec un message déroutant (« les deux valeurs valides les
  plus proches sont 4 et 5 »), parce qu'un champ `type="number"` n'accepte que
  le point comme séparateur décimal, quelle que soit la langue. Plusieurs
  champs n'acceptaient même aucune décimale.
- **À savoir** : ces champs passent en `type="text"` avec `inputMode="decimal"`
  — le clavier numérique reste donc affiché sur mobile. Attention à la
  distinction : `27:58` (deux-points) vaut 27 min 58 s, tandis que `27,58`
  (virgule) vaut 27,58 minutes, soit 27 min 35 s. Le conseil sous le champ le
  rappelle. La conversion est couverte par 21 tests, dont la régression exacte.

### Les erreurs rencontrées ne disparaissent plus dans le vide

- **Ce qui change** : les erreurs non rattrapées (plantage de rendu, promesse
  rejetée, erreur globale) sont remontées vers la table `client_errors` du
  socle. L'`ErrorBoundary`, qui écrivait jusqu'ici dans une console que
  personne ne lit, les signale désormais vraiment. La logique anti-inondation est couverte par 7 tests.
- **Pourquoi** : un incident chez un utilisateur n'était connu que s'il prenait
  la peine d'écrire — ou jamais.
- **À savoir** : actif **en production uniquement**. Trois garde-fous : la
  remontée n'échoue jamais bruyamment (un problème de journalisation ne doit
  pas devenir un problème d'application), les doublons et le débit sont
  plafonnés (un composant qui plante en boucle n'enverra qu'**une** erreur),
  et seul le **chemin** de la page est transmis — jamais les paramètres d'URL,
  qui peuvent contenir des jetons. Nécessite la migration `0020`.

### Les mensurations suivent enfin votre compte

- **Ce qui change** : sur la page « Corps », les mensurations sont désormais
  rattachées au compte, comme l'était déjà le poids. Saisies sur le téléphone,
  elles apparaissent sur l'ordinateur ; changer d'appareil ne les efface plus.
  L'affichage reste instantané : on écrit d'abord localement, la
  synchronisation suit.
- **Pourquoi** : dans la même interface, le poids suivait l'utilisateur et les
  mensurations non — une incohérence invisible, donc particulièrement
  déroutante.
- **À savoir** : à la première connexion, un historique déjà présent sur
  l'appareil est **poussé vers le compte** (rien n'est perdu) ; si le compte en
  a déjà un, c'est lui qui fait foi. Synchronisation date par date. Vider
  toutes les mesures d'une date équivaut à supprimer l'entrée (la base refuse
  une ligne vide). Si la lecture du compte échoue, on ne pousse rien.
  Nécessite la migration `0019` (dépôt vitrine).

### Lint nettoyé et rendu bloquant

- **Ce qui change** : l'erreur de lint est traitée : la bannière d'installation lit son état initial au lieu de le poser depuis un effet. Le lint passe de « informatif » à **bloquant** en CI :
  une PR qui en réintroduit une ne peut plus être fusionnée.
- **Pourquoi** : ces erreurs `react-hooks` signalaient de vrais motifs fragiles
  (états dérivés stockés inutilement, ref écrite pendant le rendu). Et un lint
  qu'on ignore ne sert à rien.
- **À savoir** : les rares exceptions restantes sont **annotées avec leur
  justification** dans le code — restauration d'un brouillon qui dépend de
  données chargées après coup, et champ éditable qu'on ne peut pas dériver.

### Premiers tests automatisés

- **Ce qui change** : mise en place de Vitest et **14 tests** sur les calculs
  qui guident l'entraînement — le 1RM estimé (formule d'Epley) et l'estimation
  des calories (MET × intensité × poids × durée). La CI les exécute à chaque PR.
- **Pourquoi** : ce carnet concentre la logique la plus calculatoire de
  l'écosystème et n'avait aucun test. Un 1RM erroné suggérerait des charges
  inadaptées, avec un vrai risque de blessure.
- **À savoir** : les tests sur les calories vérifient des **comportements**
  (proportionnalité à la durée, ordre des intensités, refus de produire un
  chiffre quand le poids est inconnu) plutôt que des valeurs figées — le barème
  MET peut évoluer sans casser la suite.

### `.env` ajouté au .gitignore

- **Ce qui change** : `.env`, `.env.*` (sauf `.env.example`) sont désormais
  ignorés par git.
- **Pourquoi** : le `.gitignore` couvrait `*.local`, donc `.env.local`, mais un
  simple fichier `.env` créé à la racine aurait pu être committé — avec le
  risque de publier des clés.

### Démarrage allégé : les pages se chargent à la demande

- **Ce qui change** : les treize pages ne sont plus embarquées dans un seul
  fichier — chacune est téléchargée au moment où l'on s'y rend. Le JavaScript
  chargé à l'ouverture passe de **693 Ko à 477 Ko (−31 %)**, réparti en 24
  morceaux. Un court squelette (`PageLoader`) occupe l'espace pendant le
  chargement d'une page.
- **Pourquoi** : c'était le carnet le plus lourd à démarrer, alors que c'est
  celui qu'on ouvre à la salle, souvent en 4G médiocre. Les deux autres carnets
  procédaient déjà ainsi.
- **À savoir** : les 477 Ko restants sont essentiellement le code des
  bibliothèques (React, react-router, `@supabase/supabase-js`), nécessaires dès
  le démarrage pour l'authentification — il n'y a plus de gain facile de ce
  côté. Les données de démonstration, elles, ne pèsent que 7 Ko au total.

### Un abonné payant ne peut plus être bloqué par une panne de lecture

- **Ce qui change** : `getSubscription()` distingue désormais **« lecture
  réussie »** de **« lecture en échec »** (au lieu de renvoyer `null` dans les
  deux cas) et réessaie deux fois avant d'abandonner. La décision d'accès passe
  par une fonction pure, `decideEntitlement()`, qui **laisse entrer** quand
  l'abonnement n'a pas pu être lu, et se rabat sur le dernier statut connu
  mémorisé localement.
- **Pourquoi** : une simple coupure réseau suffisait à faire passer un client
  qui paie pour un non-abonné ; l'essai étant terminé, il se retrouvait devant
  l'écran « essai terminé », dehors.
- **À savoir** : principe retenu — **on ne verrouille jamais sur un doute**.
  L'entitlement expose un indicateur `degraded` quand la décision repose sur ce
  repli, pour permettre plus tard un bandeau discret plutôt qu'un mur.

### Intégration continue (CI)

- **Ce qui change** : ajout d'un workflow GitHub Actions qui, sur chaque PR et
  sur `main`, installe les dépendances, passe le lint, (pas encore de tests) et vérifie que le
  build compile. Un second job **refuse toute PR qui touche à `src/` ou
  `supabase/` sans mettre à jour `CHANGELOG.md`**.
- **Pourquoi** : aucun dépôt n'avait de CI — rien n'empêchait de fusionner une
  PR qui casse le build, et la main courante ne tenait que par la discipline.
- **À savoir** : le lint est **non bloquant** pour l'instant (`continue-on-error`),
  car il remonte des erreurs préexistantes. Le rendre bloquant une fois
  celles-ci corrigées, en retirant cette ligne du workflow.

### Mise en place de la main courante

- **Ce qui change** : ajout de ce `CHANGELOG.md` et d'un `CLAUDE.md` qui fixe
  les règles de travail du dépôt (dont l'obligation de tenir ce journal).
- **Pourquoi** : garder une trace précise des décisions, afin qu'une session
  future — sans le contexte de celle qui a fait le changement — sache ce qui a
  déjà été fait et pourquoi.

### Audit technique : ouverture des tickets

- **Ce qui change** : les constats de l'audit sont suivis en issues
  (#26 entitlement, #27 bundle non découpé, #28 mensurations non synchronisées,
  #29 CI, tests et `.env`).
- **À savoir** : ce carnet a le **bundle le plus lourd** (692 Ko, sans `lazy()`)
  alors que c'est celui qu'on ouvre en 4G à la salle. Voir le tableau de bord
  [vitrine-carnet#10](https://github.com/Lacharrogne/vitrine-carnet/issues/10).

## 2026-09-03

### Vrai README (#25)

- **Ce qui change** : le README d'exemple généré par Vite est remplacé par une
  vraie présentation du carnet (stack, démarrage, fonctionnalités, conventions).

### L'invite d'installation ne s'affichait pas sur PC (#24)

- **Ce qui change** : `beforeinstallprompt` est capté dès le chargement du
  module (`src/lib/installPrompt.ts`), et non plus dans un `useEffect`.
- **Pourquoi** : sur ordinateur, l'événement se déclenche **avant** le montage
  du composant React — le listener le ratait, et la bannière n'apparaissait
  jamais.

## 2026-09-01

### Fenêtres in-app à la place des boîtes natives (#23)

- **Ce qui change** : les `window.confirm` / `prompt` / `alert` sont remplacés
  par un `DialogProvider` (fenêtres stylées, accessibles, sur promesses).
- **Pourquoi** : les boîtes natives étaient laides et hors identité (thème
  sombre).

### Échec d'enregistrement des séances (#22)

- **Ce qui change** : retrait des champs `source` et `external_id` envoyés à
  Supabase.
- **Pourquoi** : ces colonnes avaient été ajoutées côté front lors d'une
  intégration Strava **sans migration SQL** — elles n'existaient pas en base,
  donc **toute insertion de séance échouait**.
- **À savoir** : garde-fou permanent — ne jamais écrire un champ qui n'existe
  pas en base.

### Brouillon automatique de nouvelle séance (#21)

- **Ce qui change** : la saisie en cours est sauvegardée en `localStorage`
  (expiration 12 h).
- **Pourquoi** : sur téléphone, aller consulter ses notes entre deux exercices
  effaçait toute la séance en cours de saisie.

### Suppression de séance fiable (#20)

- **Ce qui change** : le motif « tout supprimer puis réinsérer » est remplacé
  par un **upsert + nettoyage ciblé** ; les messages d'erreur deviennent clairs
  et ne renvoient plus à la console.
- **Pourquoi** : supprimer une séance affichait une erreur et **risquait de
  détruire des données**.
- **À savoir** : garde-fou permanent — jamais de « nuke-and-repave » sur le
  stockage.

## 2026-08-30 → 08-31

### Mobile : fin du scroll horizontal et du dézoom (#19)

- **Ce qui change** : `grid-cols-1` appliqué à toutes les grilles mono-colonne.
- **À savoir** : garde-fou permanent — ne jamais laisser un `grid` nu.

### Mobile : fondu en haut du menu ouvert (#18)

## 2026-08-29

### Encoche et barre d'accueil iOS (#17)

- **Ce qui change** : prise en compte des `safe-area` sur l'en-tête et la
  bannière d'installation.

## 2026-08-28

### L'app devient installable (#16)

- **Ce qui change** : icônes 192/512 + maskable, `apple-touch-icon` opaque,
  raccourcis manifest, bannière « Installer l'application ».

## 2026-08-27

### Sous-titre masqué sur petit écran (#15)

- **Pourquoi** : « Suivi sportif & motivation » était tronqué sous `sm`.

### Page-hub « Outils » (#14)

## 2026-08-23

### Boutons de la carte « prochaine séance » (#12, #13)

- **Ce qui change** : forme et centrage corrigés.

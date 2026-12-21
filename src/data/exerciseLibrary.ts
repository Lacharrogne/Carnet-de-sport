/**
 * Bibliothèque d'exercices de musculation courants (en français), regroupés
 * par zone. Sert au choix en cartes illustrées, à l'autocomplétion et à
 * l'équilibre musculaire (zone de chaque exercice).
 *
 * Ne jamais renommer un exercice existant : l'historique, les records et la
 * progression le retrouvent par son nom. Chaque exercice doit avoir son
 * illustration dans `src/components/exercise-figures/` (vérifié par un test).
 */
export type ExerciseGroup = {
  zone: string
  exercises: string[]
}

/** Zone des mouvements globaux : comptée à part dans l'équilibre musculaire. */
export const FULL_BODY_ZONE = 'Corps entier'

export const EXERCISE_GROUPS: ExerciseGroup[] = [
  {
    zone: 'Pectoraux',
    exercises: [
      'Développé couché',
      'Développé incliné',
      'Développé décliné',
      'Développé haltères',
      'Développé incliné haltères',
      'Presse pectoraux',
      'Écarté couché',
      'Écarté incliné',
      'Écarté à la poulie',
      'Écarté poulie basse',
      'Pec deck',
      'Pompes',
      'Pompes inclinées',
      'Pompes déclinées',
      'Dips',
    ],
  },
  {
    zone: 'Dos',
    exercises: [
      'Tractions',
      'Tractions supination',
      'Tractions australiennes',
      'Rowing barre',
      'Rowing haltère',
      'Rowing barre T',
      'Tirage vertical',
      'Tirage horizontal',
      'Tirage bras tendus',
      'Soulevé de terre',
      'Good morning',
      'Extensions lombaires',
      'Superman',
      'Shrugs',
      'Pull-over',
    ],
  },
  {
    zone: 'Épaules',
    exercises: [
      'Développé militaire',
      'Développé haltères assis',
      'Développé épaules machine',
      'Développé Arnold',
      'Élévations latérales',
      'Élévations latérales à la poulie',
      'Élévations frontales',
      'Oiseau',
      'Oiseau à la machine',
      'Face pull',
      'Tirage menton',
      'Pompes piquées',
      'Pompes en poirier',
    ],
  },
  {
    zone: 'Biceps',
    exercises: [
      'Curl barre',
      'Curl haltères',
      'Curl marteau',
      'Curl pupitre',
      'Curl incliné',
      'Curl concentré',
      'Curl à la poulie',
      'Curl araignée',
      'Curl inversé',
      'Curl poignets',
    ],
  },
  {
    zone: 'Triceps',
    exercises: [
      'Extensions à la poulie',
      'Barre au front',
      'Extension nuque',
      'Extension nuque à la poulie',
      'Kickback',
      'Dips triceps',
      'Pompes diamant',
      'Développé couché prise serrée',
    ],
  },
  {
    zone: 'Jambes',
    exercises: [
      'Squat',
      'Squat avant',
      'Squat goblet',
      'Squat bulgare',
      'Hack squat',
      'Presse à cuisses',
      'Fentes',
      'Fentes arrière',
      'Montées sur banc',
      'Pistol squat',
      'Squat sauté',
      'Chaise',
      'Soulevé de terre roumain',
      'Soulevé de terre sumo',
      'Leg curl',
      'Leg curl assis',
      'Nordic curl',
      'Leg extension',
      'Adducteurs à la machine',
      'Mollets debout',
      'Mollets assis',
    ],
  },
  {
    zone: 'Fessiers',
    exercises: [
      'Hip thrust',
      'Pont fessier',
      'Kickback fessier',
      'Ruade arrière',
      'Abducteurs à la machine',
      'Abduction allongée',
    ],
  },
  {
    zone: 'Abdominaux',
    exercises: [
      'Crunch',
      'Crunch inversé',
      'Crunch vélo',
      'Crunch à la poulie',
      'Redressement assis',
      'V-up',
      'Gainage',
      'Planche latérale',
      'Dead bug',
      'Ciseaux',
      'Relevé de jambes',
      'Relevé de jambes au sol',
      'Toes to bar',
      'Roue abdominale',
      'Russian twist',
    ],
  },
  {
    zone: FULL_BODY_ZONE,
    exercises: [
      'Burpees',
      'Kettlebell swing',
      'Thruster',
      'Wall ball',
      'Box jump',
      'Mountain climbers',
      'Jumping jacks',
      'Corde à sauter',
      'Épaulé',
      'Arraché',
      'Marche du fermier',
    ],
  },
]

/** Liste à plat de tous les noms d'exercices, pour l'autocomplétion. */
export const EXERCISE_NAMES: string[] = EXERCISE_GROUPS.flatMap(
  (group) => group.exercises,
)

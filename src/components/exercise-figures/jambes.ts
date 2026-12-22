import { add, direction, scale } from './figureGeometry'
import type { ExerciseFigure, FigureProp, Point } from './figureTypes'
import { FOOT_Y, offset, pose, type Joints, type LimbAngles } from './poseBuilder'

const STAND_SIDE: readonly [LimbAngles, LimbAngles] = [[92, 90], [88, 90]]
const along = (from: Point, degrees: number, length: number): Point => add(from, scale(direction(degrees), length))
const barOnBack = (j: Joints): FigureProp[] => [
  { kind: 'barbell', at: offset(j.neck, j.back[0] * 11, j.back[1] * 11) },
]
const frontBarAtHands = (j: Joints): FigureProp[] => [{ kind: 'longbar', from: j.hands[0], to: j.hands[1] }]
const dumbbellsIn = (j: Joints): FigureProp[] => [
  { kind: 'dumbbell', at: offset(j.hands[0], 2, 0) },
  { kind: 'dumbbell', at: j.hands[1] },
]

// Squat, barre sur le dos : on s'assoit en arrière, dos droit.
const squat = (torso: number, legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso,
    arms: [[126, -56], [130, -54]],
    legs,
    anchor: ['foot', [62, FOOT_Y]],
    shoes: [0, 0],
    props: barOnBack,
  })
const SQUAT: ExerciseFigure = [squat(-86, STAND_SIDE), squat(-50, [[16, 110], [12, 112]])]

// Presse à cuisses : dos sur le siège incliné, les jambes poussent le plateau.
export const legPress = (legs: readonly [LimbAngles, LimbAngles], point = 0) => {
  const shin = legs[1][1]
  return pose({
    view: 'side',
    torso: -150,
    arms: [[60, 20, 0.8, 0.8], [56, 16, 0.8, 0.8]],
    legs,
    anchor: ['hip', [44, 72]],
    shoes: [shin - 90 + point, shin - 90 + point],
    props: (j) => {
      const plate = along(j.feet[1], shin, 4 + point / 12)
      return [
        {
          kind: 'bench',
          points: [along(j.neck, 120, 7), along(j.hip, 120, 7), along(j.hip, 30, 12)],
          legs: [[along(j.hip, 100, 6), [j.hip[0], 93]]],
        },
        { kind: 'bench', points: [along(plate, shin - 90, 12), along(plate, shin + 90, 10)], width: 4 },
      ]
    },
  })
}
const LEG_PRESS: ExerciseFigure = [
  legPress([[-38, -38], [-42, -42]]),
  legPress([[-80, -6], [-84, -8]]),
]

// Fentes : un grand pas en avant, le genou arrière descend vers le sol.
const LUNGE: ExerciseFigure = [
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: STAND_SIDE, anchor: ['foot', [58, FOOT_Y]], shoes: [0, 0], props: dumbbellsIn }),
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: [[114, 172], [4, 90]], anchor: ['foot', [72, FOOT_Y]], shoes: [-40, 0], props: dumbbellsIn }),
]

// Soulevé de terre roumain : jambes presque tendues, le buste bascule.
const romanian = (torso: number, legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso,
    arms: [[92, 90], [88, 90]],
    legs,
    anchor: ['foot', [62, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [{ kind: 'barbell', at: j.hands[1] }],
  })
const ROMANIAN_DEADLIFT: ExerciseFigure = [
  romanian(-88, STAND_SIDE),
  romanian(-16, [[76, 98], [74, 100]]),
]

// Leg curl, allongée sur le ventre : les talons remontent vers les fesses.
const legCurl = (legs: readonly [LimbAngles, LimbAngles], roller: Point) =>
  pose({
    view: 'side',
    torso: 180,
    faceDown: true,
    arms: [[100, 80, 0.7, 0.6], [96, 84, 0.7, 0.6]],
    legs,
    anchor: ['hip', [62, 64]],
    props: (j) => [
      { kind: 'bench', points: [[18, 72], [86, 72]], legs: [[[24, 72], [24, 93]], [[80, 72], [80, 93]]] },
      { kind: 'roller', at: offset(j.feet[1], roller[0], roller[1]), post: false },
    ],
  })
const LEG_CURL: ExerciseFigure = [
  legCurl([[2, 2], [0, 0]], [0, -6]),
  legCurl([[2, -98], [0, -94]], [6, 0]),
]

// Leg extension, assise : la jambe se tend contre le boudin.
const legExtension = (legs: readonly [LimbAngles, LimbAngles], roller: Point) =>
  pose({
    view: 'side',
    torso: -96,
    arms: [[94, 90, 0.7, 0.6], [90, 90, 0.7, 0.6]],
    legs,
    anchor: ['hip', [48, 64]],
    shoes: [0, 0],
    props: (j) => [
      {
        kind: 'bench',
        points: [[34, 40], [36, 71], [64, 71]],
        legs: [[[50, 71], [50, 93]]],
      },
      { kind: 'roller', at: offset(j.feet[1], roller[0], roller[1]), post: false },
    ],
  })
const LEG_EXTENSION: ExerciseFigure = [
  legExtension([[2, 92], [-2, 90]], [5, -2]),
  legExtension([[2, 4], [-2, 0]], [0, -6]),
]

// Mollets debout : on monte sur la pointe des pieds.
const calfRaise = (lift: number, shoe: number) =>
  pose({
    view: 'side',
    arms: [[92, 90], [88, 90]],
    legs: [[90, 90], [90, 90]],
    anchor: ['foot', [60, FOOT_Y - lift]],
    shoes: [shoe, shoe],
    props: dumbbellsIn,
  })
const CALF_RAISE: ExerciseFigure = [calfRaise(0, 0), calfRaise(5, 60)]

// Hack squat : dos contre le dossier incliné de la machine.
const hackSquat = (legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso: -104,
    arms: [[110, -40], [114, -38]],
    legs,
    anchor: ['foot', [62, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [along(j.hip, 166, 8), along(j.neck, 166, 8)] },
      { kind: 'roller', at: along(j.neck, -30, 4), post: false },
    ],
  })
const HACK_SQUAT: ExerciseFigure = [
  hackSquat([[80, 98], [82, 96]]),
  hackSquat([[10, 112], [6, 114]]),
]


const SQUAT_DEPTH: readonly [LimbAngles, LimbAngles] = [[16, 110], [12, 112]]

// Squat avant : la barre repose devant les épaules, coudes hauts.
const frontSquat = (torso: number, legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso,
    arms: [[-8, 196], [-4, 200]],
    legs,
    anchor: ['foot', [62, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [{ kind: 'barbell', at: offset(j.neck, -j.back[0] * 7, -j.back[1] * 7 + 2) }],
  })
const FRONT_SQUAT: ExerciseFigure = [frontSquat(-88, STAND_SIDE), frontSquat(-72, SQUAT_DEPTH)]

// Squat goblet : un haltère tenu contre la poitrine.
const goblet = (torso: number, legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso,
    arms: [[70, -110], [74, -106]],
    legs,
    anchor: ['foot', [62, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [{ kind: 'dumbbell', at: j.hands[1], angle: 90 }],
  })
const GOBLET_SQUAT: ExerciseFigure = [goblet(-88, STAND_SIDE), goblet(-66, SQUAT_DEPTH)]

// Squat bulgare : le pied arrière posé sur un banc, on descend sur la jambe avant.
const bulgarianBench = (): FigureProp[] => [
  { kind: 'bench', points: [[24, 76], [46, 76]], legs: [[[28, 76], [28, 93]], [[42, 76], [42, 93]]] },
]
const BULGARIAN_SPLIT_SQUAT: ExerciseFigure = [
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: [[140, 165], [70, 100]], anchor: ['foot', [72, FOOT_Y]], shoes: [null, 0], props: (j) => [...bulgarianBench(), ...dumbbellsIn(j)] }),
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: [[109, -137, 1, 1.2], [12, 96]], anchor: ['foot', [72, FOOT_Y]], shoes: [null, 0], props: (j) => [...bulgarianBench(), ...dumbbellsIn(j)] }),
]

// Fentes arrière : le pied avant reste en place, l'autre recule.
const REVERSE_LUNGE: ExerciseFigure = [
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: STAND_SIDE, anchor: ['foot', [64, FOOT_Y]], shoes: [0, 0], props: dumbbellsIn }),
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: [[114, 172], [4, 90]], anchor: ['foot', [64, FOOT_Y]], shoes: [-40, 0], props: dumbbellsIn }),
]

// Montées sur banc : un pied sur la caisse, on monte dessus.
const BOX_TOP = 70
const stepBox = (): FigureProp[] => [
  {
    kind: 'bench',
    points: [[56, BOX_TOP + 4], [82, BOX_TOP + 4]],
    width: 6,
    legs: [[[58, BOX_TOP + 4], [58, 93]], [[80, BOX_TOP + 4], [80, 93]]],
  },
]
const STEP_UP: ExerciseFigure = [
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: [[130, 110], [-20, 110]], anchor: ['foot', [66, BOX_TOP - 1]], shoes: [0, 0], props: (j) => [...stepBox(), ...dumbbellsIn(j)] }),
  pose({ view: 'side', arms: [[92, 90], [88, 90]], legs: [[92, 90], [88, 90]], anchor: ['foot', [66, BOX_TOP - 1]], shoes: [0, 0], props: (j) => [...stepBox(), ...dumbbellsIn(j)] }),
]

// Pistol squat : sur une jambe, l'autre tendue devant.
const PISTOL_SQUAT: ExerciseFigure = [
  pose({ view: 'side', arms: [[2, 0], [-2, 0]], legs: [[60, 62], [90, 90]], anchor: ['foot', [56, FOOT_Y]], shoes: [0, 0] }),
  pose({ view: 'side', torso: -62, arms: [[2, 0], [-2, 0]], legs: [[-4, -4], [16, 112]], anchor: ['foot', [56, FOOT_Y]], shoes: [-30, 0] }),
]

// Squat sauté : on descend, puis on saute bras levés.
const JUMP_SQUAT: ExerciseFigure = [
  pose({ view: 'side', torso: -60, arms: [[60, 40], [56, 36]], legs: SQUAT_DEPTH, anchor: ['foot', [62, FOOT_Y]], shoes: [0, 0] }),
  pose({ view: 'side', arms: [[-100, -96], [-96, -92]], legs: [[94, 98], [86, 92]], anchor: ['foot', [62, FOOT_Y - 12]], shoes: [50, 50] }),
]

// Chaise : dos au mur, cuisses à l'horizontale, on tient la position.
const wallSit = (lift: number) =>
  pose({
    view: 'side',
    torso: -92,
    arms: [[40, 2, 1, 0.8], [36, 0, 1, 0.8]],
    legs: [[2, 90], [-2, 90]],
    anchor: ['foot', [62, FOOT_Y - lift]],
    shoes: [0, 0],
    props: (j) => [{ kind: 'bench', points: [[j.hip[0] - 9, 6], [j.hip[0] - 9, 93]], width: 4 }],
  })
const WALL_SIT: ExerciseFigure = [wallSit(0), wallSit(0.8)]

// Soulevé de terre sumo, de face : pieds très écartés, mains entre les genoux.
const SUMO_DEADLIFT: ExerciseFigure = [
  pose({ view: 'front', torsoLength: 20, arms: [[94, 90], [86, 90]], legs: [[136, 98], [44, 82]], props: frontBarAtHands }),
  pose({ view: 'front', arms: [[94, 90], [86, 90]], legs: [[112, 96], [68, 84]], props: frontBarAtHands }),
]

// Leg curl assis : la jambe se plie sous le siège contre le boudin.
const seatedLegCurl = (legs: readonly [LimbAngles, LimbAngles], roller: Point) =>
  pose({
    view: 'side',
    torso: -96,
    arms: [[94, 90, 0.7, 0.6], [90, 90, 0.7, 0.6]],
    legs,
    anchor: ['hip', [44, 62]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[30, 38], [32, 69], [60, 69]], legs: [[[46, 69], [46, 93]]] },
      { kind: 'roller', at: offset(j.knees[1], 0, -6), post: false },
      { kind: 'roller', at: offset(j.feet[1], roller[0], roller[1]), post: false },
    ],
  })
const SEATED_LEG_CURL: ExerciseFigure = [
  seatedLegCurl([[2, 4], [-2, 0]], [0, 6]),
  seatedLegCurl([[2, 104], [-2, 100]], [5, 0]),
]

// Nordic curl : à genoux, chevilles bloquées, on descend en avant lentement.
const nordic = (torso: number, thigh: number, arm: LimbAngles) =>
  pose({
    view: 'side',
    torso,
    faceDown: torso > -60,
    arms: [arm, arm],
    legs: [[thigh, 180, 1, 0.9], [thigh, 180, 1, 0.9]],
    anchor: ['knee', [56, FOOT_Y]],
    props: (j) => [{ kind: 'roller', at: offset(j.feet[1], 0, -6), post: false }],
  })
const NORDIC_CURL: ExerciseFigure = [nordic(-90, 90, [110, -150, 1, 0.9]), nordic(-30, 150, [40, 40])]

// Adducteurs à la machine, de face et assise : les genoux se rapprochent.
const adductor = (legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    arms: [[100, 90, 0.7, 0.7], [80, 90, 0.7, 0.7]],
    legs,
    anchor: ['hip', [60, 64]],
    props: () => [{ kind: 'bench', points: [[46, 68], [74, 68]], legs: [[[60, 68], [60, 93]]] }],
  })
const ADDUCTOR_MACHINE: ExerciseFigure = [
  adductor([[150, 100, 0.8], [30, 80, 0.8]]),
  adductor([[106, 94, 0.7], [74, 86, 0.7]]),
]

// Mollets assis : le coussin sur les genoux, on monte sur la pointe des pieds.
const seatedCalf = (thigh: number, shoe: number) =>
  pose({
    view: 'side',
    torso: -90,
    arms: [[60, 10, 0.8, 0.7], [56, 6, 0.8, 0.7]],
    legs: [[thigh, 90], [thigh, 90]],
    anchor: ['hip', [44, 72]],
    shoes: [shoe, shoe],
    props: (j) => [
      { kind: 'bench', points: [[30, 79], [52, 79]], legs: [[[40, 79], [40, 93]]] },
      { kind: 'roller', at: offset(j.knees[1], -2, -7), post: false },
    ],
  })
const SEATED_CALF_RAISE: ExerciseFigure = [seatedCalf(0, 0), seatedCalf(-12, 60)]

export const JAMBES_FIGURES: Record<string, ExerciseFigure> = {
  Squat: SQUAT,
  'Presse à cuisses': LEG_PRESS,
  Fentes: LUNGE,
  'Soulevé de terre roumain': ROMANIAN_DEADLIFT,
  'Leg curl': LEG_CURL,
  'Leg extension': LEG_EXTENSION,
  'Mollets debout': CALF_RAISE,
  'Hack squat': HACK_SQUAT,
  'Squat avant': FRONT_SQUAT,
  'Squat goblet': GOBLET_SQUAT,
  'Squat bulgare': BULGARIAN_SPLIT_SQUAT,
  'Fentes arrière': REVERSE_LUNGE,
  'Montées sur banc': STEP_UP,
  'Pistol squat': PISTOL_SQUAT,
  'Squat sauté': JUMP_SQUAT,
  Chaise: WALL_SIT,
  'Soulevé de terre sumo': SUMO_DEADLIFT,
  'Leg curl assis': SEATED_LEG_CURL,
  'Nordic curl': NORDIC_CURL,
  'Adducteurs à la machine': ADDUCTOR_MACHINE,
  'Mollets assis': SEATED_CALF_RAISE,
}

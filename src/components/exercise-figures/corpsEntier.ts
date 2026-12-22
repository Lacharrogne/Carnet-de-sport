import type { ExerciseFigure, FigureProp } from './figureTypes'
import { FOOT_Y, offset, pose, swapped, type Joints, type LimbAngles } from './poseBuilder'

const STAND_SIDE: readonly [LimbAngles, LimbAngles] = [[92, 90], [88, 90]]
const STAND_FRONT: readonly [LimbAngles, LimbAngles] = [[96, 90], [84, 90]]
const SQUAT_DEPTH: readonly [LimbAngles, LimbAngles] = [[16, 110], [12, 112]]
const FRONT_SQUAT_LEGS: readonly [LimbAngles, LimbAngles] = [[136, 98], [44, 82]]
const ARMS_DOWN: readonly [LimbAngles, LimbAngles] = [[92, 90], [88, 90]]
const barInHands = (j: Joints): FigureProp[] => [{ kind: 'barbell', at: j.hands[1] }]
const frontBar = (j: Joints): FigureProp[] => [{ kind: 'longbar', from: j.hands[0], to: j.hands[1] }]

// Planche bras tendus, la tête à gauche : mains et pieds au sol.
const HANDS_ON_FLOOR: readonly [number, number] = [36, FOOT_Y + 1]
const highPlank = (legs: readonly [LimbAngles, LimbAngles]) =>
  pose({ view: 'side', torso: -165, faceDown: true, arms: ARMS_DOWN, legs, anchor: ['hand', HANDS_ON_FLOOR], shoes: [90, 90] })

// Burpees : planche au sol, puis saut bras en l'air.
const BURPEES: ExerciseFigure = [
  highPlank([[34, 34], [33, 33]]),
  pose({ view: 'front', arms: [[-112, -104], [-68, -76]], legs: [[98, 92], [82, 88]], anchor: ['foot', [60, FOOT_Y - 10]] }),
]

// Kettlebell swing : la kettlebell passe entre les jambes puis monte à hauteur d'épaules.
const swing = (torso: number, arms: LimbAngles, legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso,
    arms: [arms, arms],
    legs,
    anchor: ['foot', [56, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [{ kind: 'kettlebell', at: j.hands[1] }],
  })
const KETTLEBELL_SWING: ExerciseFigure = [
  swing(-34, [104, 106], [[40, 104], [36, 106]]),
  swing(-90, [4, 2], STAND_SIDE),
]

// Thruster, de face : squat barre devant les épaules, puis la barre part au-dessus de la tête.
const THRUSTER: ExerciseFigure = [
  pose({ view: 'front', torsoLength: 20, arms: [[118, -96], [62, -84]], legs: FRONT_SQUAT_LEGS, props: frontBar }),
  pose({ view: 'front', arms: [[-100, -92], [-80, -88]], legs: STAND_FRONT, props: frontBar }),
]

// Wall ball : squat ballon contre la poitrine, puis on le lance vers le haut.
const WALL_BALL: ExerciseFigure = [
  pose({
    view: 'side',
    torso: -66,
    arms: [[70, -110], [74, -106]],
    legs: SQUAT_DEPTH,
    anchor: ['foot', [52, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [{ kind: 'ball', at: offset(j.hands[1], 6, 0) }],
  }),
  pose({
    view: 'side',
    arms: [[-74, -78], [-70, -74]],
    legs: STAND_SIDE,
    anchor: ['foot', [52, FOOT_Y - 4]],
    shoes: [50, 50],
    props: (j) => [{ kind: 'ball', at: offset(j.hands[1], 3, -7) }],
  }),
]

// Box jump : on prend son élan, puis on atterrit debout sur la caisse.
const box = (): FigureProp[] => [
  { kind: 'bench', points: [[58, 74], [86, 74]], width: 6, legs: [[[60, 74], [60, 93]], [[84, 74], [84, 93]]] },
]
const BOX_JUMP: ExerciseFigure = [
  pose({ view: 'side', torso: -50, arms: [[124, 112], [120, 108]], legs: [[30, 116], [26, 118]], anchor: ['foot', [34, FOOT_Y]], shoes: [0, 0], props: box }),
  pose({ view: 'side', torso: -80, arms: [[40, -30], [36, -34]], legs: [[8, 112], [4, 114]], anchor: ['foot', [72, 67]], shoes: [0, 0], props: box }),
]

// Mountain climbers : en planche, les genoux viennent à la poitrine l'un après l'autre.
const MOUNTAIN_CLIMBERS: ExerciseFigure = [
  highPlank([[34, 34], [146, 74]]),
  highPlank([[146, 74], [34, 34]]),
]

// Jumping jacks, de face : bras et jambes s'écartent en même temps.
const JUMPING_JACKS: ExerciseFigure = [
  pose({ view: 'front', arms: [[96, 92], [84, 88]], legs: STAND_FRONT }),
  pose({ view: 'front', arms: [[-150, -128], [-30, -52]], legs: [[118, 116], [62, 64]] }),
]

// Corde à sauter : la corde passe sous les pieds, puis au-dessus de la tête.
const jumpRope = (lift: number, through: (j: Joints) => readonly [number, number]) =>
  pose({
    view: 'front',
    arms: [[100, 150], [80, 30]],
    legs: [[94, 92], [86, 88]],
    anchor: ['foot', [60, FOOT_Y - lift]],
    props: (j) => [{ kind: 'rope', from: j.hands[0], to: j.hands[1], through: through(j) }],
  })
const JUMP_ROPE: ExerciseFigure = [
  jumpRope(6, (j) => [j.hip[0], 93]),
  jumpRope(0, (j) => [j.hip[0], j.neck[1] - 30]),
]

// Épaulé : la barre part du sol et arrive posée devant les épaules.
const pullStart = () =>
  pose({ view: 'side', torso: -28, arms: ARMS_DOWN, legs: [[30, 112], [26, 114]], anchor: ['foot', [60, FOOT_Y]], shoes: [0, 0], props: barInHands })
const POWER_CLEAN: ExerciseFigure = [
  pullStart(),
  pose({
    view: 'side',
    torso: -88,
    arms: [[-8, 196], [-4, 200]],
    legs: STAND_SIDE,
    anchor: ['foot', [60, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [{ kind: 'barbell', at: offset(j.neck, -j.back[0] * 7, -j.back[1] * 7 + 2) }],
  }),
]

// Arraché : la barre passe du sol au-dessus de la tête, réception en squat.
const SNATCH: ExerciseFigure = [
  pullStart(),
  pose({ view: 'side', torso: -62, arms: [[-104, -102], [-100, -98]], legs: SQUAT_DEPTH, anchor: ['foot', [60, FOOT_Y]], shoes: [0, 0], props: barInHands }),
]

// Marche du fermier : une charge lourde dans chaque main, on marche droit.
const farmer = (legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    arms: ARMS_DOWN,
    legs,
    shoes: [0, 0],
    props: (j) => [
      { kind: 'dumbbell', at: offset(j.hands[0], 2, 0) },
      { kind: 'dumbbell', at: j.hands[1] },
    ],
  })
const FARMER_WALK: ExerciseFigure = [
  farmer([[116, 100], [66, 86]]),
  farmer([[66, 86], [116, 100]]),
]

export const CORPS_ENTIER_FIGURES: Record<string, ExerciseFigure> = {
  Burpees: BURPEES,
  'Kettlebell swing': KETTLEBELL_SWING,
  Thruster: THRUSTER,
  'Wall ball': WALL_BALL,
  'Box jump': BOX_JUMP,
  'Mountain climbers': MOUNTAIN_CLIMBERS,
  'Jumping jacks': JUMPING_JACKS,
  'Corde à sauter': JUMP_ROPE,
  Épaulé: POWER_CLEAN,
  // Barre au-dessus de la tête d'abord : au départ, elle ressemble à l'épaulé.
  Arraché: swapped(SNATCH),
  'Marche du fermier': FARMER_WALK,
}

import { add, direction, scale } from './figureGeometry'
import type { ExerciseFigure, FigureProp, Point } from './figureTypes'
import { FOOT_Y, offset, pose, type Joints, type LimbAngles } from './poseBuilder'

const STAND_SIDE: readonly [LimbAngles, LimbAngles] = [[92, 90], [88, 90]]
const along = (from: Point, degrees: number, length: number): Point => add(from, scale(direction(degrees), length))
const barOnBack = (j: Joints): FigureProp[] => [
  { kind: 'barbell', at: offset(j.neck, j.back[0] * 11, j.back[1] * 11) },
]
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
const legPress = (legs: readonly [LimbAngles, LimbAngles]) => {
  const shin = legs[1][1]
  return pose({
    view: 'side',
    torso: -150,
    arms: [[60, 20, 0.8, 0.8], [56, 16, 0.8, 0.8]],
    legs,
    anchor: ['hip', [44, 72]],
    shoes: [shin - 90, shin - 90],
    props: (j) => {
      const plate = along(j.feet[1], shin, 4)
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

// Hip thrust : épaules sur le banc, les hanches montent avec la barre.
const hipThrust = (torso: number, legs: readonly [LimbAngles, LimbAngles], arm: LimbAngles) =>
  pose({
    view: 'side',
    torso,
    arms: [arm, arm],
    legs,
    anchor: ['neck', [40, 76]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[12, 83], [40, 83]], legs: [[[16, 83], [16, 93]], [[36, 83], [36, 93]]] },
      { kind: 'barbell', at: offset(j.hip, 2, -8) },
    ],
  })
const HIP_THRUST: ExerciseFigure = [
  hipThrust(-158, [[-50, 96], [-46, 98]], [18, 26]),
  hipThrust(178, [[-14, 92], [-10, 94]], [-6, 2]),
]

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

export const JAMBES_FIGURES: Record<string, ExerciseFigure> = {
  Squat: SQUAT,
  'Presse à cuisses': LEG_PRESS,
  Fentes: LUNGE,
  'Soulevé de terre roumain': ROMANIAN_DEADLIFT,
  'Leg curl': LEG_CURL,
  'Leg extension': LEG_EXTENSION,
  'Mollets debout': CALF_RAISE,
  'Hip thrust': HIP_THRUST,
  'Hack squat': HACK_SQUAT,
}

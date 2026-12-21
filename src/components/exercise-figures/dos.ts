import type { ExerciseFigure, FigureProp, Point } from './figureTypes'
import { FOOT_Y, middle, offset, pose, type Joints, type LimbAngles } from './poseBuilder'

const STAND_SIDE: readonly [LimbAngles, LimbAngles] = [[92, 90], [88, 90]]
const STAND_FRONT: readonly [LimbAngles, LimbAngles] = [[96, 90], [84, 90]]
const barbellIn = (j: Joints): FigureProp[] => [{ kind: 'barbell', at: offset(j.hands[1], 0, 2) }]

// Tractions, de face : suspendue, puis le menton au-dessus de la barre.
const PULL_BAR: Point = [60, 10]
const pullUpBar = (): FigureProp[] => [{ kind: 'bar', from: [24, 10], to: [96, 10], posts: [26, 94] }]
const PULL_UP: ExerciseFigure = [
  pose({
    view: 'front',
    arms: [[-104, -96], [-76, -84]],
    legs: [[94, 100], [86, 80]],
    anchor: ['grip', PULL_BAR],
    props: pullUpBar,
  }),
  pose({
    view: 'front',
    arms: [[145, -78], [35, -102]],
    legs: [[100, 120, 1, 0.8], [80, 60, 1, 0.8]],
    anchor: ['grip', PULL_BAR],
    props: pullUpBar,
  }),
]

// Rowing barre, de profil : penchée en avant, la barre monte vers le ventre.
const bentOver = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -38,
    arms: [arm, arm],
    legs: [[78, 104], [74, 106]],
    anchor: ['foot', [64, FOOT_Y]],
    shoes: [0, 0],
    props: barbellIn,
  })
const BARBELL_ROW: ExerciseFigure = [bentOver([88, 90]), bentOver([168, 88])]

// Rowing haltère : un genou et une main sur le banc, l'autre bras tire.
const oneArmRow = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -12,
    arms: [[86, 90], arm],
    legs: [[90, 180, 0.95, 0.9], [96, 88]],
    shoes: [null, 0],
    anchor: ['hip', [50, 54]],
    props: (j) => [
      {
        kind: 'bench',
        points: [[24, j.knees[0][1] + 4], [84, j.knees[0][1] + 4]],
        legs: [[[30, j.knees[0][1] + 4], [30, 93]], [[78, j.knees[0][1] + 4], [78, 93]]],
      },
      { kind: 'dumbbell', at: offset(j.hands[1], 0, 1) },
    ],
  })
const DUMBBELL_ROW: ExerciseFigure = [oneArmRow([92, 90]), oneArmRow([170, 92])]

// Tirage vertical, de face et assise : la barre descend devant le menton.
const pulldown = (arms: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    arms,
    legs: [[120, 92, 0.55], [60, 88, 0.55]],
    anchor: ['hip', [60, 62]],
    props: (j) => [
      { kind: 'cable', from: [60, -14], to: middle(j.hands[0], j.hands[1]), post: false },
      { kind: 'bench', points: [[44, 66], [76, 66]], legs: [[[60, 66], [60, 93]]] },
      { kind: 'bar', from: offset(j.hands[0], -8, 0), to: offset(j.hands[1], 8, 0) },
    ],
  })
const LAT_PULLDOWN: ExerciseFigure = [
  pulldown([[-128, -112], [-52, -68]]),
  pulldown([[128, -78], [52, -102]]),
]

// Tirage horizontal, assise : les coudes partent en arrière.
const seatedRow = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -86,
    arms: [arm, arm],
    legs: [[-6, 24], [-2, 26]],
    anchor: ['hip', [40, 70]],
    shoes: [-80, -80],
    props: (j) => [
      { kind: 'bench', points: [[26, 78], [56, 78]], legs: [[[30, 78], [30, 93]], [[52, 78], [52, 93]]] },
      { kind: 'bench', points: [[j.feet[1][0] + 5, 70], [j.feet[1][0] + 5, 92]], width: 4 },
      { kind: 'cable', from: [112, 80], to: j.hands[1] },
      { kind: 'bar', from: offset(j.hands[1], 0, -3), to: offset(j.hands[1], 0, 3) },
    ],
  })
const SEATED_ROW: ExerciseFigure = [seatedRow([2, 2]), seatedRow([164, 2])]

// Soulevé de terre : de la barre au sol à debout.
const DEADLIFT: ExerciseFigure = [
  pose({
    view: 'side',
    torso: -26,
    arms: [[92, 90], [90, 90]],
    legs: [[38, 102], [34, 104]],
    anchor: ['foot', [62, FOOT_Y]],
    shoes: [0, 0],
    props: barbellIn,
  }),
  pose({
    view: 'side',
    arms: [[92, 90], [90, 90]],
    legs: STAND_SIDE,
    anchor: ['foot', [62, FOOT_Y]],
    shoes: [0, 0],
    props: barbellIn,
  }),
]

// Shrugs, de face : les épaules montent vers les oreilles.
const shrug = (torsoLength: number) =>
  pose({
    view: 'front',
    torsoLength,
    arms: [[96, 92], [84, 88]],
    legs: STAND_FRONT,
    props: (j) => [
      { kind: 'dumbbell', at: offset(j.hands[0], 0, 2) },
      { kind: 'dumbbell', at: offset(j.hands[1], 0, 2) },
    ],
  })
const SHRUGS: ExerciseFigure = [shrug(26), shrug(30)]

// Pull-over, allongée : l'haltère passe derrière la tête puis revient.
const pullOver = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: 180,
    arms: [arm, arm],
    legs: [[22, 98], [18, 100]],
    anchor: ['hip', [70, 62]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[28, 69], [80, 69]], legs: [[[34, 69], [34, 93]], [[74, 69], [74, 93]]] },
      { kind: 'dumbbell', at: j.hands[1] },
    ],
  })
const PULL_OVER: ExerciseFigure = [pullOver([196, 186]), pullOver([-88, -90])]

export const DOS_FIGURES: Record<string, ExerciseFigure> = {
  Tractions: PULL_UP,
  'Rowing barre': BARBELL_ROW,
  'Rowing haltère': DUMBBELL_ROW,
  'Tirage vertical': LAT_PULLDOWN,
  'Tirage horizontal': SEATED_ROW,
  'Soulevé de terre': DEADLIFT,
  Shrugs: SHRUGS,
  'Pull-over': PULL_OVER,
}

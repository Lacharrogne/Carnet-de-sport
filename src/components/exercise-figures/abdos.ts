import type { ExerciseFigure } from './figureTypes'
import { FOOT_Y, middle, offset, pose, type LimbAngles } from './poseBuilder'

// Crunch, allongée au sol : les épaules décollent, mains derrière la tête.
const crunch = (torso: number, arm: LimbAngles) =>
  pose({
    view: 'side',
    torso,
    arms: [arm, arm],
    legs: [[-44, 66], [-40, 68]],
    anchor: ['hip', [64, 80]],
    shoes: [0, 0],
  })
const CRUNCH: ExerciseFigure = [crunch(180, [-150, 160]), crunch(-150, [-120, -170])]

// Gainage sur les avant-bras : le corps reste droit (on respire).
const plank = (torso: number, legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso,
    faceDown: true,
    arms: [[92, 182], [88, 180]],
    legs,
    shoes: [90, 90],
  })
const PLANK: ExerciseFigure = [
  plank(-176, [[18, 18], [17, 17]]),
  plank(-174, [[20, 18], [19, 17]]),
]

// Relevé de jambes, suspendue : les jambes montent à l'horizontale.
const hangingRaise = (legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    arms: [[-92, -90], [-88, -90]],
    legs,
    anchor: ['hand', [58, 10]],
    props: () => [{ kind: 'bar', from: [26, 10], to: [96, 10], posts: [28, 94] }],
  })
const HANGING_LEG_RAISE: ExerciseFigure = [
  hangingRaise([[92, 90], [88, 92]]),
  hangingRaise([[-2, 0], [2, 2]]),
]

// Roue abdominale, à genoux : la roue part loin devant, le dos reste plat.
const rollout = (torso: number, arms: LimbAngles, thigh: number) =>
  pose({
    view: 'side',
    torso,
    faceDown: true,
    arms: [arms, arms],
    legs: [[thigh, 180, 1, 0.9], [thigh, 180, 1, 0.9]],
    anchor: ['knee', [40, FOOT_Y]],
    props: (j) => [{ kind: 'wheel', at: offset(j.hands[1], 0, 2) }],
  })
const AB_WHEEL: ExerciseFigure = [rollout(-40, [86, 88], 94), rollout(-2, [16, 18], 150)]

// Russian twist, assise : les mains passent d'un côté à l'autre.
const twist = (torso: number, arms: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    torso,
    arms,
    legs: [[-118, 104, 0.55, 0.8], [-62, 76, 0.55, 0.8]],
    anchor: ['hip', [60, 86]],
    props: (j) => [{ kind: 'dumbbell', at: middle(j.hands[0], j.hands[1]) }],
  })
const RUSSIAN_TWIST: ExerciseFigure = [
  twist(-102, [[140, 168], [158, 178]]),
  twist(-78, [[22, 2], [40, 12]]),
]

// Planche latérale, de face : le corps en diagonale, sur un avant-bras.
const sidePlank = (arm: LimbAngles) =>
  pose({
    view: 'front',
    torso: -160,
    arms: [[94, 94, 1, 0.3], arm],
    legs: [[14, 14], [16, 16]],
  })
const SIDE_PLANK: ExerciseFigure = [sidePlank([24, 20]), sidePlank([-94, -92])]

export const ABDOS_FIGURES: Record<string, ExerciseFigure> = {
  Crunch: CRUNCH,
  Gainage: PLANK,
  'Relevé de jambes': HANGING_LEG_RAISE,
  'Roue abdominale': AB_WHEEL,
  'Russian twist': RUSSIAN_TWIST,
  'Planche latérale': SIDE_PLANK,
}

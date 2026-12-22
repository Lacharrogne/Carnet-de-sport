import type { ExerciseFigure } from './figureTypes'
import { FOOT_Y, middle, offset, pose, swapped, type LimbAngles } from './poseBuilder'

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


const LYING_HIP: readonly [number, number] = [64, 80]
const lying = (torso: number, arms: readonly [LimbAngles, LimbAngles], legs: readonly [LimbAngles, LimbAngles]) =>
  pose({ view: 'side', torso, arms, legs, anchor: ['hip', LYING_HIP], shoes: [0, 0] })
const ALONG_BODY: readonly [LimbAngles, LimbAngles] = [[2, 0], [0, 0]]
const HANDS_BEHIND_HEAD: readonly [LimbAngles, LimbAngles] = [[-150, 160], [-150, 160]]

// Crunch inversé : les genoux viennent vers la poitrine, le bassin décolle.
const REVERSE_CRUNCH: ExerciseFigure = [
  lying(180, ALONG_BODY, [[-72, 8], [-68, 10]]),
  lying(174, ALONG_BODY, [[-128, -40], [-124, -36]]),
]

// Crunch vélo : coude vers le genou opposé, jambes en pédalage.
const BICYCLE_CRUNCH: ExerciseFigure = [
  lying(-156, HANDS_BEHIND_HEAD, [[-12, -8], [-110, 0]]),
  lying(-156, HANDS_BEHIND_HEAD, [[-110, 0], [-12, -8]]),
]

// Crunch à la poulie, à genoux : on enroule le buste vers le sol.
const cableCrunch = (torso: number) =>
  pose({
    view: 'side',
    torso,
    faceDown: torso > -50,
    arms: [[torso - 40, torso + 150], [torso - 36, torso + 154]],
    legs: [[90, 180, 1, 0.9], [90, 180, 1, 0.9]],
    anchor: ['knee', [44, FOOT_Y]],
    props: (j) => [{ kind: 'cable', from: [j.knees[1][0] + 14, 12], to: j.hands[1], post: false }],
  })
const CABLE_CRUNCH: ExerciseFigure = [cableCrunch(-84), cableCrunch(-24)]

// Redressement assis : du dos au sol jusqu'à assise.
const SIT_UP: ExerciseFigure = [
  lying(180, HANDS_BEHIND_HEAD, [[-44, 66], [-40, 68]]),
  lying(-84, [[-50, 160], [-50, 160]], [[-44, 66], [-40, 68]]),
]

// V-up : bras et jambes se rejoignent au-dessus du bassin.
const V_UP: ExerciseFigure = [
  lying(180, [[182, 180], [178, 180]], [[2, 0], [-2, 0]]),
  lying(-128, [[-52, -52], [-48, -48]], [[-52, -52], [-48, -48]]),
]

// Dead bug : sur le dos, un bras et la jambe opposée s'allongent.
const DEAD_BUG: ExerciseFigure = [
  lying(180, [[-92, -90], [-88, -90]], [[-92, 2], [-88, 0]]),
  lying(180, [[-92, -90], [186, 182]], [[-92, 2], [-8, -4]]),
]

// Ciseaux : jambes tendues, elles se croisent en alternance.
const FLUTTER_KICKS: ExerciseFigure = [
  lying(180, ALONG_BODY, [[-10, -10], [-26, -26]]),
  lying(180, ALONG_BODY, [[-26, -26], [-10, -10]]),
]

// Relevé de jambes au sol : jambes tendues jusqu'à la verticale.
const LYING_LEG_RAISE: ExerciseFigure = [
  lying(180, ALONG_BODY, [[-6, -6], [-4, -4]]),
  lying(180, ALONG_BODY, [[-88, -88], [-86, -86]]),
]

// Toes to bar : suspendue, les pieds montent jusqu'à la barre.
const TOES_TO_BAR: ExerciseFigure = [
  hangingRaise([[92, 90], [88, 92]]),
  pose({
    view: 'side',
    torso: -104,
    arms: [[-82, -88], [-78, -86]],
    legs: [[-60, -70], [-56, -66]],
    anchor: ['hand', [58, 10]],
    props: () => [{ kind: 'bar', from: [26, 10], to: [96, 10], posts: [28, 94] }],
  }),
]

export const ABDOS_FIGURES: Record<string, ExerciseFigure> = {
  Crunch: CRUNCH,
  Gainage: PLANK,
  'Relevé de jambes': HANGING_LEG_RAISE,
  'Roue abdominale': AB_WHEEL,
  'Russian twist': RUSSIAN_TWIST,
  'Planche latérale': SIDE_PLANK,
  'Crunch inversé': REVERSE_CRUNCH,
  'Crunch vélo': BICYCLE_CRUNCH,
  'Crunch à la poulie': CABLE_CRUNCH,
  // Position d'arrivée d'abord : au départ, elles ressemblent au crunch et au relevé de jambes.
  'Redressement assis': swapped(SIT_UP),
  'V-up': V_UP,
  'Dead bug': DEAD_BUG,
  Ciseaux: FLUTTER_KICKS,
  'Relevé de jambes au sol': LYING_LEG_RAISE,
  'Toes to bar': swapped(TOES_TO_BAR),
}

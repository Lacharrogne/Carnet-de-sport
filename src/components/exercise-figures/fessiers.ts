import type { ExerciseFigure } from './figureTypes'
import { FOOT_Y, offset, pose, type LimbAngles } from './poseBuilder'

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

// Pont fessier, au sol : les épaules restent au sol, les hanches montent.
const gluteBridge = (torso: number, legs: readonly [LimbAngles, LimbAngles], arm: LimbAngles) =>
  pose({
    view: 'side',
    torso,
    arms: [arm, arm],
    legs,
    anchor: ['neck', [36, 84]],
    shoes: [0, 0],
  })
const GLUTE_BRIDGE: ExerciseFigure = [
  gluteBridge(180, [[-50, 85], [-46, 87]], [0, 0]),
  gluteBridge(160, [[-10, 95], [-6, 97]], [12, 6]),
]

// Kickback fessier à la poulie : penchée vers la machine, la jambe part en arrière.
const gluteKickback = (leg: LimbAngles) =>
  pose({
    view: 'side',
    torso: -60,
    arms: [[14, 20], [10, 16]],
    legs: [leg, [90, 90]],
    anchor: ['foot', [56, FOOT_Y]],
    shoes: [null, 0],
    props: (j) => [
      { kind: 'bar', from: offset(j.hands[1], 3, -6), to: offset(j.hands[1], 3, 6), posts: [j.hands[1][0] + 3] },
      { kind: 'cable', from: [j.hip[0] - 34, 86], to: j.feet[0] },
    ],
  })
const GLUTE_KICKBACK: ExerciseFigure = [gluteKickback([100, 92]), gluteKickback([150, 160])]

// Ruade arrière, à quatre pattes : le talon pousse vers le plafond.
const donkey = (leg: LimbAngles) =>
  pose({
    view: 'side',
    torso: -20,
    arms: [[94, 90], [90, 90]],
    legs: [[90, 180, 1, 0.9], leg],
    anchor: ['hip', [50, 71]],
  })
const DONKEY_KICK: ExerciseFigure = [donkey([92, 180, 1, 0.9]), donkey([182, -100])]

// Abducteurs à la machine, de face et assise : les genoux s'écartent.
const abductor = (legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    arms: [[100, 90, 0.7, 0.7], [80, 90, 0.7, 0.7]],
    legs,
    anchor: ['hip', [60, 64]],
    props: () => [{ kind: 'bench', points: [[46, 68], [74, 68]], legs: [[[60, 68], [60, 93]]] }],
  })
const ABDUCTOR_MACHINE: ExerciseFigure = [
  abductor([[106, 94, 0.7], [74, 86, 0.7]]),
  abductor([[150, 100, 0.8], [30, 80, 0.8]]),
]

// Abduction allongée sur le côté : la jambe du dessus monte, tendue.
const sideLying = (leg: LimbAngles) =>
  pose({
    view: 'front',
    torso: 180,
    arms: [[196, -60, 1, 0.9], [20, 10]],
    legs: [[2, 0], leg],
    anchor: ['hip', [66, 82]],
  })
const SIDE_LYING_ABDUCTION: ExerciseFigure = [sideLying([-2, 0]), sideLying([-32, -32])]

export const FESSIERS_FIGURES: Record<string, ExerciseFigure> = {
  'Hip thrust': HIP_THRUST,
  'Pont fessier': GLUTE_BRIDGE,
  'Kickback fessier': GLUTE_KICKBACK,
  'Ruade arrière': DONKEY_KICK,
  'Abducteurs à la machine': ABDUCTOR_MACHINE,
  'Abduction allongée': SIDE_LYING_ABDUCTION,
}

import type { ExerciseFigure, FigurePose, FigureProp, Limb, Point } from './figureTypes'
import { FOOT_Y, offset, pose, type Joints, type LimbAngles } from './poseBuilder'

/** Bras ou jambe du fond : même geste, légèrement décalé. */
const behind = (limb: Limb, dx = 2, dy = -1): Limb => [
  [limb[0][0] + dx, limb[0][1] + dy],
  [limb[1][0] + dx, limb[1][1] + dy],
]

const both = (limb: Limb, dx?: number, dy?: number): readonly [Limb, Limb] => [
  behind(limb, dx, dy),
  limb,
]

// Banc plat : Chloé allongée, la tête à gauche, les pieds au sol.
const FLAT_BENCH: FigureProp = {
  kind: 'bench',
  points: [[26, 67], [82, 67]],
  legs: [[[32, 67], [32, 93]], [[76, 67], [76, 93]]],
}
const FLAT_LEGS: readonly [Limb, Limb] = [[[87, 66], [90, 91]], [[90, 66], [95, 91]]]

export function lying(arm: Limb, held: (hand: Point) => FigureProp[]): FigurePose {
  const arms = both(arm)
  return {
    view: 'side',
    neck: [42, 60],
    hip: [72, 60],
    arms,
    legs: FLAT_LEGS,
    props: [FLAT_BENCH, ...held(arms[1][1])],
  }
}

const barbell = (hand: Point): FigureProp[] => [{ kind: 'barbell', at: [hand[0], hand[1] - 2] }]
const dumbbells = (hand: Point): FigureProp[] => [
  { kind: 'dumbbell', at: [hand[0] + 2, hand[1] - 2] },
  { kind: 'dumbbell', at: [hand[0], hand[1] - 1] },
]

const BENCH_PRESS: ExerciseFigure = [
  lying([[44, 45], [44, 31]], barbell),
  lying([[37, 66], [46, 50]], barbell),
]

const DUMBBELL_PRESS: ExerciseFigure = [
  lying([[44, 45], [44, 31]], dumbbells),
  lying([[37, 66], [46, 50]], dumbbells),
]

// Banc incliné : dossier relevé, assise à plat.
const INCLINE_BENCH: FigureProp = {
  kind: 'bench',
  points: [[33, 55], [65, 77], [84, 77]],
  legs: [[[46, 64], [46, 93]], [[80, 77], [80, 93]]],
}
export const inclined = (arm: Limb, bar: Point): FigurePose => ({
  view: 'side',
  neck: [44, 50],
  hip: [68, 67],
  arms: both(arm),
  legs: [[[83, 71], [86, 91]], [[86, 70], [90, 91]]],
  props: [INCLINE_BENCH, { kind: 'barbell', at: bar }],
})

const INCLINE_PRESS: ExerciseFigure = [
  inclined([[47, 37], [48, 23]], [48, 21]),
  inclined([[39, 60], [50, 41]], [50, 39]),
]

// Banc décliné : la tête plus bas que le bassin, les pieds calés.
const DECLINE_BENCH: FigureProp = {
  kind: 'bench',
  points: [[30, 83], [86, 63]],
  legs: [[[38, 80], [38, 93]], [[74, 67], [74, 93]]],
}
const declined = (arm: Limb, bar: Point): FigurePose => ({
  view: 'side',
  neck: [44, 68],
  hip: [74, 57],
  arms: both(arm),
  legs: [[[87, 51], [95, 61]], [[89, 50], [98, 61]]],
  props: [DECLINE_BENCH, { kind: 'roller', at: [97, 66] }, { kind: 'barbell', at: bar }],
})

const DECLINE_PRESS: ExerciseFigure = [
  declined([[47, 53], [47, 39]], [47, 37]),
  declined([[38, 74], [47, 57]], [47, 55]),
]

// Écarté couché, vu de dessus : les bras s'ouvrent puis se referment.
const TOP_BENCH: FigureProp = { kind: 'bench', points: [[60, 12], [60, 74]], width: 16 }
const flyFromAbove = (arms: readonly [Limb, Limb]): FigurePose => ({
  view: 'front',
  neck: [60, 36],
  hip: [60, 62],
  arms,
  legs: [[[50, 76], [44, 90]], [[70, 76], [76, 90]]],
  props: [
    TOP_BENCH,
    { kind: 'dumbbell', at: arms[0][1], angle: 90 },
    { kind: 'dumbbell', at: arms[1][1], angle: 90 },
  ],
})

const DUMBBELL_FLY: ExerciseFigure = [
  flyFromAbove([[[38, 40], [22, 42]], [[82, 40], [98, 42]]]),
  flyFromAbove([[[46, 44], [56, 50]], [[74, 44], [64, 50]]]),
]

// Écarté à la poulie, de face : les mains descendent et se rejoignent.
const cableFly = (arms: readonly [Limb, Limb]): FigurePose => ({
  view: 'front',
  neck: [60, 40],
  hip: [60, 64],
  arms,
  legs: [[[54, 78], [51, 91]], [[66, 78], [69, 91]]],
  props: [
    { kind: 'cable', from: [10, 14], to: arms[0][1] },
    { kind: 'cable', from: [110, 14], to: arms[1][1] },
  ],
})

const CABLE_FLY: ExerciseFigure = [
  cableFly([[[42, 38], [27, 30]], [[78, 38], [93, 30]]]),
  cableFly([[[47, 52], [57, 61]], [[73, 52], [63, 61]]]),
]

// Pompes, de profil, le visage vers le sol.
const PUSH_UP: ExerciseFigure = [
  {
    view: 'side',
    faceDown: true,
    neck: [40, 66],
    hip: [74, 79],
    arms: [[[45, 79.5], [44, 92]], [[42, 79.5], [41, 92]]],
    legs: [[[88, 84], [103, 89.5]], [[89, 84.5], [104, 89.5]]],
  },
  {
    view: 'side',
    faceDown: true,
    neck: [40, 81],
    hip: [74, 85.5],
    arms: [[[54, 75], [44, 92]], [[52, 75], [41, 92]]],
    legs: [[[88, 87.5], [103, 89.5]], [[89, 87.5], [104, 89.5]]],
  },
]

// Dips aux barres parallèles : on descend en penchant le buste.
const PARALLEL_BARS: FigureProp = { kind: 'bar', from: [36, 54], to: [84, 54], posts: [40, 80] }
const DIPS: ExerciseFigure = [
  {
    view: 'side',
    neck: [58, 27],
    hip: [59, 52],
    arms: both([[58, 42], [58, 54]]),
    legs: [[[66, 67], [56, 78]], [[64, 68], [53, 79]]],
    props: [PARALLEL_BARS],
  },
  {
    view: 'side',
    neck: [62, 42],
    hip: [56, 67],
    arms: both([[47, 44], [58, 54]]),
    legs: [[[64, 81], [53, 88]], [[62, 82], [50, 89]]],
    props: [PARALLEL_BARS],
  },
]


// Développé incliné aux haltères : même banc, un haltère dans chaque main.
const inclinedDumbbells = (arm: Limb): FigurePose => ({
  ...inclined(arm, arm[1]),
  props: [INCLINE_BENCH, ...dumbbells(arm[1])],
})
const INCLINE_DUMBBELL_PRESS: ExerciseFigure = [
  inclinedDumbbells([[47, 37], [48, 23]]),
  inclinedDumbbells([[39, 60], [50, 41]]),
]

// Presse pectoraux, assise à la machine : les poignées partent devant soi.
const seatBack = (j: Joints): FigureProp[] => [
  { kind: 'bench', points: [offset(j.neck, -8, -4), offset(j.hip, -8, 6), offset(j.hip, 14, 6)], legs: [[offset(j.hip, 2, 6), [j.hip[0] + 2, 93]]] },
]
const chestPress = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -92,
    arms: [arm, arm],
    legs: [[4, 92], [0, 90]],
    anchor: ['hip', [44, 64]],
    shoes: [0, 0],
    props: (j) => [...seatBack(j), { kind: 'bar', from: offset(j.hands[1], 0, -4), to: offset(j.hands[1], 0, 4) }],
  })
const CHEST_PRESS: ExerciseFigure = [chestPress([156, 2]), chestPress([0, 0])]

// Écarté incliné, de face : buste relevé sur le banc, les bras s'ouvrent.
const inclineFly = (arms: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    torsoLength: 20,
    arms,
    legs: [[120, 96, 0.6], [60, 84, 0.6]],
    anchor: ['hip', [60, 66]],
    props: (j) => [
      { kind: 'bench', points: [[60, j.neck[1] - 6], [60, 72]], width: 16, legs: [[[60, 72], [60, 93]]] },
      { kind: 'dumbbell', at: j.hands[0], angle: 90 },
      { kind: 'dumbbell', at: j.hands[1], angle: 90 },
    ],
  })
const INCLINE_FLY: ExerciseFigure = [
  inclineFly([[176, 184], [4, -4]]),
  inclineFly([[134, 40], [46, 140]]),
]

// Écarté à la poulie basse : les mains montent et se rejoignent devant la poitrine.
const lowCableFly = (arms: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    arms,
    legs: [[98, 92], [82, 88]],
    props: (j) => [
      { kind: 'cable', from: [j.hip[0] - 46, 86], to: j.hands[0] },
      { kind: 'cable', from: [j.hip[0] + 46, 86], to: j.hands[1] },
    ],
  })
const LOW_CABLE_FLY: ExerciseFigure = [
  lowCableFly([[128, 122], [52, 58]]),
  lowCableFly([[74, -40], [106, -140]]),
]

// Pec deck, assise : avant-bras contre les coussins, on les ramène devant soi.
const pecDeck = (arms: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    arms,
    legs: [[120, 94, 0.55], [60, 86, 0.55]],
    anchor: ['hip', [60, 64]],
    props: (j) => [
      { kind: 'bench', points: [[46, 68], [74, 68]], legs: [[[60, 68], [60, 93]]] },
      { kind: 'bar', from: j.elbows[0], to: j.hands[0] },
      { kind: 'bar', from: j.elbows[1], to: j.hands[1] },
    ],
  })
const PEC_DECK: ExerciseFigure = [
  pecDeck([[182, -90], [-2, -90]]),
  pecDeck([[40, -96, 0.9], [140, -84, 0.9]]),
]

// Pompes inclinées : mains sur un banc, corps droit en diagonale.
const INCLINE_FEET: Point = [96, FOOT_Y]
const inclinePushUpTop = pose({
  view: 'side',
  torso: -140,
  faceDown: true,
  arms: [[92, 90], [90, 90]],
  legs: [[40, 40], [40, 40]],
  anchor: ['foot', INCLINE_FEET],
  shoes: [80, 80],
})
const inclineBench = (hand: Point): FigureProp => ({
  kind: 'bench',
  points: [[hand[0] - 12, hand[1] + 4], [hand[0] + 6, hand[1] + 4]],
  legs: [[[hand[0] - 9, hand[1] + 4], [hand[0] - 9, 93]], [[hand[0] + 3, hand[1] + 4], [hand[0] + 3, 93]]],
})
const INCLINE_PUSH_UP: ExerciseFigure = [
  { ...inclinePushUpTop, props: [inclineBench(inclinePushUpTop.arms[1][1])] },
  pose({
    view: 'side',
    torso: -150,
    faceDown: true,
    arms: [[22, 129, 1, 1.18], [20, 129, 1, 1.18]],
    legs: [[30, 30], [30, 30]],
    anchor: ['foot', INCLINE_FEET],
    shoes: [80, 80],
    props: () => [inclineBench(inclinePushUpTop.arms[1][1])],
  }),
]

// Pompes déclinées : pieds sur le banc, mains au sol.
const declineTop = pose({
  view: 'side',
  torso: 165,
  faceDown: true,
  arms: [[92, 90], [90, 90]],
  legs: [[-10, -10], [-10, -10]],
  anchor: ['hand', [30, FOOT_Y + 1]],
  shoes: [70, 70],
})
const declineBench = (foot: Point): FigureProp => ({
  kind: 'bench',
  points: [[foot[0] - 10, foot[1] + 5], [foot[0] + 8, foot[1] + 5]],
  legs: [[[foot[0] - 7, foot[1] + 5], [foot[0] - 7, 93]], [[foot[0] + 5, foot[1] + 5], [foot[0] + 5, 93]]],
})
const DECLINE_PUSH_UP: ExerciseFigure = [
  { ...declineTop, props: [declineBench(declineTop.legs[1][1])] },
  pose({
    view: 'side',
    torso: 175,
    faceDown: true,
    arms: [[30, 138, 1, 0.95], [28, 138, 1, 0.95]],
    legs: [[-16, -16], [-16, -16]],
    anchor: ['foot', declineTop.legs[1][1]],
    shoes: [70, 70],
    props: () => [declineBench(declineTop.legs[1][1])],
  }),
]

export const PECTORAUX_FIGURES: Record<string, ExerciseFigure> = {
  'Développé couché': BENCH_PRESS,
  'Développé incliné': INCLINE_PRESS,
  'Développé décliné': DECLINE_PRESS,
  'Développé haltères': DUMBBELL_PRESS,
  'Écarté couché': DUMBBELL_FLY,
  'Écarté à la poulie': CABLE_FLY,
  Pompes: PUSH_UP,
  Dips: DIPS,
  'Développé incliné haltères': INCLINE_DUMBBELL_PRESS,
  'Presse pectoraux': CHEST_PRESS,
  'Écarté incliné': INCLINE_FLY,
  'Écarté poulie basse': LOW_CABLE_FLY,
  'Pec deck': PEC_DECK,
  'Pompes inclinées': INCLINE_PUSH_UP,
  'Pompes déclinées': DECLINE_PUSH_UP,
}

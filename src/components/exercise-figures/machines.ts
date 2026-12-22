/**
 * Machines guidées, poulies et cadre Smith, tous groupes musculaires
 * confondus : elles partagent le même siège, la même pile de poids et les
 * mêmes rails.
 */
import { add, direction, scale } from './figureGeometry'
import type { ExerciseFigure, FigureProp, Point } from './figureTypes'
import { legPress } from './jambes'
import { inclined, lying } from './pectoraux'
import { FOOT_Y, middle, offset, pose, type Joints, type LimbAngles } from './poseBuilder'

type Pair = readonly [LimbAngles, LimbAngles]
type Props = (j: Joints) => FigureProp[]

const STAND_SIDE: Pair = [[92, 90], [88, 90]]
const STAND_FRONT: Pair = [[96, 90], [84, 90]]
const SEATED_LEGS: Pair = [[4, 92], [0, 90]]
const REST_HAND: LimbAngles = [70, 30, 0.8, 0.8]
const along = (from: Point, degrees: number, length: number): Point => add(from, scale(direction(degrees), length))
const twice = (arm: LimbAngles): Pair => [arm, arm]

const stack = (x: number, lift = 0): FigureProp => ({ kind: 'stack', x, lift })
const lever = (from: Point, to: Point): FigureProp => ({ kind: 'stick', from, to, width: 2.5 })
const rail = (x: number, top = 8): FigureProp => ({ kind: 'stick', from: [x, top], to: [x, 93], width: 2.5 })
const upright = (hand: Point): FigureProp => ({ kind: 'bar', from: offset(hand, 0, -4), to: offset(hand, 0, 4) })
const flat = (hand: Point, reach = 4): FigureProp => ({ kind: 'bar', from: offset(hand, -reach, 0), to: offset(hand, reach, 0) })
const pad = (at: Point): FigureProp => ({ kind: 'roller', at, post: false })

/** Siège de profil ; avec dossier, sauf si la machine se tient par la poitrine. */
const seat = (j: Joints, back = true): FigureProp => ({
  kind: 'bench',
  points: [...(back ? [offset(j.neck, -8, -4), offset(j.hip, -8, 6)] : [offset(j.hip, -8, 6)]), offset(j.hip, 14, 6)],
  legs: [[offset(j.hip, 2, 6), [j.hip[0] + 2, 93]]],
})

const SEAT_HIP: Point = [46, 64]
const seated = (arms: Pair, props: Props, torso = -92, back = true, legs: Pair = SEATED_LEGS) =>
  pose({
    view: 'side',
    torso,
    arms,
    legs,
    anchor: ['hip', SEAT_HIP],
    shoes: [0, 0],
    props: (j) => [...props(j), seat(j, back)],
  })

const stool: FigureProp = { kind: 'bench', points: [[46, 68], [74, 68]], legs: [[[60, 68], [60, 93]]] }
const seatedFront = (arms: Pair, props: Props, torso = -90) =>
  pose({
    view: 'front',
    torso,
    arms,
    legs: [[120, 94, 0.55], [60, 86, 0.55]],
    anchor: ['hip', [60, 64]],
    props: (j) => [stool, ...props(j)],
  })
const standingFront = (arms: Pair, props: Props, legs: Pair = STAND_FRONT) =>
  pose({ view: 'front', arms, legs, anchor: ['hip', [60, 54]], props })
const standingSide = (arms: Pair, props: Props, torso = -88, legs: Pair = STAND_SIDE) =>
  pose({ view: 'side', torso, arms, legs, shoes: [0, 0], props })

// ---------------------------------------------------------------------------
// Pectoraux
// ---------------------------------------------------------------------------

const press = (torso: number, arm: LimbAngles, lift: number) =>
  seated(twice(arm), (j) => [stack(18, lift), lever([84, 88], j.hands[1]), upright(j.hands[1])], torso)
const INCLINE_MACHINE: ExerciseFigure = [press(-112, [128, -36], 0), press(-112, [-34, -34], 12)]
const DECLINE_MACHINE: ExerciseFigure = [press(-98, [166, 26], 0), press(-98, [30, 30], 12)]

const smithBar = (x: number, y: number): FigureProp[] => [rail(x), { kind: 'barbell', at: [x, y] }]
const SMITH_BENCH: ExerciseFigure = [
  lying([[44, 45], [45, 31]], () => smithBar(45, 29)),
  lying([[37, 66], [45, 50]], () => smithBar(45, 48)),
]
const smithIncline = (pressed: ReturnType<typeof inclined>, y: number) => ({
  ...pressed,
  props: [...(pressed.props ?? []).slice(0, 1), ...smithBar(49, y)],
})
const SMITH_INCLINE: ExerciseFigure = [
  smithIncline(inclined([[47, 37], [49, 23]], [49, 21]), 21),
  smithIncline(inclined([[39, 60], [49, 41]], [49, 39]), 39),
]

const cablePress = (arm: LimbAngles) =>
  standingSide(
    twice(arm),
    (j) => [{ kind: 'cable', from: [j.hip[0] - 34, 34], to: j.hands[1] }, upright(j.hands[1])],
    -78,
    [[118, 104], [66, 92]],
  )
const CABLE_PRESS: ExerciseFigure = [cablePress([160, 4]), cablePress([2, 2])]

// ---------------------------------------------------------------------------
// Dos
// ---------------------------------------------------------------------------

/** Boudin qui bloque les cuisses au tirage. */
const kneePad = (j: Joints) => pad(offset(j.knees[1], -4, -8))

const closePulldown = (arm: LimbAngles, torso: number) =>
  seated(
    twice(arm),
    (j) => [{ kind: 'cable', from: [66, -10], to: j.hands[1], post: false }, kneePad(j), upright(j.hands[1])],
    torso,
    false,
  )
const CLOSE_PULLDOWN: ExerciseFigure = [closePulldown([-62, -68], -90), closePulldown([102, -52], -100)]

const frontPulldown = (arms: Pair, handle: Props) =>
  seatedFront(arms, (j) => handle(j))
const cableAbove = (to: Point): FigureProp => ({ kind: 'cable', from: [to[0], -14], to, post: false })
const underhand: Props = (j) => [
  cableAbove(middle(j.hands[0], j.hands[1])),
  { kind: 'bar', from: offset(j.hands[0], -7, 0), to: offset(j.hands[1], 7, 0) },
]
const UNDERHAND_PULLDOWN: ExerciseFigure = [
  frontPulldown([[-94, -90], [-86, -90]], underhand),
  frontPulldown([[108, -84], [72, -96]], underhand),
]
const oneHand: Props = (j) => [cableAbove(j.hands[1]), flat(j.hands[1])]
const ONE_ARM_PULLDOWN: ExerciseFigure = [
  frontPulldown([[104, 74, 0.8, 0.8], [-80, -88]], oneHand),
  frontPulldown([[104, 74, 0.8, 0.8], [64, -90]], oneHand),
]

const pulldownMachine = (arm: LimbAngles, lift: number) =>
  seated(
    twice(arm),
    (j) => [stack(104, lift), lever([98, 14], j.hands[1]), kneePad(j), flat(j.hands[1])],
    -92,
    false,
  )
const PULLDOWN_MACHINE: ExerciseFigure = [pulldownMachine([-70, -74], 0), pulldownMachine([110, -66], 14)]

// Prise large, de face : les coudes s'ouvrent à hauteur de poitrine.
const wideRow = (arms: Pair) =>
  seatedFront(arms, (j) => [{ kind: 'bar', from: offset(j.hands[0], -9, 0), to: offset(j.hands[1], 9, 0) }])
const WIDE_ROW: ExerciseFigure = [
  wideRow([[126, 92, 0.75, 0.35], [54, 88, 0.75, 0.35]]),
  wideRow([[170, 60, 1, 0.8], [10, 120, 1, 0.8]]),
]

const oneArmRow = (arm: LimbAngles, lift: number) =>
  pose({
    view: 'side',
    torso: -88,
    arms: [REST_HAND, arm],
    legs: [[-6, 24], [-2, 26]],
    anchor: ['hip', [40, 70]],
    shoes: [-80, -80],
    props: (j) => [
      stack(112, lift),
      { kind: 'bench', points: [[26, 78], [56, 78]], legs: [[[30, 78], [30, 93]], [[52, 78], [52, 93]]] },
      { kind: 'bench', points: [[j.feet[1][0] + 5, 70], [j.feet[1][0] + 5, 92]], width: 4 },
      { kind: 'cable', from: [102, 58], to: j.hands[1], post: false },
      upright(j.hands[1]),
    ],
  })
const ONE_ARM_ROW: ExerciseFigure = [oneArmRow([4, 4], 0), oneArmRow([160, 6], 14)]

const machineRow = (arm: LimbAngles, lift: number) =>
  seated(
    twice(arm),
    (j) => [
      stack(104, lift),
      { kind: 'bench', points: [offset(j.neck, 10, 9), offset(j.neck, 10, 22)], legs: [[offset(j.neck, 10, 22), [j.neck[0] + 26, 93]]] },
      lever([88, 90], j.hands[1]),
      upright(j.hands[1]),
    ],
    -88,
    false,
  )
const MACHINE_ROW: ExerciseFigure = [machineRow([6, 4], 0), machineRow([158, 6], 14)]

const chestSupportedRow = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -36,
    faceDown: true,
    arms: twice(arm),
    legs: [[116, 104], [112, 106]],
    anchor: ['foot', [28, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [offset(j.hip, 6, 8), offset(j.neck, 0, 9)], legs: [[offset(j.hip, 12, 5), [j.hip[0] + 12, 93]]] },
      lever([16, 91], offset(j.hands[1], 6, 2)),
      { kind: 'barbell', at: offset(j.hands[1], 6, 2) },
    ],
  })
const CHEST_SUPPORTED_ROW: ExerciseFigure = [chestSupportedRow([84, 90]), chestSupportedRow([166, 84])]

const pullOverMachine = (arm: LimbAngles, lift: number) =>
  seated(twice(arm), (j) => [stack(18, lift), lever(j.shoulders[1], offset(j.hands[1], 0, 0)), upright(j.hands[1])], -94)
const PULL_OVER_MACHINE: ExerciseFigure = [pullOverMachine([-86, -58], 0), pullOverMachine([52, 40], 14)]

const lowerBack = (torso: number, lift: number) =>
  seated(
    twice([torso + 150, torso + 20, 0.7, 0.7]),
    (j) => [stack(8, lift), pad(offset(j.neck, j.back[0] * 11, j.back[1] * 11 + 4))],
    torso,
    false,
  )
const LOWER_BACK_MACHINE: ExerciseFigure = [lowerBack(-58, 0), lowerBack(-112, 12)]

const shrugMachine = (torsoLength: number, lift: number) =>
  pose({
    view: 'side',
    torso: -90,
    torsoLength,
    arms: twice([82, 78]),
    legs: STAND_SIDE,
    shoes: [0, 0],
    props: (j) => [stack(j.hip[0] + 42, lift), lever([j.hip[0] + 34, 60], j.hands[1]), flat(j.hands[1])],
  })
const SHRUG_MACHINE: ExerciseFigure = [shrugMachine(26, 0), shrugMachine(30, 8)]

// ---------------------------------------------------------------------------
// Épaules
// ---------------------------------------------------------------------------

const smithShoulder = (arm: LimbAngles) =>
  seated(twice(arm), (j) => [rail(j.shoulders[1][0] + 1), { kind: 'barbell', at: [j.shoulders[1][0] + 1, j.hands[1][1]] }], -92)
const SMITH_SHOULDER: ExerciseFigure = [smithShoulder([105, -70]), smithShoulder([-88, -88])]

const lateralMachine = (arms: Pair) => seatedFront(arms, (j) => [pad(offset(j.elbows[0], 0, -3)), pad(offset(j.elbows[1], 0, -3))])
const LATERAL_MACHINE: ExerciseFigure = [
  lateralMachine([[112, 84, 1, 0.6], [68, 96, 1, 0.6]]),
  lateralMachine([[182, 88, 1, 0.6], [-2, 92, 1, 0.6]]),
]

const cableFrontRaise = (arm: LimbAngles) =>
  standingSide([[92, 90], arm], (j) => [{ kind: 'cable', from: [j.hip[0] - 32, 86], to: j.hands[1] }, flat(j.hands[1])])
const CABLE_FRONT_RAISE: ExerciseFigure = [cableFrontRaise([84, 82]), cableFrontRaise([-2, -4])]

// Câbles croisés : chaque main tire la poulie d'en face.
const cableReverseFly = (arms: Pair) =>
  standingFront(arms, (j) => [
    { kind: 'cable', from: [106, 6], to: j.hands[0] },
    { kind: 'cable', from: [14, 6], to: j.hands[1] },
  ])
const CABLE_REVERSE_FLY: ExerciseFigure = [
  cableReverseFly([[150, -20, 0.7, 0.9], [30, -160, 0.7, 0.9]]),
  cableReverseFly([[176, 180], [4, 0]]),
]

// ---------------------------------------------------------------------------
// Bras
// ---------------------------------------------------------------------------

/** Bras posés sur le pupitre de la machine, dont l'axe passe au coude. */
const armPad = (j: Joints): FigureProp => ({
  kind: 'bench',
  points: [offset(j.elbows[1], -5, 6), offset(j.elbows[1], 5, 8)],
  legs: [[offset(j.elbows[1], 5, 8), [j.elbows[1][0] + 5, 93]]],
})
const armMachine = (arm: LimbAngles, lift: number) =>
  seated(
    twice(arm),
    (j) => [
      { kind: 'bar', from: offset(j.elbows[1], 0, 1), to: [100, j.elbows[1][1] + 1] },
      stack(108, lift),
      armPad(j),
      upright(j.hands[1]),
    ],
    -86,
    false,
  )
const CURL_MACHINE: ExerciseFigure = [armMachine([22, 14], 0), armMachine([22, -108], 14)]
const TRICEPS_MACHINE: ExerciseFigure = [armMachine([14, -116], 0), armMachine([14, 24], 14)]

const highCableCurl = (arms: Pair) =>
  standingFront(arms, (j) => [
    { kind: 'cable', from: [8, 10], to: j.hands[0] },
    { kind: 'cable', from: [112, 10], to: j.hands[1] },
  ])
const HIGH_CABLE_CURL: ExerciseFigure = [
  highCableCurl([[184, 188], [-4, -8]]),
  highCableCurl([[184, -50], [-4, -130]]),
]

const rope = (from: Point, a: Point, b: Point): FigureProp[] => [
  { kind: 'stick', from, to: a, width: 2, tone: 'sun' },
  { kind: 'stick', from, to: b, width: 2, tone: 'sun' },
]
const ropeCurl = (arm: LimbAngles) =>
  standingSide(twice(arm), (j) => {
    const end = along(j.hands[1], 40, 6)
    return [{ kind: 'cable', from: [j.hip[0] + 34, 86], to: end }, ...rope(end, offset(j.hands[1], -1, -5), j.hands[1])]
  })
const ROPE_CURL: ExerciseFigure = [ropeCurl([92, 74]), ropeCurl([92, -58])]

// De profil, penchée vers la poulie : les deux bouts de la corde s'écartent en bas.
const ropePushdown = (arm: LimbAngles, apart: number) =>
  standingSide(
    twice(arm),
    (j) => {
      const end = offset(j.hands[1], 5, -10)
      return [
        { kind: 'cable', from: [j.hip[0] + 34, 6], to: end },
        ...rope(end, offset(j.hands[1], 4 - apart, 5), offset(j.hands[1], 4 + apart, 5)),
      ]
    },
    -78,
  )
const ROPE_PUSHDOWN: ExerciseFigure = [ropePushdown([94, -8], 1), ropePushdown([94, 66], 4)]

const dipMachine = (arm: LimbAngles, lift: number) =>
  seated(twice(arm), (j) => [stack(18, lift), lever([86, 84], j.hands[1]), flat(j.hands[1], 5)], -88)
const DIP_MACHINE: ExerciseFigure = [dipMachine([170, 44], 0), dipMachine([78, 78], 14)]

// ---------------------------------------------------------------------------
// Jambes
// ---------------------------------------------------------------------------

const onShoulders: LimbAngles = [126, -56]
const smithSquat = (torso: number, leg: LimbAngles) =>
  pose({
    view: 'side',
    torso,
    arms: twice(onShoulders),
    legs: [[leg[0] + 3, leg[1] - 2], leg],
    anchor: ['foot', [66, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => {
      const bar = offset(j.neck, j.back[0] * 11, j.back[1] * 11)
      return [rail(52), { kind: 'barbell', at: [52, bar[1]] }]
    },
  })
const SMITH_SQUAT: ExerciseFigure = [smithSquat(-86, [80, 84]), smithSquat(-78, [8, 122])]

const smithLunge = (legs: Pair) =>
  pose({
    view: 'side',
    torso: -88,
    arms: twice(onShoulders),
    legs,
    anchor: ['foot', [76, FOOT_Y]],
    shoes: [-40, 0],
    props: (j) => {
      const bar = offset(j.neck, j.back[0] * 11, j.back[1] * 11)
      return [rail(48), { kind: 'barbell', at: [48, bar[1]] }]
    },
  })
const SMITH_LUNGE: ExerciseFigure = [smithLunge([[122, 130], [55, 63]]), smithLunge([[114, 172], [4, 90]])]

const horizontalPress = (leg: LimbAngles, lift: number) =>
  pose({
    view: 'side',
    torso: -108,
    arms: twice([84, 60, 0.8, 0.8]),
    legs: [[leg[0] - 3, leg[1] + 2], leg],
    anchor: ['hip', [46, 68]],
    shoes: [-84, -84],
    props: (j) => [
      stack(16, lift),
      seat(j),
      { kind: 'bench', points: [[j.feet[1][0] + 5, 48], [j.feet[1][0] + 5, 84]], width: 4, legs: [[[j.feet[1][0] + 5, 84], [j.feet[1][0] + 5, 93]]] },
    ],
  })
const HORIZONTAL_LEG_PRESS: ExerciseFigure = [horizontalPress([-54, 56], 0), horizontalPress([-2, 0], 14)]

const pendulum = (torso: number, legs: Pair) =>
  pose({
    view: 'side',
    torso,
    arms: [[100, -30], [104, -28]],
    legs,
    anchor: ['foot', [70, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [
      lever([22, 14], along(j.neck, torso - 60, 8)),
      { kind: 'bar', from: [16, 14], to: [28, 14], posts: [22] },
      { kind: 'barbell', at: along(j.hip, torso - 90, 14) },
      { kind: 'bench', points: [along(j.hip, torso - 90, 8), along(j.neck, torso - 90, 8)] },
      pad(along(j.neck, -30, 4)),
    ],
  })
const PENDULUM_SQUAT: ExerciseFigure = [
  pendulum(-104, [[72, 88], [68, 86]]),
  pendulum(-112, [[4, 114], [0, 116]]),
]

const beltSquat = (torso: number, legs: Pair) =>
  pose({
    view: 'side',
    torso,
    arms: twice(torso < -80 ? [58, 6] : [20, -14]),
    legs,
    anchor: ['foot', [56, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bar', from: [82, 50], to: [82, 58], posts: [82] },
      { kind: 'cable', from: [j.hip[0] + 6, 90], to: offset(j.hip, 6, 2), post: false },
      { kind: 'stick', from: offset(j.hip, -6, 1), to: offset(j.hip, 7, 1), width: 3, tone: 'sun' },
    ],
  })
const BELT_SQUAT: ExerciseFigure = [beltSquat(-86, STAND_SIDE), beltSquat(-66, [[16, 110], [12, 112]])]

const standingLegCurl = (shin: number, roller: Point) =>
  pose({
    view: 'side',
    torso: -68,
    arms: twice([40, 10]),
    legs: [[90, 90], [94, shin]],
    shoes: [0, null],
    props: (j) => [
      { kind: 'bar', from: offset(j.hands[1], 0, -5), to: offset(j.hands[1], 0, 5), posts: [j.hands[1][0]] },
      { kind: 'bench', points: [offset(j.knees[1], 7, -9), offset(j.knees[1], 7, 3)], width: 4 },
      pad(offset(j.feet[1], roller[0], roller[1])),
    ],
  })
const STANDING_LEG_CURL: ExerciseFigure = [standingLegCurl(98, [-6, -3]), standingLegCurl(186, [0, -6])]

const calfMachine = (lift: number, shoe: number) =>
  pose({
    view: 'side',
    arms: twice([60, -76]),
    legs: twice([90, 90]),
    anchor: ['foot', [54, FOOT_Y - 7 - lift]],
    shoes: [shoe, shoe],
    props: (j) => [
      stack(92, lift * 2),
      lever([84, j.neck[1] + 4], offset(j.neck, 0, 3)),
      pad(offset(j.shoulders[1], 0, -5)),
      { kind: 'bench', points: [[50, 90], [66, 90]], width: 6 },
    ],
  })
const CALF_MACHINE: ExerciseFigure = [calfMachine(0, 0), calfMachine(5, 55)]

const CALF_PRESS: ExerciseFigure = [legPress([[-36, -36], [-40, -40]]), legPress([[-36, -36], [-40, -40]], 50)]

// ---------------------------------------------------------------------------
// Fessiers
// ---------------------------------------------------------------------------

const hipThrustMachine = (torso: number, legs: Pair, arm: LimbAngles) =>
  pose({
    view: 'side',
    torso,
    arms: twice(arm),
    legs,
    anchor: ['neck', [36, 68]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[20, 56], [28, 78]], legs: [[[27, 76], [27, 93]]] },
      lever([100, 88], offset(j.hip, 2, -9)),
      { kind: 'barbell', at: [100, 84] },
      pad(offset(j.hip, 2, -9)),
    ],
  })
const HIP_THRUST_MACHINE: ExerciseFigure = [
  hipThrustMachine(-142, [[-32, 88], [-28, 90]], [30, 30]),
  hipThrustMachine(180, [[0, 90], [4, 92]], [2, 4]),
]

const kickbackMachine = (leg: LimbAngles, lift: number) =>
  pose({
    view: 'side',
    torso: -48,
    arms: twice([30, 6]),
    legs: [[88, 90], leg],
    shoes: [0, leg[1] - 90],
    props: (j) => {
      const plate = along(j.feet[1], leg[1], 5)
      return [
        stack(j.hip[0] + 58, lift),
        { kind: 'bar', from: offset(j.hands[1], 0, -5), to: offset(j.hands[1], 0, 5), posts: [j.hands[1][0]] },
        { kind: 'bench', points: [along(plate, leg[1] - 90, 8), along(plate, leg[1] + 90, 8)], width: 4 },
      ]
    },
  })
const KICKBACK_MACHINE: ExerciseFigure = [kickbackMachine([40, 146], 0), kickbackMachine([138, 146], 14)]

const cableAbduction = (leg: LimbAngles) =>
  standingFront([[150, 110], [60, 130, 0.9, 0.8]], (j) => [
    { kind: 'bar', from: offset(j.hands[0], -5, 0), to: offset(j.hands[0], 5, 0), posts: [j.hands[0][0]] },
    { kind: 'cable', from: [22, 86], to: j.feet[1] },
  ], [[94, 90], leg])
const CABLE_ABDUCTION: ExerciseFigure = [cableAbduction([88, 88]), cableAbduction([44, 44])]

// ---------------------------------------------------------------------------
// Abdominaux
// ---------------------------------------------------------------------------

const crunchMachine = (torso: number, lift: number) =>
  seated(
    twice([torso - 34, torso + 150, 0.95, 0.9]),
    (j) => [stack(12, lift), pad(offset(j.neck, -j.back[0] * 10, -j.back[1] * 10 + 9))],
    torso,
    false,
  )
const CRUNCH_MACHINE: ExerciseFigure = [crunchMachine(-94, 0), crunchMachine(-46, 14)]

const rotation = (torso: number, arms: Pair) =>
  seatedFront(arms, (j) => [upright(j.hands[0]), upright(j.hands[1]), pad(offset(j.knees[0], -5, 0)), pad(offset(j.knees[1], 5, 0))], torso)
const TORSO_ROTATION: ExerciseFigure = [
  rotation(-98, [[176, -78, 1, 0.8], [104, -160, 0.8, 0.9]]),
  rotation(-82, [[76, -20, 0.8, 0.9], [4, -102, 1, 0.8]]),
]

const captainsChair = (legs: Pair) =>
  pose({
    view: 'side',
    arms: twice([90, 0]),
    legs,
    anchor: ['hip', [50, 48]],
    shoes: [20, 20],
    props: (j) => [
      { kind: 'bench', points: [offset(j.neck, -8, 0), offset(j.hip, -8, 2)], legs: [[offset(j.hip, -8, 2), [j.hip[0] - 8, 93]]] },
      { kind: 'bench', points: [offset(j.elbows[1], -4, 5), offset(j.hands[1], 1, 5)], legs: [[offset(j.hands[1], 0, 5), [j.hands[1][0], 93]]] },
      upright(offset(j.hands[1], 1, -2)),
    ],
  })
const CAPTAINS_CHAIR: ExerciseFigure = [captainsChair([[94, 96], [90, 94]]), captainsChair([[-18, 80], [-14, 82]])]

// ---------------------------------------------------------------------------
// Machines à assistance : à genoux sur la plateforme qui pousse vers le haut
// ---------------------------------------------------------------------------

const assisted = (arm: LimbAngles, grip: Point, lift: number, bar: Props, torso: number) =>
  pose({
    view: 'side',
    torso,
    arms: twice(arm),
    legs: [[88, 178], [84, 176]],
    anchor: ['grip', grip],
    props: (j) => {
      const y = j.knees[1][1] + 7
      return [
        stack(100, lift),
        { kind: 'stick', from: [j.knees[1][0], y], to: [93, y], width: 2.5 },
        { kind: 'bench', points: [[j.knees[1][0] - 22, y], [j.knees[1][0] + 5, y]] },
        ...bar(j),
      ]
    },
  })
const PULL_GRIP: Point = [58, -6]
const pullGrip: Props = () => [{ kind: 'bar', from: [52, -6], to: [80, -6], posts: [80] }]
const ASSISTED_PULL_UP: ExerciseFigure = [
  assisted([-84, -86], PULL_GRIP, 14, pullGrip, -90),
  assisted([62, -84], PULL_GRIP, 0, pullGrip, -94),
]
const DIP_GRIP: Point = [58, 46]
const dipGrip: Props = () => [{ kind: 'bar', from: [50, 46], to: [80, 46], posts: [80] }]
const ASSISTED_DIP: ExerciseFigure = [
  assisted([92, 84], DIP_GRIP, 0, dipGrip, -88),
  assisted([164, 62], DIP_GRIP, 14, dipGrip, -80),
]

export const MACHINE_FIGURES: Record<string, ExerciseFigure> = {
  'Tractions assistées': ASSISTED_PULL_UP,
  'Dips assistés': ASSISTED_DIP,
  'Développé incliné machine': INCLINE_MACHINE,
  'Développé décliné machine': DECLINE_MACHINE,
  'Développé couché à la Smith': SMITH_BENCH,
  'Développé incliné à la Smith': SMITH_INCLINE,
  'Développé à la poulie': CABLE_PRESS,
  'Tirage vertical prise serrée': CLOSE_PULLDOWN,
  'Tirage vertical supination': UNDERHAND_PULLDOWN,
  'Tirage vertical à un bras': ONE_ARM_PULLDOWN,
  'Tirage vertical machine': PULLDOWN_MACHINE,
  'Tirage horizontal prise large': WIDE_ROW,
  'Tirage horizontal à un bras': ONE_ARM_ROW,
  'Rowing assis machine': MACHINE_ROW,
  'Rowing barre T appui poitrine': CHEST_SUPPORTED_ROW,
  'Pull-over machine': PULL_OVER_MACHINE,
  'Lombaires à la machine': LOWER_BACK_MACHINE,
  'Shrugs à la machine': SHRUG_MACHINE,
  'Développé militaire à la Smith': SMITH_SHOULDER,
  'Élévations latérales machine': LATERAL_MACHINE,
  'Élévations frontales à la poulie': CABLE_FRONT_RAISE,
  'Oiseau à la poulie': CABLE_REVERSE_FLY,
  'Curl machine': CURL_MACHINE,
  'Curl poulie haute': HIGH_CABLE_CURL,
  'Curl marteau à la corde': ROPE_CURL,
  'Extensions à la corde': ROPE_PUSHDOWN,
  'Extensions triceps machine': TRICEPS_MACHINE,
  'Dips à la machine': DIP_MACHINE,
  'Pendulum squat': PENDULUM_SQUAT,
  'Belt squat': BELT_SQUAT,
  'Squat à la Smith': SMITH_SQUAT,
  'Presse à cuisses horizontale': HORIZONTAL_LEG_PRESS,
  'Fentes à la Smith': SMITH_LUNGE,
  'Leg curl debout': STANDING_LEG_CURL,
  'Mollets debout machine': CALF_MACHINE,
  'Mollets à la presse': CALF_PRESS,
  'Hip thrust machine': HIP_THRUST_MACHINE,
  'Kickback fessier machine': KICKBACK_MACHINE,
  'Abduction à la poulie': CABLE_ABDUCTION,
  'Crunch machine': CRUNCH_MACHINE,
  'Rotation du buste machine': TORSO_ROTATION,
  'Relevé de genoux chaise romaine': CAPTAINS_CHAIR,
}

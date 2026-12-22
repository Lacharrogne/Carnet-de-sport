import {
  FLOOR_BOTTOM,
  FLOOR_Y,
  HEAD_RADIUS,
  STACK_TOP,
  add,
  direction,
  figureViewBox,
  headCenter,
  hipPoints,
  scale,
  shoulderPoints,
  sub,
  torsoUp,
  unit,
} from './figureGeometry'
import type { ExerciseFigure, FigurePose, FigureProp, Limb, Point } from './figureTypes'

/**
 * Chloé en « pantin » qui fait un exercice : deux positions superposées,
 * l'animation (CSS, classe `exercise-figure`) passe de l'une à l'autre.
 * Les couleurs de peau et de cheveux sont celles de la mascotte
 * (`public/chloe-buste.svg`) ; le reste passe par les jetons du thème.
 */
const INK = 'var(--color-slate-900)'
const SHIRT = 'var(--color-azur-500)'
const LEGGINGS = 'var(--color-slate-700)'
const LEGGINGS_FAR = 'var(--color-slate-800)'
const HEADBAND = 'var(--color-amber-300)'
const METAL = 'var(--color-slate-400)'
const PLATE = 'var(--color-slate-700)'
const PAD = 'var(--color-slate-300)'
const WATER = 'var(--color-azur-300)'
const FLOOR = 'var(--color-slate-200)'
const SKIN = '#FFD8C2'
const SKIN_FAR = '#F2C2A8'
const HAIR = '#7B4A2C'
const BLUSH = '#FF8AC8'

const path = (points: readonly Point[]) =>
  points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')

/** Trait « autocollant » : contour encre, puis couleur par-dessus. */
function Stroke({ points, width, color }: { points: readonly Point[]; width: number; color: string }) {
  const d = path(points)
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

function Arm({ from, limb, skin }: { from: Point; limb: Limb; skin: string }) {
  return <Stroke points={[from, limb[0], limb[1]]} width={6} color={skin} />
}

function Leg({ from, limb, color, shoe }: { from: Point; limb: Limb; color: string; shoe?: number }) {
  const foot = limb[1]
  return (
    <>
      <Stroke points={[from, limb[0], foot]} width={7.5} color={color} />
      {shoe === undefined ? (
        <circle cx={foot[0]} cy={foot[1]} r={3.6} fill="#FFFFFF" stroke={INK} strokeWidth={2.2} />
      ) : (
        <Stroke points={[foot, add(foot, scale(direction(shoe), 5))]} width={4.5} color="#FFFFFF" />
      )}
    </>
  )
}

function SideHead() {
  return (
    <>
      <ellipse cx={-13} cy={5} rx={4.5} ry={8} transform="rotate(25 -13 5)" fill={HAIR} stroke={INK} strokeWidth={2.2} />
      <path d="M3 -11.5 C-8 -14 -15 -6 -12 4 C-11 9 -8 12 -5 12 L-3 2 Z" fill={HAIR} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle r={HEAD_RADIUS} fill={SKIN} stroke={INK} strokeWidth={2.5} />
      <path d="M-11.4 1 C-13 -10 -3 -15 6 -12 C10 -10 12 -6 11 -4 C6 -6 0 -6 -4 -1 C-6 -3 -9 -2 -11.4 1 Z" fill={HAIR} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-10.5 -5.5 Q-1 -13.5 9.5 -8.5" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
      <path d="M-10.5 -5.5 Q-1 -13.5 9.5 -8.5" fill="none" stroke={HEADBAND} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={5.5} cy={1} rx={1.7} ry={2.3} fill={INK} />
      <ellipse cx={6} cy={6} rx={2.6} ry={1.5} fill={BLUSH} opacity={0.8} />
      <path d="M4 8.6 Q6 10 7.6 8.4" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
    </>
  )
}

function FrontHead() {
  return (
    <>
      <path d="M-12.5 -1 C-14 -17 14 -17 12.5 -1 L13.5 12 C9 15 -9 15 -13.5 12 Z" fill={HAIR} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle r={11} fill={SKIN} stroke={INK} strokeWidth={2.5} />
      <path d="M-11 -1 C-11.5 -13 11.5 -13 11 -1 C7 -6.5 -7 -6.5 -11 -1 Z" fill={HAIR} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-11 -4.5 Q0 -13 11 -4.5" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
      <path d="M-11 -4.5 Q0 -13 11 -4.5" fill="none" stroke={HEADBAND} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={-4} cy={2} rx={1.6} ry={2.2} fill={INK} />
      <ellipse cx={4} cy={2} rx={1.6} ry={2.2} fill={INK} />
      <ellipse cx={-7} cy={6.5} rx={2.4} ry={1.4} fill={BLUSH} opacity={0.8} />
      <ellipse cx={7} cy={6.5} rx={2.4} ry={1.4} fill={BLUSH} opacity={0.8} />
      <path d="M-2 7.5 Q0 9.5 2 7.5" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
    </>
  )
}

/** Roues, cadre et rayons d'un vélo vu de profil. */
function Bike({ rear, front, crank, seat, bar, pedal, spin = 0 }: Extract<FigureProp, { kind: 'bike' }>) {
  const wheels = [rear, front].map((hub) => (
    <g key={hub[0]} transform={`translate(${hub[0].toFixed(1)} ${hub[1].toFixed(1)}) rotate(${spin})`}>
      <circle r={13} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      <path d="M-11 0 H11 M0 -11 V11" stroke={METAL} strokeWidth={1.4} />
      <circle r={2.4} fill={INK} />
    </g>
  ))
  return (
    <>
      {wheels}
      <Stroke points={[rear, crank, seat, rear]} width={1.8} color={HEADBAND} />
      <Stroke points={[seat, bar, crank]} width={1.8} color={HEADBAND} />
      <Stroke points={[bar, front]} width={1.8} color={HEADBAND} />
      <path d={path([add(seat, [-5, -1]), add(seat, [5, -1])])} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d={path([crank, pedal])} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <circle cx={crank[0]} cy={crank[1]} r={3.4} fill={METAL} stroke={INK} strokeWidth={1.8} />
    </>
  )
}

/** Eau : une nappe bleue translucide dont la surface ondule. */
function Water({ y, from, to, shift = 0 }: Extract<FigureProp, { kind: 'water' }>) {
  const start = from - 30 + shift
  let surface = `M${start} ${y}`
  for (let x = start; x < to + 30; x += 14) surface += ` q3.5 -3.5 7 0 t7 0`
  return (
    <>
      <path d={`${surface} V${FLOOR_Y + 2} H${start} Z`} fill={WATER} opacity={0.55} />
      <path d={surface} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
    </>
  )
}

function Prop({ prop }: { prop: FigureProp }) {
  switch (prop.kind) {
    case 'bench':
      return (
        <>
          {(prop.legs ?? []).map(([top, bottom], index) => (
            <path key={index} d={path([top, bottom])} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          ))}
          <Stroke points={prop.points} width={prop.width ?? 5} color={PAD} />
        </>
      )
    case 'barbell':
      return (
        <>
          <circle cx={prop.at[0]} cy={prop.at[1]} r={9} fill={PLATE} stroke={INK} strokeWidth={2.5} />
          <circle cx={prop.at[0]} cy={prop.at[1]} r={2.6} fill={METAL} stroke={INK} strokeWidth={1.5} />
        </>
      )
    case 'longbar': {
      const along = unit(sub(prop.to, prop.from))
      const start = sub(prop.from, scale(along, 12))
      const end = add(prop.to, scale(along, 12))
      const angle = (Math.atan2(along[1], along[0]) * 180) / Math.PI
      return (
        <>
          <Stroke points={[start, end]} width={2} color={METAL} />
          {[start, end].map(([x, y], index) => (
            <rect
              key={index}
              x={x - 2.5}
              y={y - 8}
              width={5}
              height={16}
              rx={1.8}
              transform={`rotate(${angle.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
              fill={PLATE}
              stroke={INK}
              strokeWidth={2}
            />
          ))}
        </>
      )
    }
    case 'stack': {
      const lift = prop.lift ?? 0
      return (
        <>
          <path d={`M${prop.x - 8} ${FLOOR_Y} V${STACK_TOP} H${prop.x + 8} V${FLOOR_Y}`} fill="none" stroke={METAL} strokeWidth={3} strokeLinejoin="round" />
          {Array.from({ length: 7 }, (_, index) => (
            <rect
              key={index}
              x={prop.x - 6}
              y={FLOOR_Y - 5 * (index + 1) - (index >= 4 ? lift : 0)}
              width={12}
              height={4.6}
              rx={1}
              fill={index === 4 ? HEADBAND : PLATE}
              stroke={INK}
              strokeWidth={1.4}
            />
          ))}
        </>
      )
    }
    case 'wheel':
      return (
        <>
          <circle cx={prop.at[0]} cy={prop.at[1]} r={5.5} fill={PLATE} stroke={INK} strokeWidth={2.2} />
          <circle cx={prop.at[0]} cy={prop.at[1]} r={1.8} fill={METAL} />
        </>
      )
    case 'kettlebell':
      return (
        <>
          <path
            d={`M${(prop.at[0] - 3.5).toFixed(1)} ${(prop.at[1] + 4).toFixed(1)} Q${prop.at[0].toFixed(1)} ${(prop.at[1] - 4).toFixed(1)} ${(prop.at[0] + 3.5).toFixed(1)} ${(prop.at[1] + 4).toFixed(1)}`}
            fill="none"
            stroke={INK}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <circle cx={prop.at[0]} cy={prop.at[1] + 7.5} r={5.5} fill={PLATE} stroke={INK} strokeWidth={2.2} />
        </>
      )
    case 'ball':
      return (
        <>
          <circle cx={prop.at[0]} cy={prop.at[1]} r={7} fill={HEADBAND} stroke={INK} strokeWidth={2.4} />
          <path d={`M${(prop.at[0] - 7).toFixed(1)} ${prop.at[1].toFixed(1)} L${(prop.at[0] + 7).toFixed(1)} ${prop.at[1].toFixed(1)}`} stroke={INK} strokeWidth={1.4} />
        </>
      )
    case 'rope': {
      // Point de contrôle choisi pour que la courbe passe par `through`.
      const control: Point = [
        2 * prop.through[0] - (prop.from[0] + prop.to[0]) / 2,
        2 * prop.through[1] - (prop.from[1] + prop.to[1]) / 2,
      ]
      return (
        <path
          d={`M${prop.from[0].toFixed(1)} ${prop.from[1].toFixed(1)} Q${control[0].toFixed(1)} ${control[1].toFixed(1)} ${prop.to[0].toFixed(1)} ${prop.to[1].toFixed(1)}`}
          fill="none"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      )
    }
    case 'stick':
      return <Stroke points={[prop.from, prop.to]} width={prop.width ?? 1.5} color={prop.tone === 'sun' ? HEADBAND : METAL} />
    case 'bike':
      return <Bike {...prop} />
    case 'water':
      return <Water {...prop} />
    case 'hold':
      return (
        <ellipse cx={prop.at[0]} cy={prop.at[1]} rx={4.4} ry={3.4} fill={prop.tone === 'azur' ? WATER : HEADBAND} stroke={INK} strokeWidth={2} />
      )
    case 'pack':
      return (
        <g transform={`translate(${prop.at[0].toFixed(1)} ${prop.at[1].toFixed(1)}) rotate(${(prop.angle + 90).toFixed(1)})`}>
          <rect x={-8} y={-12} width={14} height={24} rx={5} fill={HEADBAND} stroke={INK} strokeWidth={2.4} />
          <path d="M-8 -4 H6" stroke={INK} strokeWidth={1.6} />
        </g>
      )
    case 'racket': {
      const head = add(prop.at, scale(direction(prop.angle), 16))
      return (
        <>
          <Stroke points={[prop.at, add(prop.at, scale(direction(prop.angle), 9))]} width={2} color={METAL} />
          <ellipse
            cx={head[0]}
            cy={head[1]}
            rx={8}
            ry={6}
            transform={`rotate(${prop.angle} ${head[0].toFixed(1)} ${head[1].toFixed(1)})`}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={2.4}
          />
        </>
      )
    }
    case 'dumbbell':
      if (prop.angle === undefined) {
        return (
          <>
            <circle cx={prop.at[0]} cy={prop.at[1]} r={5.2} fill={PLATE} stroke={INK} strokeWidth={2.2} />
            <circle cx={prop.at[0]} cy={prop.at[1]} r={1.6} fill={METAL} />
          </>
        )
      }
      return (
        <g transform={`translate(${prop.at[0]} ${prop.at[1]}) rotate(${prop.angle})`}>
          <path d="M-6 0 L6 0" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          <rect x={-9} y={-3.5} width={4.5} height={7} rx={1.5} fill={PLATE} stroke={INK} strokeWidth={1.8} />
          <rect x={4.5} y={-3.5} width={4.5} height={7} rx={1.5} fill={PLATE} stroke={INK} strokeWidth={1.8} />
        </g>
      )
    case 'cable':
      return (
        <>
          {prop.post === false ? null : (
            <path d={path([[prop.from[0], prop.from[1]], [prop.from[0], FLOOR_Y]])} stroke={METAL} strokeWidth={3} strokeLinecap="round" />
          )}
          <path d={path([prop.from, prop.to])} stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
          <circle cx={prop.from[0]} cy={prop.from[1]} r={3.2} fill={METAL} stroke={INK} strokeWidth={1.8} />
        </>
      )
    case 'bar':
      return (
        <>
          {(prop.posts ?? []).map((x) => (
            <path key={x} d={path([[x, prop.from[1]], [x, FLOOR_Y]])} stroke={METAL} strokeWidth={3} strokeLinecap="round" />
          ))}
          <Stroke points={[prop.from, prop.to]} width={2.5} color={METAL} />
        </>
      )
    case 'roller':
      return (
        <>
          {prop.post === false ? null : (
            <path d={path([prop.at, [prop.at[0], FLOOR_Y]])} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          )}
          <circle cx={prop.at[0]} cy={prop.at[1]} r={4.5} fill={HEADBAND} stroke={INK} strokeWidth={2.2} />
        </>
      )
  }
}

/** Les accessoires tenus en main se dessinent par-dessus le corps. */
const isHeld = (prop: FigureProp) =>
  prop.kind === 'barbell' ||
  prop.kind === 'dumbbell' ||
  prop.kind === 'kettlebell' ||
  prop.kind === 'ball' ||
  prop.kind === 'racket' ||
  prop.kind === 'water'

/** Dos arrondi : quelques points sur la courbe qui passe par `through`. */
const curve = (from: Point, through: Point, to: Point): Point[] => {
  const control = sub(scale(through, 2), scale(add(from, to), 0.5))
  return [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) =>
    add(add(scale(from, (1 - t) ** 2), scale(control, 2 * t * (1 - t))), scale(to, t ** 2)),
  )
}

function Pose({ pose }: { pose: FigurePose }) {
  const up = torsoUp(pose)
  const head = headCenter(pose)
  const angle = (Math.atan2(up[1], up[0]) * 180) / Math.PI + 90
  const props = pose.props ?? []
  const background = props.filter((prop) => !isHeld(prop))
  const held = props.filter(isHeld)

  const headNode = (
    <g transform={`translate(${head[0].toFixed(1)} ${head[1].toFixed(1)}) rotate(${angle.toFixed(1)})${pose.faceDown ? ' scale(-1 1)' : ''}`}>
      {pose.view === 'side' ? <SideHead /> : <FrontHead />}
    </g>
  )

  if (pose.view === 'side') {
    const [shoulder] = shoulderPoints(pose)
    const [farArm, nearArm] = pose.arms
    const [farLeg, nearLeg] = pose.legs
    return (
      <>
        {background.map((prop, index) => <Prop key={index} prop={prop} />)}
        <Leg from={pose.hip} limb={farLeg} color={LEGGINGS_FAR} shoe={pose.shoes?.[0] ?? undefined} />
        <Arm from={shoulder} limb={farArm} skin={SKIN_FAR} />
        <Stroke points={pose.spine ? curve(pose.neck, pose.spine, pose.hip) : [pose.neck, pose.hip]} width={13} color={SHIRT} />
        <Leg from={pose.hip} limb={nearLeg} color={LEGGINGS} shoe={pose.shoes?.[1] ?? undefined} />
        {headNode}
        <Arm from={shoulder} limb={nearArm} skin={SKIN} />
        {held.map((prop, index) => <Prop key={index} prop={prop} />)}
      </>
    )
  }

  // De face : épaules et hanches écartées de part et d'autre du buste.
  const shoulders = shoulderPoints(pose)
  const hips = hipPoints(pose)
  return (
    <>
      {background.map((prop, index) => <Prop key={index} prop={prop} />)}
      <Leg from={hips[0]} limb={pose.legs[0]} color={LEGGINGS} />
      <Leg from={hips[1]} limb={pose.legs[1]} color={LEGGINGS} />
      <Stroke points={[pose.neck, pose.hip]} width={18} color={SHIRT} />
      {headNode}
      <Arm from={shoulders[0]} limb={pose.arms[0]} skin={SKIN} />
      <Arm from={shoulders[1]} limb={pose.arms[1]} skin={SKIN} />
      {held.map((prop, index) => <Prop key={index} prop={prop} />)}
    </>
  )
}

type ChloeFigureProps = {
  figure: ExerciseFigure
  /** Anime en continu (sinon seulement au survol de la carte, via CSS). */
  animate?: boolean
  className?: string
}

export function ChloeFigure({ figure, animate = false, className = '' }: ChloeFigureProps) {
  const [x, y, width, height] = figureViewBox(figure)
  // Identifiant tiré du cadre : deux figures au même cadre partagent la même
  // découpe, sans risque de se couper l'une l'autre.
  const clipId = `figure-sol-${[x, y, width].map((value) => Math.round(value * 10)).join('_')}`
  return (
    <svg
      viewBox={`${x.toFixed(1)} ${y.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`}
      aria-hidden="true"
      focusable="false"
      className={`exercise-figure ${className}`}
      data-animate={animate ? 'true' : undefined}
    >
      <path d={`M${(x + 4).toFixed(1)} ${FLOOR_Y} L${(x + width - 4).toFixed(1)} ${FLOOR_Y}`} stroke={FLOOR} strokeWidth={3} strokeLinecap="round" />
      <clipPath id={clipId}>
        <rect x={x} y={y} width={width} height={FLOOR_BOTTOM - y} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <g className="exercise-figure-a">
          <Pose pose={figure[0]} />
        </g>
        <g className="exercise-figure-b">
          <Pose pose={figure[1]} />
        </g>
      </g>
    </svg>
  )
}

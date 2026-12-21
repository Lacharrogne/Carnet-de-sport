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
const FLOOR = 'var(--color-slate-200)'
const SKIN = '#FFD8C2'
const SKIN_FAR = '#F2C2A8'
const HAIR = '#7B4A2C'
const BLUSH = '#FF8AC8'

const HEAD_RADIUS = 11.5
const FLOOR_Y = 93

const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]]
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]]
const scale = (a: Point, k: number): Point => [a[0] * k, a[1] * k]
const unit = (a: Point): Point => {
  const length = Math.hypot(a[0], a[1]) || 1
  return [a[0] / length, a[1] / length]
}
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

function Leg({ from, limb, color }: { from: Point; limb: Limb; color: string }) {
  const foot = limb[1]
  return (
    <>
      <Stroke points={[from, limb[0], foot]} width={7.5} color={color} />
      <circle cx={foot[0]} cy={foot[1]} r={3.6} fill="#FFFFFF" stroke={INK} strokeWidth={2.2} />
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
          <path d={path([[prop.from[0], prop.from[1]], [prop.from[0], FLOOR_Y]])} stroke={METAL} strokeWidth={3} strokeLinecap="round" />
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
          <path d={path([prop.at, [prop.at[0], FLOOR_Y]])} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={prop.at[0]} cy={prop.at[1]} r={4.5} fill={HEADBAND} stroke={INK} strokeWidth={2.2} />
        </>
      )
  }
}

/** Les accessoires tenus en main se dessinent par-dessus le corps. */
const isHeld = (prop: FigureProp) => prop.kind === 'barbell' || prop.kind === 'dumbbell'

function Pose({ pose }: { pose: FigurePose }) {
  const up = unit(sub(pose.neck, pose.hip))
  const head = add(pose.neck, scale(up, 14))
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
    const shoulder = sub(pose.neck, scale(up, 3))
    const [farArm, nearArm] = pose.arms
    const [farLeg, nearLeg] = pose.legs
    return (
      <>
        {background.map((prop, index) => <Prop key={index} prop={prop} />)}
        <Leg from={pose.hip} limb={farLeg} color={LEGGINGS_FAR} />
        <Arm from={shoulder} limb={farArm} skin={SKIN_FAR} />
        <Stroke points={[pose.neck, pose.hip]} width={13} color={SHIRT} />
        <Leg from={pose.hip} limb={nearLeg} color={LEGGINGS} />
        {headNode}
        <Arm from={shoulder} limb={nearArm} skin={SKIN} />
        {held.map((prop, index) => <Prop key={index} prop={prop} />)}
      </>
    )
  }

  // De face : épaules et hanches écartées de part et d'autre du buste.
  const across: Point = [-up[1], up[0]]
  const shoulders: [Point, Point] = [sub(pose.neck, scale(across, 7)), add(pose.neck, scale(across, 7))]
  const hips: [Point, Point] = [sub(pose.hip, scale(across, 4)), add(pose.hip, scale(across, 4))]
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
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      focusable="false"
      className={`exercise-figure ${className}`}
      data-animate={animate ? 'true' : undefined}
    >
      <path d={`M6 ${FLOOR_Y} L114 ${FLOOR_Y}`} stroke={FLOOR} strokeWidth={3} strokeLinecap="round" />
      <g className="exercise-figure-a">
        <Pose pose={figure[0]} />
      </g>
      <g className="exercise-figure-b">
        <Pose pose={figure[1]} />
      </g>
    </svg>
  )
}

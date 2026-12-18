import { durationTicks, niceTicks } from '../../lib/chartData'
import { useElementWidth } from './useElementWidth'

export type ChartPoint = {
  label: string
  fullLabel?: string
  value: number
}

type WeeklyBarChartProps = {
  data: ChartPoint[]
  formatValue?: (value: number) => string
  /** Ligne d'objectif horizontale (optionnelle). */
  goal?: number
  goalLabel?: string
  emptyLabel?: string
  /** `duration` : graduations en heures rondes (valeurs en minutes). */
  unit?: 'duration' | 'number'
}

const PADDING_LEFT = 44
const PADDING_RIGHT = 12
const PADDING_TOP = 26
const PADDING_BOTTOM = 34

/**
 * Histogramme hebdomadaire en SVG pur (aucune dépendance). La dernière barre
 * (semaine en cours) est mise en avant. Responsif via `viewBox`.
 */
export default function WeeklyBarChart({
  data,
  formatValue = (value) => String(value),
  goal,
  goalLabel,
  emptyLabel = 'Pas encore de données à afficher.',
  unit = 'number',
}: WeeklyBarChartProps) {
  const { ref, width: WIDTH } = useElementWidth<HTMLDivElement>()
  const HEIGHT = WIDTH < 480 ? 200 : 260
  const dataMax = Math.max(...data.map((point) => point.value), goal ?? 0, 1)
  // Graduations rondes ; le haut de l'axe est la dernière graduation.
  const gridValues = unit === 'duration' ? durationTicks(dataMax, 3) : niceTicks(dataMax, 3)
  const maxValue = gridValues[gridValues.length - 1] || 1
  const hasData = data.some((point) => point.value > 0)

  const plotWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT
  const plotHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM
  const slot = plotWidth / data.length
  // Barres fines (≈ 24 px à l'écran au plus) : l'air entre elles fait la lecture.
  const barWidth = Math.min(slot * 0.5, 20)

  const yFor = (value: number) =>
    PADDING_TOP + plotHeight - (value / maxValue) * plotHeight

  const labelEvery = Math.ceil(data.length / (WIDTH < 480 ? 4 : 8))

  if (!hasData) {
    return (
      <div className="flex h-40 items-center justify-center rounded-3xl border border-slate-900 bg-white text-sm text-slate-600">
        {emptyLabel}
      </div>
    )
  }

  return (
    <div ref={ref} className="w-full">
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="block w-full"
      role="img"
      aria-label="Histogramme hebdomadaire"
    >
      {/* Lignes de repère + graduations */}
      {gridValues.map((value) => {
        const y = yFor(value)

        return (
          <g key={value}>
            <line
              x1={PADDING_LEFT}
              y1={y}
              x2={WIDTH - PADDING_RIGHT}
              y2={y}
              stroke="#e4dce6"
              strokeWidth={1}
            />
            <text
              x={PADDING_LEFT - 8}
              y={y + 4}
              textAnchor="end"
              className="fill-slate-500"
              fontSize={12}
              fontWeight={700}
            >
              {formatValue(value)}
            </text>
          </g>
        )
      })}

      {/* Barres */}
      {data.map((point, index) => {
        const x = PADDING_LEFT + slot * index + (slot - barWidth) / 2
        const barHeight =
          point.value > 0
            ? Math.max((point.value / maxValue) * plotHeight, 2)
            : 0
        const y = PADDING_TOP + plotHeight - barHeight
        const isCurrent = index === data.length - 1
        const showLabel =
          isCurrent ||
          (index % labelEvery === 0 && data.length - 1 - index >= labelEvery)

        return (
          <g key={`${point.label}-${index}`}>
            {barHeight > 0 && (
              <path
                d={topRoundedBar(x, y, barWidth, barHeight)}
                fill={isCurrent ? '#e8a200' : '#4361ff'}
              >
                <title>
                  {point.fullLabel ?? point.label} · {formatValue(point.value)}
                </title>
              </path>
            )}

            {isCurrent && barHeight > 0 && (
              <text
                x={x + barWidth / 2}
                y={y - 8}
                textAnchor="middle"
                className="fill-slate-900"
                fontSize={13}
                fontWeight={800}
              >
                {formatValue(point.value)}
              </text>
            )}

            {showLabel && (
              <text
                x={x + barWidth / 2}
                y={HEIGHT - PADDING_BOTTOM + 20}
                textAnchor="middle"
                className={isCurrent ? 'fill-azur-700' : 'fill-slate-500'}
                fontSize={12}
                fontWeight={isCurrent ? 800 : 600}
              >
                {point.label}
              </text>
            )}
          </g>
        )
      })}

      {/* Ligne d'objectif : par-dessus les barres, nommée et chiffrée. */}
      {goal !== undefined && goal > 0 && (
        <g>
          <line
            x1={PADDING_LEFT}
            y1={yFor(goal)}
            x2={WIDTH - PADDING_RIGHT}
            y2={yFor(goal)}
            stroke="#554b6a"
            strokeWidth={1.5}
            strokeDasharray="6 4"
          />
          <text
            x={PADDING_LEFT + 6}
            y={yFor(goal) - 7}
            textAnchor="start"
            className="fill-slate-700"
            fontSize={12}
            fontWeight={800}
            paintOrder="stroke"
            stroke="#ffffff"
            strokeWidth={4}
          >
            {goalLabel ?? 'Objectif'} · {formatValue(goal)}
          </text>
        </g>
      )}
    </svg>
    </div>
  )
}

/** Barre au sommet arrondi (4 unités), carrée sur la ligne de base. */
function topRoundedBar(x: number, y: number, width: number, height: number) {
  const r = Math.min(4, width / 2, height)
  return `M ${x} ${y + height} V ${y + r} Q ${x} ${y} ${x + r} ${y} H ${x + width - r} Q ${x + width} ${y} ${x + width} ${y + r} V ${y + height} Z`
}

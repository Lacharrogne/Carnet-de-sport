import type { ChartPoint } from './WeeklyBarChart'
import { useElementWidth } from './useElementWidth'

type TrendLineChartProps = {
  data: ChartPoint[]
  formatValue?: (value: number) => string
  emptyLabel?: string
  /**
   * Valeur de base de l'axe Y. Par défaut 0. Passer `'auto'` resserre l'échelle
   * autour des données (utile pour de faibles variations, ex. le poids).
   */
  yBaseline?: number | 'auto'
}

const PADDING_LEFT = 44
const PADDING_RIGHT = 16
const PADDING_TOP = 28
const PADDING_BOTTOM = 34

/**
 * Courbe de tendance en SVG pur (aire + ligne + points). Responsif via
 * `viewBox`. Le dernier point (semaine en cours) est mis en avant.
 */
export default function TrendLineChart({
  data,
  formatValue = (value) => String(value),
  emptyLabel = 'Pas encore de données à afficher.',
  yBaseline = 0,
}: TrendLineChartProps) {
  const { ref, width: WIDTH } = useElementWidth<HTMLDivElement>()
  const HEIGHT = WIDTH < 480 ? 180 : 240
  const values = data.map((point) => point.value)
  const dataMax = Math.max(...values, 1)
  const dataMin = Math.min(...values)
  const hasData = data.some((point) => point.value > 0)

  // Base de l'axe : 0 par défaut, ou une base resserrée sous le minimum.
  const minValue =
    yBaseline === 'auto'
      ? Math.max(0, Math.floor(dataMin - (dataMax - dataMin) * 0.15 - 0.5))
      : yBaseline
  const maxValue = dataMax > minValue ? dataMax : minValue + 1

  const plotWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT
  const plotHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM

  const xFor = (index: number) =>
    data.length <= 1
      ? PADDING_LEFT + plotWidth / 2
      : PADDING_LEFT + (index / (data.length - 1)) * plotWidth

  const yFor = (value: number) =>
    PADDING_TOP +
    plotHeight -
    ((value - minValue) / (maxValue - minValue)) * plotHeight

  // Petit écart (84 à 84,5 cm) : une décimale, sinon l'axe répète le même nombre.
  const precision = maxValue - minValue < 4 ? 10 : 1
  const gridValues = [0, 0.5, 1].map(
    (ratio) => Math.round((minValue + (maxValue - minValue) * ratio) * precision) / precision,
  )
  const labelEvery = Math.ceil(data.length / (WIDTH < 480 ? 4 : 8))

  const points = data.map((point, index) => ({
    ...point,
    x: xFor(index),
    y: yFor(point.value),
  }))

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ')

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${
          PADDING_TOP + plotHeight
        } L ${points[0].x} ${PADDING_TOP + plotHeight} Z`
      : ''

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
      aria-label="Courbe de tendance"
    >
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

      {/* Voile de la couleur de la série à 10 % : pas de dégradé. */}
      {areaPath && <path d={areaPath} fill="#4361ff" fillOpacity={0.1} />}

      <path
        d={linePath}
        fill="none"
        stroke="#4361ff"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {points.map((point, index) => {
        const isCurrent = index === points.length - 1
        const isFirst = index === 0
        const showLabel =
          isCurrent ||
          (index % labelEvery === 0 && data.length - 1 - index >= labelEvery)
        // Première et dernière étiquettes collées au bord, jamais coupées.
        const anchor = points.length > 1 && isCurrent ? 'end' : isFirst && points.length > 1 ? 'start' : 'middle'

        return (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r={isCurrent ? 5.5 : 4}
              fill={isCurrent ? '#e8a200' : '#4361ff'}
              stroke="#ffffff"
              strokeWidth={2}
            >
              <title>
                {point.fullLabel ?? point.label} · {formatValue(point.value)}
              </title>
            </circle>

            {isCurrent && (
              <text
                x={point.x}
                y={point.y - 12}
                textAnchor={points.length > 1 ? 'end' : 'middle'}
                className="fill-slate-900"
                fontSize={13}
                fontWeight={800}
                paintOrder="stroke"
                stroke="#ffffff"
                strokeWidth={4}
              >
                {formatValue(point.value)}
              </text>
            )}

            {showLabel && (
              <text
                x={point.x}
                y={HEIGHT - PADDING_BOTTOM + 20}
                textAnchor={anchor}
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
    </svg>
    </div>
  )
}

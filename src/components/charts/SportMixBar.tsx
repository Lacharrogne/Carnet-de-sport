import { useState } from 'react'

import type { SportShare } from '../../lib/chartData'
import { seriesColor, seriesText } from './chartColors'
import ChartTooltip from './ChartTooltip'

/**
 * Part du temps d'entraînement par sport : une barre découpée (les blocs se
 * touchent par un filet blanc), le pourcentage dans chaque bloc assez large,
 * et une légende qui reprend le temps passé.
 */

const MIN_SHARE_FOR_LABEL = 0.09

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${String(rest).padStart(2, '0')}` : `${hours} h`
}

const percent = (share: number) => `${Math.round(share * 100)} %`

export default function SportMixBar({ mix }: { mix: SportShare[] }) {
  const [active, setActive] = useState<number | null>(null)
  if (mix.length === 0) return null

  // Position du milieu de chaque bloc, pour placer la bulle.
  const centers = mix.map(
    (item, index) => (mix.slice(0, index).reduce((sum, previous) => sum + previous.share, 0) + item.share / 2) * 100,
  )
  const hovered = active !== null ? mix[active] : null

  return (
    <div>
      <div className="relative" onPointerLeave={() => setActive(null)}>
        <div
          className="flex h-7 w-full gap-[2px] rounded-[6px] bg-white"
          role="img"
          aria-label={`Temps par sport : ${mix
            .map((item) => `${item.label} ${percent(item.share)} (${formatMinutes(item.minutes)})`)
            .join(', ')}`}
        >
          {mix.map((item, index) => (
            <div
              key={item.id}
              onPointerEnter={() => setActive(index)}
              className="flex min-w-[4px] items-center overflow-hidden rounded-[4px] px-2 transition-opacity hover:opacity-85"
              style={{ flexGrow: item.share, flexBasis: 0, backgroundColor: seriesColor(item.slot) }}
            >
              {item.share >= MIN_SHARE_FOR_LABEL && (
                <span className="whitespace-nowrap text-xs font-black" style={{ color: seriesText(item.slot) }}>
                  {percent(item.share)}
                </span>
              )}
            </div>
          ))}
        </div>

        {hovered && active !== null && (
          <ChartTooltip x={centers[active]} y={0}>
            <p className="text-sm font-black text-slate-900">{formatMinutes(hovered.minutes)}</p>
            <p>
              {hovered.emoji} {hovered.label} · {percent(hovered.share)}
            </p>
            <p>
              {hovered.count} séance{hovered.count > 1 ? 's' : ''}
            </p>
          </ChartTooltip>
        )}
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
        {mix.map((item) => (
          <li key={item.id} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-[4px]" style={{ backgroundColor: seriesColor(item.slot) }} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate font-bold text-slate-900">
              {item.emoji} {item.label}
            </span>
            <span className="shrink-0 font-semibold text-slate-600">
              {formatMinutes(item.minutes)}
              {item.share < MIN_SHARE_FOR_LABEL ? ` · ${percent(item.share)}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

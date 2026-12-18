import { useState } from 'react'

import type { WeekdayProfile } from '../../lib/chartData'
import { durationTicks, formatDurationTick } from '../../lib/chartData'
import ChartTooltip from './ChartTooltip'

/**
 * Jours préférés : minutes d'activité par jour de la semaine. Le jour fort
 * est en Électrique, les autres en bleu pâle ; sa valeur est écrite sur la
 * barre, les autres s'affichent au survol.
 */

const PLOT_HEIGHT = 140

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${String(rest).padStart(2, '0')}` : `${hours} h`
}

export default function WeekdayChart({ profile, weeks }: { profile: WeekdayProfile; weeks: number }) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(...profile.days.map((day) => day.minutes))
  const ticks = durationTicks(max, 3)
  const top = ticks[ticks.length - 1] || 1
  const best = profile.bestIndex >= 0 ? profile.days[profile.bestIndex] : null
  const hovered = active !== null ? profile.days[active] : null

  if (!best) {
    return <p className="text-sm font-semibold text-slate-600">Ajoute des séances pour découvrir ton jour fort.</p>
  }

  return (
    <div>
      <p className="text-base font-semibold text-slate-700">
        Ton jour fort : <span className="font-black text-slate-900">le {best.name}</span>, avec{' '}
        {formatMinutes(best.minutes)} sur les {weeks} dernières semaines.
      </p>

      <div className="relative mt-6 flex gap-2" onPointerLeave={() => setActive(null)}>
        <div className="relative w-11 shrink-0 text-right text-[10px] font-bold tabular-nums text-slate-600" style={{ height: PLOT_HEIGHT }} aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
              {formatDurationTick(tick)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <div className="relative" style={{ height: PLOT_HEIGHT }}>
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute inset-x-0 h-px bg-slate-200"
                style={{ bottom: `${(tick / top) * 100}%` }}
                aria-hidden="true"
              />
            ))}
            <ol className="absolute inset-0 grid grid-cols-7" aria-label="Minutes par jour de la semaine">
              {profile.days.map((day, index) => {
                const isBest = index === profile.bestIndex
                const height = day.minutes > 0 ? Math.max(3, (day.minutes / top) * 100) : 0
                return (
                  <li
                    key={day.label}
                    className="relative flex items-end justify-center"
                    onPointerEnter={() => setActive(index)}
                    aria-label={`${day.name} : ${formatMinutes(day.minutes)}, ${day.sessions} séance${day.sessions > 1 ? 's' : ''}`}
                  >
                    {isBest && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-black text-slate-900"
                        style={{ bottom: `calc(${height}% + 4px)` }}
                      >
                        {formatMinutes(day.minutes)}
                      </span>
                    )}
                    <span
                      className={`block w-full max-w-6 rounded-t-[4px] transition-opacity hover:opacity-80 ${isBest ? 'bg-azur-400' : 'bg-azur-200'}`}
                      style={{ height: `${height}%` }}
                    />
                  </li>
                )
              })}
            </ol>
          </div>
          <div className="grid grid-cols-7 border-t border-slate-300 pt-1.5" aria-hidden="true">
            {profile.days.map((day, index) => (
              <span
                key={day.label}
                className={`text-center text-xs ${index === profile.bestIndex ? 'font-black text-slate-900' : 'font-bold text-slate-600'}`}
              >
                {day.label}
              </span>
            ))}
          </div>

          {hovered && active !== null && (
            <ChartTooltip x={((active + 0.5) / 7) * 100} y={Math.max(8, 100 - (hovered.minutes / top) * 100) * (PLOT_HEIGHT / (PLOT_HEIGHT + 24))}>
              <p className="text-sm font-black text-slate-900">{formatMinutes(hovered.minutes)}</p>
              <p className="first-letter:uppercase">
                {hovered.name} · {hovered.sessions} séance{hovered.sessions > 1 ? 's' : ''}
              </p>
            </ChartTooltip>
          )}
        </div>
      </div>
    </div>
  )
}

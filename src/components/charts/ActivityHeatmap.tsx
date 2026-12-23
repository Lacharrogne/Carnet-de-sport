import { useMemo, useState } from 'react'

import type { ActivityCalendar, CalendarDay } from '../../lib/chartData'
import { formatDurationTick } from '../../lib/chartData'
import { ACTIVITY_RAMP } from './chartColors'
import ChartTooltip from './ChartTooltip'

/**
 * Calendrier de régularité : une case par jour sur 16 semaines, plus elle est
 * bleue, plus la journée a été chargée. Aujourd'hui est cerclé d'encre.
 * Dessiné en SVG pour garder des cases carrées à toutes les tailles d'écran.
 */

const CELL = 14
const GAP = 3
const LABEL_WIDTH = 26
const HEADER = 14
const ROW_LABELS = ['Lun', '', 'Mer', '', 'Ven', '', 'Dim']
const LEVEL_LABELS = ['Repos', 'Moins de 30 min', '30 à 59 min', '1 h à 1 h 29', '1 h 30 et plus']

function dayTitle(day: CalendarDay) {
  return day.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-900 bg-azur-50 px-3 py-3 sm:px-4">
      <p className="text-xs font-bold text-slate-600">{label}</p>
      <p className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">{value}</p>
    </div>
  )
}

export default function ActivityHeatmap({ calendar }: { calendar: ActivityCalendar }) {
  const [active, setActive] = useState<{ week: number; day: number } | null>(null)
  const weekCount = calendar.weeks.length
  const width = LABEL_WIDTH + weekCount * (CELL + GAP)
  const height = HEADER + 7 * (CELL + GAP)

  // Nom du mois au-dessus de la première semaine qui le commence (pas sur la
  // toute première colonne si le mois change juste après : chevauchement).
  const monthLabels = useMemo(
    () =>
      calendar.weeks.map((week, index) => {
        const month = week[0].date.getMonth()
        const label = week[0].date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')
        if (index === 0) return calendar.weeks[1]?.[0].date.getMonth() === month ? label : ''
        return calendar.weeks[index - 1][0].date.getMonth() !== month ? label : ''
      }),
    [calendar.weeks],
  )

  const hovered = active ? calendar.weeks[active.week][active.day] : null
  const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Stat label="Jours actifs" value={String(calendar.activeDays)} />
        <Stat label="Série en cours" value={plural(calendar.currentStreak, 'jour')} />
        <Stat label="Meilleure série" value={plural(calendar.longestStreak, 'jour')} />
      </div>

      <p className="sr-only">
        Sur les {weekCount} dernières semaines&nbsp;: {plural(calendar.activeDays, 'jour')} actif
        {calendar.activeDays > 1 ? 's' : ''}, {formatDurationTick(calendar.totalMinutes)} d’activité, meilleure série de{' '}
        {plural(calendar.longestStreak, 'jour')}.
      </p>

      <div className="relative mt-5 w-full max-w-[600px]" onPointerLeave={() => setActive(null)}>
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" aria-hidden="true">
          {ROW_LABELS.map((label, row) =>
            label ? (
              <text
                key={row}
                x={0}
                y={HEADER + row * (CELL + GAP) + CELL - 3}
                fontSize={8}
                fontWeight={700}
                className="fill-slate-600"
              >
                {label}
              </text>
            ) : null,
          )}
          {monthLabels.map((label, index) =>
            label ? (
              <text
                key={index}
                x={LABEL_WIDTH + index * (CELL + GAP)}
                y={9}
                fontSize={8}
                fontWeight={700}
                className="fill-slate-600 capitalize"
              >
                {label}
              </text>
            ) : null,
          )}
          {calendar.weeks.map((week, weekIndex) =>
            week.map((day, dayIndex) =>
              day.isFuture ? null : (
                <rect
                  key={day.key}
                  x={LABEL_WIDTH + weekIndex * (CELL + GAP)}
                  y={HEADER + dayIndex * (CELL + GAP)}
                  width={CELL}
                  height={CELL}
                  rx={3}
                  fill={ACTIVITY_RAMP[day.level]}
                  stroke={day.isToday ? '#22183a' : active?.week === weekIndex && active.day === dayIndex ? '#554b6a' : 'none'}
                  strokeWidth={day.isToday ? 2 : 1.5}
                  onPointerEnter={() => setActive({ week: weekIndex, day: dayIndex })}
                />
              ),
            ),
          )}
        </svg>

        {hovered && active && (
          <ChartTooltip
            x={((LABEL_WIDTH + active.week * (CELL + GAP) + CELL / 2) / width) * 100}
            y={((HEADER + active.day * (CELL + GAP)) / height) * 100}
          >
            <p className="text-sm font-black text-slate-900">
              {hovered.minutes > 0 ? formatDurationTick(hovered.minutes) : 'Repos'}
            </p>
            <p className="first-letter:uppercase">{dayTitle(hovered)}</p>
            {hovered.count > 1 && <p>{hovered.count} séances</p>}
          </ChartTooltip>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-slate-600">
        <div className="flex items-center gap-1.5">
          <span>Moins</span>
          {ACTIVITY_RAMP.map((color, level) => (
            <span
              key={color}
              title={LEVEL_LABELS[level]}
              className="inline-block h-3.5 w-3.5 rounded-[4px]"
              style={{ backgroundColor: color }}
            />
          ))}
          <span>Plus</span>
        </div>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-[4px] ring-2 ring-slate-900" />
          Aujourd’hui
        </span>
      </div>
    </div>
  )
}

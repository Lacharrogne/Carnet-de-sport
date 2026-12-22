import { type ReactNode } from 'react'
import { getSportProfileXp } from '../../services/xpService'
import {
  type PersonalRecord,
  type RecordSection,
} from '../../services/personalRecordsService'
import { type MuscleBalance } from '../../services/muscleBalanceService'
import {
  deltaPercent,
  type PeriodComparison,
} from '../../services/periodComparisonService'
import {
  type Badge,
  type CategoryStat,
  getCategoryMetaItems,
  formatDuration,
  formatDate,
  formatNumber,
} from './progressHelpers'

export function LevelCard({
  sportProfileXp,
}: {
  sportProfileXp: ReturnType<typeof getSportProfileXp>
}) {
  return (
    <div className="rounded-[1.75rem] border border-slate-900 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">
            Niveau actuel
          </p>

          <p className="mt-3 text-6xl font-black text-slate-900">
            {sportProfileXp.level}
          </p>
        </div>

        <div className="rounded-full border border-azur-400/20 bg-azur-400/10 px-4 py-2 text-xs font-black text-azur-700">
          ⚡ XP
        </div>
      </div>

      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-azur-400"
          style={{
            width: `${sportProfileXp.levelProgressPercent}%`,
          }}
        />
      </div>

      <p className="mt-4 text-sm leading-6 text-slate-700">
        {sportProfileXp.currentLevelXp} / {sportProfileXp.xpPerLevel} XP ·
        encore {sportProfileXp.xpToNextLevel} XP avant le niveau suivant.
      </p>
    </div>
  )
}

export function Panel({
  title,
  children,
  accent = 'default',
}: {
  title: string
  children: ReactNode
  accent?: 'default' | 'azur'
}) {
  const titleColor =
    accent === 'azur' ? 'text-azur-700' : 'text-slate-500'

  return (
    <section className="rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl sm:p-6">
      <p
        className={`text-xs font-black uppercase tracking-[0.24em] ${titleColor}`}
      >
        {title}
      </p>

      <div className="mt-5">{children}</div>
    </section>
  )
}

export function HeroStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-4">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <p className="mt-2 break-words text-2xl font-black text-slate-900">
        {value}
      </p>
    </div>
  )
}

export function CategoryProgressCard({
  category,
  percent,
}: {
  category: CategoryStat
  percent: number
}) {
  const metaItems = getCategoryMetaItems(category)

  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="font-black text-slate-900">
          {category.emoji} {category.label}
        </p>

        <p className="text-sm font-black text-azur-700">{percent}%</p>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-azur-400"
          style={{
            width: `${percent}%`,
          }}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {metaItems.map((item) => (
          <span
            key={item}
            className="rounded-full border border-slate-900 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

export function InfoCard({
  title,
  value,
  description,
}: {
  title: string
  value: string
  description: string
}) {
  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-5">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {title}
      </p>

      <p className="mt-2 line-clamp-2 text-xl font-black text-slate-900">{value}</p>

      <p className="mt-2 text-sm leading-6 text-slate-700">{description}</p>
    </div>
  )
}

export function CompactStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-5">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>
    </div>
  )
}

export function XpDetailCard({
  label,
  value,
  icon,
}: {
  label: string
  value: number
  icon: string
}) {
  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-2xl">{icon}</p>

        <p className="text-xl font-black text-slate-900">+{value}</p>
      </div>

      <p className="mt-3 text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>
    </div>
  )
}

export function BadgeCard({ badge }: { badge: Badge }) {
  return (
    <div
      className={[
        'rounded-3xl border p-5 transition',
        badge.unlocked
          ? 'border-azur-400/20 bg-azur-400/10'
          : 'border-slate-900 bg-white opacity-50',
      ].join(' ')}
    >
      <div className="flex items-start gap-4">
        <p className="text-3xl">{badge.icon}</p>

        <div>
          <h3 className="font-black text-slate-900">{badge.title}</h3>

          <p className="mt-2 text-sm leading-6 text-slate-700">
            {badge.description}
          </p>

          <p
            className={[
              'mt-3 text-sm font-black',
              badge.unlocked ? 'text-azur-700' : 'text-slate-500',
            ].join(' ')}
          >
            {badge.unlocked ? 'Badge obtenu' : 'À débloquer'}
          </p>
        </div>
      </div>
    </div>
  )
}

export function EmptyText({ text }: { text: string }) {
  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-5 text-sm text-slate-600">
      {text}
    </div>
  )
}

export function MetricTab({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'rounded-full px-4 py-2 text-sm font-black transition',
        active
          ? 'bg-azur-400 text-white shadow-lg'
          : 'border border-slate-900 bg-white text-slate-700 hover:bg-azur-50',
      ].join(' ')}
    >
      {label}
    </button>
  )
}

export function WeekDeltaBadge({ deltaPercent }: { deltaPercent: number }) {
  if (deltaPercent === 0) {
    return (
      <span className="rounded-full border border-slate-900 bg-white px-3 py-1.5 text-xs font-black text-slate-600">
        → stable vs S-1
      </span>
    )
  }

  const isUp = deltaPercent > 0

  return (
    <span
      className={[
        'rounded-full px-3 py-1.5 text-xs font-black',
        isUp
          ? 'border border-emerald-400/25 bg-emerald-400/10 text-emerald-700'
          : 'border border-amber-400/25 bg-amber-400/10 text-amber-700',
      ].join(' ')}
    >
      {isUp ? '▲' : '▼'} {Math.abs(deltaPercent)}% vs S-1
    </span>
  )
}

export function RecordSectionCard({ section }: { section: RecordSection }) {
  return (
    <div>
      <p className="mb-3 text-sm font-black text-slate-900">
        {section.icon} {section.title}
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {section.records.map((record) => (
          <RecordCard key={record.id} record={record} />
        ))}
      </div>
    </div>
  )
}

export function RecordCard({ record }: { record: PersonalRecord }) {
  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-black uppercase tracking-[0.14em] text-slate-500">
            {record.label}
          </p>

          <p className="mt-1.5 text-2xl font-black text-azur-700">
            {record.value}
          </p>
        </div>

        <span className="text-2xl">{record.icon}</span>
      </div>

      {record.detail && (
        <p className="mt-2 text-sm leading-5 text-slate-700">{record.detail}</p>
      )}

      {record.date && (
        <p className="mt-1 text-xs font-bold text-slate-500">
          {formatDate(record.date)}
        </p>
      )}
    </div>
  )
}

export function ComparisonBlock({
  title,
  data,
  showCalories,
  showVolume,
}: {
  title: string
  data: PeriodComparison
  showCalories: boolean
  showVolume: boolean
}) {
  const { current, previous } = data

  const metrics: { label: string; cur: number; prev: number; value: string }[] =
    [
      {
        label: 'Séances',
        cur: current.sessions,
        prev: previous.sessions,
        value: `${current.sessions}`,
      },
      {
        label: 'Temps',
        cur: current.minutes,
        prev: previous.minutes,
        value: formatDuration(current.minutes),
      },
    ]

  if (showCalories) {
    metrics.push({
      label: 'Calories',
      cur: current.calories,
      prev: previous.calories,
      value: `${formatNumber(current.calories)} kcal`,
    })
  }

  if (showVolume) {
    metrics.push({
      label: 'Volume muscu',
      cur: current.volume,
      prev: previous.volume,
      value:
        current.volume > 0 ? `${formatNumber(current.volume)} kg` : '—',
    })
  }

  return (
    <div className="rounded-3xl border border-slate-900 bg-white p-5">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {title}
      </p>
      <p className="mt-1 text-xs text-slate-500">par rapport {data.label === 'semaine' ? 'à la semaine précédente' : 'au mois précédent'}</p>

      <div className="mt-4 space-y-2.5">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex items-center justify-between gap-3"
          >
            <span className="text-sm font-bold text-slate-700">
              {metric.label}
            </span>
            <span className="flex items-center gap-2">
              <span className="text-sm font-black text-slate-900">
                {metric.value}
              </span>
              {/* Sans base de comparaison, « +100 % » ne voudrait rien dire. */}
              {metric.prev > 0 && <DeltaBadge percent={deltaPercent(metric.cur, metric.prev)} />}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DeltaBadge({ percent }: { percent: number }) {
  if (percent === 0) {
    return <span className="text-xs font-black text-slate-500">→</span>
  }

  const isUp = percent > 0

  return (
    <span
      className={[
        'rounded-full px-2 py-0.5 text-xs font-black',
        isUp ? 'bg-emerald-400/10 text-emerald-700' : 'bg-amber-400/10 text-amber-700',
      ].join(' ')}
    >
      {isUp ? '▲' : '▼'} {Math.abs(percent)}%
    </span>
  )
}

export function MuscleBalancePanel({ balance }: { balance: MuscleBalance }) {
  const maxSets = Math.max(...balance.zones.map((zone) => zone.sets), 1)

  return (
    <div>
      <div className="space-y-3">
        {balance.zones.map((zone) => {
          const percent = Math.round((zone.sets / maxSets) * 100)

          return (
            <div key={zone.zone}>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="text-sm font-black text-slate-900">
                  {zone.zone}
                </span>
                <span className="text-xs font-bold text-slate-600">
                  {zone.sets} série{zone.sets > 1 ? 's' : ''} ·{' '}
                  {zone.sessions} séance{zone.sessions > 1 ? 's' : ''}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-azur-400"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {balance.neglected.length > 0 ? (
        <div className="mt-5 rounded-3xl border border-amber-400/15 bg-amber-400/5 p-4">
          <p className="text-sm font-black text-amber-700">Zones à ne pas oublier</p>
          <p className="mt-1.5 text-sm leading-6 text-slate-700">
            Pas encore travaillées : {balance.neglected.join(', ')}. Pense à les
            intégrer pour un développement équilibré.
          </p>
        </div>
      ) : (
        <p className="mt-5 text-sm leading-6 text-slate-600">
          Toutes les grandes zones musculaires sont travaillées. Bel équilibre 💪
        </p>
      )}
    </div>
  )
}

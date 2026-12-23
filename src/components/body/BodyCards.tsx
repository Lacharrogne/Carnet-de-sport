export function MiniStatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="pop-mini">
      <p className="pop-mini-label">{label}</p>
      <p className="pop-mini-value">{value}</p>
    </div>
  )
}

export function HeroMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="pop-mini">
      <p className="pop-mini-label">{label}</p>
      <p className="pop-mini-value">{value}</p>
    </div>
  )
}

export type EnergyCardProps = {
  label: string
  value: string
  description: string
  icon: string
  accent?: boolean
}

export function EnergyCard({
  label,
  value,
  description,
  icon,
  accent = false,
}: EnergyCardProps) {
  return (
    <div
      className={[
        'rounded-2xl border p-4',
        accent
          ? 'border-azur-200 bg-azur-50'
          : 'border-slate-200 bg-slate-50',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-600">
          {label}
        </p>
        <span className="text-xl">{icon}</span>
      </div>

      <p
        className={[
          'mt-2 text-2xl font-black',
          accent ? 'text-azur-700' : 'text-slate-900',
        ].join(' ')}
      >
        {value}
      </p>

      <p className="mt-2 text-sm leading-5 text-slate-600">{description}</p>
    </div>
  )
}

export type InfoCardProps = {
  title: string
  value: string
  description: string
}

export function InfoCard({ title, value, description }: InfoCardProps) {
  return (
    <div className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <p className="text-sm text-slate-600">{title}</p>
      <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        {description}
      </p>
    </div>
  )
}

export type BodyPartProps = {
  className: string
  active: boolean
}

export function BodyPart({ className, active }: BodyPartProps) {
  return (
    <div
      className={`${className} border transition ${
        active
          ? 'border-azur-300/50 bg-azur-400/25 shadow-lg'
          : 'border-slate-900 bg-azur-50'
      }`}
    />
  )
}

export type FloatingStatProps = {
  position: string
  label: string
  value: string
  color: 'azur' | 'sky' | 'violet'
}

export function FloatingStat({ position, label, value, color }: FloatingStatProps) {
  const colorClasses = {
    azur: 'border-azur-400/20 text-azur-700',
    sky: 'border-azur-400/20 text-azur-700',
    violet: 'border-violet-400/20 text-violet-700',
  }

  return (
    <div
      className={`absolute ${position} rounded-2xl border bg-white px-4 py-3 shadow-2xl ${colorClasses[color]}`}
    >
      <p className="text-xs text-slate-600">{label}</p>
      <p className="font-black">{value}</p>
    </div>
  )
}

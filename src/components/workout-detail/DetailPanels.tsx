import type { ReactNode } from 'react'

export function TextPanel({
  title,
  children,
  emptyText,
  variant = 'default',
}: {
  title: string
  children?: ReactNode
  emptyText: string
  variant?: 'default' | 'azur'
}) {
  const className =
    variant === 'azur'
      ? 'border-azur-400/15 bg-azur-400/5'
      : 'border-slate-900 bg-white'

  const hasContent =
    typeof children === 'string'
      ? children.trim().length > 0
      : Boolean(children)

  return (
    <section className={`rounded-2xl border p-5 ${className}`}>
      <p
        className={`text-xs font-black uppercase tracking-[0.2em] ${
          variant === 'azur' ? 'text-azur-700' : 'text-slate-500'
        }`}
      >
        {title}
      </p>

      <p className="mt-4 text-sm leading-7 text-slate-800">
        {hasContent ? children : emptyText}
      </p>
    </section>
  )
}

export function EmptyPanel({
  icon,
  title,
  text,
}: {
  icon: string
  title: string
  text: string
}) {
  return (
    <section className="bg-white text-center rounded-3xl shadow-sm p-5 md:p-6">
      <p className="text-5xl">{icon}</p>

      <h2 className="mt-4 text-slate-900 text-2xl">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-7 text-slate-600">{text}</p>
    </section>
  )
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-slate-900 bg-azur-50 px-4 py-2 text-xs font-black text-slate-900 sm:text-sm">
      {children}
    </span>
  )
}

export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="pop-mini">
      <p className="pop-mini-label">{label}</p>
      <p className="pop-mini-value">{value}</p>
    </div>
  )
}

export function MiniStat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="p-3 rounded-2xl border border-slate-200 bg-slate-50">
      <p className="text-[0.65rem] font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words font-black text-azur-800">{value}</p>
    </div>
  )
}

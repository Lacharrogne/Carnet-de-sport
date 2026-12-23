import { type OtherDetailItem } from './workoutDetailHelpers'

export function OtherDetailsSection({ items }: { items: OtherDetailItem[] }) {
  return (
    <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">
        Autres détails
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50"
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              {item.label}
            </p>

            <p className="mt-2 whitespace-pre-line break-words font-black text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

import { NavLink } from 'react-router-dom'

const MODES = [
  { to: '/seance-live', label: 'Musculation' },
  { to: '/minuteur', label: 'HIIT et fractionné' },
]

/** Bascule entre les deux séances en direct, sur leurs écrans de départ. */
export function LiveModeTabs() {
  return (
    <nav aria-label="Type de séance en direct" className="mb-4 grid grid-cols-2 gap-2">
      {MODES.map((mode) => (
        <NavLink
          key={mode.to}
          to={mode.to}
          replace
          className={({ isActive }) =>
            `flex items-center justify-center rounded-full border-2 border-slate-900 px-3 py-2.5 text-center text-sm font-black transition ${
              isActive ? 'bg-azur-500 text-white' : 'bg-white text-slate-900 hover:bg-azur-50'
            }`
          }
        >
          {mode.label}
        </NavLink>
      ))}
    </nav>
  )
}

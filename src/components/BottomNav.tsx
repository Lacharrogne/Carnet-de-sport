import { Link, NavLink, useLocation } from 'react-router-dom'

import { PlusIcon } from './ui/NavDrawer'

const LEFT_TABS = [
  { to: '/', emoji: '🏠', label: 'Accueil' },
  { to: '/workouts', emoji: '📘', label: 'Séances' },
]

const RIGHT_TABS = [
  { to: '/planning', emoji: '📅', label: 'Planning' },
  { to: '/progress', emoji: '📊', label: 'Progrès' },
]

// Pendant une séance, le bas de l'écran sert au chrono et aux boutons.
const HIDDEN_ON = ['/seance-live', '/minuteur']

function Tab({ to, emoji, label }: { to: string; emoji: string; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) => `pop-tab ${isActive ? 'is-active' : ''}`}
    >
      <span className="pop-tab-icon">{emoji}</span>
      <span>{label}</span>
    </NavLink>
  )
}

/** Barre du bas sur mobile, la même que dans les autres carnets. */
export default function BottomNav() {
  const { pathname } = useLocation()
  if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null

  return (
    <>
      <div className="h-[calc(env(safe-area-inset-bottom)+4.5rem)] lg:hidden" />
      <nav className="pop-tabbar lg:hidden" aria-label="Accès rapide">
        <div className="pop-tabbar-row">
          {LEFT_TABS.map((tab) => (
            <Tab key={tab.to} {...tab} />
          ))}
          <Link to="/workouts/new" className="pop-tab" aria-label="Ajouter une séance">
            <span className="pop-tab-add">
              <PlusIcon className="h-6 w-6" />
            </span>
            <span>Ajouter</span>
          </Link>
          {RIGHT_TABS.map((tab) => (
            <Tab key={tab.to} {...tab} />
          ))}
        </div>
      </nav>
    </>
  )
}

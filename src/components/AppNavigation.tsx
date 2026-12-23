import { useCallback, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'

import BrandLogo from './BrandLogo'
import { VITRINE_URL } from '../config/ecosystemLinks'
import NavDrawer, { MenuIcon, PlusIcon, SuiteIcon } from './ui/NavDrawer'
import PopDropdown, { Chevron } from './ui/PopDropdown'

type AppNavigationProps = {
  user: User | null
  isAuthLoading: boolean
  onSignOut: () => void | Promise<void>
}

type UserMetadata = {
  display_name?: string
  full_name?: string
  name?: string
  avatar_url?: string
  picture?: string
}

type MenuLink = { to: string; label: string; description: string; icon: string }

const toolsLinks: MenuLink[] = [
  {
    to: '/planning',
    label: 'Planning',
    description: 'Préparer tes prochaines séances',
    icon: '📅',
  },
  {
    to: '/templates',
    label: 'Modèles',
    description: 'Séances toutes prêtes à démarrer',
    icon: '📋',
  },
  {
    to: '/progress',
    label: 'Progression',
    description: 'Voir ton niveau, ton XP et tes badges',
    icon: '📊',
  },
]

const profileLinks: MenuLink[] = [
  {
    to: '/profile',
    label: 'Mon profil',
    description: 'Photo, pseudo et identité sportive',
    icon: '🙂',
  },
  {
    to: '/body',
    label: 'Profil physique',
    description: 'Corps, santé et informations sportives',
    icon: '🧍',
  },
  {
    to: '/challenges',
    label: 'Défis',
    description: 'Objectifs, badges et motivation',
    icon: '🎯',
  },
]

export default function AppNavigation({
  user,
  isAuthLoading,
  onSignOut,
}: AppNavigationProps) {
  const location = useLocation()

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setIsMobileMenuOpen(false), [])

  const isToolsActive =
    location.pathname === '/tools' ||
    location.pathname === '/planning' ||
    location.pathname === '/templates' ||
    location.pathname === '/progress'

  const displayName = getUserDisplayName(user)
  const avatar = (
    <Avatar avatarUrl={getUserAvatarUrl(user)} displayName={displayName} />
  )

  const brand = (
    <Link to="/" onClick={closeMenu} className="pop-brand">
      <BrandLogo className="pop-brand-logo" fallbackClassName="text-2xl" alt="" />
      <span className="min-w-0">
        <span className="pop-brand-name block">Carnet de sport</span>
        <span className="pop-brand-tagline hidden sm:block">
          Séances, records et progrès
        </span>
      </span>
    </Link>
  )

  const signOutButton = (
    <button
      type="button"
      onClick={() => {
        closeMenu()
        void onSignOut()
      }}
      className="pop-menu-item is-danger"
    >
      <span className="pop-menu-icon">🚪</span>
      Déconnexion
    </button>
  )

  const subscriptionLink = (
    <a href={`${VITRINE_URL}/#hub`} onClick={closeMenu} className="pop-menu-item">
      <span className="pop-menu-icon">💎</span>
      <span className="min-w-0">
        <span className="block">Mon abonnement</span>
        <span className="pop-menu-hint">T’abonner ou gérer sur Les Carnets</span>
      </span>
    </a>
  )

  return (
    <header className="pop-header">
      <div className="pop-header-row">
        {brand}

        <nav className="pop-nav hidden lg:flex" aria-label="Navigation principale">
          <NavLink to="/" end className={navItemClass}>
            Accueil
          </NavLink>
          <NavLink to="/workouts" className={navItemClass}>
            Séances
          </NavLink>

          <PopDropdown
            trigger={(isOpen) => (
              <Link
                to="/tools"
                aria-expanded={isOpen}
                className={`pop-nav-item ${isToolsActive ? 'is-active' : ''} ${isOpen ? 'is-open' : ''}`}
              >
                Outils
                <Chevron />
              </Link>
            )}
          >
            <p className="pop-menu-label">Planning, progression et suivi</p>
            <Link to="/tools" className="pop-menu-overview mb-1">
              Vue d’ensemble
              <span aria-hidden="true">→</span>
            </Link>
            <div className="grid grid-cols-1 gap-1">
              {toolsLinks.map((link) => (
                <MenuRow key={link.to} link={link} />
              ))}
            </div>
          </PopDropdown>
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/workouts/new" className="pop-btn pop-btn-primary hidden lg:inline-flex">
            <PlusIcon />
            Ajouter
          </Link>

          <a
            href={VITRINE_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Découvrir toute la suite Les Carnets"
            aria-label="Les Carnets"
            className="pop-icon-button hidden lg:inline-flex xl:px-4"
          >
            <SuiteIcon />
            <span className="hidden xl:inline">Les Carnets</span>
          </a>

          {isAuthLoading ? null : user ? (
            <div className="hidden lg:block">
              <PopDropdown
                align="right"
                trigger={(isOpen) => (
                  <button
                    type="button"
                    aria-label="Mon compte"
                    aria-expanded={isOpen}
                    className={`pop-icon-button pl-1.5 pr-3 ${isOpen ? 'is-open' : ''}`}
                  >
                    {avatar}
                    <Chevron />
                  </button>
                )}
              >
                <div className="pop-menu-account">
                  {avatar}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">{displayName}</p>
                    <p className="pop-menu-hint">{user.email}</p>
                  </div>
                </div>
                <div className="mt-1 grid grid-cols-1 gap-1">
                  {profileLinks.map((link) => (
                    <MenuRow key={link.to} link={link} />
                  ))}
                  {subscriptionLink}
                  {signOutButton}
                </div>
              </PopDropdown>
            </div>
          ) : (
            <Link to="/auth" className="pop-btn pop-btn-secondary hidden lg:inline-flex">
              Se connecter
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="pop-icon-button lg:hidden"
            aria-label="Ouvrir le menu"
            aria-expanded={isMobileMenuOpen}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {isMobileMenuOpen ? (
        <NavDrawer onClose={closeMenu} brand={brand}>
          <nav className="mt-4 grid grid-cols-1 gap-1" aria-label="Menu">
            <NavLink to="/" end onClick={closeMenu} className={menuItemClass}>
              <span className="pop-menu-icon">🏠</span>
              Accueil
            </NavLink>
            <NavLink to="/workouts" end onClick={closeMenu} className={menuItemClass}>
              <span className="pop-menu-icon">📘</span>
              Séances
            </NavLink>

            <p className="pop-menu-label mt-3">Outils</p>
            {toolsLinks.map((link) => (
              <MenuRow key={link.to} link={link} onClick={closeMenu} />
            ))}

            <p className="pop-menu-label mt-3">Mon espace</p>
            {profileLinks.map((link) => (
              <MenuRow key={link.to} link={link} onClick={closeMenu} />
            ))}
            {user ? (
              <>
                {subscriptionLink}
                {signOutButton}
              </>
            ) : (
              <Link to="/auth" onClick={closeMenu} className="pop-menu-item">
                <span className="pop-menu-icon">🔐</span>
                Se connecter
              </Link>
            )}
          </nav>

          <a
            href={VITRINE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="pop-btn pop-btn-secondary mt-4 shrink-0"
          >
            <SuiteIcon />
            Les Carnets
          </a>
        </NavDrawer>
      ) : null}
    </header>
  )
}

function navItemClass({ isActive }: { isActive: boolean }) {
  return `pop-nav-item ${isActive ? 'is-active' : ''}`
}

function menuItemClass({ isActive }: { isActive: boolean }) {
  return `pop-menu-item ${isActive ? 'is-active' : ''}`
}

/** Une ligne de menu : pastille, nom et courte explication. */
function MenuRow({ link, onClick }: { link: MenuLink; onClick?: () => void }) {
  return (
    <NavLink to={link.to} onClick={onClick} className={menuItemClass}>
      <span className="pop-menu-icon">{link.icon}</span>
      <span className="min-w-0">
        <span className="block truncate">{link.label}</span>
        <span className="pop-menu-hint">{link.description}</span>
      </span>
    </NavLink>
  )
}

function Avatar({ avatarUrl, displayName }: { avatarUrl: string; displayName: string }) {
  const [hasError, setHasError] = useState(false)

  return (
    <span className="pop-avatar">
      {avatarUrl && !hasError ? (
        <img src={avatarUrl} alt="" onError={() => setHasError(true)} />
      ) : (
        getInitials(displayName)
      )}
    </span>
  )
}

function getUserMetadata(user: User | null): UserMetadata {
  return (user?.user_metadata ?? {}) as UserMetadata
}

function getUserDisplayName(user: User | null) {
  const metadata = getUserMetadata(user)

  return (
    metadata.display_name ||
    metadata.full_name ||
    metadata.name ||
    user?.email?.split('@')[0] ||
    'Sportif'
  )
}

function getUserAvatarUrl(user: User | null) {
  const metadata = getUserMetadata(user)

  return metadata.avatar_url || metadata.picture || ''
}

function getInitials(name: string) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return initials || 'S'
}
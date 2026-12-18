import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'

import BrandLogo from './BrandLogo'
import { VITRINE_URL } from '../config/ecosystemLinks'
import { useEscapeKey } from '../lib/useEscapeKey'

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

type MobileSection = 'tools' | 'profile' | null

const toolsLinks = [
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

const profileLinks = [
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
  const [openMobileSection, setOpenMobileSection] =
    useState<MobileSection>(null)
  const [openDesktopMenu, setOpenDesktopMenu] = useState<MobileSection>(null)

  const isToolsActive =
    location.pathname === '/tools' ||
    location.pathname === '/planning' ||
    location.pathname === '/templates' ||
    location.pathname === '/progress'

  const isProfileActive =
    location.pathname === '/profile' ||
    location.pathname === '/body' ||
    location.pathname === '/challenges'

  const closeAllMenus = () => {
    setIsMobileMenuOpen(false)
    setOpenMobileSection(null)
    setOpenDesktopMenu(null)
  }

  const toggleMobileMenu = () => {
    if (isMobileMenuOpen) {
      setOpenMobileSection(null)
    }

    setIsMobileMenuOpen((currentValue) => !currentValue)
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b-2 border-slate-900 bg-cream pt-[env(safe-area-inset-top)] text-slate-900">
        <nav className="mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={closeAllMenus}
            className="group flex min-w-0 items-center gap-3"
          >
            <BrandLogo
              className="h-12 w-12 shrink-0 drop-shadow-md transition group-hover:-rotate-2 group-hover:scale-105"
              fallbackClassName="text-2xl"
              alt=""
            />

            <div className="min-w-0">
              <p className="truncate font-display text-lg font-black leading-tight text-slate-900">
                Carnet de sport
              </p>

              <p className="hidden truncate text-xs font-bold uppercase tracking-[0.2em] text-azur-700 sm:block">
                Suivi sportif & motivation
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-1 rounded-full border border-slate-900 bg-white p-1.5 shadow-xl lg:flex">
            <DesktopNavLink
              to="/"
              label="Accueil"
              end
              onClick={closeAllMenus}
            />

            <DesktopNavLink
              to="/workouts"
              label="Séances"
              onClick={closeAllMenus}
            />

            <DesktopDropdown
              label="Outils"
              title="Outils du carnet"
              subtitle="Planning, progression et suivi"
              links={toolsLinks}
              hubTo="/tools"
              isActive={isToolsActive}
              isOpen={openDesktopMenu === 'tools'}
              onOpen={() => setOpenDesktopMenu('tools')}
              onClose={() => setOpenDesktopMenu(null)}
              onItemClick={closeAllMenus}
            />
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href={VITRINE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-900 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 transition hover:bg-azur-50 hover:text-slate-900"
              title="Découvrir toute la suite Les Carnets"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor">
                <rect x="1" y="1" width="6" height="6" rx="1.5" />
                <rect x="9" y="1" width="6" height="6" rx="1.5" />
                <rect x="1" y="9" width="6" height="6" rx="1.5" />
                <rect x="9" y="9" width="6" height="6" rx="1.5" />
              </svg>
              Les Carnets
            </a>

            <Link
              to="/workouts/new"
              onClick={closeAllMenus}
              className="group inline-flex items-center gap-3 rounded-full border border-azur-400/20 bg-azur-400 px-5 py-3 text-sm font-black text-white shadow-xl transition duration-200 hover:-translate-y-0.5 hover:bg-azur-400 hover:"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg text-azur-700 transition duration-200 group-hover:rotate-90">
                +
              </span>
              Ajouter une séance
            </Link>

            <DesktopProfileDropdown
              user={user}
              isAuthLoading={isAuthLoading}
              isActive={isProfileActive}
              isOpen={openDesktopMenu === 'profile'}
              onOpen={() => setOpenDesktopMenu('profile')}
              onClose={() => setOpenDesktopMenu(null)}
              onItemClick={closeAllMenus}
              onSignOut={onSignOut}
            />
          </div>

          <button
            type="button"
            onClick={toggleMobileMenu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-900 bg-slate-50 text-xl transition hover:bg-azur-50 lg:hidden"
            aria-label={isMobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {isMobileMenuOpen ? '✕' : '☰'}
          </button>
        </nav>
      </header>

      {isMobileMenuOpen ? (
        <MobileMenu
          user={user}
          isAuthLoading={isAuthLoading}
          openSection={openMobileSection}
          onOpenSection={setOpenMobileSection}
          onClose={closeAllMenus}
          onSignOut={onSignOut}
        />
      ) : null}
    </>
  )
}

function DesktopNavLink({
  to,
  label,
  end,
  onClick,
}: {
  to: string
  label: string
  end?: boolean
  onClick: () => void
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        [
          'rounded-full px-5 py-3 text-sm font-black transition',
          isActive
            ? 'bg-azur-400 text-white shadow-lg'
            : 'text-slate-700 hover:bg-azur-50 hover:text-slate-900',
        ].join(' ')
      }
    >
      {label}
    </NavLink>
  )
}

function DesktopDropdown({
  label,
  title,
  subtitle,
  links,
  isActive,
  isOpen,
  onOpen,
  onClose,
  onItemClick,
  hubTo,
}: {
  label: string
  title: string
  subtitle: string
  links: typeof toolsLinks
  isActive: boolean
  isOpen: boolean
  onOpen: () => void
  onClose: () => void
  onItemClick: () => void
  hubTo?: string
}) {
  const triggerClass = [
    'inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-black transition',
    isActive || isOpen
      ? 'bg-azur-400 text-white shadow-lg'
      : 'text-slate-700 hover:bg-azur-50 hover:text-slate-900',
  ].join(' ')

  const chevron = (
    <span className={['text-xs transition', isOpen ? 'rotate-180' : ''].join(' ')}>
      ⌄
    </span>
  )

  return (
    <div
      className="relative"
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
    >
      {hubTo ? (
        <Link to={hubTo} onClick={onItemClick} className={triggerClass}>
          {label}
          {chevron}
        </Link>
      ) : (
        <button type="button" className={triggerClass}>
          {label}
          {chevron}
        </button>
      )}

      <div className="absolute left-0 top-full h-4 w-full" />

      <div
        className={[
          'absolute left-1/2 top-[calc(100%+0.75rem)] z-50 w-[420px] -translate-x-1/2 rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl transition duration-150',
          isOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-2 opacity-0',
        ].join(' ')}
      >
        <p className="text-xs font-black uppercase tracking-[0.22em] text-azur-700">
          {title}
        </p>

        <p className="mt-1 text-sm font-bold text-slate-600">
          {subtitle}
        </p>

        {hubTo ? (
          <Link
            to={hubTo}
            onClick={onItemClick}
            className="mt-4 flex items-center justify-between rounded-2xl bg-azur-400/10 px-4 py-3 text-sm font-black text-azur-700 transition hover:bg-azur-400/20"
          >
            Vue d’ensemble
            <span aria-hidden="true">→</span>
          </Link>
        ) : null}

        <div className="mt-3 grid grid-cols-1 gap-3">
          {links.map((link) => (
            <DropdownItem
              key={link.to}
              to={link.to}
              icon={link.icon}
              label={link.label}
              description={link.description}
              onClick={onItemClick}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function DesktopProfileDropdown({
  user,
  isAuthLoading,
  isActive,
  isOpen,
  onOpen,
  onClose,
  onItemClick,
  onSignOut,
}: {
  user: User | null
  isAuthLoading: boolean
  isActive: boolean
  isOpen: boolean
  onOpen: () => void
  onClose: () => void
  onItemClick: () => void
  onSignOut: () => void | Promise<void>
}) {
  if (isAuthLoading) {
    return (
      <div className="rounded-full border border-slate-900 bg-slate-50 px-5 py-3 text-sm font-black text-slate-600">
        Connexion...
      </div>
    )
  }

  if (!user) {
    return (
      <Link
        to="/auth"
        onClick={onItemClick}
        className="inline-flex items-center justify-center rounded-full border border-slate-900 bg-slate-50 px-5 py-3 text-sm font-black text-slate-900 transition hover:bg-azur-50"
      >
        Se connecter
      </Link>
    )
  }

  const displayName = getUserDisplayName(user)
  const avatarUrl = getUserAvatarUrl(user)

  const handleSignOut = async () => {
    await onSignOut()
    onItemClick()
  }

  return (
    <div
      className="relative"
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
    >
      <button
        type="button"
        className={[
          'inline-flex max-w-[270px] items-center gap-3 rounded-full border px-4 py-2.5 transition',
          isActive || isOpen
            ? 'border-azur-400/30 bg-azur-400/15'
            : 'border-slate-900 bg-slate-50 hover:bg-azur-50',
        ].join(' ')}
      >
        <Avatar avatarUrl={avatarUrl} displayName={displayName} />

        <span className="min-w-0 truncate text-sm font-black text-slate-900">
          {displayName}
        </span>

        <span
          className={[
            'text-xs text-slate-600 transition',
            isOpen ? 'rotate-180' : '',
          ].join(' ')}
        >
          ⌄
        </span>
      </button>

      <div className="absolute left-0 top-full h-4 w-full" />

      <div
        className={[
          'absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[430px] rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl transition duration-150',
          isOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-2 opacity-0',
        ].join(' ')}
      >
        <div className="rounded-[1.5rem] border border-azur-400/20 bg-azur-400/10 p-4">
          <div className="flex items-center gap-4">
            <Avatar avatarUrl={avatarUrl} displayName={displayName} large />

            <div className="min-w-0">
              <p className="truncate text-lg font-black text-slate-900">
                {displayName}
              </p>

              <p className="truncate text-sm font-bold text-slate-600">
                {user.email}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3">
          {profileLinks.map((link) => (
            <DropdownItem
              key={link.to}
              to={link.to}
              icon={link.icon}
              label={link.label}
              description={link.description}
              onClick={onItemClick}
            />
          ))}

          <button
            type="button"
            onClick={() => {
              void handleSignOut()
            }}
            className="rounded-[1.5rem] border border-red-400/20 bg-red-400/10 p-4 text-left transition hover:bg-red-400/20"
          >
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-400/15 text-2xl">
                🚪
              </span>

              <div>
                <p className="font-black text-red-700">Déconnexion</p>

                <p className="mt-1 text-sm font-bold text-red-800/70">
                  Quitter ton compte
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

function DropdownItem({
  to,
  icon,
  label,
  description,
  onClick,
}: {
  to: string
  icon: string
  label: string
  description: string
  onClick: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="rounded-[1.5rem] border border-transparent p-4 transition hover:border-slate-900 hover:bg-azur-50"
    >
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-2xl">
          {icon}
        </span>

        <div>
          <p className="font-black text-slate-900">{label}</p>

          <p className="mt-1 text-sm font-bold text-slate-600">
            {description}
          </p>
        </div>
      </div>
    </Link>
  )
}

function MobileMenu({
  user,
  isAuthLoading,
  openSection,
  onOpenSection,
  onClose,
  onSignOut,
}: {
  user: User | null
  isAuthLoading: boolean
  openSection: MobileSection
  onOpenSection: (section: MobileSection) => void
  onClose: () => void
  onSignOut: () => void | Promise<void>
}) {
  const displayName = getUserDisplayName(user)
  const avatarUrl = getUserAvatarUrl(user)

  const toggleSection = (section: MobileSection) => {
    onOpenSection(openSection === section ? null : section)
  }

  const handleSignOut = async () => {
    await onSignOut()
    onClose()
  }

  useEscapeKey(onClose)

  return (
    <div className="fixed inset-0 z-[80] lg:hidden">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />

      <aside className="absolute right-0 top-0 h-screen w-full max-w-[430px] overflow-y-auto border-l border-slate-900 bg-cream px-5 pb-5 text-slate-900 shadow-2xl">
        {/* Bande épinglée : le contenu défilé passe sous un aplat crème au
            lieu d'être coupé net en haut du panneau. */}
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-10 -mx-5 h-5 bg-cream"
        />
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={onClose}
            className="flex min-w-0 items-center gap-3"
          >
            <BrandLogo className="h-14 w-14 shrink-0" alt="" />

            <div className="min-w-0">
              <p className="truncate text-xl font-black text-slate-900">
                Carnet de sport
              </p>

              <p className="truncate text-xs font-black uppercase tracking-[0.2em] text-azur-700">
                Suivi sportif
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-900 bg-slate-50 text-2xl text-slate-800"
            aria-label="Fermer le menu"
          >
            ×
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3">
          <MobileBigLink
            to="/"
            icon="🏠"
            label="Accueil"
            onClick={onClose}
            end
          />

          <MobileBigLink
            to="/workouts/new"
            icon="+"
            label="Ajouter une séance"
            onClick={onClose}
            variant="primary"
          />

          <MobileBigLink
            to="/workouts"
            icon="📘"
            label="Séances"
            onClick={onClose}
          />

          <MobileAccordion
            icon="🧰"
            label="Outils"
            isOpen={openSection === 'tools'}
            onToggle={() => toggleSection('tools')}
          >
            <Link
              to="/tools"
              onClick={onClose}
              className="flex items-center justify-between rounded-2xl bg-azur-400/10 px-4 py-3 text-sm font-black text-azur-700 transition hover:bg-azur-400/20"
            >
              Vue d’ensemble
              <span aria-hidden="true">→</span>
            </Link>

            {toolsLinks.map((link) => (
              <MobileSubLink
                key={link.to}
                to={link.to}
                icon={link.icon}
                label={link.label}
                description={link.description}
                onClick={onClose}
              />
            ))}
          </MobileAccordion>

          {isAuthLoading ? (
            <div className="rounded-[1.75rem] border border-slate-900 bg-white p-5 text-sm font-black text-slate-600">
              Connexion...
            </div>
          ) : !user ? (
            <MobileBigLink
              to="/auth"
              icon="🔐"
              label="Se connecter"
              onClick={onClose}
            />
          ) : (
            <MobileAccordion
              icon={
                <Avatar
                  avatarUrl={avatarUrl}
                  displayName={displayName}
                  large
                />
              }
              label={displayName}
              isOpen={openSection === 'profile'}
              onToggle={() => toggleSection('profile')}
            >
              <div className="mb-3 rounded-[1.5rem] border border-azur-400/20 bg-azur-400/10 p-4">
                <div className="flex items-center gap-4">
                  <Avatar
                    avatarUrl={avatarUrl}
                    displayName={displayName}
                    large
                  />

                  <div className="min-w-0">
                    <p className="truncate font-black text-slate-900">
                      {displayName}
                    </p>

                    <p className="truncate text-sm font-bold text-slate-600">
                      {user.email}
                    </p>
                  </div>
                </div>
              </div>

              {profileLinks.map((link) => (
                <MobileSubLink
                  key={link.to}
                  to={link.to}
                  icon={link.icon}
                  label={link.label}
                  description={link.description}
                  onClick={onClose}
                />
              ))}

              <button
                type="button"
                onClick={() => {
                  void handleSignOut()
                }}
                className="mt-2 w-full rounded-[1.5rem] border border-red-400/20 bg-red-400/10 p-4 text-left transition hover:bg-red-400/20"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-400/15 text-xl">
                    🚪
                  </span>

                  <div>
                    <p className="font-black text-red-700">Déconnexion</p>
                    <p className="mt-1 text-sm font-bold text-red-800/70">
                      Quitter ton compte
                    </p>
                  </div>
                </div>
              </button>
            </MobileAccordion>
          )}
        </div>
      </aside>
    </div>
  )
}

function MobileBigLink({
  to,
  icon,
  label,
  onClick,
  end,
  variant = 'default',
}: {
  to: string
  icon: string
  label: string
  onClick: () => void
  end?: boolean
  variant?: 'default' | 'primary'
}) {
  if (variant === 'primary') {
    return (
      <Link
        to={to}
        onClick={onClick}
        className="flex items-center justify-between gap-4 rounded-[1.75rem] bg-azur-400 p-5 text-white shadow-xl transition hover:bg-azur-400"
      >
        <span className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-black text-azur-700">
            {icon}
          </span>

          <span className="text-lg font-black">{label}</span>
        </span>

        <span className="text-xl">→</span>
      </Link>
    )
  }

  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        [
          'flex items-center justify-between gap-4 rounded-[1.75rem] border p-5 transition',
          isActive
            ? 'border-azur-400/30 bg-azur-400/15 text-azur-700'
            : 'border-slate-900 bg-white text-slate-900 hover:bg-azur-50',
        ].join(' ')
      }
    >
      <span className="flex items-center gap-4">
        <span className="text-2xl">{icon}</span>
        <span className="text-lg font-black">{label}</span>
      </span>

      <span className="text-xl text-slate-600">→</span>
    </NavLink>
  )
}

function MobileAccordion({
  icon,
  label,
  isOpen,
  onToggle,
  children,
}: {
  icon: string | React.ReactNode
  label: string
  isOpen: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-[1.75rem] border border-slate-900 bg-white p-4">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 rounded-[1.25rem] px-1 py-1 text-left"
      >
        <span className="flex min-w-0 items-center gap-4">
          {typeof icon === 'string' ? (
            <span className="text-2xl">{icon}</span>
          ) : (
            icon
          )}

          <span className="min-w-0 truncate text-lg font-black text-slate-900">
            {label}
          </span>
        </span>

        <span
          className={[
            'text-sm text-slate-600 transition',
            isOpen ? 'rotate-180' : '',
          ].join(' ')}
        >
          ⌄
        </span>
      </button>

      {isOpen ? (
        <div className="mt-4 grid grid-cols-1 gap-3">
          {children}
        </div>
      ) : null}
    </div>
  )
}

function MobileSubLink({
  to,
  icon,
  label,
  description,
  onClick,
}: {
  to: string
  icon: string
  label: string
  description: string
  onClick: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="rounded-[1.5rem] border border-slate-900 bg-white p-4 transition hover:bg-azur-50"
    >
      <div className="flex items-center gap-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-xl">
          {icon}
        </span>

        <div>
          <p className="font-black text-slate-900">{label}</p>

          <p className="mt-1 text-sm leading-6 text-slate-600">
            {description}
          </p>
        </div>
      </div>
    </Link>
  )
}

function Avatar({
  avatarUrl,
  displayName,
  large = false,
}: {
  avatarUrl: string
  displayName: string
  large?: boolean
}) {
  const [hasError, setHasError] = useState(false)
  const sizeClass = large ? 'h-14 w-14 text-xl' : 'h-10 w-10 text-base'

  if (avatarUrl && !hasError) {
    return (
      <img
        src={avatarUrl}
        alt={displayName}
        onError={() => setHasError(true)}
        className={`${sizeClass} shrink-0 rounded-full border border-slate-900 object-cover`}
      />
    )
  }

  return (
    <span
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-azur-400/20 bg-azur-400/15 font-black text-azur-700`}
    >
      {getInitials(displayName)}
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
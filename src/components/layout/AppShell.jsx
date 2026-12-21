import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Compass, SlidersHorizontal, CircleHelp, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ThemeToggle from '../common/ThemeToggle'
import ProfileDialog from '../common/ProfileDialog'
import OnboardingGuide from '../common/OnboardingGuide'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/explore', label: 'Explore Habits', icon: Compass },
  { to: '/manage', label: 'Manage Habits', icon: SlidersHorizontal },
  { to: '/about', label: 'About', icon: CircleHelp },
]

export default function AppShell({ context }) {
  const { profile, saveProfile, theme, toggleTheme } = context
  const [menuOpen, setMenuOpen] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [focused, setFocused] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileButtonRef = useRef(null)
  const wasProfileOpen = useRef(false)
  const navigate = useNavigate()
  const expanded = menuOpen || hovered || pinned || focused

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setPinned(false)
        setFocused(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (wasProfileOpen.current && !profileOpen) profileButtonRef.current?.focus()
    wasProfileOpen.current = profileOpen
  }, [profileOpen])

  const handlePointerEnter = (event) => {
    if (event.pointerType === 'mouse') setHovered(true)
  }
  const handlePointerLeave = (event) => {
    if (event.pointerType === 'mouse') setHovered(false)
  }
  const closeNav = () => {
    setMenuOpen(false)
    setPinned(false)
  }
  const initials = profile.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <div className="app-shell min-h-screen bg-navy-950 text-slate-100">
      <aside
        className={`sidebar ${expanded ? 'sidebar-expanded' : ''} ${menuOpen ? 'sidebar-open' : ''}`}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocusCapture={(event) => {
          if (event.target.matches(':focus-visible')) setFocused(true)
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
        }}
        aria-label="Primary navigation"
      >
        <div className="flex h-full flex-col">
          <div className="sidebar-brand">
            <button
              className="brand-button"
              onClick={() => setPinned((value) => !value)}
              aria-label="Toggle navigation expansion"
              aria-expanded={expanded}
              aria-controls="primary-navigation"
            >
              <span className="brand-mark">A</span>
              <span className="sidebar-label brand-name">Amon</span>
            </button>
            <button className="sidebar-close icon-button" onClick={closeNav} aria-label="Close menu"><X size={18} /></button>
          </div>
          <nav className="sidebar-nav" id="primary-navigation">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} onClick={closeNav} title={!expanded ? label : undefined} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
                <span className="nav-icon"><Icon size={18} strokeWidth={1.8} /></span>
                <span className="sidebar-label nav-label">{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-footer">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button
              ref={profileButtonRef}
              type="button"
              className="sidebar-profile"
              onClick={() => {
                setMenuOpen(false)
                setProfileOpen(true)
              }}
              aria-label={`Edit local profile for ${profile.displayName}`}
              aria-haspopup="dialog"
              title={!expanded ? `Edit profile: ${profile.displayName}` : undefined}
            >
              <span className="profile-avatar">{initials}</span>
              <span className="sidebar-label profile-copy">
                <span className="profile-name">{profile.displayName}</span>
                <span className="profile-caption">Local profile</span>
              </span>
            </button>
          </div>
        </div>
      </aside>
      {menuOpen && <button className="sidebar-backdrop" onClick={closeNav} aria-label="Close menu" />}
      {profileOpen && <ProfileDialog profile={profile} onSave={saveProfile} onClose={() => setProfileOpen(false)} />}
      {context.onboardingOpen && <OnboardingGuide onClose={context.closeOnboarding} />}

      <main className="main-content">
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}><Menu size={19} /></button>
          <button className="flex items-center gap-2" onClick={() => navigate('/')}>
            <span className="brand-mark !h-8 !w-8">A</span>
            <span className="text-sm font-semibold">Amon</span>
          </button>
          <span className="mobile-header-spacer" aria-hidden="true" />
        </header>
        <div className="page-wrap">
          {context.habitRecoveryAvailable && (
            <section className="storage-recovery-notice" role="alert">
              <div>
                <p className="storage-recovery-title">Saved habit data needs attention</p>
                <p className="storage-recovery-copy">A local recovery copy was preserved because this browser could not read the saved habit list. Download it before continuing; Amon is using an empty list instead of replacing it with sample habits.</p>
              </div>
              <div className="storage-recovery-actions">
                <button type="button" className="secondary-button" onClick={context.downloadHabitRecovery}>Download recovery copy</button>
                <button type="button" className="text-button" onClick={context.dismissHabitRecoveryNotice}>Dismiss</button>
              </div>
            </section>
          )}
          <Outlet context={context} />
        </div>
      </main>
    </div>
  )
}

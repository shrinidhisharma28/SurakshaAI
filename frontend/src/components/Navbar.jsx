import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Database,
  Globe,
  HeartPulse,
  House,
  MapPin,
  MessageCircle,
  Settings,
  ShieldCheck,
  Waves,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'

const navigationItems = [
  { label: 'Home', to: '/', icon: House, end: true },
  { label: 'AI Assistant', to: '/chat', icon: MessageCircle },
  { label: 'First Aid', to: '/first-aid', icon: HeartPulse },
  { label: 'Disaster Safety', to: '/disaster-safety', icon: Waves },
  { label: 'Find Help Nearby', to: '/nearby', icon: MapPin },
  { label: 'Preparedness', to: '/preparedness', icon: ClipboardCheck },
  { label: 'Knowledge Packs', to: '/knowledge-packs', icon: Database },
  { label: 'FAQ', to: '/faq', icon: CircleHelp },
  { label: 'Settings', to: '/settings', icon: Settings },
]

function Navbar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : false
  )

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation drawer"
          className="fixed inset-0 z-40 bg-text-primary/35 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        aria-label="Application sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-72 flex-col border-r border-app-border bg-app-surface shadow-raised transition-[width,transform] duration-200 ease-out lg:shadow-none ${collapsed ? 'lg:w-20' : 'lg:w-64'} ${mobileOpen ? 'flex translate-x-0' : 'hidden -translate-x-full lg:flex lg:translate-x-0'}`}
      >
        <div className={`flex h-20 shrink-0 items-center border-b border-app-border/80 ${collapsed ? 'justify-between gap-1 px-4 lg:justify-center lg:px-1' : 'justify-between px-4'}`}>
          <NavLink to="/" onClick={onCloseMobile} className={`flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring ${collapsed ? 'lg:justify-center lg:gap-0' : ''}`} aria-label="SurakshaAI home">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.9rem] bg-brand-primary text-white shadow-[0_3px_8px_rgba(6,95,70,0.18)] ${collapsed ? 'lg:h-9 lg:w-9' : ''}`} aria-hidden="true">
              <ShieldCheck size={22} strokeWidth={2.1} />
            </span>
            <span className={`flex min-w-0 flex-col leading-tight ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="truncate text-[0.95rem] font-bold tracking-tight text-text-primary">SurakshaAI</span>
              <span className="mt-1 truncate text-[0.68rem] font-medium tracking-wide text-text-secondary">EMERGENCY RESPONSE</span>
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-text-secondary transition duration-150 hover:border-app-border hover:bg-app-background hover:text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring lg:flex ${collapsed ? 'lg:h-8 lg:w-8' : ''}`}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-app-border text-text-secondary transition duration-150 hover:bg-app-background hover:text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-5">
          <p className={`mb-3 px-3 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-text-subtle ${collapsed ? 'lg:sr-only' : ''}`}>
            Navigation
          </p>
          <ul className="space-y-1.5">
            {navigationItems.map(({ label, to, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onCloseMobile}
                  aria-label={label}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) => `group relative flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${collapsed ? 'lg:justify-center lg:px-2' : ''} ${isActive ? 'border-brand-primary/10 bg-brand-primary-soft/70 font-semibold text-brand-primary' : 'border-transparent font-medium text-text-secondary hover:border-app-border/80 hover:bg-app-background hover:text-text-primary'}`}
                >
                  {({ isActive }) => (
                    <>
                      <span className={`absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-primary transition-opacity duration-150 ${isActive ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true" />
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${isActive ? 'bg-app-surface text-brand-primary shadow-sm' : 'text-text-secondary group-hover:bg-brand-primary-soft group-hover:text-brand-primary'}`} aria-hidden="true">
                        <Icon size={18} strokeWidth={1.9} />
                      </span>
                      <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-app-border/80 pt-4">
            <label className={`flex min-h-14 items-center rounded-xl border border-app-border bg-app-background/70 text-text-secondary transition-colors focus-within:border-brand-primary/40 focus-within:bg-app-surface ${collapsed ? 'justify-center px-2 lg:border-transparent lg:bg-transparent lg:focus-within:bg-transparent' : 'gap-3 px-3'}`}>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-app-surface text-brand-primary ${collapsed ? 'lg:bg-transparent' : ''}`} aria-hidden="true">
                <Globe size={17} />
              </span>
              <span className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
                <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-text-secondary">Language</span>
                <span className="relative mt-0.5 flex items-center">
                  <select defaultValue="en" aria-label="Language; English is currently the only available option" className="min-w-0 flex-1 appearance-none bg-transparent py-0.5 pr-6 text-sm font-semibold text-text-primary outline-none">
                    <option value="en">English</option>
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-0 text-text-secondary" aria-hidden="true" />
                </span>
              </span>
            </label>
          </div>
        </nav>

        <div className={`shrink-0 border-t border-app-border/80 bg-app-surface p-3 pb-4 ${collapsed ? 'lg:px-2' : ''}`}>
          <div
            role="status"
            aria-live="polite"
            aria-label={`Device network status: ${isOnline ? 'online' : 'offline'}`}
            title="Reflects the device network signal, not whether a service is reachable."
            className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 text-sm font-semibold ${isOnline ? 'border-brand-primary/10 bg-brand-primary-soft/60 text-brand-primary' : 'border-emergency/15 bg-emergency-soft text-emergency'} ${collapsed ? 'lg:justify-center lg:px-2' : ''}`}
          >
            <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-app-surface/80 ${isOnline ? 'text-brand-primary' : 'text-emergency'}`} aria-hidden="true">
              {isOnline ? <Wifi size={18} /> : <WifiOff size={18} />}
              <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-app-surface ${isOnline ? 'bg-brand-secondary' : 'bg-emergency'}`} />
            </span>
            <span className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="block">{isOnline ? 'Online' : 'Offline'}</span>
              <span className="mt-0.5 block truncate text-[0.68rem] font-medium text-text-secondary">Device network signal</span>
            </span>
          </div>
          <p className={`mt-2 px-3 text-[0.68rem] leading-4 text-text-subtle ${collapsed ? 'lg:hidden' : ''}`}>
            Network signal only; service reachability may differ.
          </p>
        </div>
      </aside>
    </>
  )
}

export default Navbar

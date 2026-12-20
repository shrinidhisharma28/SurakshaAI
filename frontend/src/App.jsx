import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Menu, ShieldCheck } from 'lucide-react'
import Navbar from './components/Navbar'
import Chat from './pages/Chat'
import FirstAid from './pages/FirstAid'
import DisasterSafety from './pages/DisasterSafety'
import Nearby from './pages/Nearby'
import Preparedness from './pages/Preparedness'
import KnowledgePacks from './pages/KnowledgePacks'
import SettingsPage from './pages/Settings'
import FAQ from './pages/FAQ'
import Home from './pages/Home'

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [location.pathname])

  useEffect(() => {
    const closeMobileDrawer = () => setMobileOpen(false)
    window.addEventListener('popstate', closeMobileDrawer)
    return () => window.removeEventListener('popstate', closeMobileDrawer)
  }, [])

  return (
    <>
      <Navbar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`min-h-screen transition-[padding] duration-200 ease-out ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <header className="sticky top-0 z-30 flex h-[4.5rem] items-center justify-between border-b border-app-border bg-app-surface px-4 sm:px-6 lg:hidden">
          <Link to="/" className="flex items-center gap-2.5 rounded-lg text-sm font-bold text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary" aria-hidden="true">
              <ShieldCheck size={21} />
            </span>
            SurakshaAI
          </Link>
          <button
            type="button"
            aria-label="Open navigation drawer"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-app-border bg-app-surface text-brand-primary transition hover:bg-brand-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </header>

        <div key={location.pathname} className="min-h-screen">
          <Outlet />
        </div>
      </div>
    </>
  )
}

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center px-5 py-12 sm:px-8">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary" aria-hidden="true">
        <ShieldCheck size={25} />
      </span>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Page not found</p>
      <h1 className="ui-text-page-title mt-2">This page isn’t available</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-text-secondary">
        The address may be incorrect or this section may have moved. Use the navigation to return to a SurakshaAI page.
      </p>
      <Link to="/" className="ui-button ui-button--primary mt-6">
        Go to Home
      </Link>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/first-aid" element={<FirstAid />} />
          <Route path="/first-aid/:categoryId" element={<FirstAid />} />
          <Route path="/disaster-safety" element={<DisasterSafety />} />
          <Route path="/disaster-safety/:categoryId" element={<DisasterSafety />} />
          <Route path="/faq" element={<FAQ key="faq" />} />
          <Route path="/nearby" element={<Nearby />} />
          <Route path="/preparedness" element={<Preparedness />} />
          <Route path="/knowledge-packs" element={<KnowledgePacks />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

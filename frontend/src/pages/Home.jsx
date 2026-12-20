import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  CircleAlert,
  ClipboardCheck,
  CloudOff,
  HeartPulse,
  MapPin,
  PackageOpen,
  Phone,
  Pill,
  Siren,
  Users,
  Waves,
  X,
} from 'lucide-react'
import SOSModal from '../components/SOSModal'

function FeatureCard({ icon: Icon, title, description, note, to, actionLabel, onAction }) {
  const action = to ? (
    <Link
      to={to}
      onClick={onAction}
      className="ui-button ui-button--secondary mt-5 min-h-11 w-full justify-between"
    >
      {actionLabel}
      <ArrowRight size={17} aria-hidden="true" />
    </Link>
  ) : (
    <button
      type="button"
      onClick={onAction}
      className="ui-button ui-button--secondary mt-5 min-h-11 w-full justify-between"
    >
      {actionLabel}
      <ArrowRight size={17} aria-hidden="true" />
    </button>
  )

  return (
    <article className="ui-card ui-card--interactive group flex h-full min-h-[18rem] flex-col rounded-panel border-app-border/90 bg-app-surface p-5 shadow-card sm:p-6">
      <div className="ui-icon mb-5 h-12 w-12 rounded-xl transition-transform duration-200 group-hover:scale-[1.03]" aria-hidden="true">
        <Icon size={22} />
      </div>
      <h2 className="ui-text-card-title leading-snug">{title}</h2>
      <p className="ui-text-description mt-2 flex-1">{description}</p>
      {note && (
        <p className="mt-3 flex items-start gap-2 rounded-control border border-app-border/80 bg-app-background px-3 py-2.5 text-xs leading-5 text-text-secondary">
          <CircleAlert size={15} className="mt-0.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>{note}</span>
        </p>
      )}
      {action}
    </article>
  )
}

function QuickAction({ icon: Icon, title, description, to, href }) {
  const content = (
    <>
      <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true">
        <Icon size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold tracking-tight text-text-primary">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-text-secondary">{description}</span>
      </span>
      <ArrowRight size={17} className="shrink-0 text-brand-primary transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
    </>
  )
  const className = 'group flex min-h-[5.25rem] items-center gap-4 rounded-panel border border-app-border bg-app-surface p-4 text-left shadow-card transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-brand-secondary/45 hover:shadow-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'

  if (href) {
    return <a href={href} className={className}>{content}</a>
  }

  return <Link to={to} className={className}>{content}</Link>
}

function PreparednessShortcut({ icon: Icon, title, description, actionLabel, to, onClick }) {
  return (
    <article className="ui-card ui-card--interactive flex h-full min-h-[12rem] flex-col p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-3">
        <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true">
          <Icon size={18} />
        </span>
        <h3 className="text-sm font-semibold tracking-tight text-text-primary">{title}</h3>
      </div>
      <p className="flex-1 text-sm leading-5 text-text-secondary">{description}</p>
      {to ? (
        <Link to={to} className="mt-4 inline-flex min-h-10 w-full items-center justify-between gap-2 border-t border-app-border pt-3 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-primary-hover">
          {actionLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="mt-4 inline-flex min-h-10 w-full items-center justify-between gap-2 border-t border-app-border pt-3 text-left text-sm font-semibold text-brand-primary transition-colors hover:text-brand-primary-hover"
        >
          {actionLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      )}
    </article>
  )
}

function Home() {
  const [showSOS, setShowSOS] = useState(false)
  const [dashboardNotice, setDashboardNotice] = useState('')

  function announceUnavailable(feature) {
    setDashboardNotice(`${feature} is not available in this build. No personal information is collected or saved.`)
  }

  const featureCards = [
    {
      icon: Activity,
      title: 'AI Emergency Assistant',
      description: 'Get interactive, step-by-step emergency guidance.',
      note: 'Search the local knowledge pack for sourced emergency excerpts. It does not generate personalized advice.',
      to: '/chat',
      actionLabel: 'Open assistant',
    },
    {
      icon: HeartPulse,
      title: 'First Aid',
      description: 'Get guidance for bleeding, burns, snake bites, fractures, CPR and other emergencies.',
      to: '/first-aid',
      actionLabel: 'Browse first aid',
    },
    {
      icon: Waves,
      title: 'Disaster Safety',
      description: 'Get safety instructions for floods, cyclones, earthquakes, landslides, fires and other disasters.',
      to: '/disaster-safety',
      actionLabel: 'Browse safety guides',
    },
    {
      icon: MapPin,
      title: 'Find Help Nearby',
      description: 'Find hospitals, ambulance services, police stations, fire stations and shelters.',
      note: 'Nearby location search is not configured. You can view the emergency numbers available in this build.',
      actionLabel: 'View emergency numbers',
      onAction: () => setShowSOS(true),
    },
  ]

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-7 max-w-3xl sm:mb-9">
          <p className="mb-2.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-brand-primary">Emergency response dashboard</p>
          <h1 className="ui-text-page-title">Help for the moments that matter</h1>
          <p className="ui-text-description mt-3 max-w-2xl text-base">
            Find emergency contacts and practical safety guidance in one place.
          </p>
        </div>

        <section aria-label="Emergency help and knowledge pack" className="mb-9 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.85fr)] xl:gap-5">
          <article className="overflow-hidden rounded-panel border border-emergency/25 bg-emergency-soft p-5 shadow-card sm:p-7 xl:p-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center sm:gap-8">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emergency/10 bg-app-surface/85 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-emergency">
                  <Siren size={15} aria-hidden="true" />
                  Emergency assistance
                </div>
                <h2 className="text-2xl font-bold leading-tight tracking-tight text-text-primary sm:text-[1.75rem]">Need help right now?</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
                  In India, call the national emergency number <strong className="font-extrabold text-emergency">112</strong> for immediate police, fire or medical assistance. SurakshaAI does not dispatch emergency services.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2.5 sm:min-w-52">
                <a href="tel:112" className="ui-button ui-button--emergency min-h-14 justify-center rounded-xl px-6 text-base font-bold shadow-raised">
                  <Phone size={19} aria-hidden="true" />
                  Call 112
                </a>
                <button type="button" onClick={() => setShowSOS(true)} className="ui-button ui-button--secondary min-h-12 rounded-xl bg-app-surface font-semibold">
                  View emergency contacts
                </button>
              </div>
            </div>
          </article>

          <aside className="ui-card flex h-full flex-col p-5 sm:p-6" aria-labelledby="knowledge-pack-title">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-app-border pb-4">
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-brand-primary">Knowledge pack</p>
                <h2 id="knowledge-pack-title" className="ui-text-card-title mt-1">Regional content status</h2>
              </div>
              <span className="ui-icon h-11 w-11 rounded-xl border border-brand-primary/5" aria-hidden="true"><PackageOpen size={20} /></span>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-app-border/80 bg-app-background/70 p-3">
                <dt className="text-xs text-text-secondary">Current pack</dt>
                <dd className="mt-2 inline-flex rounded-full bg-app-surface px-2.5 py-1 text-xs font-semibold text-text-secondary shadow-sm">Not configured</dd>
              </div>
              <div className="rounded-xl border border-app-border/80 bg-app-background/70 p-3">
                <dt className="text-xs text-text-secondary">Region</dt>
                <dd className="mt-2 inline-flex rounded-full bg-app-surface px-2.5 py-1 text-xs font-semibold text-text-secondary shadow-sm">Not selected</dd>
              </div>
              <div className="rounded-xl border border-app-border/80 bg-app-background/70 p-3">
                <dt className="text-xs text-text-secondary">Availability</dt>
                <dd className="mt-2 inline-flex rounded-full bg-app-surface px-2.5 py-1 text-xs font-semibold text-text-secondary shadow-sm">Not configured</dd>
              </div>
              <div className="rounded-xl border border-app-border/80 bg-app-background/70 p-3">
                <dt className="text-xs text-text-secondary">Offline availability</dt>
                <dd className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-app-surface px-2.5 py-1 text-xs font-semibold text-text-secondary shadow-sm">
                  <CloudOff size={15} aria-hidden="true" /> Not configured
                </dd>
              </div>
            </dl>
            <p className="mt-auto border-t border-app-border pt-4 text-xs leading-5 text-text-secondary">
              This build has no regional pack download or offline cache. The connection indicator reports device network status only.
            </p>
          </aside>
        </section>

        <section aria-labelledby="features-title" className="mb-9">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-brand-primary">Explore support</p>
              <h2 id="features-title" className="ui-text-section-title mt-1">How can we help?</h2>
            </div>
            <p className="text-xs text-text-secondary">Choose a service to continue</p>
          </div>
          <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {featureCards.map((feature) => (
              <FeatureCard
                key={feature.title}
                {...feature}
                onAction={feature.onAction}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="quick-actions-title" className="mb-9">
          <div className="mb-5">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-brand-primary">Fast paths</p>
            <h2 id="quick-actions-title" className="ui-text-section-title mt-1">Quick actions</h2>
          </div>
          <div className="grid items-stretch gap-3 md:grid-cols-3">
            <QuickAction icon={HeartPulse} title="I’m injured" description="Browse first-aid guidance" to="/first-aid" />
            <QuickAction icon={Phone} title="Someone needs help" description="Call India’s emergency number 112" href="tel:112" />
            <QuickAction icon={Waves} title="Evacuate safely" description="Browse disaster safety guidance" to="/disaster-safety" />
          </div>
        </section>

        <section aria-labelledby="preparedness-title" className="mb-9">
          <div className="mb-5">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-brand-primary">Plan ahead</p>
            <h2 id="preparedness-title" className="ui-text-section-title mt-1">Emergency preparedness</h2>
          </div>
          <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <PreparednessShortcut
              icon={Phone}
              title="Emergency Contacts"
              description="Open the emergency numbers available in this build."
              actionLabel="View contacts"
              onClick={() => setShowSOS(true)}
            />
            <PreparednessShortcut
              icon={Users}
              title="Family Details"
              description="Family profiles are not configured in this build."
              actionLabel="Check availability"
              onClick={() => announceUnavailable('Family details')}
            />
            <PreparednessShortcut
              icon={Pill}
              title="Medicines"
              description="A personal medicine list is not available in this build."
              actionLabel="Check availability"
              onClick={() => announceUnavailable('Personal medicine lists')}
            />
            <PreparednessShortcut
              icon={ClipboardCheck}
              title="Evacuation Checklist"
              description="A saved checklist is not configured; disaster safety FAQs are available."
              actionLabel="Browse disaster guidance"
              to="/disaster-safety"
            />
          </div>
          {dashboardNotice && (
            <div role="status" aria-live="polite" className="mt-4 flex items-start justify-between gap-3 rounded-control border border-app-border bg-app-surface px-4 py-3 text-sm text-text-secondary shadow-card">
              <p>{dashboardNotice}</p>
              <button type="button" aria-label="Dismiss notice" onClick={() => setDashboardNotice('')} className="shrink-0 rounded-md p-1 text-text-secondary hover:bg-app-background hover:text-text-primary">
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        <footer className="border-t border-app-border py-5 text-center text-xs leading-5 text-text-secondary">
          For immediate danger, contact emergency services directly and follow instructions from local authorities.
        </footer>
      </main>

      <SOSModal isOpen={showSOS} onClose={() => setShowSOS(false)} />
    </div>
  )
}

export default Home

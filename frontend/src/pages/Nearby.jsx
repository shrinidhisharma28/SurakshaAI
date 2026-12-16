import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Building2,
  CircleAlert,
  Droplet,
  Flame,
  HeartPulse,
  Home,
  MapPin,
  Phone,
  Radio,
  Search,
  Shield,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import SOSModal from '../components/SOSModal'
import { emergencyContacts } from '../data/emergencyContacts'

const serviceCategories = [
  { id: 'hospital', label: 'Hospitals', icon: Building2, tone: 'bg-blue-50 text-blue-700' },
  { id: 'ambulance', label: 'Ambulance Services', icon: HeartPulse, tone: 'bg-red-50 text-red-700' },
  { id: 'police', label: 'Police Stations', icon: Shield, tone: 'bg-indigo-50 text-indigo-700' },
  { id: 'fire', label: 'Fire Stations', icon: Flame, tone: 'bg-orange-50 text-orange-700' },
  { id: 'blood-bank', label: 'Blood Banks', icon: Droplet, tone: 'bg-rose-50 text-rose-700' },
  { id: 'shelter', label: 'Relief Shelters', icon: Home, tone: 'bg-emerald-50 text-emerald-700' },
  { id: 'control-room', label: 'Disaster Control Rooms', icon: Radio, tone: 'bg-violet-50 text-violet-700' },
]

const bundledPhoneContacts = emergencyContacts
const categoryById = new Map(serviceCategories.map((category) => [category.id, category]))

function EmergencyCallout({ onShowContacts }) {
  const nationalEmergency = emergencyContacts.find((contact) => contact.id === 'national-emergency')

  return (
    <section role="alert" className="mb-6 flex flex-col gap-4 rounded-panel border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle size={21} className="mt-0.5 shrink-0 text-emergency" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold text-emergency">Need immediate emergency help?</p>
          <p className="mt-1 text-sm leading-6 text-text-secondary">Call India’s national emergency number {nationalEmergency.number}. SurakshaAI does not dispatch responders.</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <a href={`tel:${nationalEmergency.number}`} className="ui-button ui-button--emergency min-h-11 px-4 text-sm">
          <Phone size={17} aria-hidden="true" />Call {nationalEmergency.number}
        </a>
        <button type="button" onClick={onShowContacts} className="ui-button ui-button--secondary min-h-11 bg-app-surface px-4 text-sm">All emergency numbers</button>
      </div>
    </section>
  )
}

function DirectoryStatus({ isOnline }) {
  const ConnectionIcon = isOnline ? Wifi : WifiOff
  const connectionLabel = isOnline === null ? 'Not reported' : isOnline ? 'Device reports online' : 'Device reports offline'

  return (
    <section className="mb-6 grid gap-4 lg:grid-cols-3" aria-label="Resource directory availability">
      <article className="ui-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isOnline ? 'bg-brand-primary-soft text-brand-primary' : 'bg-app-background text-text-secondary'}`} aria-hidden="true"><ConnectionIcon size={20} /></span>
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Device connection</h2>
            <p className="mt-1 text-sm text-text-secondary">{connectionLabel}</p>
            <p className="mt-2 text-xs leading-5 text-text-subtle">Browser status only; it does not confirm that a resource service is reachable.</p>
          </div>
        </div>
      </article>

      <article className="ui-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary" aria-hidden="true"><Phone size={19} /></span>
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Bundled emergency contacts</h2>
            <p className="mt-1 text-sm text-text-secondary">{bundledPhoneContacts.length} phone contacts are included with the app.</p>
            <p className="mt-2 text-xs leading-5 text-text-subtle">The national 112 line is also shown above. These numbers need no directory lookup, but this build has no separate offline page cache.</p>
          </div>
        </div>
      </article>

      <article className="ui-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700" aria-hidden="true"><CircleAlert size={20} /></span>
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Directory updates</h2>
            <p className="mt-1 text-sm text-text-secondary">Last updated: not provided</p>
            <p className="mt-2 text-xs leading-5 text-text-subtle">Cannot check for newer information: no update source is configured.</p>
          </div>
        </div>
      </article>
    </section>
  )
}

function ResourceCard({ contact }) {
  const category = categoryById.get(contact.category)
  const Icon = category?.icon ?? Phone
  const categoryLabel = category?.label ?? (contact.category === 'national' ? 'National Emergency' : 'Emergency service')
  const iconTone = category?.tone ?? 'bg-emergency-soft text-emergency'

  return (
    <article className="ui-card flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconTone}`} aria-hidden="true"><Icon size={21} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-secondary">Bundled phone contact</p>
          <h3 className="mt-1 text-base font-semibold text-text-primary">{contact.name}</h3>
          <p className="mt-1 text-sm leading-5 text-text-secondary">{categoryLabel}</p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-text-secondary">{contact.description}</p>

      <dl className="mt-4 space-y-3 border-t border-app-border pt-4 text-sm">
        <div className="flex items-start gap-2">
          <MapPin size={16} className="mt-0.5 shrink-0 text-text-subtle" aria-hidden="true" />
          <div><dt className="font-medium text-text-primary">Address</dt><dd className="mt-0.5 text-text-secondary">Not included with this phone contact</dd></div>
        </div>
        <div className="flex items-start gap-2">
          <Activity size={16} className="mt-0.5 shrink-0 text-text-subtle" aria-hidden="true" />
          <div><dt className="font-medium text-text-primary">Distance</dt><dd className="mt-0.5 text-text-secondary">Unavailable; no facility coordinates are stored</dd></div>
        </div>
      </dl>

      <a href={`tel:${contact.number}`} className="ui-button ui-button--primary mt-5 w-full justify-center" aria-label={`Call ${contact.name} at ${contact.number}`}>
        <Phone size={17} aria-hidden="true" />Call {contact.number}
      </a>
    </article>
  )
}

function Nearby() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [showSOS, setShowSOS] = useState(false)
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? null : navigator.onLine))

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

  const filteredContacts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return bundledPhoneContacts.filter((contact) => {
      const category = categoryById.get(contact.category)
      const matchesCategory = activeCategory === 'all' || contact.category === activeCategory
      const searchableText = `${contact.name} ${contact.number} ${contact.description} ${category?.label ?? ''}`.toLowerCase()
      return matchesCategory && (!normalizedSearch || searchableText.includes(normalizedSearch))
    })
  }, [activeCategory, search])

  const isSearching = search.trim().length > 0
  const hasSelectedCategoryRecords = activeCategory === 'all' || bundledPhoneContacts.some((contact) => contact.category === activeCategory)

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="mb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Emergency resources</p>
          <h1 className="ui-text-page-title">Find Help Nearby</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">Search the emergency phone contacts bundled with SurakshaAI. Location-based facility listings and live search are not connected in this build.</p>
        </header>

        <EmergencyCallout onShowContacts={() => setShowSOS(true)} />
        <DirectoryStatus isOnline={isOnline} />

        <section aria-labelledby="nearby-directory-title">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Local app data</p>
            <h2 id="nearby-directory-title" className="ui-text-section-title mt-1">Emergency service contacts</h2>
            <p className="mt-1 text-sm leading-6 text-text-secondary">These are phone lines from the existing SOS contact list, not nearby facility records.</p>
          </div>

          <div className="mb-4 flex items-center gap-3 rounded-panel border border-app-border bg-app-surface px-4 py-3 shadow-card transition focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-primary/10">
            <Search size={19} className="shrink-0 text-text-secondary" aria-hidden="true" />
            <label htmlFor="nearby-resource-search" className="sr-only">Search bundled emergency contacts</label>
            <input
              id="nearby-resource-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search service names or phone numbers"
              className="ui-input min-w-0 flex-1 border-0 bg-transparent px-0 py-0 text-sm shadow-none focus-visible:outline-none"
            />
            {search && <button type="button" aria-label="Clear resource search" onClick={() => setSearch('')} className="rounded-md p-1 text-text-secondary hover:bg-app-background hover:text-text-primary"><X size={17} aria-hidden="true" /></button>}
          </div>

          <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter emergency resources by category">
            <button type="button" aria-pressed={activeCategory === 'all'} onClick={() => setActiveCategory('all')} className={`ui-button min-h-10 justify-start rounded-control px-3 py-2 text-sm ${activeCategory === 'all' ? 'ui-button--primary' : 'ui-button--secondary'}`}>
              All resources
            </button>
            {serviceCategories.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={activeCategory === id} onClick={() => setActiveCategory(id)} className={`ui-button min-h-10 justify-start rounded-control px-3 py-2 text-sm ${activeCategory === id ? 'ui-button--primary' : 'ui-button--secondary'}`}>
                {label}
              </button>
            ))}
          </div>

          <p className="mb-3 text-xs text-text-secondary" aria-live="polite">Showing {filteredContacts.length} bundled contact{filteredContacts.length === 1 ? '' : 's'}{activeCategory !== 'all' ? ` in ${categoryById.get(activeCategory)?.label}` : ''}.</p>

          {filteredContacts.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredContacts.map((contact) => <ResourceCard key={contact.id} contact={contact} />)}
            </div>
          ) : (
            <section className="ui-card px-5 py-10 text-center sm:py-12" aria-live="polite">
              <Building2 size={30} className="mx-auto mb-3 text-text-subtle" aria-hidden="true" />
              <h3 className="text-base font-semibold text-text-primary">
                {isSearching ? 'No bundled contact matches your search' : hasSelectedCategoryRecords ? 'No matching contacts' : `No locally stored ${categoryById.get(activeCategory)?.label.toLowerCase()} listings`}
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-text-secondary">
                {isSearching
                  ? 'Search only checks the phone contacts bundled with this app. Live resource search is not available.'
                  : hasSelectedCategoryRecords
                    ? 'Try clearing the search to see the bundled emergency contacts.'
                    : 'This build has no records for this category. It does not contain facility addresses, contact numbers or coordinates for this service.'}
              </p>
              {isSearching && <button type="button" onClick={() => setSearch('')} className="ui-button ui-button--quiet mt-4 min-h-10 px-3 text-sm">Clear search</button>}
            </section>
          )}
        </section>

        <section className="ui-card mt-6 p-4 sm:p-5" aria-label="Live resource availability">
          <div className="flex items-start gap-3">
            <CircleAlert size={19} className="mt-0.5 shrink-0 text-brand-secondary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-text-primary">Live resource results are not available</h2>
              <p className="mt-1 text-sm leading-6 text-text-secondary">The project currently has no nearby-resource API or local facility database. Device connectivity does not change this, and no distances or update dates are inferred.</p>
            </div>
          </div>
        </section>
      </main>
      <SOSModal isOpen={showSOS} onClose={() => setShowSOS(false)} />
    </div>
  )
}

export default Nearby

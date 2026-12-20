import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CircleAlert,
  Clock3,
  Database,
  Download,
  HardDrive,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react'

const requestedRegions = [
  {
    id: 'kerala',
    name: 'Kerala',
    scope: ['Flood preparedness', 'Landslide response', 'Snake bite guidance', 'Cyclone safety', 'Local emergency resources'],
    accent: 'border-t-cyan-600',
    iconTone: 'bg-cyan-50 text-cyan-700',
  },
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    scope: ['Heat stroke', 'Water scarcity', 'Desert survival'],
    accent: 'border-t-amber-600',
    iconTone: 'bg-amber-50 text-amber-800',
  },
]

function StatusLine({ icon: Icon, label, value, tone = 'text-text-secondary' }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-app-border bg-app-surface p-3.5">
      <Icon size={17} className={`mt-0.5 shrink-0 ${tone}`} aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-wide text-text-subtle">{label}</dt>
        <dd className="mt-1 text-sm leading-5 text-text-primary">{value}</dd>
      </div>
    </div>
  )
}

function KnowledgePacks() {
  const [selectedRegionId, setSelectedRegionId] = useState('kerala')
  const selectedRegion = requestedRegions.find((region) => region.id === selectedRegionId)

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="mb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Regional emergency information</p>
          <h1 className="ui-text-page-title">Knowledge Packs</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">
            Review regional pack availability and offline status. Local RAG retrieval is available for bundled documents, but this build has no regional pack catalog, download endpoint, or pack installer.
          </p>
        </header>

        <section role="status" className="mb-6 flex flex-col gap-3 rounded-panel border border-amber-500/25 bg-amber-50 p-4 sm:flex-row sm:items-start sm:p-5">
          <CircleAlert size={21} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-text-primary">No regional packs are available in this build.</p>
            <p className="mt-1 text-sm leading-6 text-text-secondary">The local RAG pipeline can retrieve from bundled source documents, but those documents are not regional packs, are not labeled by region, and cannot be downloaded or managed here.</p>
          </div>
        </section>

        <section className="mb-8 grid gap-4 md:grid-cols-3" aria-label="Knowledge pack summary">
          <article className="ui-card flex items-center gap-3 p-4 sm:p-5">
            <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true"><PackageCheck size={20} /></span>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">Available packs</p><p className="mt-1 text-lg font-bold text-text-primary">0 in this build</p></div>
          </article>
          <article className="ui-card flex items-center gap-3 p-4 sm:p-5">
            <span className="ui-icon h-10 w-10 rounded-xl bg-app-background text-text-secondary" aria-hidden="true"><HardDrive size={20} /></span>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">Installed regional packs</p><p className="mt-1 text-lg font-bold text-text-primary">None configured</p></div>
          </article>
          <article className="ui-card flex items-center gap-3 p-4 sm:p-5">
            <span className="ui-icon ui-icon--emergency h-10 w-10 rounded-xl" aria-hidden="true"><ShieldAlert size={20} /></span>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">Regional offline status</p><p className="mt-1 text-lg font-bold text-text-primary">Not available</p></div>
          </article>
        </section>

        <section className="mb-8" aria-labelledby="region-selection-title">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Region selection</p>
            <h2 id="region-selection-title" className="ui-text-section-title mt-1">Requested region examples</h2>
            <p className="mt-1 text-sm leading-6 text-text-secondary">Select a region to inspect its current pack status. These are examples from the project brief, not installed or published packs.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {requestedRegions.map((region) => {
              const selected = region.id === selectedRegionId
              return (
                <article key={region.id} className={`ui-card ui-card--interactive border-t-4 p-5 sm:p-6 ${region.accent} ${selected ? 'ring-2 ring-brand-secondary/30' : ''}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${region.iconTone}`} aria-hidden="true"><MapPin size={21} /></span>
                      <div>
                        <h3 className="ui-text-card-title">{region.name}</h3>
                        <p className="mt-1 text-xs text-text-secondary">Example regional scope · pack unavailable</p>
                      </div>
                    </div>
                    <span className="inline-flex min-h-7 items-center rounded-full border border-app-border bg-app-background px-2.5 text-xs font-semibold text-text-secondary">Not installed</span>
                  </div>
                  <button type="button" aria-pressed={selected} onClick={() => setSelectedRegionId(region.id)} className={`ui-button mt-5 min-h-10 w-full text-sm ${selected ? 'ui-button--primary' : 'ui-button--secondary'}`}>
                    {selected ? 'Selected region' : 'View region status'}
                  </button>
                </article>
              )
            })}
          </div>
        </section>

        {selectedRegion && (
          <section className="ui-card mb-8 p-5 sm:p-6" aria-labelledby="selected-pack-title">
            <div className="flex flex-col gap-4 border-b border-app-border pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${selectedRegion.iconTone}`} aria-hidden="true"><Database size={21} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Selected region</p>
                  <h2 id="selected-pack-title" className="ui-text-section-title mt-1">{selectedRegion.name} knowledge pack</h2>
                  <p className="mt-1 text-sm leading-6 text-text-secondary">No regional pack description or content manifest is present in the project.</p>
                </div>
              </div>
              <span className="inline-flex min-h-9 items-center gap-2 self-start rounded-full border border-app-border bg-app-background px-3 text-xs font-bold text-text-secondary"><CircleAlert size={15} aria-hidden="true" />Pack unavailable</span>
            </div>

            <div className="grid gap-3 py-5 sm:grid-cols-2 xl:grid-cols-3">
              <StatusLine icon={PackageCheck} label="Installation status" value="No local regional pack is installed or tracked." />
              <StatusLine icon={Clock3} label="Last updated" value="Not provided by project data." />
              <StatusLine icon={RefreshCw} label="Newer information" value="Cannot check; no catalog or update source is configured." />
              <StatusLine icon={HardDrive} label="Storage" value="No pack storage layer is configured; storage usage is not available." />
              <StatusLine icon={ShieldAlert} label="Offline availability" value="No region-specific offline pack is available in this build." tone="text-emergency" />
              <StatusLine icon={Download} label="Download support" value="Not supported; no pack files or download endpoint are present." />
            </div>

            <div className="rounded-xl border border-app-border bg-app-background p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-text-primary">Example topics named for {selectedRegion.name}</h3>
              <p className="mt-1 text-xs leading-5 text-text-secondary">Requested scope from the project brief only. These labels do not indicate that verified regional guidance exists in a pack.</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {selectedRegion.scope.map((topic) => <li key={topic} className="rounded-full border border-app-border bg-app-surface px-3 py-1.5 text-xs font-medium text-text-secondary">{topic}</li>)}
              </ul>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button type="button" disabled className="ui-button ui-button--primary min-h-10 justify-center px-4 text-sm" title="Pack downloads are not implemented."><Download size={16} aria-hidden="true" />Download unavailable</button>
              <button type="button" disabled className="ui-button ui-button--secondary min-h-10 justify-center px-4 text-sm" title="There is no installed pack to update."><RefreshCw size={16} aria-hidden="true" />Update unavailable</button>
              <button type="button" disabled className="ui-button ui-button--secondary min-h-10 justify-center px-4 text-sm" title="There is no installed pack to delete."><Trash2 size={16} aria-hidden="true" />Delete unavailable</button>
            </div>
          </section>
        )}

        <section className="ui-card p-5 sm:p-6" aria-labelledby="bundled-guidance-title">
          <div className="flex items-start gap-3">
            <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true"><BookOpen size={20} /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Currently bundled</p>
              <h2 id="bundled-guidance-title" className="ui-text-card-title mt-1">General emergency guidance</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">The frontend includes general disaster and first-aid FAQ content. It is not region-tagged, and this build has no service worker or separate offline pack cache. Access while offline depends on the app page already being available in the browser.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/faq" className="ui-button ui-button--primary min-h-10 px-4 text-sm">Browse general FAQs<ArrowRight size={16} aria-hidden="true" /></Link>
                <Link to="/disaster-safety" className="ui-button ui-button--secondary min-h-10 px-4 text-sm">Disaster Safety<ArrowRight size={16} aria-hidden="true" /></Link>
                <Link to="/first-aid" className="ui-button ui-button--secondary min-h-10 px-4 text-sm">First Aid<ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>

        <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-text-subtle">
          <CircleAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          Pack installation, version checks, storage accounting, updates, and deletion will require regional pack data and a supported pack storage mechanism.
        </p>
      </main>
    </div>
  )
}

export default KnowledgePacks

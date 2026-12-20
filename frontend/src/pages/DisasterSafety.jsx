import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CloudLightning,
  ExternalLink,
  Flame,
  HeartPulse,
  Mountain,
  Phone,
  Radio,
  Search,
  ShieldAlert,
  ThermometerSun,
  Waves,
  Wind,
  X,
} from 'lucide-react'
import SOSModal from '../components/SOSModal'
import { faqSessions } from '../data/faqData'

const topicDefinitions = [
  {
    sessionId: 'floods',
    description: 'Floodwater, evacuation, safe water, rescue and return guidance.',
    icon: Waves,
    accent: 'border-t-cyan-500',
    iconTone: 'bg-cyan-50 text-cyan-700',
    sections: {
      immediate: [1, 9, 10, 11, 17], precautions: [6, 7, 8, 11, 15, 16],
      evacuation: [2, 3, 13, 14], avoid: [4, 5, 12, 15, 17, 18],
      during: [1, 2, 3, 9, 10, 11, 19], after: [16, 20], preparedness: [13, 14, 19, 20],
    },
  },
  {
    sessionId: 'cyclones',
    description: 'Official warnings, shelter, evacuation, strong winds and storm recovery.',
    icon: Wind,
    accent: 'border-t-blue-500',
    iconTone: 'bg-blue-50 text-blue-700',
    sections: {
      immediate: [2, 12, 16, 17], precautions: [1, 7, 8, 14, 15, 19, 20],
      evacuation: [3, 4, 5, 6, 12, 19], avoid: [9, 10, 11, 13, 18],
      during: [2, 7, 8, 9, 12, 13, 14, 15, 16, 17], after: [9, 17, 18],
      preparedness: [6, 7, 14, 19, 20],
    },
  },
  {
    sessionId: 'earthquakes',
    description: 'Protective actions during shaking, damaged buildings and aftershocks.',
    icon: Activity,
    accent: 'border-t-violet-500',
    iconTone: 'bg-violet-50 text-violet-700',
    sections: {
      immediate: [1, 4, 5, 13, 14], precautions: [6, 7, 8, 16, 18],
      evacuation: [2, 3, 4, 15, 17], avoid: [2, 3, 6, 7, 10, 11, 12, 17, 18],
      during: [1, 2, 3, 4, 5, 8, 14, 15], after: [8, 9, 10, 11, 12, 13, 14, 17, 18],
      preparedness: [19, 20],
    },
  },
  {
    sessionId: 'landslides',
    description: 'Warning signs, unstable slopes, safe routes and rescue information.',
    icon: Mountain,
    accent: 'border-t-amber-600',
    iconTone: 'bg-amber-50 text-amber-800',
    sections: {
      immediate: [2, 3, 7, 9, 10, 11, 15, 16, 17], precautions: [1, 12],
      evacuation: [4, 5, 13, 14, 18], avoid: [6, 7, 8, 10, 13, 14, 16, 19],
      during: [1, 2, 3, 7, 9, 11, 15], after: [8, 20], preparedness: [18],
    },
  },
  {
    sessionId: 'tsunamis',
    description: 'Natural warning signs, moving to safety, alerts and return guidance.',
    icon: Waves,
    accent: 'border-t-sky-600',
    iconTone: 'bg-sky-50 text-sky-700',
    sections: {
      immediate: [1, 2, 3, 4, 5, 7], precautions: [11, 14, 18],
      evacuation: [4, 5, 6, 7, 13, 15, 16, 17, 18], avoid: [2, 5, 8, 9, 10, 12, 13, 16],
      during: [1, 2, 3, 4, 5, 6, 7, 8, 11, 14, 18], after: [9, 10, 19, 20],
      preparedness: [14, 15, 16, 17, 20],
    },
  },
  {
    sessionId: 'lightning',
    description: 'Finding shelter, outdoor activity and what to do after a lightning strike.',
    icon: CloudLightning,
    accent: 'border-t-indigo-500',
    iconTone: 'bg-indigo-50 text-indigo-700',
    sections: {
      immediate: [1, 3, 5, 13, 20], precautions: [6, 7, 18, 19],
      evacuation: [1, 3, 5, 11, 12, 16], avoid: [2, 4, 8, 9, 12, 15, 17],
      during: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 19, 20],
      after: [10, 13, 14, 20], preparedness: [18],
    },
  },
  {
    sessionId: 'heat-waves',
    description: 'Heat alerts, keeping cool, symptoms and seeking urgent help.',
    icon: ThermometerSun,
    accent: 'border-t-orange-500',
    iconTone: 'bg-orange-50 text-orange-700',
    sections: {
      immediate: [8, 10, 16, 17, 20], precautions: [2, 4, 5, 6, 7, 9, 12, 13, 14, 19],
      evacuation: [13, 14], avoid: [3, 11, 15, 18],
      during: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
      after: [8, 9, 10, 17, 20], preparedness: [1, 2, 7, 13],
    },
  },
  {
    sessionId: 'fire-accidents',
    description: 'Leaving safely, smoke and fire hazards, burns and family planning.',
    icon: Flame,
    accent: 'border-t-red-600',
    iconTone: 'bg-red-50 text-red-700',
    sections: {
      immediate: [1, 2, 3, 7, 10, 11, 14, 17, 19], precautions: [5, 6, 9, 10, 11, 15, 16, 17],
      evacuation: [1, 2, 3, 4, 5, 7, 11, 12, 13, 19], avoid: [4, 8, 9, 10, 18, 19],
      during: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17],
      after: [14, 15, 16, 17, 18, 19], preparedness: [20],
    },
  },
]

const sections = [
  { key: 'immediate', title: 'Immediate Actions', icon: AlertTriangle },
  { key: 'precautions', title: 'Safety Precautions', icon: ShieldAlert },
  { key: 'evacuation', title: 'Evacuation Guidance', icon: ArrowRight },
  { key: 'avoid', title: 'Things to Avoid', icon: ShieldAlert, emergency: true },
  { key: 'during', title: 'During the Disaster', icon: Radio },
  { key: 'after', title: 'After the Disaster', icon: HeartPulse },
  { key: 'preparedness', title: 'Emergency Preparedness Tips', icon: BookOpen },
]

const sessionsById = new Map(faqSessions.map((session) => [session.id, session]))
const categories = topicDefinitions
  .map((definition) => ({ ...definition, session: sessionsById.get(definition.sessionId) }))
  .filter((category) => category.session)

function EmergencyBanner({ onShowContacts }) {
  return (
    <div role="alert" className="mb-6 flex flex-col gap-3 rounded-panel border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex items-start gap-3">
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-emergency" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold text-emergency">Immediate danger? Contact emergency services.</p>
          <p className="mt-1 text-sm leading-6 text-text-secondary">In India, call 112. SurakshaAI does not dispatch responders. Follow instructions from emergency operators and local authorities.</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <a href="tel:112" className="ui-button ui-button--emergency min-h-10 px-4 text-sm">
          <Phone size={16} aria-hidden="true" />Call 112
        </a>
        <button type="button" onClick={onShowContacts} className="ui-button ui-button--secondary min-h-10 bg-app-surface px-4 text-sm">
          SOS contacts
        </button>
      </div>
    </div>
  )
}

function QuickResources({ onShowContacts }) {
  return (
    <section className="mt-8" aria-labelledby="disaster-resources-title">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Quick access</p>
        <h2 id="disaster-resources-title" className="ui-text-section-title mt-1">Emergency resources</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <a href="tel:112" className="ui-card ui-card--interactive flex items-center gap-3 p-4 text-left no-underline hover:border-emergency/40">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emergency-soft text-emergency" aria-hidden="true"><Phone size={19} /></span>
          <span><span className="block text-sm font-semibold text-text-primary">Call 112</span><span className="block text-xs leading-5 text-text-secondary">Emergency services in India</span></span>
        </a>
        <button type="button" onClick={onShowContacts} className="ui-card ui-card--interactive flex w-full items-center gap-3 p-4 text-left hover:border-brand-secondary/40">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary" aria-hidden="true"><HeartPulse size={19} /></span>
          <span><span className="block text-sm font-semibold text-text-primary">SOS contacts</span><span className="block text-xs leading-5 text-text-secondary">Open emergency contact options</span></span>
        </button>
        <Link to="/first-aid" className="ui-card ui-card--interactive flex items-center gap-3 p-4 no-underline hover:border-brand-secondary/40">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-secondary-soft text-brand-secondary" aria-hidden="true"><HeartPulse size={19} /></span>
          <span><span className="block text-sm font-semibold text-text-primary">First Aid</span><span className="block text-xs leading-5 text-text-secondary">Browse first-aid topics</span></span>
        </Link>
        <Link to="/faq" className="ui-card ui-card--interactive flex items-center gap-3 p-4 no-underline hover:border-brand-secondary/40">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary" aria-hidden="true"><BookOpen size={19} /></span>
          <span><span className="block text-sm font-semibold text-text-primary">Emergency FAQ</span><span className="block text-xs leading-5 text-text-secondary">Browse all bundled guidance</span></span>
        </Link>
      </div>
    </section>
  )
}

function QuestionAnswer({ item }) {
  return (
    <article className="rounded-card border border-app-border bg-app-background/60 p-4 sm:p-5">
      <h3 className="text-base font-semibold leading-6 text-text-primary">{item.question}</h3>
      <p className="mt-2 text-sm leading-7 text-text-secondary">{item.answer}</p>
    </article>
  )
}

function DisasterDetail({ category, onShowContacts }) {
  const { session } = category
  const Icon = category.icon

  function questionsFor(sectionKey) {
    const ids = category.sections[sectionKey] ?? []
    return ids.map((id) => session.questions.find((item) => item.id === id)).filter(Boolean)
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link to="/disaster-safety" className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-brand-primary hover:text-brand-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
        <ArrowLeft size={17} aria-hidden="true" />All disaster guides
      </Link>

      <header className="mb-6 flex items-start gap-4">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${category.iconTone}`} aria-hidden="true"><Icon size={24} /></span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Disaster Safety Guide</p>
          <h1 className="ui-text-page-title mt-1">{category.session.title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">{category.description}</p>
        </div>
      </header>

      <EmergencyBanner onShowContacts={onShowContacts} />

      <section className="ui-card mb-5 p-5 sm:p-6" aria-labelledby="guide-overview-title">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen size={19} className="text-brand-primary" aria-hidden="true" />
          <h2 id="guide-overview-title" className="ui-text-section-title">Emergency overview</h2>
        </div>
        <p className="text-sm leading-6 text-text-secondary">The guidance below is taken from SurakshaAI’s project FAQ for this topic. Answers are shown in their original wording and grouped under relevant headings.</p>
        <p className="mt-3 border-t border-app-border pt-3 text-xs leading-5 text-text-secondary">
          Knowledge-base source description: <span className="font-semibold text-text-primary">{session.guidance}</span>
        </p>
      </section>

      <div className="space-y-5">
        {sections.map(({ key, title, icon: SectionIcon, emergency }) => {
          const items = questionsFor(key)
          return (
            <section key={key} className="ui-card p-5 sm:p-6" aria-labelledby={`${key}-title`}>
              <div className="mb-4 flex items-center gap-2.5">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${emergency ? 'bg-emergency-soft text-emergency' : 'bg-brand-primary-soft text-brand-primary'}`} aria-hidden="true"><SectionIcon size={18} /></span>
                <h2 id={`${key}-title`} className="ui-text-section-title">{title}</h2>
              </div>
              {items.length ? (
                <div className="space-y-3">{items.map((item, index) => <QuestionAnswer key={`${key}-${item.id}-${index}`} item={item} />)}</div>
              ) : (
                <p className="rounded-xl bg-app-background px-4 py-3 text-sm leading-6 text-text-secondary">The project knowledge base does not contain a separate entry for this section in this topic.</p>
              )}
            </section>
          )
        })}
      </div>

      <section className="ui-card mt-5 p-5 sm:p-6" aria-labelledby="guide-sources-title">
        <div className="mb-3 flex items-center gap-2">
          <ExternalLink size={18} className="text-brand-primary" aria-hidden="true" />
          <h2 id="guide-sources-title" className="ui-text-section-title">Information sources</h2>
        </div>
        <p className="text-sm leading-6 text-text-secondary">{session.guidance}</p>
        <p className="mt-2 text-xs leading-5 text-text-subtle">The project entry does not include direct source links. Follow current instructions from local emergency authorities.</p>
      </section>

      <QuickResources onShowContacts={onShowContacts} />
    </main>
  )
}

function DisasterDashboard({ onShowContacts }) {
  const [search, setSearch] = useState('')
  const normalizedSearch = search.trim().toLowerCase()
  const filteredCategories = useMemo(() => {
    if (!normalizedSearch) return categories
    return categories.filter(({ session, description }) => (
      session.title.toLowerCase().includes(normalizedSearch)
      || description.toLowerCase().includes(normalizedSearch)
      || session.guidance.toLowerCase().includes(normalizedSearch)
      || session.questions.some((item) => item.question.toLowerCase().includes(normalizedSearch) || item.answer.toLowerCase().includes(normalizedSearch))
    ))
  }, [normalizedSearch])

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="mb-6">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Emergency guidance</p>
        <h1 className="ui-text-page-title">Disaster Safety</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">Find a disaster topic to view practical guidance from the project’s bundled knowledge base. Follow local authority alerts during an emergency.</p>
      </header>

      <EmergencyBanner onShowContacts={onShowContacts} />

      <div className="mb-5 flex items-center gap-3 rounded-panel border border-app-border bg-app-surface px-4 py-3 shadow-card transition focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-primary/10">
        <Search size={19} className="shrink-0 text-text-secondary" aria-hidden="true" />
        <label htmlFor="disaster-search" className="sr-only">Search disasters and guidance</label>
        <input
          id="disaster-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search floods, evacuation, shelter, or a question…"
          className="ui-input min-w-0 flex-1 border-0 bg-transparent px-0 py-0 text-sm shadow-none focus-visible:outline-none"
        />
        {search && <button type="button" aria-label="Clear disaster search" onClick={() => setSearch('')} className="rounded-md p-1 text-text-secondary hover:bg-app-background hover:text-text-primary"><X size={17} aria-hidden="true" /></button>}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="ui-text-section-title">Disaster guides</h2>
        <p className="text-xs text-text-secondary" aria-live="polite">{filteredCategories.length} of {categories.length} disasters</p>
      </div>

      {filteredCategories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filteredCategories.map((category) => {
            const Icon = category.icon
            return (
              <article key={category.sessionId} className={`ui-card ui-card--interactive flex h-full flex-col border-t-4 p-5 sm:p-6 ${category.accent}`}>
                <span className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${category.iconTone}`} aria-hidden="true"><Icon size={22} /></span>
                <h3 className="ui-text-card-title">{category.session.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{category.description}</p>
                <Link to={`/disaster-safety/${category.sessionId}`} className="ui-button ui-button--primary mt-5 w-full justify-between">
                  View Safety Guide<ArrowRight size={17} aria-hidden="true" />
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="ui-card px-5 py-12 text-center sm:py-14">
          <Search size={28} className="mx-auto mb-3 text-text-subtle" aria-hidden="true" />
          <h3 className="text-base font-semibold text-text-primary">No matching disasters</h3>
          <p className="mt-2 text-sm text-text-secondary">Try a different name or search term.</p>
          <button type="button" onClick={() => setSearch('')} className="mt-4 text-sm font-semibold text-brand-primary hover:text-brand-primary-hover">Clear search</button>
        </div>
      )}

      <QuickResources onShowContacts={onShowContacts} />
      <p className="mt-6 text-xs leading-5 text-text-secondary">Disaster instructions are reproduced from the project FAQ. They do not replace current alerts or directions from emergency services.</p>
    </main>
  )
}

function DisasterSafety() {
  const { categoryId } = useParams()
  const [showSOS, setShowSOS] = useState(false)
  const selectedCategory = categories.find((category) => category.sessionId === categoryId)

  if (categoryId && !selectedCategory) {
    return (
      <>
        <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center px-5 py-12">
          <h1 className="ui-text-page-title">Disaster guide not found</h1>
          <p className="mt-3 text-sm leading-6 text-text-secondary">Choose a topic from the Disaster Safety dashboard.</p>
          <Link to="/disaster-safety" className="ui-button ui-button--primary mt-5">Browse disaster guides</Link>
          <div className="mt-8 w-full">
            <EmergencyBanner onShowContacts={() => setShowSOS(true)} />
            <QuickResources onShowContacts={() => setShowSOS(true)} />
          </div>
        </main>
        <SOSModal isOpen={showSOS} onClose={() => setShowSOS(false)} />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      {selectedCategory
        ? <DisasterDetail category={selectedCategory} onShowContacts={() => setShowSOS(true)} />
        : <DisasterDashboard onShowContacts={() => setShowSOS(true)} />}
      <SOSModal isOpen={showSOS} onClose={() => setShowSOS(false)} />
    </div>
  )
}

export default DisasterSafety

import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bone,
  Bug,
  Droplets,
  ExternalLink,
  Flame,
  HeartPulse,
  HelpCircle,
  PawPrint,
  Phone,
  Search,
  ShieldAlert,
  ThermometerSun,
  Wind,
  X,
  Zap,
} from 'lucide-react'
import SOSModal from '../components/SOSModal'
import { medicalFaqSessions } from '../data/faqData'

const categoryDefinitions = [
  {
    sessionId: 'medical-bleeding',
    title: 'Bleeding',
    description: 'Severe external bleeding, objects in wounds and tourniquet questions.',
    icon: Droplets,
    sections: { immediate: [1], steps: [1], avoid: [2], professional: [1, 2, 3] },
  },
  {
    sessionId: 'medical-burns',
    title: 'Burns',
    description: 'Thermal burn first aid, cooling and signs that need urgent help.',
    icon: Flame,
    sections: { immediate: [1], steps: [1], avoid: [2], professional: [3] },
  },
  {
    sessionId: 'medical-snake-bites',
    title: 'Snake Bites',
    description: 'What to do after a suspected snakebite and actions to avoid.',
    icon: Bug,
    sections: { immediate: [1], steps: [1], avoid: [2, 3], professional: [1] },
  },
  {
    sessionId: 'medical-fractures',
    title: 'Fractures',
    description: 'Guidance for suspected fractures and emergency warning signs.',
    icon: Bone,
    sections: { immediate: [1], steps: [1], avoid: [1, 2], professional: [2, 3] },
  },
  {
    sessionId: 'medical-cpr',
    title: 'CPR',
    description: 'When to call for help, hands-only CPR and age-related guidance.',
    icon: HeartPulse,
    sections: { immediate: [1], steps: [2, 3], avoid: [], professional: [1, 3] },
  },
  {
    sessionId: 'medical-choking',
    title: 'Choking',
    description: 'Guidance for forceful coughing, severe choking and infants.',
    icon: Wind,
    sections: { immediate: [1, 2], steps: [2, 3], avoid: [3], professional: [1, 2, 3] },
  },
  {
    sessionId: 'medical-electric-shock',
    title: 'Electric Shock',
    description: 'Electrical scene safety, actions after power is off and assessment.',
    icon: Zap,
    sections: { immediate: [1], steps: [2], avoid: [1], professional: [2, 3] },
  },
  {
    sessionId: 'medical-heat-stroke',
    title: 'Heat Stroke',
    description: 'Possible heatstroke signs and actions while help is coming.',
    icon: ThermometerSun,
    sections: { immediate: [1], steps: [2], avoid: [3], professional: [1, 3] },
  },
  {
    sessionId: 'medical-dehydration',
    title: 'Dehydration',
    description: 'Fluid guidance for someone alert and signs that need medical help.',
    icon: Activity,
    sections: { immediate: [1], steps: [1, 3], avoid: [2, 3], professional: [2, 3] },
  },
  {
    sessionId: 'medical-poisoning',
    title: 'Poisoning',
    description: 'What to do after possible swallowing, skin, eye or fume exposure.',
    icon: ShieldAlert,
    sections: { immediate: [1, 3], steps: [3], avoid: [2], professional: [1, 3] },
  },
  {
    sessionId: 'medical-animal-bites',
    title: 'Animal Bites',
    description: 'Wound care, follow-up assessment and keeping away from the animal.',
    icon: PawPrint,
    sections: { immediate: [1], steps: [1], avoid: [3], professional: [2] },
  },
]

const sessionsById = new Map(medicalFaqSessions.map((session) => [session.id, session]))
const categories = categoryDefinitions
  .map((definition) => ({ ...definition, session: sessionsById.get(definition.sessionId) }))
  .filter((category) => category.session)

const guidanceSections = [
  { key: 'immediate', title: 'Immediate Actions', icon: AlertTriangle },
  { key: 'steps', title: 'Step-by-Step Guidance', icon: ArrowRight },
  { key: 'avoid', title: 'Things to Avoid', icon: ShieldAlert },
  { key: 'professional', title: 'When to Seek Professional Medical Assistance', icon: HeartPulse },
]

function QuestionAnswer({ item }) {
  return (
    <article className="rounded-card border border-app-border bg-app-background/60 p-4 sm:p-5">
      <h4 className="text-base font-semibold leading-6 text-text-primary">{item.question}</h4>
      <p className="mt-2 text-sm leading-7 text-text-secondary">{item.answer}</p>
    </article>
  )
}

function EmergencyBanner({ onShowContacts }) {
  return (
    <div role="alert" className="mb-6 flex flex-col gap-3 rounded-panel border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex items-start gap-3">
        <AlertTriangle size={19} className="mt-0.5 shrink-0 text-emergency" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold text-emergency">Immediate danger? Contact emergency services.</p>
          <p className="mt-1 text-sm leading-6 text-text-secondary">First-aid guidance does not replace professional care. In India, call 112 and follow the operator’s instructions.</p>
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

function FirstAidDetail({ category, onShowContacts }) {
  const { session } = category
  const Icon = category.icon

  function questionsFor(sectionKey) {
    const ids = category.sections[sectionKey] ?? []
    return ids
      .map((id) => session.questions.find((item) => item.id === id))
      .filter(Boolean)
  }

  return (
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link to="/first-aid" className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-brand-primary transition hover:text-brand-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
        <ArrowLeft size={17} aria-hidden="true" />All first-aid categories
      </Link>

        <header className="mb-7 flex items-start gap-4">
        <span className="ui-icon h-12 w-12 rounded-xl" aria-hidden="true">
          <Icon size={24} />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">First Aid Guidance</p>
          <h1 className="ui-text-page-title mt-1">{category.title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">{category.description}</p>
        </div>
      </header>

      <EmergencyBanner onShowContacts={onShowContacts} />

      <section className="ui-card mb-5 p-5 sm:p-6" aria-labelledby="overview-title">
        <div className="mb-3 flex items-center gap-2">
          <HelpCircle size={19} className="text-brand-primary" aria-hidden="true" />
          <h2 id="overview-title" className="ui-text-section-title">Emergency Overview</h2>
        </div>
        <p className="text-sm leading-6 text-text-secondary">
          First aid only: these steps do not diagnose or replace professional care. For an emergency in India, call 112. Follow the emergency operator’s instructions.
        </p>
        <p className="mt-3 border-t border-app-border pt-3 text-xs leading-5 text-text-secondary">
          Knowledge-base guidance: <span className="font-semibold text-text-primary">{session.guidance}</span>
        </p>
      </section>

      <div className="space-y-5">
        {guidanceSections.map(({ key, title, icon: Icon }) => {
          const items = questionsFor(key)
          return (
            <section key={key} className="ui-card p-5 sm:p-6" aria-labelledby={`${key}-title`}>
              <div className="mb-4 flex items-center gap-2.5">
                <span className={`ui-icon h-9 w-9 rounded-lg ${key === 'avoid' || key === 'professional' ? 'ui-icon--emergency' : ''}`} aria-hidden="true">
                  <Icon size={18} />
                </span>
                <h2 id={`${key}-title`} className="ui-text-section-title">{title}</h2>
              </div>
              {key === 'steps' && (
                <p className="mb-3 text-xs leading-5 text-text-secondary">Source answers are shown in their original wording; no extra steps are generated.</p>
              )}
              {items.length ? (
                <div className="space-y-3">
                  {items.map((item, index) => <QuestionAnswer key={`${key}-${item.id}-${index}`} item={item} />)}
                </div>
              ) : (
                <p className="rounded-xl bg-app-background px-4 py-3 text-sm leading-6 text-text-secondary">
                  The project knowledge base does not contain a separate entry for this section in this topic.
                </p>
              )}
            </section>
          )
        })}
      </div>

      <section className="ui-card mt-5 p-5 sm:p-6" aria-labelledby="sources-title">
        <div className="mb-3 flex items-center gap-2">
          <ExternalLink size={18} className="text-brand-primary" aria-hidden="true" />
          <h2 id="sources-title" className="ui-text-section-title">Trusted Information Sources</h2>
        </div>
        <ul className="space-y-2">
          {(session.sources ?? []).map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-brand-primary underline decoration-brand-primary/30 underline-offset-2 hover:text-brand-primary-hover">
                {source.label}<ExternalLink size={14} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

function FirstAidDashboard({ onShowContacts }) {
  const [search, setSearch] = useState('')
  const normalizedSearch = search.trim().toLowerCase()

  const filteredCategories = useMemo(() => {
    if (!normalizedSearch) return categories
    return categories.filter(({ title, description, session }) => (
      title.toLowerCase().includes(normalizedSearch)
      || description.toLowerCase().includes(normalizedSearch)
      || session.guidance.toLowerCase().includes(normalizedSearch)
      || session.questions.some((item) => (
        item.question.toLowerCase().includes(normalizedSearch)
        || item.answer.toLowerCase().includes(normalizedSearch)
      ))
    ))
  }, [normalizedSearch])

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="mb-6">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Medical guidance</p>
        <h1 className="ui-text-page-title">First Aid</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
          Search the project’s reviewed first-aid topics. Open a category to see the source questions, guidance and references.
        </p>
      </header>

      <EmergencyBanner onShowContacts={onShowContacts} />

        <div className="mb-5 flex items-center gap-3 rounded-panel border border-app-border bg-app-surface px-4 py-3 shadow-card transition focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-primary/10">
        <Search size={19} className="shrink-0 text-text-secondary" aria-hidden="true" />
        <label htmlFor="first-aid-search" className="sr-only">Search first-aid categories and guidance</label>
        <input
          id="first-aid-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search bleeding, burns, CPR, or a question…"
          className="ui-input min-w-0 flex-1 border-0 bg-transparent px-0 py-0 text-sm shadow-none focus-visible:outline-none"
        />
        {search && (
          <button type="button" aria-label="Clear first-aid search" onClick={() => setSearch('')} className="rounded-md p-1 text-text-secondary transition hover:bg-app-background hover:text-text-primary">
            <X size={17} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="ui-text-section-title">First-aid categories</h2>
        <p className="text-xs text-text-secondary" aria-live="polite">{filteredCategories.length} of {categories.length} categories</p>
      </div>

      {filteredCategories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCategories.map((category) => {
            const Icon = category.icon
            return (
              <article key={category.sessionId} className="ui-card ui-card--interactive flex h-full flex-col p-5 sm:p-6">
                <span className="ui-icon mb-4 h-11 w-11 rounded-xl" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <h3 className="ui-text-card-title">{category.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{category.description}</p>
                <Link to={`/first-aid/${category.sessionId}`} className="ui-button ui-button--primary mt-5 w-full justify-between">
                  View Guidance<ArrowRight size={17} aria-hidden="true" />
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="ui-card px-5 py-12 text-center sm:py-14">
          <Search size={28} className="mx-auto mb-3 text-text-subtle" aria-hidden="true" />
          <h3 className="text-base font-semibold text-text-primary">No matching categories</h3>
          <p className="mt-2 text-sm text-text-secondary">Try a different category name or search term.</p>
          <button type="button" onClick={() => setSearch('')} className="mt-4 text-sm font-semibold text-brand-primary hover:text-brand-primary-hover">Clear search</button>
        </div>
      )}

      <p className="mt-6 text-xs leading-5 text-text-secondary">
        First-aid content is presented from the project knowledge base. It does not diagnose or replace professional care.
      </p>
    </main>
  )
}

function FirstAid() {
  const { categoryId } = useParams()
  const [showSOS, setShowSOS] = useState(false)
  const selectedCategory = categories.find((category) => category.sessionId === categoryId)

  if (categoryId && !selectedCategory) {
    return (
      <>
        <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center px-5 py-12">
          <h1 className="ui-text-page-title">First-aid topic not found</h1>
          <p className="mt-3 text-sm leading-6 text-text-secondary">Choose a category from the First Aid dashboard.</p>
          <Link to="/first-aid" className="ui-button ui-button--primary mt-5">Browse first-aid categories</Link>
        </main>
        <SOSModal isOpen={showSOS} onClose={() => setShowSOS(false)} />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      {selectedCategory
        ? <FirstAidDetail category={selectedCategory} onShowContacts={() => setShowSOS(true)} />
        : <FirstAidDashboard onShowContacts={() => setShowSOS(true)} />}
      <SOSModal isOpen={showSOS} onClose={() => setShowSOS(false)} />
    </div>
  )
}

export default FirstAid

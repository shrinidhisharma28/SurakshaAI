import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  Droplet,
  ExternalLink,
  HeartPulse,
  Phone,
  Search,
  Waves,
  X,
} from 'lucide-react'
import { faqSessions, medicalFaqSessions } from '../data/faqData'

const categories = [
  { id: 'flood-safety', label: 'Flood Safety', icon: Waves, description: 'Floodwater, warnings and recovery guidance.' },
  { id: 'medical-emergencies', label: 'Medical Emergencies', icon: HeartPulse, description: 'First-aid responses and when to get professional help.' },
  { id: 'water-food-safety', label: 'Drinking Water and Food Safety', icon: Droplet, description: 'Safe water, food and related health questions.' },
  { id: 'evacuation', label: 'Evacuation', icon: ArrowRight, description: 'Leaving safely, routes, shelters and returning.' },
  { id: 'earthquake-safety', label: 'Earthquake Safety', icon: Activity, description: 'What to do during shaking and afterward.' },
  { id: 'emergency-preparedness', label: 'Emergency Preparedness', icon: ClipboardCheck, description: 'Readiness, alerts and cross-hazard guidance.' },
]

const medicalSessionIds = new Set(medicalFaqSessions.map((session) => session.id))

const waterFoodQuestionIds = {
  floods: [6, 7, 8, 12, 15, 16],
  tsunamis: [20],
  'heat-waves': [6],
  'medical-dehydration': [1, 2, 3],
}

const evacuationQuestionIds = {
  floods: [1, 2, 3, 13, 14, 20],
  cyclones: [2, 3, 4, 5, 6, 7, 12, 13, 18, 19],
  earthquakes: [2, 3, 4, 5, 10, 15, 17, 19],
  landslides: [2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 18, 19, 20],
  tsunamis: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19],
  lightning: [1, 3, 5, 11, 12, 16],
  'heat-waves': [13, 14],
  'fire-accidents': [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 18, 19],
}

const additionalMedicalQuestionIds = {
  'heat-waves': [8, 9, 10, 16, 17, 20],
  'fire-accidents': [14, 15, 16, 17, 19],
}

function getQuestionCategories(session, item) {
  const result = []
  if (session.id === 'floods') result.push('flood-safety')
  if (session.id === 'earthquakes') result.push('earthquake-safety')
  if (medicalSessionIds.has(session.id) || (additionalMedicalQuestionIds[session.id] ?? []).includes(item.id)) {
    result.push('medical-emergencies')
  }
  if ((waterFoodQuestionIds[session.id] ?? []).includes(item.id)) result.push('water-food-safety')
  if ((evacuationQuestionIds[session.id] ?? []).includes(item.id)) result.push('evacuation')
  if (!result.length) result.push('emergency-preparedness')
  return result
}

const allQuestions = [...faqSessions, ...medicalFaqSessions].flatMap((session) => (
  session.questions.map((item) => ({
    ...item,
    sessionId: session.id,
    sessionTitle: session.title,
    guidance: session.guidance,
    sources: session.sources ?? [],
    categoryIds: getQuestionCategories(session, item),
  }))
))

function EmergencyBanner() {
  return (
    <section role="alert" className="mb-6 flex flex-col gap-3 rounded-panel border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-start gap-3">
        <HeartPulse size={20} className="mt-0.5 shrink-0 text-emergency" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold text-emergency">Medical FAQs do not replace professional care.</p>
          <p className="mt-1 text-sm leading-6 text-text-secondary">For immediate danger in India, call 112 and follow the emergency operator’s instructions.</p>
        </div>
      </div>
      <a href="tel:112" className="ui-button ui-button--emergency min-h-10 shrink-0 px-4 text-sm"><Phone size={16} aria-hidden="true" />Call 112</a>
    </section>
  )
}

function SourceLinks({ guidance, sources }) {
  return (
    <div className="mt-4 border-t border-app-border pt-3">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-text-secondary">
        <ExternalLink size={15} className="text-brand-primary" aria-hidden="true" />Information sources
      </p>
      {guidance && <p className="mt-2 text-xs leading-5 text-text-secondary">Reviewed guidance: {guidance}</p>}
      {sources.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
          {sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary underline decoration-brand-primary/30 underline-offset-2 hover:text-brand-primary-hover">
                {source.label}<ExternalLink size={12} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs leading-5 text-text-subtle">The project entry names its reviewed guidance but does not include a direct source link.</p>
      )}
    </div>
  )
}

function FAQ() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const normalizedSearch = search.trim().toLowerCase()

  const filteredQuestions = useMemo(() => allQuestions.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.categoryIds.includes(selectedCategory)
    if (!matchesCategory) return false
    if (!normalizedSearch) return true
    const sourceText = item.sources.map((source) => source.label).join(' ')
    return `${item.question} ${item.answer} ${item.sessionTitle} ${item.guidance} ${sourceText}`.toLowerCase().includes(normalizedSearch)
  }), [normalizedSearch, selectedCategory])

  const groupedQuestions = useMemo(() => {
    const groups = new Map()
    for (const item of filteredQuestions) {
      if (!groups.has(item.sessionId)) {
        groups.set(item.sessionId, {
          id: item.sessionId,
          title: item.sessionTitle,
          guidance: item.guidance,
          sources: item.sources,
          questions: [],
        })
      }
      groups.get(item.sessionId).questions.push(item)
    }
    return [...groups.values()]
  }, [filteredQuestions])

  const activeCategory = categories.find((category) => category.id === selectedCategory)

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Emergency information</p>
          <h1 className="ui-text-page-title">Frequently Asked Questions</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">Search reviewed questions and answers from the SurakshaAI project knowledge base. Use a category to narrow the topics.</p>
        </header>

        <EmergencyBanner />

        <div className="mb-5 flex items-center gap-3 rounded-panel border border-app-border bg-app-surface px-4 py-3 shadow-card transition focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-primary/10">
          <Search size={19} className="shrink-0 text-text-secondary" aria-hidden="true" />
          <label htmlFor="faq-search" className="sr-only">Search FAQ questions, answers and sources</label>
          <input
            id="faq-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search questions, answers, topics, or sources…"
            className="ui-input min-w-0 flex-1 border-0 bg-transparent px-0 py-0 text-sm shadow-none focus-visible:outline-none"
          />
          {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear FAQ search" className="rounded-md p-1 text-text-secondary hover:bg-app-background hover:text-text-primary"><X size={17} aria-hidden="true" /></button>}
        </div>

        <section className="mb-6" aria-labelledby="faq-category-title">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Browse by category</p>
              <h2 id="faq-category-title" className="ui-text-section-title mt-1">Emergency topics</h2>
            </div>
            <p className="text-xs text-text-secondary" aria-live="polite">{filteredQuestions.length} {filteredQuestions.length === 1 ? 'question' : 'questions'}{normalizedSearch ? ` matching “${search.trim()}”` : ''}</p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4" role="group" aria-label="FAQ category filters">
            <button type="button" aria-pressed={selectedCategory === 'all'} onClick={() => setSelectedCategory('all')} className={`ui-button min-h-11 justify-start rounded-control px-3 py-2 text-left text-sm ${selectedCategory === 'all' ? 'ui-button--primary' : 'ui-button--secondary'}`}>
              <CircleHelp size={17} aria-hidden="true" />All FAQs<span className="ml-auto text-xs opacity-80">{allQuestions.length}</span>
            </button>
            {categories.map(({ id, label, icon: Icon }) => {
              const count = allQuestions.filter((item) => item.categoryIds.includes(id)).length
              const selected = selectedCategory === id
              return (
                <button key={id} type="button" aria-pressed={selected} onClick={() => setSelectedCategory(id)} className={`ui-button min-h-11 justify-start rounded-control px-3 py-2 text-left text-sm ${selected ? 'ui-button--primary' : 'ui-button--secondary'}`}>
                  <Icon size={17} aria-hidden="true" /><span>{label}</span><span className="ml-auto shrink-0 text-xs opacity-80">{count}</span>
                </button>
              )
            })}
          </div>
        </section>

        {activeCategory && <p className="mb-4 text-sm leading-6 text-text-secondary">{activeCategory.description}</p>}

        {groupedQuestions.length ? (
          <div className="space-y-4">
            {groupedQuestions.map((group) => (
              <section key={group.id} className="ui-card overflow-hidden p-0" aria-labelledby={`faq-topic-${group.id}`}>
                <header className="border-b border-app-border bg-app-surface px-4 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 id={`faq-topic-${group.id}`} className="ui-text-card-title">{group.title}</h2>
                    <span className="rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary">{group.questions.length} {group.questions.length === 1 ? 'question' : 'questions'}</span>
                  </div>
                  <SourceLinks guidance={group.guidance} sources={group.sources} />
                </header>

                <div className="divide-y divide-app-border">
                  {group.questions.map((item) => (
                    <details key={`${group.id}-${item.id}`} className="group px-4 py-4 transition-colors open:bg-app-background/40 sm:px-6">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-sm font-semibold leading-6 text-text-primary marker:hidden transition-colors hover:text-brand-primary focus-visible:rounded-lg">
                        <span>{item.question}</span>
                        <ChevronDown size={18} className="shrink-0 text-brand-primary transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className="mt-3 border-l-2 border-brand-secondary/50 pl-4 text-sm leading-7 text-text-secondary">{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section className="ui-card px-5 py-12 text-center">
            <Search size={28} className="mx-auto mb-3 text-text-subtle" aria-hidden="true" />
            <h2 className="text-base font-semibold text-text-primary">No matching FAQs found</h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">Try a different keyword or choose another category.</p>
            <button type="button" onClick={() => { setSearch(''); setSelectedCategory('all') }} className="ui-button ui-button--quiet mt-4 min-h-10 px-3 text-sm">Clear search and filters</button>
          </section>
        )}

        <footer className="mt-8 flex flex-col gap-2 border-t border-app-border pt-5 text-xs leading-5 text-text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>Emergency guidance can vary by location. Follow current instructions from local authorities and emergency services.</p>
          <Link to="/disaster-safety" className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-primary hover:text-brand-primary-hover">Open Disaster Safety<ArrowRight size={14} aria-hidden="true" /></Link>
        </footer>
      </main>
    </div>
  )
}

export default FAQ

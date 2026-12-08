import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Search, X, ChevronDown, ShieldCheck } from 'lucide-react'
import Navbar from '../components/Navbar'
import { faqSessions } from '../data/faqData'

function FAQ() {
  const [search, setSearch] = useState('')
  const normalizedSearch = search.trim().toLowerCase()

  const filteredSessions = useMemo(() => {
    return faqSessions
      .map((session) => ({
        ...session,
        questions: session.questions.filter((item) => {
          if (!normalizedSearch) return true
          return (
            item.question.toLowerCase().includes(normalizedSearch) ||
            item.answer.toLowerCase().includes(normalizedSearch) ||
            session.title.toLowerCase().includes(normalizedSearch)
          )
        }),
      }))
      .filter((session) => session.questions.length > 0)
  }, [normalizedSearch])

  const resultCount = filteredSessions.reduce(
    (total, session) => total + session.questions.length,
    0
  )

  return (
    <div className="min-h-screen bg-[#080D19] text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-6 sm:py-12">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-blue-400"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="mb-8">
          <div className="mb-4 flex items-center gap-2 text-blue-400">
            <ShieldCheck size={22} />
            <span className="text-sm font-semibold tracking-widest">SURAKSHAAI</span>
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
            Browse practical guidance for different emergency situations.
          </p>
        </div>

        <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#101C32] px-4 py-3 transition focus-within:border-blue-500">
          <Search size={20} className="shrink-0 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search questions, answers or emergency topics..."
            aria-label="Search FAQs"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="text-slate-400 transition hover:text-white"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-500" aria-live="polite">
            {resultCount} {resultCount === 1 ? 'question' : 'questions'} found
            {normalizedSearch ? ` for “${search.trim()}”` : ''}
          </p>
          <p className="text-xs text-slate-500">
            {faqSessions.length} emergency topics
          </p>
        </div>

        {filteredSessions.length > 0 ? (
          <div className="space-y-5">
            {filteredSessions.map((session) => (
              <section
                key={session.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0D1729]"
              >
                <div className="border-b border-slate-800 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-white sm:text-xl">
                      {session.title}
                    </h2>
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                      {session.questions.length} questions
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Reviewed guidance: {session.guidance}
                  </p>
                </div>

                <div className="divide-y divide-slate-800">
                  {session.questions.map((item) => (
                    <details key={`${session.id}-${item.id}`} className="group px-5 py-4 sm:px-6">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium leading-6 text-slate-200 marker:hidden">
                        <span>{item.question}</span>
                        <ChevronDown
                          size={18}
                          className="shrink-0 text-blue-400 transition-transform group-open:rotate-180"
                        />
                      </summary>
                      <p className="mt-3 border-l-2 border-blue-500/50 pl-4 text-sm leading-7 text-slate-400">
                        {item.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-[#101C32] px-5 py-12 text-center">
            <Search size={30} className="mx-auto mb-4 text-slate-600" />
            <h2 className="font-semibold text-white">No matching FAQs found</h2>
            <p className="mt-2 text-sm text-slate-400">
              Try another keyword or search for a different emergency topic.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-5 text-sm font-medium text-blue-400 transition hover:text-blue-300"
            >
              Clear search
            </button>
          </div>
        )}

        <p className="mt-8 text-xs leading-6 text-slate-600">
          Emergency guidance can vary by location. Follow current instructions
          from local authorities and emergency services.
        </p>
      </main>
    </div>
  )
}

export default FAQ


import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, Search, X } from 'lucide-react'
import Navbar from '../components/Navbar'

const questions = [
  {
    question: 'What is SurakshaAI?',
    answer:
      'SurakshaAI is an AI-powered emergency assistance platform designed to provide reliable emergency-response guidance.',
  },
  {
    question: 'How does the AI assistant work?',
    answer:
      'The assistant will use verified emergency-response information to provide relevant guidance based on your situation.',
  },
  {
    question: 'Can SurakshaAI replace emergency services?',
    answer:
      'No. SurakshaAI is an assistance tool and does not replace emergency responders, medical professionals or official emergency services.',
  },
  {
    question: 'What should I do during an immediate emergency?',
    answer:
      'Prioritize your immediate safety and contact the appropriate emergency service. In India, dial 112 for general emergencies.',
  },
  {
    question: 'Where does SurakshaAI get its information?',
    answer:
      'The project aims to use verified government, public safety and other authoritative emergency-response sources.',
  },
]

function FAQ() {
  const [search, setSearch] = useState('')

  const filteredQuestions = questions.filter((item) => {
    const searchText = search.toLowerCase().trim()

    return (
      item.question.toLowerCase().includes(searchText) ||
      item.answer.toLowerCase().includes(searchText)
    )
  })

  return (
    <div className="min-h-screen bg-[#080D19] text-white">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-12">

        {/* Back Navigation */}
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-blue-400"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* Heading */}
        <div className="mb-8">
          <div className="mb-4 flex items-center gap-2 text-blue-400">
            <ShieldCheck size={22} />

            <span className="text-sm font-semibold tracking-widest">
              SURAKSHAAI
            </span>
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Frequently Asked Questions
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-400 sm:text-base">
            Find answers about SurakshaAI and its emergency
            assistance features.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#101C32] px-4 py-3 transition focus-within:border-blue-500">

          <Search size={20} className="shrink-0 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search frequently asked questions..."
            aria-label="Search frequently asked questions"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="text-slate-400 transition hover:text-white"
            >
              <X size={18} />
            </button>
          )}

        </div>

        {/* Search Results Count */}
        <p className="mb-4 text-xs text-slate-500">
          {filteredQuestions.length} questions found
        </p>

        {/* FAQ Questions */}
        <div className="space-y-4">

          {filteredQuestions.length > 0 ? (

            filteredQuestions.map((item, index) => (
              <details
                key={item.question}
                className="group rounded-xl border border-slate-800 bg-[#101C32] p-5 transition hover:border-slate-700"
              >
                <summary className="cursor-pointer list-none font-semibold text-slate-100">
                  <div className="flex items-center justify-between gap-4">
                    <span>{item.question}</span>

                    <span className="shrink-0 text-xl text-blue-400 transition group-open:rotate-45">
                      +
                    </span>
                  </div>
                </summary>

                <p className="mt-4 border-t border-slate-700 pt-4 text-sm leading-7 text-slate-400">
                  {item.answer}
                </p>
              </details>
            ))

          ) : (

            <div className="rounded-xl border border-slate-800 bg-[#101C32] px-5 py-12 text-center">

              <Search
                size={32}
                className="mx-auto mb-4 text-slate-600"
              />

              <h3 className="font-semibold text-white">
                No questions found
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Try searching with different keywords.
              </p>

              <button
                onClick={() => setSearch('')}
                className="mt-5 text-sm font-medium text-blue-400 hover:text-blue-300"
              >
                Clear Search
              </button>

            </div>

          )}

        </div>

      </main>
    </div>
  )
}

export default FAQ

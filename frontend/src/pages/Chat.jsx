
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  MessageCircle,
  Send,
  ShieldCheck,
  LoaderCircle,
  FileText,
  AlertCircle
} from 'lucide-react'
import { useState } from 'react'

const API_URL = 'http://127.0.0.1:8000/api/chat/retrieve'

function Chat() {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to SurakshaAI. Tell me what is happening, and I will retrieve relevant emergency guidance from our knowledge base.',
      results: []
    }
  ])

  async function handleSubmit(event) {
    event.preventDefault()

    const query = message.trim()

    if (!query || loading) return

    setError('')
    setMessage('')

    setMessages(previous => [
      ...previous,
      {
        role: 'user',
        content: query
      }
    ])

    setLoading(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query,
          top_k: 3
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.detail || 'Unable to retrieve information.'
        )
      }

      const data = await response.json()

      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: data.results.length
            ? 'Here is the relevant information retrieved from the knowledge base.'
            : 'No relevant information was retrieved from the knowledge base.',
          results: data.results
        }
      ])
    } catch (err) {
      setError(err.message || 'Could not connect to SurakshaAI backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-bold uppercase tracking-wide text-text-secondary">
          Retrieved information
        </h4>
        <span className="text-xs text-text-secondary">
          {results.length} results
        </span>
      </div>

      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-5">
        <div className="mx-auto flex max-w-4xl items-center justify-between">

            <span className="rounded-full bg-brand-primary-soft px-2.5 py-1 text-xs font-semibold text-brand-primary">
              Similarity: {Number(result.similarity).toFixed(3)}
            </span>
          </div>

          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-text-primary">
            {result.text}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-app-border pt-3 text-xs text-text-secondary">
            {result.source && (
              <span>
                Source: <strong className="font-medium text-text-primary">{result.source}</strong>
              </span>
            )}

            {result.page != null && (
              <span>
                Page: <strong className="font-medium text-text-primary">{result.page}</strong>
              </span>
            )}

        {/* Heading */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15">
            <MessageCircle className="text-blue-400" size={28} />
          </div>
        </article>
      ))}

      <p className="text-xs leading-5 text-text-secondary">
        These are retrieved document passages, not AI-generated answers.
        Similarity scores indicate vector similarity, not factual accuracy.
      </p>
    </div>
  )
}

          <p className="mt-3 text-sm text-slate-400">
            Describe your emergency or ask for safety guidance.
          </p>

          <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            RAG Knowledge Retrieval Mode
          </span>
        </div>

        {/* Conversation */}
        <div className="flex-1 space-y-6 rounded-2xl border border-slate-800 bg-[#101C32] p-5">

          {messages.map((item, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                item.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >

              {item.role === 'assistant' && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/20">
                  <ShieldCheck size={20} className="text-blue-400" />
                </div>
              )}

              <div className={`min-w-0 max-w-[90%] space-y-3 ${
                item.role === 'user' ? 'items-end' : ''
              }`}>

                <div className={`rounded-xl p-4 ${
                  item.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#17253B] text-slate-200'
                }`}>
                  <p className="whitespace-pre-wrap text-sm leading-7">
                    {item.content}
                  </p>
                </div>

                {/* Retrieved results */}
                {item.role === 'assistant' &&
                  item.results?.length > 0 && (
                    <div className="space-y-3">

                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                        Retrieved Information
                      </p>

                      {item.results.map((result, resultIndex) => (
                        <div
                          key={resultIndex}
                          className="rounded-xl border border-slate-700 bg-[#0B1527] p-4"
                        >
                          <div className="mb-3 flex items-center gap-2 text-blue-300">
                            <FileText size={16} />
                            <span className="text-xs font-semibold">
                              Result {resultIndex + 1}
                            </span>
                          </div>

                          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                            {result.text}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-700 pt-3 text-xs text-slate-400">

                            <span className="flex items-center gap-1">
                              <FileText size={13} />
                              {result.source || 'Unknown source'}
                            </span>

                            {result.page != null && (
                              <span>
                                Page {result.page}
                              </span>
                            )}

                            <span>
                              Similarity: {(result.similarity * 100).toFixed(1)}%
                            </span>

                          </div>
                        </div>
                      ))}

                    </div>
                  )}

              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-center gap-3 text-sm text-blue-300">
              <LoaderCircle size={20} className="animate-spin" />
              Searching the emergency knowledge base...
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-xs leading-5 text-slate-500">
            If you are in immediate danger, contact emergency services directly.
            In India, dial 112. Retrieved information should not replace
            emergency responders or professional medical care.
          </p>

          <a
            href="tel:112"
            className="ui-button ui-button--emergency min-h-10 shrink-0 px-4 text-sm"
          >
            <HeartPulse size={17} aria-hidden="true" />
            Call 112
          </a>
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="mt-5 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#101C32] p-3"
        >
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            disabled={loading}
            placeholder="Describe your situation..."
            className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-500 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!message.trim() || loading}
            aria-label="Send message"
            className="rounded-lg bg-blue-600 p-3 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading
              ? <LoaderCircle size={19} className="animate-spin" />
              : <Send size={19} />
            }
          </button>
        </form>

        <p className="mt-3 text-center text-xs text-slate-600">
          Powered by SurakshaAI RAG retrieval · LLM generation not yet enabled
        </p>

              {messages.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                  <Clock3 size={14} aria-hidden="true" />
                  {messages.filter((item) => item.role === 'user').length} messages
                </span>
              )}
            </div>

            <div
              className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6"
              aria-live="polite"
              aria-relevant="additions text"
            >
              {messages.length === 0 ? (
                <div className="mx-auto max-w-3xl py-3 sm:py-5">
                  <div className="mb-6 text-center">
                    <span className="ui-icon mx-auto mb-4 h-14 w-14 rounded-2xl" aria-hidden="true">
                      <ShieldCheck size={28} />
                    </span>

                    <h2 className="text-xl font-bold text-text-primary sm:text-2xl">
                      How can I help you during this emergency?
                    </h2>

                    <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-text-secondary">
                      Ask a question to search the SurakshaAI emergency
                      knowledge base. The system will display matching
                      document passages and their sources.
                    </p>
                  </div>

                  <div>
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-text-secondary">
                      Suggested prompts
                    </h3>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {suggestedPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => choosePrompt(prompt)}
                          className="ui-card--interactive flex min-h-12 items-center justify-between gap-3 rounded-control border border-app-border bg-app-surface px-3.5 py-2.5 text-left text-sm font-medium text-text-primary transition-colors hover:bg-brand-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <span>{prompt}</span>

                          <ArrowRight
                            size={16}
                            className="shrink-0 text-brand-primary"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((item) => (
                  <AssistantMessage
                    key={item.id}
                    message={item}
                  />
                ))
              )}

              {isSending && (
                <div
                  className="flex items-center gap-3 text-sm text-text-secondary"
                  role="status"
                  aria-live="polite"
                >
                  <LoaderCircle
                    size={18}
                    className="animate-spin text-brand-primary"
                    aria-hidden="true"
                  />
                  Searching the emergency knowledge base…
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-app-border bg-app-background/70 p-3 sm:p-4"
            >
              <label htmlFor="assistant-message" className="sr-only">
                Describe what is happening
              </label>

              <div className="flex items-end gap-2 rounded-panel border border-app-border bg-app-surface p-2 shadow-card focus-within:border-brand-secondary">
                <textarea
                  id="assistant-message"
                  ref={inputRef}
                  rows={2}
                  maxLength={1000}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      void submitMessage(message)
                    }
                  }}
                  placeholder="Describe what is happening…"
                  disabled={isSending}
                  className="ui-input max-h-36 min-h-[3.5rem] flex-1 resize-y border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:outline-none"
                />

                <button
                  type="submit"
                  disabled={!message.trim() || isSending}
                  aria-label="Send message"
                  className="ui-button ui-button--primary h-11 min-h-11 w-11 shrink-0 rounded-xl p-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSending ? (
                    <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Send size={18} aria-hidden="true" />
                  )}
                </button>
              </div>

              <p className="mt-2 px-1 text-[0.68rem] leading-4 text-text-secondary">
                Questions are sent to the local FastAPI retrieval endpoint.
                Conversation history is not saved.
              </p>
            </form>
          </section>

          <aside
            className="space-y-4"
            aria-label="Assistant response information"
          >
            <section className="ui-card p-5" aria-labelledby="response-format-title">
              <div className="mb-2 flex items-center gap-2">
                <ShieldCheck
                  size={18}
                  className="text-brand-primary"
                  aria-hidden="true"
                />

                <h2 id="response-format-title" className="text-sm font-semibold text-text-primary">
                  Retrieval information
                </h2>
              </div>

              <p className="text-xs leading-5 text-text-secondary">
                The current RAG system returns:
              </p>

              <ul className="mt-3 space-y-2">
                {[
                  'Retrieved document text',
                  'Source PDF filename',
                  'PDF page number',
                  'Chunk index',
                  'Similarity score',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-5 text-text-primary"
                  >
                    <Check
                      size={14}
                      className="mt-0.5 shrink-0 text-brand-secondary"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <AssessmentPreview onOptionSelect={submitAssessmentChoice} />

            <section
              className="rounded-card border border-app-border bg-app-surface p-4"
              aria-label="Backend capability note"
            >
              <div className="flex items-center gap-2">
                <CircleAlert
                  size={16}
                  className="text-brand-primary"
                  aria-hidden="true"
                />

                <p className="text-xs font-semibold text-text-primary">
                  Current backend capability
                </p>
              </div>

              <p className="mt-2 text-xs leading-5 text-text-secondary">
                <code className="rounded bg-app-background px-1 py-0.5">
                  POST /api/chat/retrieve
                </code>{' '}
                searches the ChromaDB knowledge base and returns the
                top matching document chunks. LLM answer generation
                has not yet been integrated.
              </p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default Chat

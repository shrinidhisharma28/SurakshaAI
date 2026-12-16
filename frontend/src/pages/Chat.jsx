
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CircleAlert,
  Clock3,
  FileText,
  HeartPulse,
  LoaderCircle,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  UserRound,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { checkBackendHealth } from '../api/backend'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const CHAT_API_URL = `${API_BASE_URL}/api/chat/retrieve`

const suggestedPrompts = [
  'Someone is bleeding.',
  'Someone is unconscious.',
  'I am trapped during a flood.',
  'Someone has been bitten by a snake.',
  'How do I perform CPR?',
  'There is a fire nearby.',
]

const sampleAssessmentQuestions = [
  'Is the person conscious?',
  'Is the person breathing?',
  'Is there heavy bleeding?',
]

const assessmentOptions = ['Yes', 'No', 'Not sure']

function BackendStatus({ status }) {
  const label =
    status === 'checking'
      ? 'Checking backend…'
      : status === 'online'
        ? 'Backend online'
        : 'Backend offline'

  const Icon =
    status === 'checking'
      ? LoaderCircle
      : status === 'online'
        ? Wifi
        : WifiOff

  const colorClass =
    status === 'checking'
      ? 'border-app-border bg-app-surface text-text-secondary'
      : status === 'online'
        ? 'border-brand-primary/20 bg-brand-primary-soft text-brand-primary'
        : 'border-emergency/20 bg-emergency-soft text-emergency'

  return (
    <span
      role="status"
      aria-live="polite"
      title="Checks whether the FastAPI backend is reachable."
      className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs font-semibold ${colorClass}`}
    >
      <Icon
        size={16}
        className={status === 'checking' ? 'animate-spin' : ''}
        aria-hidden="true"
      />
      {label}
    </span>
  )
}

function RetrievalResults({ results }) {
  if (!results || results.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-app-border bg-app-background p-4">
        <p className="text-sm text-text-secondary">
          No document passages were returned for this question.
          The current knowledge base may not contain the required information.
        </p>
      </div>
    )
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

      {results.map((result, index) => (
        <article
          key={`${result.source}-${result.page}-${result.chunk_index}-${index}`}
          className="rounded-xl border border-app-border bg-app-background p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary">
              <FileText size={14} aria-hidden="true" />
              Result {index + 1}
            </span>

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

            {result.chunk_index != null && (
              <span>
                Chunk: <strong className="font-medium text-text-primary">{result.chunk_index}</strong>
              </span>
            )}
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

function AssistantMessage({ message }) {
  if (message.role === 'user') {
    return (
      <div className="flex min-w-0 justify-end gap-3">
        <div className="max-w-[85%] break-words rounded-2xl rounded-br-md bg-brand-primary px-4 py-3 text-sm leading-6 text-white shadow-card sm:px-5">
          {message.content}
        </div>

        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-primary-soft text-brand-primary"
          aria-hidden="true"
        >
          <UserRound size={18} />
        </span>
      </div>
    )
  }

  const isError = message.role === 'service-status'

  return (
    <div className="flex min-w-0 items-start gap-3">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary"
        aria-hidden="true"
      >
        <ShieldCheck size={19} />
      </span>

      <div
        className={`min-w-0 max-w-[min(100%,44rem)] rounded-2xl rounded-tl-md border p-4 shadow-card sm:p-5 ${
          isError
            ? 'border-emergency/20 bg-emergency-soft'
            : 'border-app-border bg-app-surface'
        }`}
      >
        <p
          className={`text-xs font-bold uppercase tracking-wide ${
            isError ? 'text-emergency' : 'text-brand-primary'
          }`}
        >
          {isError ? 'Service status' : 'SurakshaAI · RAG retrieval'}
        </p>

        <p className="mt-2 text-sm leading-6 text-text-primary">
          {message.content}
        </p>

        {!isError && <RetrievalResults results={message.results} />}

        {isError && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
            <Link
              to="/first-aid"
              className="inline-flex items-center gap-1 text-brand-primary hover:text-brand-primary-hover"
            >
              Browse First Aid
              <ArrowRight size={15} aria-hidden="true" />
            </Link>

            <Link
              to="/disaster-safety"
              className="inline-flex items-center gap-1 text-brand-primary hover:text-brand-primary-hover"
            >
              Browse Disaster Safety
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function AssessmentPreview({ onOptionSelect }) {
  const [answers, setAnswers] = useState({})

  function chooseAnswer(question, answer) {
    setAnswers((current) => ({
      ...current,
      [question]: answer,
    }))

    onOptionSelect(question, answer)
  }

  return (
    <section className="ui-card p-5" aria-labelledby="assessment-preview-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2
          id="assessment-preview-title"
          className="text-sm font-semibold text-text-primary"
        >
          Follow-up assessment UI
        </h2>

        <span className="rounded-full bg-app-background px-2.5 py-1 text-[0.68rem] font-semibold text-text-secondary">
          Example only
        </span>
      </div>

      <p className="mb-4 text-xs leading-5 text-text-secondary">
        This is a UI preview. Selecting an option sends it as a query to the
        document retrieval service. It does not perform a medical assessment.
      </p>

      <div className="space-y-4">
        {sampleAssessmentQuestions.map((question) => (
          <fieldset key={question} className="border-t border-app-border pt-3">
            <legend className="text-xs font-medium leading-5 text-text-primary">
              {question}
            </legend>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {assessmentOptions.map((option) => {
                const selected = answers[question] === option

                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => chooseAnswer(question, option)}
                    className={`ui-button min-h-9 rounded-full px-3 py-1.5 text-xs ${
                      selected
                        ? 'ui-button--primary'
                        : 'ui-button--secondary'
                    }`}
                  >
                    {selected && (
                      <Check size={13} className="mr-1 inline" aria-hidden="true" />
                    )}
                    {option}
                  </button>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </section>
  )
}

function Chat() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [isSending, setIsSending] = useState(false)

  const [backendStatus, setBackendStatus] = useState(() =>
    typeof navigator !== 'undefined' && navigator.onLine
      ? 'checking'
      : 'offline'
  )

  const inputRef = useRef(null)
  const messageId = useRef(0)

  // Check backend availability.
  useEffect(() => {
    let active = true
    let activeController

    async function refreshHealth() {
      if (!navigator.onLine) {
        if (active) setBackendStatus('offline')
        return
      }

      activeController?.abort()

      const requestController = new AbortController()
      activeController = requestController

      let timedOut = false

      const requestTimeout = window.setTimeout(() => {
        timedOut = true
        requestController.abort()
      }, 5000)

      try {
        await checkBackendHealth(requestController.signal)

        if (active) {
          setBackendStatus('online')
        }
      } catch (error) {
        if (active && (error.name !== 'AbortError' || timedOut)) {
          setBackendStatus('offline')
        }
      } finally {
        window.clearTimeout(requestTimeout)
      }
    }

    const handleOnline = () => {
      setBackendStatus('checking')
      void refreshHealth()
    }

    const handleOffline = () => {
      activeController?.abort()
      setBackendStatus('offline')
    }

    void refreshHealth()

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      active = false
      activeController?.abort()

      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Send the question to FastAPI and retrieve document passages.
  async function submitMessage(text) {
    const content = text.trim()

    if (!content || isSending) return

    messageId.current += 1

    const currentId = messageId.current

    const userMessage = {
      id: `user-${currentId}`,
      role: 'user',
      content,
    }

    setMessages((current) => [...current, userMessage])
    setMessage('')
    setIsSending(true)

    try {
      const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: content,
          top_k: 3,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || `Backend request failed (${response.status})`
        )
      }

      if (!Array.isArray(data.results)) {
        throw new Error('The backend returned an unexpected response format.')
      }

      setBackendStatus('online')

      const assistantMessage = {
        id: `assistant-${currentId}`,
        role: 'assistant',
        content:
          data.results.length > 0
            ? `Retrieved ${data.results.length} document passages for your question.`
            : 'The retrieval service did not return any document passages for this question.',
        results: data.results,
      }

      setMessages((current) => [...current, assistantMessage])
    } catch (error) {
      // A network failure usually means the backend cannot be reached.
      if (error instanceof TypeError) {
        setBackendStatus('offline')
      }

      const errorMessage = {
        id: `error-${currentId}`,
        role: 'service-status',
        content: `Unable to retrieve information. ${error.message}`,
      }

      setMessages((current) => [...current, errorMessage])
    } finally {
      setIsSending(false)
      inputRef.current?.focus()
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    void submitMessage(message)
  }

  function choosePrompt(prompt) {
    setMessage(prompt)
    inputRef.current?.focus()
  }

  function startNewConversation() {
    setMessages([])
    setMessage('')
    inputRef.current?.focus()
  }

  function submitAssessmentChoice(question, answer) {
    void submitMessage(`${question} ${answer}.`)
  }

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 border-b border-app-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">
              Emergency support
            </p>

            <h1 className="ui-text-page-title">
              AI Emergency Assistant
            </h1>

            <p className="mt-1 text-sm text-text-secondary">
              Retrieve emergency information from the SurakshaAI knowledge base.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <BackendStatus status={backendStatus} />

            <button
              type="button"
              onClick={startNewConversation}
              disabled={isSending}
              className="ui-button ui-button--secondary min-h-10 px-3 text-sm"
            >
              <Plus size={17} aria-hidden="true" />
              New conversation
            </button>
          </div>
        </header>

        <div
          role="alert"
          className="mb-6 flex flex-col gap-3 rounded-panel border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0 text-emergency"
              aria-hidden="true"
            />

            <div>
              <p className="text-sm font-bold text-emergency">
                Immediate danger? Call emergency services.
              </p>

              <p className="mt-1 text-sm leading-6 text-text-secondary">
                In India, call 112. This assistant cannot dispatch help.
                It currently retrieves document information and does not
                generate AI medical or emergency instructions.
              </p>
            </div>
          </div>

          <a
            href="tel:112"
            className="ui-button ui-button--emergency min-h-10 shrink-0 px-4 text-sm"
          >
            <HeartPulse size={17} aria-hidden="true" />
            Call 112
          </a>
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section
            className="ui-card flex min-h-[34rem] flex-col overflow-hidden p-0"
            aria-label="Assistant conversation"
          >
            <div className="flex items-center justify-between gap-3 border-b border-app-border px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="ui-icon h-9 w-9 rounded-xl" aria-hidden="true">
                  <MessageCircle size={18} />
                </span>

                <div>
                  <h2 className="text-sm font-semibold text-text-primary">
                    Conversation
                  </h2>

                  <p className="text-xs text-text-secondary">
                    Current page session only · not saved
                  </p>
                </div>
              </div>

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

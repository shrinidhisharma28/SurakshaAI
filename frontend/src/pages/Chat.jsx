import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock3,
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
import { checkBackendHealth, retrieveEmergencyInformation } from '../api/backend'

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
  const label = status === 'checking'
    ? 'Checking backend…'
    : status === 'online'
      ? 'Backend online'
      : 'Backend offline'
  const Icon = status === 'checking' ? LoaderCircle : status === 'online' ? Wifi : WifiOff
  const colorClass = status === 'checking'
    ? 'border-app-border bg-app-surface text-text-secondary'
    : status === 'online'
      ? 'border-brand-primary/20 bg-brand-primary-soft text-brand-primary'
      : 'border-emergency/20 bg-emergency-soft text-emergency'

  return (
    <span
      role="status"
      aria-live="polite"
      title="This status reflects the FastAPI health endpoint; a retrieval request reports its own errors in the conversation."
      className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs font-semibold ${colorClass}`}
    >
      <Icon size={16} className={status === 'checking' ? 'animate-spin' : ''} aria-hidden="true" />
      {label}
    </span>
  )
}

function RetrievedKnowledge({ retrieval }) {
  const results = retrieval?.results ?? []
  return (
    <div className="mt-4 space-y-3">
      {results.length > 0 && (
        <p className="text-xs leading-5 text-text-secondary">
          These are excerpts retrieved from the indexed knowledge pack. They are not generated or personalized advice.
        </p>
      )}
      {results.map((result, index) => {
        const similarity = Number(result.similarity)
        return (
          <article key={`${result.source ?? 'source'}-${result.page ?? 'page'}-${result.chunk_index ?? index}-${index}`} className="rounded-xl border border-app-border bg-app-background/60 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-brand-primary">Source {index + 1}</h4>
                <p className="mt-1 break-all text-xs text-text-secondary">{result.source || 'Local knowledge source'}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.page != null && <span className="rounded-full bg-app-surface px-2.5 py-1 text-[0.68rem] font-medium text-text-secondary">Page {result.page}</span>}
                {result.chunk_index != null && <span className="rounded-full bg-app-surface px-2.5 py-1 text-[0.68rem] font-medium text-text-secondary">Chunk {result.chunk_index + 1}</span>}
                {Number.isFinite(similarity) && <span className="rounded-full bg-brand-primary-soft px-2.5 py-1 text-[0.68rem] font-medium text-brand-primary">Similarity {similarity.toFixed(2)}</span>}
              </div>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-text-primary">{result.text}</p>
          </article>
        )
      })}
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
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-primary-soft text-brand-primary" aria-hidden="true">
          <UserRound size={18} />
        </span>
      </div>
    )
  }

  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary" aria-hidden="true">
        <ShieldCheck size={19} />
      </span>
      <div className={`min-w-0 max-w-[min(100%,44rem)] rounded-2xl rounded-tl-md border p-4 shadow-card sm:p-5 ${message.role === 'service-status' ? 'border-emergency/20 bg-emergency-soft' : 'border-app-border bg-app-surface'}`}>
        <p className={`text-xs font-bold uppercase tracking-wide ${message.role === 'service-status' ? 'text-emergency' : 'text-brand-primary'}`}>
          {message.role === 'service-status' ? 'Retrieval service status' : message.role === 'loading' ? 'Searching local knowledge' : 'Knowledge base retrieval'}
        </p>
        <p className="mt-2 text-sm leading-6 text-text-primary">{message.content}</p>
        {message.role === 'loading' && <LoaderCircle size={18} className="mt-3 animate-spin text-brand-primary" aria-label="Searching" />}
        {message.retrieval && <RetrievedKnowledge retrieval={message.retrieval} />}
        {message.role === 'service-status' && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
            <Link to="/first-aid" className="inline-flex items-center gap-1 text-brand-primary hover:text-brand-primary-hover">
              Browse First Aid<ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link to="/disaster-safety" className="inline-flex items-center gap-1 text-brand-primary hover:text-brand-primary-hover">
              Browse Disaster Safety<ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function AssessmentPreview() {
  const [answers, setAnswers] = useState({})

  function chooseAnswer(question, answer) {
    setAnswers((current) => ({ ...current, [question]: answer }))
  }

  return (
    <section className="ui-card p-5" aria-labelledby="assessment-preview-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="assessment-preview-title" className="text-sm font-semibold text-text-primary">Follow-up assessment UI</h2>
        <span className="rounded-full bg-app-background px-2.5 py-1 text-[0.68rem] font-semibold text-text-secondary">Example only</span>
      </div>
      <p className="mb-4 text-xs leading-5 text-text-secondary">
        Preview of the selectable format requested. These answers are not assessed, sent to an AI, or saved.
      </p>
      <div className="space-y-4">
        {sampleAssessmentQuestions.map((question) => (
          <fieldset key={question} className="border-t border-app-border pt-3">
            <legend className="text-xs font-medium leading-5 text-text-primary">{question}</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {assessmentOptions.map((option) => {
                const selected = answers[question] === option
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => chooseAnswer(question, option)}
                    className={`ui-button min-h-9 rounded-full px-3 py-1.5 text-xs ${selected ? 'ui-button--primary' : 'ui-button--secondary'}`}
                  >
                    {selected && <Check size={13} className="mr-1 inline" aria-hidden="true" />}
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
  const [backendStatus, setBackendStatus] = useState(() =>
    typeof navigator !== 'undefined' && navigator.onLine ? 'checking' : 'offline'
  )
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef(null)
  const messageId = useRef(0)
  const retrievalController = useRef(null)

  useEffect(() => {
    let active = true
    let activeController

    async function refreshHealth() {
      if (!navigator.onLine) return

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
        if (active) setBackendStatus('online')
      } catch (error) {
        if (active && (error.name !== 'AbortError' || timedOut)) setBackendStatus('offline')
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
      retrievalController.current?.abort()
      retrievalController.current = null
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  async function submitMessage(text) {
    const content = text.trim()
    if (!content || isLoading) return

    messageId.current += 1
    const currentMessageId = messageId.current
    const userMessage = {
      id: `user-${currentMessageId}`,
      role: 'user',
      content,
    }
    const responseId = `response-${currentMessageId}`
    const pendingMessage = {
      id: responseId,
      role: 'loading',
      content: 'Searching the indexed emergency knowledge pack…',
    }

    setMessages((current) => [...current, userMessage, pendingMessage])
    setMessage('')
    setIsLoading(true)

    const controller = new AbortController()
    retrievalController.current = controller
    let timedOut = false
    const timeout = window.setTimeout(() => {
      timedOut = true
      controller.abort()
    }, 120000)

    try {
      const retrieval = await retrieveEmergencyInformation(content, 3, controller.signal)
      setBackendStatus('online')
      const assistantMessage = retrieval.results.length > 0
        ? {
          id: responseId,
          role: 'assistant',
          content: `Found ${retrieval.results.length} matching excerpt${retrieval.results.length === 1 ? '' : 's'} in the indexed emergency knowledge pack. These are source materials, not personalized medical advice.`,
          retrieval,
        }
        : {
          id: responseId,
          role: 'assistant',
          content: 'No matching excerpts were found in the indexed knowledge pack. Try different wording or browse the First Aid and Disaster Safety guides below.',
          retrieval,
        }
      setMessages((current) => current.map((item) => item.id === responseId ? assistantMessage : item))
    } catch (error) {
      if (controller.signal.aborted && !timedOut) return
      const contentMessage = timedOut
        ? 'The knowledge search took too long to respond. Please try again when the local knowledge service is ready.'
        : error.message || 'The knowledge search could not reach the backend.'
      setMessages((current) => current.map((item) => item.id === responseId
        ? { id: responseId, role: 'service-status', content: contentMessage }
        : item))
    } finally {
      window.clearTimeout(timeout)
      if (retrievalController.current === controller) {
        retrievalController.current = null
        setIsLoading(false)
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    submitMessage(message)
  }

  function choosePrompt(prompt) {
    setMessage(prompt)
    inputRef.current?.focus()
  }

  function startNewConversation() {
    retrievalController.current?.abort()
    retrievalController.current = null
    setIsLoading(false)
    setMessages([])
    setMessage('')
    inputRef.current?.focus()
  }

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 border-b border-app-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Emergency support</p>
            <h1 className="ui-text-page-title">AI Emergency Assistant</h1>
            <p className="mt-1 text-sm text-text-secondary">An emergency-focused interface for structured, interactive guidance.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <BackendStatus status={backendStatus} />
            <button type="button" onClick={startNewConversation} className="ui-button ui-button--secondary min-h-10 px-3 text-sm">
              <Plus size={17} aria-hidden="true" />
              New conversation
            </button>
          </div>
        </header>

        <div role="alert" className="mb-6 flex flex-col gap-3 rounded-panel border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-emergency" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-emergency">Immediate danger? Call emergency services.</p>
              <p className="mt-1 text-sm leading-6 text-text-secondary">In India, call 112. This assistant cannot dispatch help or provide personalized medical advice. It retrieves excerpts from the indexed knowledge pack.</p>
            </div>
          </div>
          <a href="tel:112" className="ui-button ui-button--emergency min-h-10 shrink-0 px-4 text-sm">
            <HeartPulse size={17} aria-hidden="true" />
            Call 112
          </a>
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="ui-card flex min-h-[34rem] flex-col overflow-hidden p-0" aria-label="Assistant conversation">
            <div className="flex items-center justify-between gap-3 border-b border-app-border px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="ui-icon h-9 w-9 rounded-xl" aria-hidden="true"><MessageCircle size={18} /></span>
                <div>
                  <h2 className="text-sm font-semibold text-text-primary">Conversation</h2>
                  <p className="text-xs text-text-secondary">Current page session only · not saved</p>
                </div>
              </div>
              {messages.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                  <Clock3 size={14} aria-hidden="true" />
                  {messages.filter((item) => item.role === 'user').length} messages
                </span>
              )}
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6" aria-live="polite" aria-relevant="additions text">
              {messages.length === 0 ? (
                <div className="mx-auto max-w-3xl py-3 sm:py-5">
                  <div className="mb-6 text-center">
                    <span className="ui-icon mx-auto mb-4 h-14 w-14 rounded-2xl" aria-hidden="true">
                      <ShieldCheck size={28} />
                    </span>
                    <h2 className="text-xl font-bold text-text-primary sm:text-2xl">How can I help you during this emergency?</h2>
                    <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-text-secondary">
                      Describe what is happening to search the indexed emergency knowledge pack. Results show their source and are not generated or personalized advice.
                    </p>
                  </div>

                  <div>
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-text-secondary">Suggested prompts</h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {suggestedPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => choosePrompt(prompt)}
                          className="ui-card--interactive flex min-h-12 items-center justify-between gap-3 rounded-control border border-app-border bg-app-surface px-3.5 py-2.5 text-left text-sm font-medium text-text-primary transition-colors hover:bg-brand-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <span>{prompt}</span>
                          <ArrowRight size={16} className="shrink-0 text-brand-primary" aria-hidden="true" />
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
            </div>

            <form onSubmit={handleSubmit} className="border-t border-app-border bg-app-background/70 p-3 sm:p-4">
              <label htmlFor="assistant-message" className="sr-only">Describe what is happening</label>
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
                      submitMessage(message)
                    }
                  }}
                  placeholder="Describe what is happening…"
                  className="ui-input max-h-36 min-h-[3.5rem] flex-1 resize-y border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:outline-none"
                />
                <button
                  type="submit"
                  disabled={!message.trim() || isLoading}
                  aria-label={isLoading ? 'Searching emergency knowledge' : 'Search emergency knowledge'}
                  className="ui-button ui-button--primary h-11 min-h-11 w-11 shrink-0 rounded-xl p-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 px-1 text-[0.68rem] leading-4 text-text-secondary">
                Your query is sent to the configured FastAPI retrieval endpoint. Conversation history stays in this page session only.
              </p>
            </form>
          </section>

          <aside className="space-y-4" aria-label="Assistant response information">
            <section className="ui-card p-5" aria-labelledby="response-format-title">
              <div className="mb-2 flex items-center gap-2">
                <ShieldCheck size={18} className="text-brand-primary" aria-hidden="true" />
                <h2 id="response-format-title" className="text-sm font-semibold text-text-primary">Retrieved information</h2>
              </div>
              <p className="text-xs leading-5 text-text-secondary">The current backend returns excerpts from indexed documents, with available source details:</p>
              <ul className="mt-3 space-y-2">
                {['Source document', 'Page and chunk location', 'Similarity score'].map((detail) => (
                  <li key={detail} className="flex items-start gap-2 text-xs leading-5 text-text-primary">
                    <Check size={14} className="mt-0.5 shrink-0 text-brand-secondary" aria-hidden="true" />
                    {detail}
                  </li>
                ))}
              </ul>
            </section>

            <AssessmentPreview />

            <section className="rounded-card border border-app-border bg-app-surface p-4" aria-label="Backend capability note">
              <p className="text-xs font-semibold text-text-primary">Retrieval only</p>
              <p className="mt-1 text-xs leading-5 text-text-secondary">
                <code className="rounded bg-app-background px-1 py-0.5">POST /api/chat/retrieve</code> searches local indexed material and returns source excerpts. It does not generate an answer.
              </p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default Chat

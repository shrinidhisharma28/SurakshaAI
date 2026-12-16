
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
    <div className="flex min-h-screen flex-col bg-[#080D19] text-white">

      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-5">
        <div className="mx-auto flex max-w-4xl items-center justify-between">

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-blue-400"
          >
            <ArrowLeft size={18} />
            Home
          </Link>

          <div className="flex items-center gap-2">
            <ShieldCheck className="text-blue-400" size={22} />
            <span className="font-bold tracking-wide">
              SURAKSHAAI
            </span>
          </div>

        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 py-8">

        {/* Heading */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15">
            <MessageCircle className="text-blue-400" size={28} />
          </div>

          <h1 className="text-3xl font-bold">
            How can I help you?
          </h1>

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

      </main>
    </div>
  )
}

export default Chat

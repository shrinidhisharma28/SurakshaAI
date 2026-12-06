
import { Link } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Send, ShieldCheck } from 'lucide-react'
import { useState } from 'react'

function Chat() {
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (!message.trim()) return

    // Backend integration will be implemented later.
    console.log('User message:', message)

    setMessage('')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#080D19] text-white">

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

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15">
            <MessageCircle className="text-blue-400" size={28} />
          </div>

          <h1 className="text-3xl font-bold">
            How can I help you?
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Describe your emergency or ask for safety guidance.
          </p>
        </div>

        <div className="flex-1 rounded-2xl border border-slate-800 bg-[#101C32] p-5">

          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/20">
              <ShieldCheck size={20} className="text-blue-400" />
            </div>

            <div className="rounded-xl bg-[#17253B] p-4">
              <p className="text-sm leading-7 text-slate-200">
                Welcome to SurakshaAI. Tell me what is happening,
                and I will help you find relevant emergency guidance.
              </p>

              <p className="mt-3 text-xs text-slate-400">
                If you are in immediate danger, contact emergency
                services directly. In India, dial 112.
              </p>
            </div>
          </div>

        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-5 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#101C32] p-3"
        >
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Describe your situation..."
            className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-500"
          />

          <button
            type="submit"
            disabled={!message.trim()}
            aria-label="Send message"
            className="rounded-lg bg-blue-600 p-3 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={19} />
          </button>
        </form>

        <p className="mt-3 text-center text-xs text-slate-600">
          AI responses will be integrated in a later development phase.
        </p>

      </main>
    </div>
  )
}

export default Chat

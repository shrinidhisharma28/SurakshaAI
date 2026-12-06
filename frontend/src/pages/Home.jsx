
import { useState } from 'react'
import { MessageCircle, ShieldCheck, ArrowRight, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import SOSModal from '../components/SOSModal'

function Home() {
  const [showSOS, setShowSOS] = useState(false)

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#080D19]">

      {/* Background Effects */}
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-80 w-80 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />

      {/* Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">

        <div className="mb-8 flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2">
          <ShieldCheck size={15} className="text-blue-400" />

          <span className="text-xs font-medium tracking-widest text-blue-300">
            YOUR SAFETY, OUR PRIORITY
          </span>
        </div>

        <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
          Help when it
          <span className="text-blue-500"> matters most.</span>
        </h1>

        <p className="mt-6 max-w-lg text-sm leading-7 text-slate-400 sm:text-base">
          Reliable emergency guidance and immediate assistance,
          whenever you need it.
        </p>

        {/* Chat Button */}
        <Link
          to="/chat"
          className="group mt-12 flex w-full max-w-sm items-center justify-between rounded-2xl border border-blue-400/20 bg-gradient-to-r from-blue-700 to-blue-600 p-5 text-left shadow-lg shadow-blue-950/40 transition duration-300 hover:-translate-y-1 hover:from-blue-600 hover:to-blue-500"
        >
          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-white/15 p-3">
              <MessageCircle size={27} className="text-white" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-white">
                Chat with AI
              </h2>

              <p className="mt-1 text-xs text-blue-100">
                Get emergency assistance
              </p>
            </div>

          </div>

          <ArrowRight
            size={22}
            className="text-white transition group-hover:translate-x-1"
          />
        </Link>

      </main>

      {/* SOS Button */}
      <footer className="relative z-10 w-full px-6 pb-8">
        <div className="mx-auto max-w-sm">

          <button
            onClick={() => setShowSOS(true)}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-4 text-red-400 transition duration-300 hover:border-red-500/60 hover:bg-red-500/20"
          >
            <Phone size={20} />

            <span className="font-bold tracking-wide">
              SOS – Emergency Numbers
            </span>
          </button>

          <p className="mt-4 text-center text-xs text-slate-600">
            SURAKSHAAI • HERE WHEN YOU NEED HELP
          </p>

        </div>
      </footer>

      {/* SOS Modal */}
      <SOSModal
        isOpen={showSOS}
        onClose={() => setShowSOS(false)}
      />

    </div>
  )
}

export default Home

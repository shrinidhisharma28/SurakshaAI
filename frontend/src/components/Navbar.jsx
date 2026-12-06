
import { ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <header className="w-full px-6 py-5 md:px-12">
      <nav className="mx-auto flex max-w-7xl items-center justify-between">

        {/* Brand */}
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 text-blue-400">
            <ShieldCheck size={25} />
          </div>

          <span className="text-lg font-bold tracking-wider text-white">
            SURAKSHA<span className="text-blue-500">AI</span>
          </span>
        </Link>

        {/* FAQ */}
        <Link
          to="/faq"
          className="text-base font-semibold tracking-wide text-slate-300 transition hover:text-blue-400 sm:text-lg"
        >
          FAQ
        </Link>

      </nav>
    </header>
  )
}

export default Navbar

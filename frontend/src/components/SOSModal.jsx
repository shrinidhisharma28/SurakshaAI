
import { X, Phone, ShieldAlert } from 'lucide-react'

const emergencyContacts = [
  {
    name: 'National Emergency',
    number: '112',
    description: 'Police, fire and medical emergencies',
  },
  {
    name: 'Ambulance',
    number: '108',
    description: 'Emergency medical assistance',
  },
  {
    name: 'Fire & Rescue',
    number: '101',
    description: 'Fire and rescue services',
  },
  {
    name: 'Police',
    number: '100',
    description: 'Police assistance',
  },
]

function SOSModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sos-title"
        className="max-h-[95dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-700 bg-[#101C32] p-4 shadow-2xl sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >

        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-red-500/15 p-2 text-red-400">
              <ShieldAlert size={21} />
            </div>

            <div>
              <h2
                id="sos-title"
                className="text-lg font-bold text-white"
              >
                Emergency Contacts
              </h2>

              <p className="text-xs text-slate-400">
                Select a number to call
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close emergency contacts"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Emergency Numbers */}
        <div className="space-y-2.5">
          {emergencyContacts.map((contact) => (
            <div
              key={contact.number}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-[#080D19] p-3"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white">
                  {contact.name}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {contact.description}
                </p>

                <p className="mt-1.5 text-base font-bold tracking-wider text-blue-400">
                  {contact.number}
                </p>
              </div>

              <a
                href={`tel:${contact.number}`}
                aria-label={`Call ${contact.name}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-500"
              >
                <Phone size={18} />
              </a>
            </div>
          ))}
        </div>

        {/* Footer */}
        <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
          For immediate danger, contact the appropriate
          emergency service directly.
        </p>

        <button
          onClick={onClose}
          className="mt-4 w-full rounded-xl border border-slate-600 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-700"
        >
          Close
        </button>

      </div>
    </div>
  )
}

export default SOSModal

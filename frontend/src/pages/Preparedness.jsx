import { useEffect, useRef, useState } from 'react'
import {
  CircleAlert,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileText,
  HeartPulse,
  LockKeyhole,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react'
import {
  createPreparednessVault,
  deletePreparednessVault,
  hasPreparednessVault,
  savePreparednessVault,
  unlockPreparednessVault,
} from '../storage/preparednessVault'

const emergencyChecklistItems = [
  { id: 'water', label: 'Drinking water' },
  { id: 'first-aid-kit', label: 'First-aid kit' },
  { id: 'food', label: 'Food supplies' },
  { id: 'medicines', label: 'Medicines' },
  { id: 'documents', label: 'Important documents' },
  { id: 'flashlight', label: 'Flashlight' },
  { id: 'batteries', label: 'Batteries' },
]

const evacuationChecklistItems = [
  { id: 'essential-belongings', label: 'Essential belongings' },
  { id: 'emergency-bag', label: 'Emergency bag' },
  { id: 'evacuation-documents', label: 'Important documents' },
  { id: 'family-preparation', label: 'Family evacuation preparation' },
]

function createEmptyVaultData() {
  return {
    contacts: [],
    familyMembers: [],
    medical: { bloodGroup: '', medicines: '', allergies: '', otherInformation: '' },
    emergencyChecklist: emergencyChecklistItems.map((item) => ({ ...item, checked: false })),
    evacuationChecklist: evacuationChecklistItems.map((item) => ({ ...item, checked: false })),
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function normalizeVaultData(data) {
  const empty = createEmptyVaultData()
  return {
    contacts: Array.isArray(data?.contacts) ? data.contacts : empty.contacts,
    familyMembers: Array.isArray(data?.familyMembers) ? data.familyMembers : empty.familyMembers,
    medical: { ...empty.medical, ...(data?.medical ?? {}) },
    emergencyChecklist: empty.emergencyChecklist.map((item) => ({
      ...item,
      checked: Boolean(data?.emergencyChecklist?.find((saved) => saved.id === item.id)?.checked),
    })),
    evacuationChecklist: empty.evacuationChecklist.map((item) => ({
      ...item,
      checked: Boolean(data?.evacuationChecklist?.find((saved) => saved.id === item.id)?.checked),
    })),
  }
}

function ValidationMessage({ children }) {
  if (!children) return null
  return <p role="alert" className="mt-3 rounded-lg bg-emergency-soft px-3 py-2 text-sm text-emergency">{children}</p>
}

function AccessPanel({ mode, busy, error, onCreate, onUnlock, onRetry }) {
  const [passphrase, setPassphrase] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [visible, setVisible] = useState(false)
  const [validationError, setValidationError] = useState('')

  function submit(event) {
    event.preventDefault()
    setValidationError('')
    if (mode === 'create') {
      if (passphrase.length < 12) {
        setValidationError('Use a passphrase with at least 12 characters.')
        return
      }
      if (passphrase !== confirmation) {
        setValidationError('The passphrases do not match.')
        return
      }
      onCreate(passphrase)
    } else {
      onUnlock(passphrase)
    }
    setPassphrase('')
    setConfirmation('')
  }

  const isSetup = mode === 'create'
  const passwordType = visible ? 'text' : 'password'

  return (
    <section className="ui-card w-full max-w-2xl p-5 sm:p-7" aria-labelledby="vault-access-title">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary" aria-hidden="true"><LockKeyhole size={24} /></span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Private local storage</p>
          <h2 id="vault-access-title" className="ui-text-section-title mt-1">{isSetup ? 'Create your private preparedness vault' : 'Unlock your preparedness vault'}</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            {isSetup
              ? 'Your details will be encrypted in this browser and will not be sent to SurakshaAI servers. Create a passphrase to protect them.'
              : 'Enter the passphrase you created for this browser to open your saved emergency information.'}
          </p>
        </div>
      </div>

      {mode === 'unavailable' ? (
        <div className="mt-5">
          <ValidationMessage>{error}</ValidationMessage>
          <button type="button" onClick={onRetry} className="ui-button ui-button--secondary mt-4">Try again</button>
        </div>
      ) : (
        <form className="mt-5 space-y-4" onSubmit={submit}>
          <div>
            <label htmlFor="vault-passphrase" className="mb-1.5 block text-sm font-semibold text-text-primary">Passphrase</label>
            <div className="flex gap-2">
              <input
                id="vault-passphrase"
                type={passwordType}
                value={passphrase}
                onChange={(event) => setPassphrase(event.target.value)}
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                minLength={isSetup ? 12 : undefined}
                maxLength={128}
                required
                className="ui-input min-h-11 min-w-0 flex-1 px-3 py-2 text-sm"
              />
              <button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? 'Hide passphrase' : 'Show passphrase'} className="ui-button ui-button--secondary min-h-11 px-3">
                {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            {isSetup && <p className="mt-1.5 text-xs leading-5 text-text-subtle">At least 12 characters. The passphrase is not stored and cannot be recovered.</p>}
          </div>

          {isSetup && (
            <div>
              <label htmlFor="vault-passphrase-confirm" className="mb-1.5 block text-sm font-semibold text-text-primary">Confirm passphrase</label>
              <input
                id="vault-passphrase-confirm"
                type={passwordType}
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                autoComplete="new-password"
                maxLength={128}
                required
                className="ui-input min-h-11 w-full px-3 py-2 text-sm"
              />
            </div>
          )}

          <ValidationMessage>{validationError || error}</ValidationMessage>

          <button type="submit" disabled={busy} className="ui-button ui-button--primary w-full sm:w-auto">
            <LockKeyhole size={17} aria-hidden="true" />
            {busy ? 'Opening secure vault…' : isSetup ? 'Create encrypted vault' : 'Unlock vault'}
          </button>
        </form>
      )}

      <div className="mt-5 rounded-xl border border-app-border bg-app-background p-4">
        <p className="flex items-start gap-2 text-xs leading-5 text-text-secondary">
          <CircleAlert size={16} className="mt-0.5 shrink-0 text-brand-secondary" aria-hidden="true" />
          Only encrypted data is saved in this browser. Clearing browser site data deletes the vault; losing the passphrase means the information cannot be recovered.
        </p>
      </div>
    </section>
  )
}

function DeleteActions({ label, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) {
    return <button type="button" onClick={() => setConfirming(true)} className="ui-button ui-button--quiet min-h-9 px-2.5 text-sm text-emergency hover:bg-emergency-soft hover:text-emergency"><Trash2 size={15} aria-hidden="true" />Delete {label}</button>
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Confirm delete ${label}`}>
      <span className="text-xs font-medium text-emergency">Delete this {label}?</span>
      <button type="button" onClick={onDelete} className="ui-button ui-button--emergency min-h-9 px-3 text-xs">Delete</button>
      <button type="button" onClick={() => setConfirming(false)} className="ui-button ui-button--secondary min-h-9 px-3 text-xs">Cancel</button>
    </div>
  )
}

function EmergencyContactForm({ initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [relationship, setRelationship] = useState(initial?.relationship ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const normalizedPhone = phone.replace(/[\s().-]/g, '')
    if (!name.trim() || !relationship.trim()) {
      setError('Enter a contact name and relationship.')
      return
    }
    if (!/^\+?[0-9]{7,15}$/.test(normalizedPhone)) {
      setError('Enter a valid phone number with 7 to 15 digits. A leading + is allowed.')
      return
    }
    onSave({ id: initial?.id ?? createId(), name: name.trim(), relationship: relationship.trim(), phone: phone.trim() })
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl border border-app-border bg-app-background p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-secondary" htmlFor="contact-name">Contact name</label>
          <input id="contact-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required className="ui-input min-h-10 px-3 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-secondary" htmlFor="contact-relationship">Relationship</label>
          <input id="contact-relationship" value={relationship} onChange={(event) => setRelationship(event.target.value)} maxLength={60} required placeholder="For example, sibling" className="ui-input min-h-10 px-3 text-sm" />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-text-secondary" htmlFor="contact-phone">Phone number</label>
        <input id="contact-phone" type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={24} required placeholder="Include country code if needed" className="ui-input min-h-10 px-3 text-sm" />
      </div>
      <ValidationMessage>{error}</ValidationMessage>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="ui-button ui-button--primary min-h-10 px-4 text-sm">{initial ? 'Save changes' : 'Add contact'}</button>
        <button type="button" onClick={onCancel} className="ui-button ui-button--secondary min-h-10 px-4 text-sm">Cancel</button>
      </div>
    </form>
  )
}

function EmergencyContactCard({ contact, onEdit, onDelete }) {
  return (
    <article className="rounded-xl border border-app-border bg-app-surface p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary" aria-hidden="true"><Phone size={17} /></span>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">{contact.name}</h3>
            <p className="mt-0.5 text-xs text-text-secondary">{contact.relationship}</p>
            <a className="mt-2 inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primary-hover" href={`tel:${contact.phone}`}><Phone size={14} aria-hidden="true" />{contact.phone}</a>
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          <button type="button" onClick={onEdit} className="ui-button ui-button--quiet min-h-9 px-2.5 text-sm"><User size={15} aria-hidden="true" />Edit</button>
          <DeleteActions label="contact" onDelete={onDelete} />
        </div>
      </div>
    </article>
  )
}

function FamilyMemberForm({ initial, contacts, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [relationship, setRelationship] = useState(initial?.relationship ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [emergencyContactId, setEmergencyContactId] = useState(initial?.emergencyContactId ?? '')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const normalizedPhone = phone.trim().replace(/[\s().-]/g, '')
    if (!name.trim() || !relationship.trim()) {
      setError('Enter a family member name and relationship.')
      return
    }
    if (phone.trim() && !/^\+?[0-9]{7,15}$/.test(normalizedPhone)) {
      setError('Enter a valid family member phone number, or leave it blank.')
      return
    }
    if (!contacts.some((contact) => contact.id === emergencyContactId)) {
      setError('Choose an emergency contact from your saved contacts.')
      return
    }
    onSave({ id: initial?.id ?? createId(), name: name.trim(), relationship: relationship.trim(), phone: phone.trim(), emergencyContactId })
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl border border-app-border bg-app-background p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-secondary" htmlFor="family-member-name">Family member name</label>
          <input id="family-member-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required className="ui-input min-h-10 px-3 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-secondary" htmlFor="family-member-relationship">Relationship</label>
          <input id="family-member-relationship" value={relationship} onChange={(event) => setRelationship(event.target.value)} maxLength={60} required placeholder="For example, parent" className="ui-input min-h-10 px-3 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-secondary" htmlFor="family-member-phone">Family member phone (optional)</label>
          <input id="family-member-phone" type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={24} className="ui-input min-h-10 px-3 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-secondary" htmlFor="family-emergency-contact">Emergency contact</label>
          <select id="family-emergency-contact" value={emergencyContactId} onChange={(event) => setEmergencyContactId(event.target.value)} required className="ui-input min-h-10 px-3 text-sm">
            <option value="">Choose a saved contact</option>
            {contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.name} — {contact.phone}</option>)}
          </select>
        </div>
      </div>
      <ValidationMessage>{error}</ValidationMessage>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="ui-button ui-button--primary min-h-10 px-4 text-sm">{initial ? 'Save changes' : 'Add family member'}</button>
        <button type="button" onClick={onCancel} className="ui-button ui-button--secondary min-h-10 px-4 text-sm">Cancel</button>
      </div>
    </form>
  )
}

function FamilyMemberCard({ member, emergencyContact, onEdit, onDelete }) {
  return (
    <article className="rounded-xl border border-app-border bg-app-surface p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary" aria-hidden="true"><User size={17} /></span>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">{member.name}</h3>
            <p className="mt-0.5 text-xs text-text-secondary">{member.relationship}</p>
            {member.phone && <a href={`tel:${member.phone}`} className="mt-2 inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-brand-primary"><Phone size={14} aria-hidden="true" />{member.phone}</a>}
            <p className="mt-2 text-xs leading-5 text-text-secondary">Emergency contact: {emergencyContact ? `${emergencyContact.name} · ${emergencyContact.phone}` : 'Choose a saved contact again'}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          <button type="button" onClick={onEdit} className="ui-button ui-button--quiet min-h-9 px-2.5 text-sm"><User size={15} aria-hidden="true" />Edit</button>
          <DeleteActions label="family member" onDelete={onDelete} />
        </div>
      </div>
    </article>
  )
}

function ChecklistCard({ id, title, description, icon: Icon, items, onToggle }) {
  const completed = items.filter((item) => item.checked).length
  const percent = items.length ? Math.round((completed / items.length) * 100) : 0

  return (
    <section className="ui-card p-5 sm:p-6" aria-labelledby={`${id}-title`}>
      <div className="flex items-start gap-3">
        <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true"><Icon size={20} /></span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="ui-text-card-title">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-text-secondary">{description}</p>
        </div>
      </div>

      <div className="mt-5" role="progressbar" aria-label={`${title} progress`} aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={completed} aria-valuetext={`${completed} of ${items.length} items complete`}>
        <div className="mb-2 flex justify-between gap-2 text-xs font-semibold text-text-secondary"><span>{completed} of {items.length} complete</span><span>{percent}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-app-background"><div className="h-full rounded-full bg-brand-secondary transition-[width]" style={{ width: `${percent}%` }} /></div>
      </div>

      <ul className="mt-4 space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <label htmlFor={`${id}-${item.id}`} className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 hover:bg-app-background">
              <input id={`${id}-${item.id}`} type="checkbox" checked={item.checked} onChange={(event) => onToggle(item.id, event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand-primary" />
              <span className={`text-sm leading-5 ${item.checked ? 'text-text-secondary line-through' : 'text-text-primary'}`}>{item.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

function MedicalInformationForm({ medical, onSave }) {
  const [draft, setDraft] = useState(medical)
  const [savedMessage, setSavedMessage] = useState('')

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    setSavedMessage('')
  }

  function submit(event) {
    event.preventDefault()
    onSave(draft)
    setSavedMessage('Medical information submitted for encrypted local saving; check the status at the top of this page.')
  }

  return (
    <section className="ui-card p-5 sm:p-6" aria-labelledby="medical-information-title">
      <div className="mb-4 flex items-start gap-3">
        <span className="ui-icon ui-icon--emergency h-10 w-10 rounded-xl" aria-hidden="true"><HeartPulse size={20} /></span>
        <div>
          <h2 id="medical-information-title" className="ui-text-card-title">Medical Information</h2>
          <p className="mt-1 text-xs leading-5 text-text-secondary">Save only information you want available during an emergency.</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="blood-group" className="mb-1.5 block text-sm font-semibold text-text-primary">Blood group</label>
          <select id="blood-group" value={draft.bloodGroup} onChange={(event) => updateField('bloodGroup', event.target.value)} className="ui-input min-h-11 w-full px-3 text-sm sm:max-w-sm">
            <option value="">Not provided</option>
            {['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−', 'Unknown'].map((group) => <option key={group} value={group}>{group}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="important-medicines" className="mb-1.5 block text-sm font-semibold text-text-primary">Important medicines</label>
          <textarea id="important-medicines" value={draft.medicines} onChange={(event) => updateField('medicines', event.target.value)} maxLength={3000} rows={3} placeholder="Medicine names or information you want responders to know" className="ui-input min-h-0 w-full resize-y px-3 py-2 text-sm leading-6" />
        </div>
        <div>
          <label htmlFor="allergies" className="mb-1.5 block text-sm font-semibold text-text-primary">Allergies</label>
          <textarea id="allergies" value={draft.allergies} onChange={(event) => updateField('allergies', event.target.value)} maxLength={2000} rows={2} placeholder="List allergies or write ‘None known’ if that is accurate" className="ui-input min-h-0 w-full resize-y px-3 py-2 text-sm leading-6" />
        </div>
        <div>
          <label htmlFor="other-medical-information" className="mb-1.5 block text-sm font-semibold text-text-primary">Other relevant emergency information</label>
          <textarea id="other-medical-information" value={draft.otherInformation} onChange={(event) => updateField('otherInformation', event.target.value)} maxLength={3000} rows={3} placeholder="Optional information you choose to keep available" className="ui-input min-h-0 w-full resize-y px-3 py-2 text-sm leading-6" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="ui-button ui-button--primary min-h-10 px-4 text-sm"><ShieldCheck size={16} aria-hidden="true" />Save medical information</button>
          {savedMessage && <p role="status" className="text-xs font-medium text-brand-primary">{savedMessage}</p>}
        </div>
      </form>
    </section>
  )
}

function Preparedness() {
  const [accessMode, setAccessMode] = useState('checking')
  const [hasVault, setHasVault] = useState(false)
  const [vaultSession, setVaultSession] = useState(null)
  const [vaultData, setVaultData] = useState(null)
  const [accessError, setAccessError] = useState('')
  const [accessBusy, setAccessBusy] = useState(false)
  const [saveState, setSaveState] = useState('saved')
  const [saveError, setSaveError] = useState('')
  const [editingContactId, setEditingContactId] = useState(null)
  const [showContactForm, setShowContactForm] = useState(false)
  const [editingFamilyId, setEditingFamilyId] = useState(null)
  const [showFamilyForm, setShowFamilyForm] = useState(false)
  const [confirmVaultDeletion, setConfirmVaultDeletion] = useState(false)
  const sessionRef = useRef(null)
  const dataRef = useRef(null)
  const saveQueueRef = useRef(Promise.resolve())
  const saveRevisionRef = useRef(0)

  async function checkVault() {
    setAccessMode('checking')
    setAccessError('')
    try {
      const exists = await hasPreparednessVault()
      setHasVault(exists)
      setAccessMode(exists ? 'unlock' : 'create')
    } catch (error) {
      setAccessError(error.message || 'Could not access secure local storage in this browser.')
      setAccessMode('unavailable')
    }
  }

  useEffect(() => {
    let mounted = true
    hasPreparednessVault()
      .then((exists) => {
        if (!mounted) return
        setHasVault(exists)
        setAccessMode(exists ? 'unlock' : 'create')
      })
      .catch((error) => {
        if (!mounted) return
        setAccessError(error.message || 'Could not access secure local storage in this browser.')
        setAccessMode('unavailable')
      })
    return () => { mounted = false }
  }, [])

  function activateVault(session, data) {
    const normalizedData = normalizeVaultData(data)
    sessionRef.current = session
    dataRef.current = normalizedData
    setVaultSession(session)
    setVaultData(normalizedData)
    setSaveState('saved')
    setSaveError('')
    setAccessError('')
    setHasVault(true)
    setAccessMode('unlocked')
  }

  async function handleCreate(passphrase) {
    setAccessBusy(true)
    setAccessError('')
    try {
      const session = await createPreparednessVault(passphrase, createEmptyVaultData())
      activateVault(session, session.data)
    } catch (error) {
      setAccessError(error.message || 'Could not create the encrypted vault.')
    } finally {
      setAccessBusy(false)
    }
  }

  async function handleUnlock(passphrase) {
    setAccessBusy(true)
    setAccessError('')
    try {
      const session = await unlockPreparednessVault(passphrase)
      activateVault(session, session.data)
    } catch (error) {
      setAccessError(error.message || 'Could not unlock the encrypted vault.')
    } finally {
      setAccessBusy(false)
    }
  }

  function lockVault() {
    sessionRef.current = null
    dataRef.current = null
    setVaultSession(null)
    setVaultData(null)
    setAccessError('')
    setSaveError('')
    setAccessMode(hasVault ? 'unlock' : 'create')
  }

  function updateVaultData(updater) {
    if (!dataRef.current || !sessionRef.current) return
    const updatedData = updater(dataRef.current)
    dataRef.current = updatedData
    setVaultData(updatedData)
    setSaveError('')
    setSaveState('saving')
    const revision = saveRevisionRef.current + 1
    saveRevisionRef.current = revision
    const session = sessionRef.current
    saveQueueRef.current = saveQueueRef.current
      .catch(() => {})
      .then(() => savePreparednessVault(session, updatedData))
      .then(() => {
        if (saveRevisionRef.current === revision) setSaveState('saved')
      })
      .catch((error) => {
        if (saveRevisionRef.current === revision) {
          setSaveState('error')
          setSaveError(error.message || 'The latest change could not be saved to this device.')
        }
      })
  }

  async function retrySave() {
    if (!dataRef.current || !sessionRef.current) return
    const currentData = dataRef.current
    const session = sessionRef.current
    const revision = saveRevisionRef.current + 1
    saveRevisionRef.current = revision
    setSaveState('saving')
    setSaveError('')
    saveQueueRef.current = saveQueueRef.current
      .catch(() => {})
      .then(() => savePreparednessVault(session, currentData))
      .then(() => { if (saveRevisionRef.current === revision) setSaveState('saved') })
      .catch((error) => {
        if (saveRevisionRef.current === revision) {
          setSaveState('error')
          setSaveError(error.message || 'The latest change could not be saved to this device.')
        }
      })
  }

  async function clearVault() {
    setAccessBusy(true)
    setSaveError('')
    try {
      await saveQueueRef.current.catch(() => {})
      await deletePreparednessVault()
      sessionRef.current = null
      dataRef.current = null
      setVaultSession(null)
      setVaultData(null)
      setHasVault(false)
      setConfirmVaultDeletion(false)
      setAccessMode('create')
    } catch (error) {
      setSaveError(error.message || 'Could not delete the local vault.')
    } finally {
      setAccessBusy(false)
    }
  }

  function saveContact(contact) {
    updateVaultData((current) => ({
      ...current,
      contacts: current.contacts.some((item) => item.id === contact.id)
        ? current.contacts.map((item) => item.id === contact.id ? contact : item)
        : [...current.contacts, contact],
    }))
    setShowContactForm(false)
    setEditingContactId(null)
  }

  function deleteContact(contactId) {
    updateVaultData((current) => ({
      ...current,
      contacts: current.contacts.filter((contact) => contact.id !== contactId),
      familyMembers: current.familyMembers.map((member) => member.emergencyContactId === contactId ? { ...member, emergencyContactId: '' } : member),
    }))
    if (editingContactId === contactId) {
      setShowContactForm(false)
      setEditingContactId(null)
    }
  }

  function saveFamilyMember(member) {
    updateVaultData((current) => ({
      ...current,
      familyMembers: current.familyMembers.some((item) => item.id === member.id)
        ? current.familyMembers.map((item) => item.id === member.id ? member : item)
        : [...current.familyMembers, member],
    }))
    setShowFamilyForm(false)
    setEditingFamilyId(null)
  }

  function deleteFamilyMember(memberId) {
    updateVaultData((current) => ({
      ...current,
      familyMembers: current.familyMembers.filter((item) => item.id !== memberId),
    }))
    if (editingFamilyId === memberId) {
      setShowFamilyForm(false)
      setEditingFamilyId(null)
    }
  }

  function toggleChecklist(listKey, itemId, checked) {
    updateVaultData((current) => ({
      ...current,
      [listKey]: current[listKey].map((item) => item.id === itemId ? { ...item, checked } : item),
    }))
  }

  if (accessMode !== 'unlocked' || !vaultData || !vaultSession) {
    return (
      <div className="min-h-screen bg-app-background text-text-primary">
        <main className="mx-auto flex min-h-[70vh] max-w-5xl flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 w-full max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">SurakshaAI · Personal preparation</p>
            <h1 className="ui-text-page-title">Emergency Preparedness</h1>
            <p className="mt-2 text-sm leading-6 text-text-secondary">Prepare contacts, family and medical details, and emergency checklists before they are needed.</p>
          </div>
          {accessMode === 'checking' ? (
            <section className="ui-card w-full max-w-2xl p-6" role="status">
              <p className="flex items-center gap-3 text-sm font-medium text-text-secondary"><LockKeyhole size={19} className="text-brand-primary" aria-hidden="true" />Checking this browser for an encrypted preparedness vault…</p>
            </section>
          ) : (
            <AccessPanel key={accessMode} mode={accessMode} busy={accessBusy} error={accessError} onCreate={handleCreate} onUnlock={handleUnlock} onRetry={checkVault} />
          )}
          <a href="tel:112" className="ui-button ui-button--emergency mt-5"><Phone size={17} aria-hidden="true" />Call emergency services · 112</a>
        </main>
      </div>
    )
  }

  const statusLabel = saveState === 'saving' ? 'Saving encrypted changes…' : saveState === 'error' ? 'Could not save the latest change' : 'Saved on this device'

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Personal preparation</p>
            <h1 className="ui-text-page-title">Emergency Preparedness</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">Keep essential information and checklists together so your household can prepare before an emergency.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span role="status" className={`inline-flex min-h-10 items-center gap-2 rounded-control border px-3 text-xs font-semibold ${saveState === 'error' ? 'border-emergency/25 bg-emergency-soft text-emergency' : 'border-app-border bg-app-surface text-text-secondary'}`}>
              {saveState === 'error' ? <CircleAlert size={15} aria-hidden="true" /> : <LockKeyhole size={15} aria-hidden="true" />}{statusLabel}
            </span>
            <button type="button" onClick={lockVault} className="ui-button ui-button--secondary min-h-10 px-3 text-sm"><LockKeyhole size={16} aria-hidden="true" />Lock vault</button>
          </div>
        </header>

        <section className="mb-6 rounded-panel border border-brand-secondary/20 bg-brand-secondary-soft p-4 sm:p-5" aria-label="Privacy information">
          <div className="flex items-start gap-3">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-brand-primary" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-text-primary">Private to this browser</h2>
              <p className="mt-1 text-sm leading-6 text-text-secondary">Your details are encrypted before they are saved in IndexedDB and are not sent to the SurakshaAI backend. The key stays in memory while unlocked. There is no cloud sync or passphrase recovery.</p>
            </div>
          </div>
        </section>

        {saveState === 'error' && (
          <section role="alert" className="mb-6 flex flex-col gap-3 rounded-panel border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-sm font-bold text-emergency">A change may not be saved yet.</p><p className="mt-1 text-sm leading-5 text-text-secondary">{saveError}</p></div>
            <button type="button" onClick={retrySave} className="ui-button ui-button--emergency min-h-10 px-4 text-sm">Retry save</button>
          </section>
        )}

        <div className="grid items-start gap-5 xl:grid-cols-2">
          <section id="emergency-contacts" className="ui-card p-5 sm:p-6" aria-labelledby="emergency-contacts-title">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true"><Phone size={20} /></span>
                <div><h2 id="emergency-contacts-title" className="ui-text-card-title">Emergency Contacts</h2><p className="mt-1 text-xs leading-5 text-text-secondary">People you may want to contact during an emergency.</p></div>
              </div>
              {!showContactForm && <button type="button" onClick={() => { setEditingContactId(null); setShowContactForm(true) }} className="ui-button ui-button--primary min-h-10 px-3 text-sm"><Plus size={16} aria-hidden="true" />Add contact</button>}
            </div>

            {showContactForm && <EmergencyContactForm key={editingContactId ?? 'new-contact'} initial={vaultData.contacts.find((item) => item.id === editingContactId)} onSave={saveContact} onCancel={() => { setShowContactForm(false); setEditingContactId(null) }} />}
            <div className="mt-4 space-y-3">
              {vaultData.contacts.length ? vaultData.contacts.map((contact) => (
                <EmergencyContactCard
                  key={contact.id}
                  contact={contact}
                  onEdit={() => { setEditingContactId(contact.id); setShowContactForm(true) }}
                  onDelete={() => deleteContact(contact.id)}
                />
              )) : !showContactForm && <p className="rounded-card border border-dashed border-app-border bg-app-background/60 px-4 py-4 text-sm leading-6 text-text-secondary">No personal contacts saved yet.</p>}
            </div>
          </section>

          <section className="ui-card p-5 sm:p-6" aria-labelledby="family-information-title">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true"><Users size={20} /></span>
                <div><h2 id="family-information-title" className="ui-text-card-title">Family Information</h2><p className="mt-1 text-xs leading-5 text-text-secondary">Keep family member details linked to a saved emergency contact.</p></div>
              </div>
              {!showFamilyForm && <button type="button" disabled={!vaultData.contacts.length} onClick={() => { setEditingFamilyId(null); setShowFamilyForm(true) }} className="ui-button ui-button--primary min-h-10 px-3 text-sm"><Plus size={16} aria-hidden="true" />Add family member</button>}
            </div>

            {!vaultData.contacts.length && <p className="mt-4 rounded-card border border-dashed border-app-border bg-app-background/60 px-4 py-3 text-sm leading-6 text-text-secondary">Add an emergency contact first so a family member can be linked to them.</p>}
            {showFamilyForm && <FamilyMemberForm key={editingFamilyId ?? 'new-family-member'} initial={vaultData.familyMembers.find((item) => item.id === editingFamilyId)} contacts={vaultData.contacts} onSave={saveFamilyMember} onCancel={() => { setShowFamilyForm(false); setEditingFamilyId(null) }} />}
            <div className="mt-4 space-y-3">
              {vaultData.familyMembers.length ? vaultData.familyMembers.map((member) => (
                <FamilyMemberCard
                  key={member.id}
                  member={member}
                  emergencyContact={vaultData.contacts.find((contact) => contact.id === member.emergencyContactId)}
                  onEdit={() => { setEditingFamilyId(member.id); setShowFamilyForm(true) }}
                  onDelete={() => deleteFamilyMember(member.id)}
                />
              )) : !showFamilyForm && vaultData.contacts.length > 0 && <p className="rounded-card border border-dashed border-app-border bg-app-background/60 px-4 py-4 text-sm leading-6 text-text-secondary">No family members saved yet.</p>}
            </div>
          </section>

          <MedicalInformationForm
            medical={vaultData.medical}
            onSave={(medical) => updateVaultData((current) => ({ ...current, medical }))}
          />

          <ChecklistCard
            id="emergency-checklist"
            title="Emergency Checklist"
            description="Track supplies you want to prepare for an emergency."
            icon={ClipboardCheck}
            items={vaultData.emergencyChecklist}
            onToggle={(itemId, checked) => toggleChecklist('emergencyChecklist', itemId, checked)}
          />

          <div className="xl:col-span-2">
            <ChecklistCard
              id="evacuation-checklist"
              title="Evacuation Checklist"
              description="Track essential belongings and family evacuation preparation."
              icon={FileText}
              items={vaultData.evacuationChecklist}
              onToggle={(itemId, checked) => toggleChecklist('evacuationChecklist', itemId, checked)}
            />
          </div>
        </div>

        <section className="mt-6 ui-card p-5 sm:p-6" aria-labelledby="vault-management-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="vault-management-title" className="text-sm font-semibold text-text-primary">Local vault management</h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-text-secondary">Deleting the vault permanently removes its encrypted data from this browser. You can create a new vault afterward.</p>
            </div>
            {!confirmVaultDeletion && <button type="button" onClick={() => setConfirmVaultDeletion(true)} className="ui-button ui-button--secondary min-h-10 border-emergency/30 px-3 text-sm text-emergency hover:bg-emergency-soft"><Trash2 size={16} aria-hidden="true" />Delete all saved information</button>}
          </div>
          {confirmVaultDeletion && (
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-emergency/25 bg-emergency-soft p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-6 text-text-primary">Permanently delete all emergency contacts, family details, medical information and checklist progress saved in this vault?</p>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => setConfirmVaultDeletion(false)} className="ui-button ui-button--secondary min-h-10 px-3 text-sm"><X size={15} aria-hidden="true" />Cancel</button>
                <button type="button" disabled={accessBusy} onClick={clearVault} className="ui-button ui-button--emergency min-h-10 px-3 text-sm"><Trash2 size={15} aria-hidden="true" />{accessBusy ? 'Deleting…' : 'Delete vault'}</button>
              </div>
            </div>
          )}
          {saveError && <p role="alert" className="mt-3 text-sm text-emergency">{saveError}</p>}
        </section>
      </main>
    </div>
  )
}

export default Preparedness

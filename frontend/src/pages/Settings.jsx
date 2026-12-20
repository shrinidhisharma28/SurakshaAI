import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Database,
  Globe2,
  HardDrive,
  Info,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { hasPreparednessVault } from '../storage/preparednessVault'

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Not reported'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unitIndex]}`
}

function SettingsCard({ icon: Icon, title, description, children }) {
  return (
    <section className="ui-card h-full p-5 transition-colors hover:border-brand-primary/20 sm:p-6" aria-label={title}>
      <div className="flex items-start gap-3">
        <span className="ui-icon h-10 w-10 rounded-xl" aria-hidden="true"><Icon size={20} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="ui-text-card-title">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-text-secondary">{description}</p>
        </div>
      </div>
      <div className="mt-4 border-t border-app-border pt-4">{children}</div>
    </section>
  )
}

function SettingValue({ label, value }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2">
      <dt className="text-sm text-text-secondary">{label}</dt>
      <dd className="max-w-[62%] break-words text-right text-sm font-semibold text-text-primary">{value}</dd>
    </div>
  )
}

function Settings() {
  const [connection, setConnection] = useState(() => (
    typeof navigator === 'undefined' ? null : navigator.onLine
  ))
  const [vaultStatus, setVaultStatus] = useState('checking')
  const [storageEstimate, setStorageEstimate] = useState(() => ({
    status: typeof globalThis.navigator?.storage?.estimate === 'function' ? 'checking' : 'unsupported',
    usage: null,
    quota: null,
  }))

  useEffect(() => {
    const handleOnline = () => setConnection(true)
    const handleOffline = () => setConnection(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    let active = true
    hasPreparednessVault()
      .then((exists) => {
        if (active) setVaultStatus(exists ? 'exists' : 'not-created')
      })
      .catch(() => {
        if (active) setVaultStatus('unavailable')
      })

    const storageManager = globalThis.navigator?.storage
    if (typeof storageManager?.estimate === 'function') {
      storageManager.estimate()
        .then((estimate) => {
          if (active) setStorageEstimate({ status: 'available', usage: estimate.usage, quota: estimate.quota })
        })
        .catch(() => {
          if (active) setStorageEstimate({ status: 'unavailable', usage: null, quota: null })
        })
    }

    return () => { active = false }
  }, [])

  const ConnectionIcon = connection === false ? WifiOff : Wifi
  const connectionLabel = connection === null
    ? 'Not reported by this browser'
    : connection
      ? 'Device reports online'
      : 'Device reports offline'

  const vaultLabel = vaultStatus === 'checking'
    ? 'Checking…'
    : vaultStatus === 'exists'
      ? 'Encrypted vault exists'
      : vaultStatus === 'not-created'
        ? 'Not set up in this browser'
        : 'Could not inspect local storage'

  const storageUsageLabel = storageEstimate.status === 'checking'
    ? 'Checking…'
    : storageEstimate.status === 'available'
      ? formatBytes(storageEstimate.usage)
      : 'Not reported by this browser'
  const storageQuotaLabel = storageEstimate.status === 'available'
    ? formatBytes(storageEstimate.quota)
    : storageEstimate.status === 'checking'
      ? 'Checking…'
      : 'Not reported by this browser'

  return (
    <div className="min-h-screen bg-app-background text-text-primary">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">Application preferences</p>
          <h1 className="ui-text-page-title">Settings</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">Review the language, connectivity, privacy, and storage features currently available in this SurakshaAI build.</p>
        </header>

        <div className="grid gap-5 lg:grid-cols-2">
          <SettingsCard icon={Globe2} title="Language Preferences" description="Review the language options available in this build.">
            <dl className="divide-y divide-app-border">
              <SettingValue label="Current language" value="English" />
              <SettingValue label="Other languages" value="Not available in this build" />
            </dl>
            <p className="mt-2 text-xs leading-5 text-text-subtle">Language selection and language packs are not configured, so there is no change control here.</p>
          </SettingsCard>

          <SettingsCard icon={ConnectionIcon} title="Offline Mode Information" description="See the connection state reported by this browser.">
            <div className="flex w-fit max-w-full items-center gap-2 rounded-control border border-app-border bg-app-background px-3 py-2.5">
              <ConnectionIcon size={18} className={connection === false ? 'text-text-secondary' : 'text-brand-primary'} aria-hidden="true" />
              <span role="status" className="text-sm font-semibold text-text-primary">{connectionLabel}</span>
            </div>
            <p className="mt-3 text-xs leading-5 text-text-secondary">This browser signal does not confirm internet access or backend availability. There is no offline-mode toggle, service-worker cache, or regional pack download configured.</p>
            <p className="mt-2 text-xs leading-5 text-text-subtle">General FAQ data is bundled with the frontend. Offline access still depends on the app page being available in the browser.</p>
          </SettingsCard>

          <SettingsCard icon={Database} title="Knowledge Pack Management" description="Regional pack installation and update features are not configured.">
            <dl className="divide-y divide-app-border">
              <SettingValue label="Regional packs" value="None available" />
              <SettingValue label="Download and update" value="Not supported" />
            </dl>
            <Link to="/knowledge-packs" className="ui-button ui-button--secondary mt-3 min-h-10 px-3 text-sm">View pack availability<ArrowRight size={16} aria-hidden="true" /></Link>
          </SettingsCard>

          <SettingsCard icon={ShieldCheck} title="Privacy Settings" description="Understand how personal preparedness details are stored.">
            <ul className="space-y-2 text-sm leading-6 text-text-secondary">
              <li className="flex items-start gap-2"><LockKeyhole size={16} className="mt-1 shrink-0 text-brand-primary" aria-hidden="true" /><span>Preparedness information is encrypted in this browser with your passphrase.</span></li>
              <li className="flex items-start gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-brand-primary" aria-hidden="true" /><span>It is not sent to the SurakshaAI backend. There is no cloud sync or passphrase recovery.</span></li>
            </ul>
            <p className="mt-3 text-xs leading-5 text-text-subtle">The vault locks when you leave its page. Privacy switches for analytics or other services are not present because those settings are not implemented.</p>
          </SettingsCard>

          <SettingsCard icon={UserRound} title="Personal Information Management" description="Manage the personal emergency details stored in your encrypted vault.">
            <dl className="divide-y divide-app-border">
              <SettingValue label="Preparedness vault" value={vaultLabel} />
              <SettingValue label="Vault contents" value="Only visible after unlocking" />
            </dl>
            <Link to="/preparedness" className="ui-button ui-button--primary mt-3 min-h-10 px-3 text-sm">Manage personal information<ArrowRight size={16} aria-hidden="true" /></Link>
          </SettingsCard>

          <SettingsCard icon={HardDrive} title="Storage Information" description="Browser storage status for this site.">
            <dl className="divide-y divide-app-border">
              <SettingValue label="Preparedness vault" value={vaultLabel} />
              <SettingValue label="Site storage used" value={storageUsageLabel} />
              <SettingValue label="Site storage quota" value={storageQuotaLabel} />
            </dl>
            <p className="mt-3 text-xs leading-5 text-text-subtle">Browser storage figures are estimates for this site and may include data beyond the preparedness vault. Vault contents are not read for this estimate.</p>
          </SettingsCard>

          <SettingsCard icon={Info} title="Application Information" description="SurakshaAI emergency response assistant.">
            <dl className="divide-y divide-app-border">
              <SettingValue label="Application" value="SurakshaAI" />
              <SettingValue label="Release version" value="Not configured" />
              <SettingValue label="RAG knowledge retrieval" value="Connected; source excerpts only" />
            </dl>
            <p className="mt-3 text-xs leading-5 text-text-subtle">Emergency guidance currently comes from FAQ content bundled with the frontend. Follow local emergency services for current instructions.</p>
          </SettingsCard>
        </div>
      </main>
    </div>
  )
}

export default Settings

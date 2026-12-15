import { Link } from 'react-router-dom'
import { ArrowRight, CircleAlert } from 'lucide-react'

function FeaturePage({ icon: Icon, title, description, status, primaryAction, secondaryAction }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-secondary">SurakshaAI</p>
        <h1 className="ui-text-page-title mt-2">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base">{description}</p>
      </div>

      <section className="ui-card max-w-3xl p-5 sm:p-7" aria-labelledby="feature-status-title">
        <div className="flex items-start gap-4">
          <span className="ui-icon h-12 w-12 rounded-xl" aria-hidden="true">
            <Icon size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="feature-status-title" className="ui-text-card-title">Feature status</h2>
              <span className="rounded-full bg-app-background px-2.5 py-1 text-xs font-semibold text-text-secondary">Not configured</span>
            </div>
            <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-text-secondary">
              <CircleAlert size={17} className="mt-0.5 shrink-0 text-brand-secondary" aria-hidden="true" />
              <span>{status}</span>
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              {primaryAction && (
                primaryAction.href ? (
                  <a href={primaryAction.href} className="ui-button ui-button--emergency justify-between">
                    {primaryAction.label}<ArrowRight size={17} aria-hidden="true" />
                  </a>
                ) : (
                  <Link to={primaryAction.to} className="ui-button ui-button--primary justify-between">
                    {primaryAction.label}<ArrowRight size={17} aria-hidden="true" />
                  </Link>
                )
              )}
              {secondaryAction && (
                <Link to={secondaryAction.to} className="ui-button ui-button--secondary justify-between">
                  {secondaryAction.label}<ArrowRight size={17} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default FeaturePage

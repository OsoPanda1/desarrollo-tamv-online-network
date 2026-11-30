import type { ReactNode } from "react"
import { statusLabel, safeExternalUrl } from "./collaboration-utils"

export function CollaborationHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description: ReactNode
  actions?: ReactNode
}) {
  return <header className="collaboration-section-heading">
    <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{description}</p></div>
    {actions && <div className="collaboration-heading-actions">{actions}</div>}
  </header>
}

export function CollaborationNotice({ tone = "info", children }: { tone?: "info" | "warning" | "success"; children: ReactNode }) {
  return <div className={`collaboration-notice is-${tone}`}>{children}</div>
}

export function CollaborationStatus({ value }: { value: string }) {
  return <span className="status-pill">{statusLabel(value)}</span>
}

export function CollaborationLoading({ label = "Cargando información…" }: { label?: string }) {
  return <p className="form-status" role="status">{label}</p>
}

export function CollaborationError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="form-error collaboration-error" role="alert">
    <p>{message}</p>
    {onRetry && <button className="button button-secondary" type="button" onClick={onRetry}>Reintentar</button>}
  </div>
}

export function CollaborationEmpty({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty-panel"><h3>{title}</h3><p>{children}</p></div>
}

export function CollaborationKeyValues({ items }: { items: Array<{ label: string; value: ReactNode }> }) {
  return <dl className="collaboration-key-values">
    {items.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
  </dl>
}

export function CollaborationCode({ children }: { children: ReactNode }) {
  return <code className="collaboration-code">{children}</code>
}

export function CollaborationExternalLink({ href, children }: { href: string | null; children: ReactNode }) {
  const safeHref = safeExternalUrl(href)
  if (!safeHref) return <span>No disponible</span>
  return <a href={safeHref} target="_blank" rel="noopener noreferrer">{children}</a>
}

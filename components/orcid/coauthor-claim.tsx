"use client"

import { useState } from "react"

export function CoauthorClaim({ token }: { token: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ orcid: string } | null>(null)

  async function claim() {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const response = await fetch("/api/v1/orcid/coauthor-invitations/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({})) as { error?: string }
        throw new Error(payload.error ?? "No se pudo confirmar la invitación.")
      }
      const payload = await response.json() as { invitation: { orcid: string | null } }
      setDone({ orcid: payload.invitation.orcid ?? "" })
    } catch (claimError) {
      setError(claimError instanceof Error ? claimError.message : "No se pudo confirmar la invitación.")
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return <div className="detail-note" role="status">
      <strong>Coautoría confirmada</strong>
      <span>Tu ORCID {done.orcid} quedó asociado a esta obra con tu consentimiento. La asociación no certifica autoría ni revisión por pares.</span>
    </div>
  }

  return <div className="orcid-connection-panel">
    {error && <p className="form-error" role="alert">{error}</p>}
    <p className="form-note">
      Al confirmar, tu ORCID autenticado se asocia a la obra. Debes haber vinculado tu ORCID con TAMV y haber iniciado
      sesión con la cuenta que lo vincula.
    </p>
    <button className="button button-copper" type="button" onClick={() => void claim()} disabled={busy}>
      {busy ? "Confirmando…" : "Confirmar coautoría con mi ORCID"}
    </button>
  </div>
}

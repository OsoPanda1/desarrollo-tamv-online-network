"use client";

import { useCallback, useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

type Locale = "es" | "en";
type Snapshot = {
  budgets: Array<{ id: string; scope_type: string; scope_id: string; period: string; limit_usd: string; hard_limit: boolean; active: boolean }>;
  month: { requests: number; tokens: string; cost_usd: string; denied: number } | null;
  recent: Array<{ id: string; provider: string; model: string; total_tokens: number; actual_cost_usd: string | null; estimated_cost_usd: string | null; actual_credits: string | null; estimated_credits: string | null; status: string; created_at: string }>;
  creditPool: { granted_credits: string; consumed_credits: string; updated_at: string } | null;
};

export function AiUsageBillingPanel({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [enforcement, setEnforcement] = useState(false);
  const [pricing, setPricing] = useState(false);
  const [error, setError] = useState("");
  const [scopeType, setScopeType] = useState("organization");
  const [scopeId, setScopeId] = useState("tamv");
  const [period, setPeriod] = useState("monthly");
  const [limitUsd, setLimitUsd] = useState("25");
  const [creditsGrant, setCreditsGrant] = useState("1000");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/admin/ai-usage", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error ?? "request_failed");
      setSnapshot(data.snapshot);
      setEnforcement(data.enforcementEnabled === true);
      setPricing(data.pricingConfigured === true);
    } catch {
      setError(en ? "Could not load usage data. Check the migration and database connection." : "No se pudieron cargar los datos. Verifica la migración y la conexión de base de datos.");
    }
  }, [en]);

  useEffect(() => { void load(); }, [load]);

  async function saveBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/ai-usage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scopeType, scopeId, period, limitUsd: Number(limitUsd), hardLimit: true, active: true }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error ?? "save_failed");
      setNotice(en ? "Budget policy saved." : "Política presupuestaria guardada.");
      await load();
    } catch {
      setError(en ? "Could not save the budget. Confirm permissions and migration status." : "No se pudo guardar el presupuesto. Confirma permisos y estado de migraciones.");
    } finally { setSaving(false); }
  }

  async function saveCreditPool(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/ai-usage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "credit_pool", grantedCredits: Number(creditsGrant) }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error ?? "save_failed");
      setNotice(en ? "Shared credit pool updated." : "Fondo común de créditos actualizado.");
      await load();
    } catch {
      setError(en ? "Could not update the shared credit pool." : "No se pudo actualizar el fondo común de créditos.");
    } finally { setSaving(false); }
  }

  const money = (value: string | number | null | undefined) => value == null ? "—" : new Intl.NumberFormat(en ? "en-US" : "es-MX", { style: "currency", currency: "USD", maximumFractionDigits: 4 }).format(Number(value));
  const cardStyle: CSSProperties = { border: "1px solid var(--border, #d7dde5)", borderRadius: 14, padding: 18, background: "var(--card, #fff)", color: "var(--foreground, #152033)" };
  const fieldStyle: CSSProperties = { display: "block", width: "100%", marginTop: 6, padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", color: "#111827" };

  return <div style={{ display: "grid", gap: 20 }}>
    <div style={{ ...cardStyle, display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
      <div><strong>{en ? "Control status" : "Estado del control"}</strong><p style={{ margin: "6px 0 0" }}>{en ? "Enforcement" : "Aplicación de límites"}: <b>{enforcement ? (en ? "ENABLED" : "ACTIVA") : (en ? "OBSERVATION ONLY" : "SOLO OBSERVACIÓN")}</b> · {en ? "Pricing" : "Tarifas"}: <b>{pricing ? (en ? "configured" : "configuradas") : (en ? "missing" : "sin configurar")}</b></p></div>
      <button type="button" onClick={() => void load()} style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #94a3b8", background: "#f8fafc", cursor: "pointer" }}>{en ? "Refresh" : "Actualizar"}</button>
    </div>
    {error && <p role="alert" style={{ ...cardStyle, borderColor: "#b91c1c" }}>{error}</p>}
    {notice && <p role="status" style={cardStyle}>{notice}</p>}
    <div style={{ ...cardStyle, display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0, fontSize: 20 }}>{en ? "Shared AI credit pool" : "Fondo común de créditos de IA"}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
        <div><div style={{ fontSize: 13, opacity: .75 }}>{en ? "Granted credits" : "Créditos asignados"}</div><strong style={{ fontSize: 22 }}>{snapshot?.creditPool?.granted_credits ?? "—"}</strong></div>
        <div><div style={{ fontSize: 13, opacity: .75 }}>{en ? "Consumed credits" : "Créditos consumidos"}</div><strong style={{ fontSize: 22 }}>{snapshot?.creditPool?.consumed_credits ?? "—"}</strong></div>
        <div><div style={{ fontSize: 13, opacity: .75 }}>{en ? "Available credits" : "Créditos disponibles"}</div><strong style={{ fontSize: 22 }}>{snapshot?.creditPool ? Math.max(0, Number(snapshot.creditPool.granted_credits) - Number(snapshot.creditPool.consumed_credits)).toFixed(6) : "—"}</strong></div>
      </div>
      <form onSubmit={saveCreditPool} style={{ display: "flex", flexWrap: "wrap", alignItems: "end", gap: 12 }}>
        <label style={{ minWidth: 220, flex: "1 1 220px" }}>{en ? "Total credits granted" : "Total de créditos asignados"}<input type="number" value={creditsGrant} onChange={e => setCreditsGrant(e.target.value)} min="0" max="1000000000" step="0.000001" required style={fieldStyle} /></label>
        <button disabled={saving} type="submit" style={{ padding: "11px 16px", borderRadius: 8, border: 0, background: "#174ea6", color: "white", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}>{en ? "Save credit pool" : "Guardar fondo común"}</button>
      </form>
      <p style={{ margin: 0, fontSize: 13, opacity: .75 }}>{en ? "Credits are internal units. Configure the approved TAMV_AI_CREDITS_PER_USD conversion; credits are not money or a customer charge." : "Los créditos son unidades internas. Configura la conversión aprobada TAMV_AI_CREDITS_PER_USD; no son dinero ni un cobro al cliente."}</p>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
      {[
        [en ? "Requests this month" : "Solicitudes este mes", snapshot?.month?.requests ?? "—"],
        [en ? "Tokens this month" : "Tokens este mes", snapshot?.month?.tokens ?? "—"],
        [en ? "Estimated/actual cost" : "Coste estimado/real", money(snapshot?.month?.cost_usd)],
        [en ? "Denied requests" : "Solicitudes denegadas", snapshot?.month?.denied ?? "—"],
      ].map(([label, value]) => <div key={String(label)} style={cardStyle}><div style={{ fontSize: 13, opacity: .75 }}>{label}</div><div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>{value}</div></div>)}
    </div>
    <form onSubmit={saveBudget} style={{ ...cardStyle, display: "grid", gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 20 }}>{en ? "Create or update a budget" : "Crear o actualizar presupuesto"}</h2>
      <p style={{ margin: 0, opacity: .8 }}>{en ? "Organization budgets are enforced by the AI gateway. User budgets are supported when a caller supplies an authenticated user ID. Team budgets require a team identity mapping before they can be enforced." : "Los presupuestos de organización se aplican en la pasarela de IA. Los presupuestos de usuario requieren que la llamada aporte el ID autenticado. Los presupuestos de equipo necesitan un mapeo de identidad de equipo para poder aplicarse."}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
        <label>{en ? "Scope" : "Ámbito"}<select value={scopeType} onChange={e => { setScopeType(e.target.value); setScopeId(e.target.value === "organization" ? "tamv" : ""); }} style={fieldStyle}><option value="organization">{en ? "Organization" : "Organización"}</option><option value="user">{en ? "User ID" : "ID de usuario"}</option><option value="team">{en ? "Team ID" : "ID de equipo"}</option></select></label>
        <label>{en ? "Scope ID" : "ID del ámbito"}<input value={scopeId} onChange={e => setScopeId(e.target.value)} disabled={scopeType === "organization"} required maxLength={160} style={fieldStyle} /></label>
        <label>{en ? "Period" : "Periodo"}<select value={period} onChange={e => setPeriod(e.target.value)} style={fieldStyle}><option value="daily">{en ? "Daily" : "Diario"}</option><option value="monthly">{en ? "Monthly" : "Mensual"}</option></select></label>
        <label>{en ? "Limit (USD)" : "Límite (USD)"}<input type="number" value={limitUsd} onChange={e => setLimitUsd(e.target.value)} min="0" max="1000000" step="0.01" required style={fieldStyle} /></label>
      </div>
      <button disabled={saving} type="submit" style={{ justifySelf: "start", padding: "11px 16px", borderRadius: 8, border: 0, background: "#174ea6", color: "white", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}>{saving ? (en ? "Saving…" : "Guardando…") : (en ? "Save budget" : "Guardar presupuesto")}</button>
    </form>
    <div style={cardStyle}><h2 style={{ marginTop: 0, fontSize: 20 }}>{en ? "Configured budgets" : "Presupuestos configurados"}</h2>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}><thead><tr>{[en ? "Scope" : "Ámbito", en ? "ID" : "Identificador", en ? "Period" : "Periodo", en ? "Limit" : "Límite", en ? "Mode" : "Modo"].map(v => <th key={v} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #cbd5e1" }}>{v}</th>)}</tr></thead><tbody>{(snapshot?.budgets ?? []).map(b => <tr key={b.id}>{[b.scope_type,b.scope_id,b.period,money(b.limit_usd),b.hard_limit ? (en ? "Hard limit" : "Límite duro") : (en ? "Alert only" : "Solo alerta")].map((v,i)=><td key={i} style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>{v}</td>)}</tr>)}</tbody></table></div>
    </div>
    <div style={cardStyle}><h2 style={{ marginTop: 0, fontSize: 20 }}>{en ? "Recent usage" : "Uso reciente"}</h2>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 680 }}><thead><tr>{[en ? "Time" : "Fecha", "Provider / model", "Tokens", en ? "Cost" : "Coste", en ? "Credits" : "Créditos", en ? "Status" : "Estado"].map(v => <th key={v} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #cbd5e1" }}>{v}</th>)}</tr></thead><tbody>{(snapshot?.recent ?? []).map(r => <tr key={r.id}><td style={{ padding: 10 }}>{new Date(r.created_at).toLocaleString(en ? "en-US" : "es-MX")}</td><td style={{ padding: 10 }}>{r.provider} / {r.model}</td><td style={{ padding: 10 }}>{r.total_tokens.toLocaleString(en ? "en-US" : "es-MX")}</td><td style={{ padding: 10 }}>{money(r.actual_cost_usd ?? r.estimated_cost_usd)}</td><td style={{ padding: 10 }}>{r.actual_credits ?? r.estimated_credits ?? "—"}</td><td style={{ padding: 10 }}>{r.status}</td></tr>)}</tbody></table></div>
    </div>
    <p style={{ fontSize: 13, opacity: .75 }}>{en ? "Costs are calculated from configured USD-per-million-token rates. They are accounting estimates, not provider invoices or customer charges. Configure rates and apply migration 0019 before enabling enforcement." : "Los costes se calculan con tarifas configuradas por millón de tokens. Son estimaciones contables, no facturas del proveedor ni cobros a clientes. Configura tarifas y aplica la migración 0019 antes de activar los límites."}</p>
  </div>;
}

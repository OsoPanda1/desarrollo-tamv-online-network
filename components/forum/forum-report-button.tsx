"use client";

import { useState, type FormEvent } from "react";
import { FORUM_LIMITS, FORUM_REPORT_REASONS, type ForumReportReasonId } from "@/lib/forum/policy";

/** Reports a visible topic or reply. The content is not hidden until a moderator reviews the report. */
export function ReportButton({ targetType, targetId }: { targetType: "topic" | "reply"; targetId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ForumReportReasonId>("spam");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/forum/reports", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, details: details.trim() || undefined }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "No fue posible enviar el reporte.");
      setMessage({ tone: "ok", text: "Gracias. El equipo de moderación revisará el reporte." });
      setOpen(false);
      setDetails("");
    } catch (cause) {
      setMessage({ tone: "error", text: cause instanceof Error ? cause.message : "No fue posible enviar el reporte." });
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return <span className="inline-flex flex-col gap-1">
      <button className="rounded-full border border-border px-3 py-1 text-xs" type="button" onClick={() => setOpen(true)}>
        Reportar {targetType === "topic" ? "conversación" : "respuesta"}
      </button>
      {message && <span className={message.tone === "ok" ? "text-xs text-green-900" : "text-xs text-red-900"} role="status">{message.text}</span>}
    </span>;
  }

  return <form className="mt-3 grid gap-2 rounded-xl border border-border bg-background p-3 text-sm" onSubmit={submit}>
    <label className="grid gap-1 text-xs font-medium">Motivo
      <select className="rounded-lg border border-border bg-background px-2 py-1 text-sm" value={reason} onChange={(event) => setReason(event.target.value as ForumReportReasonId)}>
        {FORUM_REPORT_REASONS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </label>
    <label className="grid gap-1 text-xs font-medium">Detalle (opcional)
      <textarea className="min-h-16 rounded-lg border border-border bg-background px-2 py-1 text-sm" value={details} maxLength={FORUM_LIMITS.reportDetailsMax} onChange={(event) => setDetails(event.target.value)} />
    </label>
    <div className="flex flex-wrap gap-2">
      <button className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60" type="submit" disabled={busy}>{busy ? "Enviando…" : "Enviar reporte"}</button>
      <button className="rounded-full border border-border px-4 py-2 text-xs" type="button" onClick={() => setOpen(false)}>Cancelar</button>
    </div>
    {message?.tone === "error" && <p className="text-xs text-red-900" role="alert">{message.text}</p>}
  </form>;
}

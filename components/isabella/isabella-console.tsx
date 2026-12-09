"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, ArrowUpRight, LoaderCircle, Send, ShieldCheck } from "lucide-react";

import { ListenButton } from "@/components/shared/listen-button";

type ChatMessage = { role: "user" | "assistant"; content: string };

function publicError(code: string | undefined): string {
  switch (code) {
    case "LATAMV_GOVERNANCE_NOT_CONFIGURED_OR_INVALID":
    case "LATAMV_GOVERNANCE_POLICY_SIGNATURE_INVALID":
    case "LATAMV_GOVERNANCE_POLICY_REVISION_STALE":
      return "LATAMV bloqueó la solicitud: falta una política de gobernanza válida o su firma no pudo verificarse.";
    case "LATAMV_GOVERNANCE_DENIED":
      return "LATAMV denegó esta operación según la política activa.";
    case "MODEL_NOT_CONFIGURED":
      return "El proveedor de modelo externo no está configurado. Isabella conserva sus capacidades locales, pero el chat generativo no está disponible.";
    case "CONSENT_REQUIRED":
      return "Se requiere consentimiento explícito antes de enviar el mensaje al proveedor externo.";
    case "HUMAN_APPROVAL_REQUIRED":
      return "La evaluación de gobernanza requiere revisión humana adicional.";
    default:
      return "La solicitud no pudo completarse. No se ha ejecutado ninguna acción externa desde el cliente.";
  }
}

export function IsabellaConsole() {
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || pending) return;
    if (!consent) {
      setError("Confirma el consentimiento informado para usar el proveedor externo.");
      return;
    }

    setError("");
    setPending(true);
    setMessages((current) => [...current, { role: "user", content: text }]);
    setMessage("");
    try {
      const response = await fetch("/api/isabella/chat", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message: text, consent_granted: true, purpose: "general_assistance" }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!payload || typeof payload !== "object") throw new Error("INVALID_RESPONSE");
      const record = payload as { success?: unknown; error?: unknown; data?: { content?: unknown; governance?: { decision?: unknown; requiresHumanReview?: unknown } } };
      if (!response.ok || record.success !== true || typeof record.data?.content !== "string") {
        setMessages((current) => [...current, { role: "assistant", content: publicError(typeof record.error === "string" ? record.error : undefined) }]);
        return;
      }
      const governanceNote = typeof record.data.governance?.decision === "string"
        ? `\n\nGobernanza: ${record.data.governance.decision}.${record.data.governance.requiresHumanReview === true ? " Requiere revisión humana." : ""}`
        : "";
      setMessages((current) => [...current, { role: "assistant", content: (record.data!.content as string) + governanceNote }]);
    } catch {
      setError("No se pudo contactar la API de Isabella. Revisa la conexión e inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-sky-50 p-3 text-sky-800"><ShieldCheck aria-hidden="true" size={24} /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold tracking-tight text-slate-950">Isabella · consola gobernada</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Chat autenticado de TAMV. La solicitud atraviesa el control LATAMV antes de llegar al proveedor externo; si falta la política firmada o la autorización, se bloquea.</p>
          </div>
        </div>
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-950">
          <AlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
          <p>No envíes contraseñas, claves privadas, tokens, datos personales ni información sensible. La conversación no se guarda en esta interfaz; el proveedor externo puede procesar el mensaje si la solicitud es autorizada.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="min-h-56 space-y-4 p-4 md:p-6" aria-live="polite" aria-label="Conversación con Isabella">
          {messages.length === 0 ? (
            <div className="flex min-h-44 flex-col items-center justify-center text-center">
              <ShieldCheck aria-hidden="true" className="mb-3 text-slate-400" size={30} />
              <p className="font-medium text-slate-800">Lista para una consulta gobernada</p>
              <p className="mt-1 max-w-md text-sm text-slate-500">Las respuestas son asistencia generada, no decisiones oficiales ni ejecución de herramientas.</p>
            </div>
          ) : messages.map((item, index) => (
            <article key={index} className={item.role === "user" ? "ml-auto max-w-[90%] rounded-2xl bg-sky-50 p-4 text-slate-900" : "mr-auto max-w-[95%] rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-800"}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{item.role === "user" ? "Tú" : "Isabella · respuesta"}</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{item.content}</p>
              {item.role === "assistant" && (
                <ListenButton
                  text={item.content}
                  label="Escuchar respuesta"
                  className="mt-3 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-500 hover:text-sky-800"
                />
              )}
            </article>
          ))}
          {pending && <div className="flex items-center gap-2 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={16} /> Evaluando política y procesando solicitud…</div>}
        </div>

        <form onSubmit={submit} className="space-y-4 border-t border-slate-200 p-4 md:p-6">
          <label htmlFor="isabella-message" className="block text-sm font-medium text-slate-800">Tu consulta</label>
          <textarea
            id="isabella-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={8_000}
            rows={4}
            required
            disabled={pending}
            placeholder="Escribe una consulta concreta para Isabella…"
            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:opacity-60"
          />
          <label className="flex items-start gap-3 text-sm leading-5 text-slate-700">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 size-4 accent-sky-700" />
            <span>Consiento que esta consulta se procese mediante el proveedor de IA externo configurado, cuando esté habilitado. Entiendo que la política LATAMV puede bloquearla.</span>
          </label>
          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">Máximo 8.000 caracteres · Sin herramientas ni ejecución automática</p>
            <button type="submit" disabled={pending || !message.trim() || !consent} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
              {pending ? "Procesando…" : "Enviar consulta"} <Send aria-hidden="true" size={16} />
            </button>
          </div>
        </form>
      </div>
      <p className="text-sm text-slate-500"><a href="/isabella" className="inline-flex items-center gap-1 underline underline-offset-4">Volver a la ficha técnica <ArrowUpRight aria-hidden="true" size={14} /></a></p>
    </section>
  );
}

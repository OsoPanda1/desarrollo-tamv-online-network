"use client";

import { useEffect, useState } from "react";

type Topic = {
  id: string;
  title: string;
  status: "open" | "locked";
  authorName: string;
};
type TopicsResponse = { topics?: Topic[]; error?: string };
type AuditEvent = {
  id: string;
  previousStatus: "open" | "locked";
  newStatus: "open" | "locked";
  reason: string;
  createdAt: string;
  moderatorName: string;
};
type AuditResponse = { events?: AuditEvent[]; error?: string };

export function ForumModerationPanel() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [auditByTopic, setAuditByTopic] = useState<Record<string, AuditEvent[]>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    setError("");
    try {
      const response = await fetch("/api/forum/topics?offset=0", { cache: "no-store" });
      const payload = await response.json() as TopicsResponse;
      if (!response.ok) throw new Error(payload.error ?? "No fue posible cargar las conversaciones.");
      setTopics(payload.topics ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error al cargar la consola de moderación.");
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function loadAudit(topicId: string) {
    setError("");
    try {
      const response = await fetch(`/api/forum/topics/${topicId}/moderation`, { cache: "no-store" });
      const payload = await response.json() as AuditResponse;
      if (!response.ok) throw new Error(payload.error ?? "No fue posible cargar el registro.");
      setAuditByTopic((current) => ({ ...current, [topicId]: payload.events ?? [] }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error al consultar el registro de moderación.");
    }
  }

  async function changeStatus(topic: Topic) {
    const nextStatus = topic.status === "open" ? "locked" : "open";
    const reason = (reasons[topic.id] ?? "").trim();
    if (reason.length < 10) {
      setError("La justificación debe tener al menos 10 caracteres.");
      return;
    }
    setBusyId(topic.id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/forum/topics/${topic.id}/moderation`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, reason }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "No fue posible aplicar la decisión.");
      setTopics((current) => current.map((item) => item.id === topic.id ? { ...item, status: nextStatus } : item));
      setReasons((current) => ({ ...current, [topic.id]: "" }));
      setNotice(`Conversación ${nextStatus === "locked" ? "cerrada" : "reabierta"}; decisión registrada.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error al guardar la decisión.");
    } finally {
      setBusyId(null);
    }
  }

  return <section className="mx-auto mt-8 w-full max-w-6xl px-5 sm:px-8" aria-labelledby="forum-moderation-title">
    <div className="rounded-2xl border border-[#d6dce2] bg-[#f7f9fb] p-5 text-[#17324a] sm:p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#875638]">Acceso editorial</p>
      <h2 id="forum-moderation-title" className="mt-2 text-2xl font-semibold">Consola de moderación</h2>
      <p className="mt-2 text-sm leading-6">Cerrar o reabrir conversaciones requiere una justificación. La acción y su motivo se guardan en el registro de moderación; las respuestas de conversaciones cerradas quedan bloqueadas.</p>
      {error && <p className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900" role="alert">{error}</p>}
      {notice && <p className="mt-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-900" role="status">{notice}</p>}
      <div className="mt-5 grid gap-4">
        {topics.map((topic) => <article className="rounded-xl border border-[#d6dce2] bg-white p-4" key={topic.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h3 className="font-semibold">{topic.title}</h3><p className="mt-1 text-xs text-slate-600">Autor: {topic.authorName} · Estado: {topic.status === "open" ? "Abierta" : "Cerrada"}</p></div>
            <button type="button" className="rounded-full bg-[#17324a] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={busyId !== null} onClick={() => void changeStatus(topic)}>{busyId === topic.id ? "Guardando…" : topic.status === "open" ? "Cerrar conversación" : "Reabrir conversación"}</button>
          </div>
          <button type="button" className="mt-3 rounded-full border border-slate-300 px-4 py-2 text-sm" onClick={() => void loadAudit(topic.id)}>Consultar historial de moderación</button>
          {auditByTopic[topic.id] && <ol className="mt-3 grid gap-2 border-l-2 border-slate-200 pl-4" aria-label={`Historial de moderación de ${topic.title}`}>
            {auditByTopic[topic.id].map((event) => <li className="text-sm" key={event.id}>
              <p className="font-medium">{event.previousStatus === "open" ? "Abierta" : "Cerrada"} → {event.newStatus === "open" ? "Abierta" : "Cerrada"} · {new Date(event.createdAt).toLocaleString("es-MX")}</p>
              <p className="text-slate-600">{event.moderatorName}: {event.reason}</p>
            </li>)}
            {auditByTopic[topic.id].length === 0 && <li className="text-sm text-slate-600">No hay decisiones registradas.</li>}
          </ol>}
          <label className="mt-3 grid gap-2 text-sm font-medium">Justificación de la decisión
            <textarea className="min-h-20 rounded-lg border border-slate-300 bg-white px-3 py-2" minLength={10} maxLength={1000} value={reasons[topic.id] ?? ""} onChange={(event) => setReasons((current) => ({ ...current, [topic.id]: event.target.value }))} placeholder="Describe brevemente la razón, sin datos personales innecesarios." />
          </label>
        </article>)}
        {topics.length === 0 && <p className="text-sm text-slate-600">No hay conversaciones en la primera página.</p>}
      </div>
      <button type="button" className="mt-4 rounded-full border border-[#c8c5bc] px-4 py-2 text-sm" onClick={() => void refresh()}>Actualizar lista</button>
    </div>
  </section>;
}

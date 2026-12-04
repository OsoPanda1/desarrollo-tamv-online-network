"use client";

import { useCallback, useEffect, useState } from "react";

type Topic = {
  id: string; title: string; body: string; category: string; status: "open" | "locked";
  moderationStatus: "visible" | "hidden" | "removed"; moderationReason: string | null;
  createdAt: string; lastActivityAt: string; authorName: string; replyCount: number;
};

export function ForumModerationBoard() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [visibility, setVisibility] = useState<Record<string, Topic["moderationStatus"]>>({});
  const [lockStatus, setLockStatus] = useState<Record<string, Topic["status"]>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/forum/moderation", { cache: "no-store", credentials: "same-origin" });
      const payload = await response.json() as { topics?: Topic[]; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "No se pudo cargar la cola editorial.");
      setTopics(payload.topics ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo cargar la cola editorial.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function moderate(topic: Topic) {
    const reason = (reasons[topic.id] ?? "").trim();
    if (reason.length < 3) { setError("Escribe una justificación de al menos tres caracteres."); return; }
    setBusyId(topic.id); setError(""); setNotice("");
    try {
      const response = await fetch("/api/forum/moderation", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: "topic", entityId: topic.id, reason,
          visibility: visibility[topic.id] ?? topic.moderationStatus,
          lockStatus: lockStatus[topic.id] ?? topic.status,
        }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "No se pudo aplicar la moderación.");
      setNotice(`Cambios registrados para «${topic.title}».`);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo aplicar la moderación.");
    } finally { setBusyId(null); }
  }

  return <section className="container portal-section">
    <header className="portal-page-heading">
      <p className="eyebrow">COMMUNITY DEVS · MODERACIÓN</p>
      <h1>Foro comunitario</h1>
      <p>La lectura pública, las contribuciones autenticadas y la moderación editorial son permisos separados. Cada cambio exige una justificación y genera un evento de auditoría.</p>
    </header>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">Se muestran hasta 100 conversaciones recientes, incluidas las ocultas y retiradas.</p>
      <button className="rounded-full border border-border px-4 py-2 text-sm" type="button" onClick={() => void refresh()} disabled={loading}>Actualizar cola</button>
    </div>
    {error && <p className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900" role="alert">{error}</p>}
    {notice && <p className="mt-4 rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-900" role="status">{notice}</p>}
    {loading ? <p className="mt-6">Cargando cola de moderación…</p> : topics.length === 0 ? <p className="mt-6 rounded-xl border border-dashed border-border p-8">No hay conversaciones registradas.</p> : <div className="mt-6 grid gap-4">
      {topics.map((topic) => <article className="rounded-2xl border border-border bg-card p-5 sm:p-7" key={topic.id}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">{topic.category} · {topic.authorName} · {topic.replyCount} respuestas</span>
          <span className="rounded-full border border-border px-3 py-1 text-xs">{topic.moderationStatus} / {topic.status}</span>
        </div>
        <h2 className="mt-3 text-xl font-semibold">{topic.title}</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{topic.body}</p>
        {topic.moderationReason && <p className="mt-3 text-xs text-muted-foreground">Justificación anterior: {topic.moderationReason}</p>}
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <label className="grid gap-1 text-sm">Visibilidad
            <select className="rounded-lg border border-border bg-background px-3 py-2" value={visibility[topic.id] ?? topic.moderationStatus} onChange={(event) => setVisibility((state) => ({ ...state, [topic.id]: event.target.value as Topic["moderationStatus"] }))}>
              <option value="visible">Visible</option><option value="hidden">Oculta</option><option value="removed">Retirada</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">Participación
            <select className="rounded-lg border border-border bg-background px-3 py-2" value={lockStatus[topic.id] ?? topic.status} onChange={(event) => setLockStatus((state) => ({ ...state, [topic.id]: event.target.value as Topic["status"] }))}>
              <option value="open">Abierta</option><option value="locked">Bloqueada</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">Motivo obligatorio
            <input className="rounded-lg border border-border bg-background px-3 py-2" value={reasons[topic.id] ?? ""} onChange={(event) => setReasons((state) => ({ ...state, [topic.id]: event.target.value }))} minLength={3} maxLength={1000} placeholder="Justificación auditable" />
          </label>
        </div>
        <button className="mt-4 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60" type="button" disabled={busyId !== null} onClick={() => void moderate(topic)}>{busyId === topic.id ? "Guardando…" : "Registrar decisión"}</button>
      </article>)}
    </div>}
  </section>;
}

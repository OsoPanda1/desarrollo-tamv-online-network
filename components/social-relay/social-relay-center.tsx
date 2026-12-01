"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, Clipboard, ExternalLink, FileText, ImagePlus, LoaderCircle, RefreshCw, Send, ShieldCheck } from "lucide-react";
import { NETWORK_METADATA, SOCIAL_NETWORKS, type DeliveryStatus, type PublicationType, type SocialNetwork, type RelayContent } from "@/lib/social-relay-shared";

type RelayVersion = { id: string; network: SocialNetwork; content: RelayContent; contentSha256: string; status: DeliveryStatus; externalUrl: string | null; failureReason: string | null; revision: number };
type Publication = { id: string; title: string; body: string; type: PublicationType; sourceUrl: string | null; imageMime: string | null; imageSha256: string | null; revision: number; canonicalSha256: string; createdAt: string; updatedAt: string; versions: RelayVersion[]; revisions: { revision: number; title: string; canonicalSha256: string; createdAt: string }[] };
type NetworkState = { state: "configured_unverified" | "pending_connection" | "account_missing"; label: string; detail: string };
type ApiResponse = { publications?: Publication[]; networkStates?: Record<SocialNetwork, NetworkState>; error?: string; publication?: { id: string } };

const TYPE_LABEL: Record<PublicationType, string> = { evidence: "Evidencia", debate: "Debate", history: "Historia", announcement: "Anuncio" };
const STATUS_LABEL: Record<DeliveryStatus, string> = { pending: "Pendiente", ready: "Listo para publicar", published: "Publicado y confirmado", failed: "Fallido", user_reported_published: "Declarado por usuario · no verificado" };
const PLATFORM_URL: Record<SocialNetwork, string> = {
  facebook: "https://www.facebook.com/", instagram: "https://www.instagram.com/", threads: "https://www.threads.net/",
  tiktok: "https://www.tiktok.com/", youtube: "https://studio.youtube.com/", telegram: "https://web.telegram.org/",
  reddit: "https://www.reddit.com/", linkedin: "https://www.linkedin.com/", x: "https://x.com/", whatsapp: "https://www.whatsapp.com/",
};

export function SocialRelayCenter() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [networkStates, setNetworkStates] = useState<Partial<Record<SocialNetwork, NetworkState>>>({});
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<PublicationType>("announcement");
  const [sourceUrl, setSourceUrl] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | PublicationType>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/social-relay/publications", { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json() as ApiResponse;
      if (!response.ok) throw new Error(payload.error ?? "No fue posible cargar Social Relay.");
      setPublications(payload.publications ?? []);
      setNetworkStates(payload.networkStates ?? {});
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error al cargar publicaciones.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => publications.filter((item) => filter === "all" || item.type === filter), [publications, filter]);
  const publishedCount = publications.reduce((sum, item) => sum + item.versions.filter((v) => v.status === "published").length, 0);
  const configuredCount = SOCIAL_NETWORKS.filter((network) => networkStates[network]?.state === "configured_unverified").length;

  function resetForm() {
    setTitle(""); setBody(""); setType("announcement"); setSourceUrl(""); setImage(null); setEditing(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setSaving(true);
    try {
      let response: Response;
      if (editing) {
        response = await fetch(`/api/social-relay/publications/${editing}`, {
          method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "edit", title, body, type, sourceUrl }),
        });
      } else {
        const form = new FormData();
        form.set("title", title); form.set("body", body); form.set("type", type); form.set("sourceUrl", sourceUrl);
        if (image) form.set("image", image);
        response = await fetch("/api/social-relay/publications", { method: "POST", credentials: "same-origin", body: form });
      }
      const payload = await response.json() as ApiResponse;
      if (!response.ok) throw new Error(payload.error ?? "No se pudo guardar.");
      setNotice(editing ? "Nueva revisión guardada. Las diez adaptaciones se regeneraron." : "Registro canónico creado. Se generaron las diez adaptaciones; no se ha publicado nada externamente.");
      resetForm();
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Error al guardar."); }
    finally { setSaving(false); }
  }

  async function verifyIntegrity(publication: Publication) {
    const response = await fetch("/api/social-relay/publications/" + publication.id, {
      method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify-integrity" }),
    });
    const payload = await response.json() as { error?: string; valid?: boolean; computedHash?: string };
    if (!response.ok) { setError(payload.error ?? "No se pudo verificar el hash."); return; }
    setNotice(payload.valid ? "Integridad confirmada: el hash calculado coincide con el hash canónico guardado." : "ALERTA: el hash calculado no coincide con el registro guardado.");
  }

  async function track(publicationId: string, network: SocialNetwork, action: "copied" | "opened_platform") {
    try {
      await fetch(`/api/social-relay/publications/${publicationId}`, {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "track", network, event: action }),
      });
    } catch { /* Audit tracking failure must not pretend a publication happened. */ }
  }

  async function copyVersion(publication: Publication, version: RelayVersion) {
    try {
      await navigator.clipboard.writeText(version.content.text);
      setNotice(`Versión de ${NETWORK_METADATA[version.network].label} copiada. Copiar no significa publicar.`);
      await track(publication.id, version.network, "copied");
    } catch { setError("El navegador no permitió copiar. Selecciona el texto manualmente."); }
  }

  async function updateManualState(publication: Publication, version: RelayVersion, action: "record-failure" | "set-ready") {
    const reason = action === "record-failure" ? window.prompt("Describe el fallo real observado (máximo 1000 caracteres):") : "";
    if (action === "record-failure" && !reason?.trim()) return;
    const response = await fetch("/api/social-relay/publications/" + publication.id, {
      method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, network: version.network, reason: reason ?? "" }),
    });
    const payload = await response.json() as ApiResponse;
    if (!response.ok) { setError(payload.error ?? "No se pudo actualizar el estado."); return; }
    setNotice(action === "record-failure" ? "Fallo manual registrado. No implica que la plataforma haya confirmado el resultado." : "El repetidor volvió a estado listo para revisión.");
    await load();
  }

  async function recordManualOutcome(publication: Publication, version: RelayVersion) {
    const externalUrl = window.prompt("Pega la URL pública de la publicación, si existe. Déjalo vacío si no tienes un enlace verificable:");
    if (externalUrl === null) return;
    const response = await fetch(`/api/social-relay/publications/${publication.id}`, {
      method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "record-manual-outcome", network: version.network, externalUrl }),
    });
    const payload = await response.json() as ApiResponse;
    if (!response.ok) { setError(payload.error ?? "No se pudo registrar el resultado manual."); return; }
    setNotice("Se guardó una declaración manual. No está verificada por la plataforma externa.");
    await load();
  }

  async function recordEvidence(publication: Publication, version: RelayVersion) {
    const externalUrl = window.prompt("URL pública de la evidencia (HTTPS):");
    if (externalUrl === null) return;
    const note = window.prompt("Nota opcional sobre la evidencia:") ?? "";
    const response = await fetch("/api/social-relay/publications/" + publication.id, {
      method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "record-evidence", network: version.network, externalUrl, note }),
    });
    const payload = await response.json() as ApiResponse;
    if (!response.ok) { setError(payload.error ?? "No se pudo registrar la evidencia."); return; }
    setNotice("Evidencia registrada como referencia aportada por el usuario. No cambia el estado de publicación ni confirma la red externa.");
    await load();
  }

  function editPublication(publication: Publication) {
    setEditing(publication.id); setTitle(publication.title); setBody(publication.body); setType(publication.type); setSourceUrl(publication.sourceUrl ?? ""); setImage(null);
    document.getElementById("social-relay-composer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="social-relay">
      <header className="social-relay-hero">
        <div className="social-relay-eyebrow"><span /> NODO CERO · REAL DEL MONTE, HIDALGO, MÉXICO</div>
        <h1>Publica una vez.<br /><em>Cada red repite.</em></h1>
        <p>TAMV es la fuente canónica. Los repetidores son canales de distribución con formatos y estados independientes. Ninguna adaptación se considera publicada sin confirmación.</p>
        <div className="social-relay-hero-meta"><span><ShieldCheck size={16} /> Integridad SHA-256</span><span><FileText size={16} /> 10 adaptadores</span><span><RefreshCw size={16} /> Revisión trazable</span></div>
      </header>

      <section className="social-relay-metrics" aria-label="Métricas de Social Relay">
        <article><span>Registros canónicos</span><strong>{publications.length}</strong></article>
        <article><span>Envíos confirmados</span><strong>{publishedCount}</strong></article>
        <article><span>Redes con configuración presente</span><strong>{configuredCount}/10</strong><small>La configuración no equivale a una prueba de API.</small></article>
        <article><span>Adaptaciones por registro</span><strong>10</strong></article>
      </section>

      {error && <div className="social-relay-alert error" role="alert">{error}<button type="button" onClick={() => setError("")} aria-label="Cerrar error">×</button></div>}
      {notice && <div className="social-relay-alert success" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Cerrar aviso">×</button></div>}

      <section id="social-relay-composer" className="social-relay-panel">
        <div className="social-relay-panel-heading"><div><p className="eyebrow">{editing ? "NUEVA REVISIÓN" : "FUENTE CANÓNICA"}</p><h2>{editing ? "Editar publicación" : "Nueva publicación"}</h2></div><span className="social-relay-chip">Registro + 10 versiones</span></div>
        <form className="social-relay-form" onSubmit={submit}>
          <label htmlFor="sr-title">Título <span>máximo 200 caracteres</span></label>
          <input id="sr-title" value={title} maxLength={200} onChange={(event) => setTitle(event.target.value)} required placeholder="Título de la publicación" />
          <label htmlFor="sr-body">Texto canónico <span>{body.length} / 6000</span></label>
          <textarea id="sr-body" value={body} maxLength={6000} onChange={(event) => setBody(event.target.value)} required rows={7} placeholder="Escribe una vez el contenido fuente. Las versiones se adaptan a cada repetidor." />
          <div className="social-relay-form-grid">
            <div><label htmlFor="sr-type">Tipo de publicación</label><select id="sr-type" value={type} onChange={(event) => setType(event.target.value as PublicationType)}>{Object.entries(TYPE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
            <div><label htmlFor="sr-source">Enlace a la fuente en TAMV <span>HTTPS</span></label><input id="sr-source" type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="https://tamvonlinenetwork.com" /></div>
          </div>
          <label htmlFor="sr-image">Imagen opcional <span>JPEG, PNG o WebP · máximo 3 MiB</span></label>
          <div className="social-relay-file"><ImagePlus size={20} /><input id="sr-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} disabled={Boolean(editing)} /><span>{editing ? "La imagen original se conserva en esta revisión." : image ? image.name : "Adjuntar imagen"}</span></div>
          <div className="social-relay-form-actions"><button className="button button-copper" type="submit" disabled={saving}>{saving ? <><LoaderCircle size={16} className="social-relay-spin" /> Guardando…</> : <><Send size={16} /> {editing ? "Guardar revisión y regenerar" : "Crear registro y generar versiones"}</>}</button>{editing && <button className="button button-outline-light" type="button" onClick={resetForm}>Cancelar edición</button>}</div>
          <p className="social-relay-disclaimer">Guardar crea un registro persistente y versiones preparadas. No envía contenido automáticamente a redes externas.</p>
        </form>
      </section>

      <section className="social-relay-queue">
        <div className="social-relay-section-heading"><div><p className="eyebrow">TRAZABILIDAD</p><h2>Cola de publicaciones</h2></div><button type="button" className="social-relay-refresh" onClick={() => void load()}><RefreshCw size={15} /> Actualizar</button></div>
        <div className="social-relay-filters" aria-label="Filtrar por tipo">
          <button type="button" className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>Todas</button>
          {(Object.keys(TYPE_LABEL) as PublicationType[]).map((item) => <button type="button" key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{TYPE_LABEL[item]}</button>)}
        </div>
        {loading ? <div className="social-relay-empty"><LoaderCircle className="social-relay-spin" /> Cargando registros guardados…</div> : filtered.length === 0 ? <div className="social-relay-empty"><FileText size={28} /><h3>{publications.length ? "No hay resultados para este filtro." : "La cola está vacía."}</h3><p>{publications.length ? "Elige otro tipo para ver las publicaciones." : "Crea la primera publicación. Se guardará como fuente canónica y generará diez versiones. No se inventarán envíos ni cuentas."}</p></div> :
          <div className="social-relay-publication-list">{filtered.map((publication) => <article className="social-relay-publication" key={publication.id}>
            <div className="social-relay-publication-top"><div><span className="social-relay-chip">{TYPE_LABEL[publication.type]}</span><span className="social-relay-revision">Revisión {publication.revision}</span><h3>{publication.title}</h3><p>{new Date(publication.createdAt).toLocaleString("es-MX", { timeZone: "America/Mexico_City", dateStyle: "medium", timeStyle: "short" })} · Hora de Ciudad de México</p></div><button className="social-relay-icon-button" type="button" onClick={() => editPublication(publication)} aria-label="Editar y regenerar versiones">Editar</button></div>
            <p className="social-relay-body-preview">{publication.body}</p>{publication.imageMime && <img className="social-relay-publication-image" src={`/api/social-relay/publications/${publication.id}/image`} alt={`Imagen adjunta a ${publication.title}`} loading="lazy" />}
            <details className="social-relay-integrity"><summary><ShieldCheck size={16} /> Registro e integridad SHA-256</summary><dl><dt>ID canónico</dt><dd>{publication.id}</dd><dt>Hash canónico</dt><dd>{publication.canonicalSha256}</dd><dt>Hash de imagen</dt><dd>{publication.imageSha256 ?? "Sin imagen"}</dd><dt>Enlace fuente</dt><dd>{publication.sourceUrl ?? "No proporcionado"}</dd><dt>Revisiones preservadas</dt><dd>{publication.revisions?.length ?? publication.revision}</dd></dl><button className="social-relay-verify-button" type="button" onClick={() => void verifyIntegrity(publication)}><ShieldCheck size={14} /> Verificar integridad</button>{publication.revisions?.length > 0 && <ol className="social-relay-revision-history">{publication.revisions.map((revision) => <li key={revision.revision}><strong>Rev. {revision.revision}</strong> · {revision.title}<small>{new Date(revision.createdAt).toLocaleString("es-MX", { timeZone: "America/Mexico_City" })} · SHA-256 {revision.canonicalSha256}</small></li>)}</ol>}</details>
            <div className="social-relay-version-heading"><h4>Repetidores · {publication.versions.length}/10 versiones</h4><button type="button" onClick={() => setExpanded(expanded === publication.id ? null : publication.id)}>{expanded === publication.id ? "Ocultar versiones" : "Ver versiones"} <ArrowUpRight size={14} /></button></div>
            {expanded === publication.id && <div className="social-relay-version-grid">{SOCIAL_NETWORKS.map((network) => {
              const version = publication.versions.find((item) => item.network === network);
              const networkState = networkStates[network];
              if (!version) return <div className="social-relay-version" key={network}><h5>{NETWORK_METADATA[network].label}</h5><span className="social-relay-status failed">Adaptación ausente</span><p>No existe una versión para esta red en la revisión actual.</p></div>;
              return <div className="social-relay-version" key={network}>
                <div className="social-relay-version-title"><h5>{NETWORK_METADATA[network].label}</h5><span className={`social-relay-status ${version.status}`}>{STATUS_LABEL[version.status]}</span></div>
                <p className="social-relay-network-state">{networkState?.label ?? "Estado de conexión desconocido"}{networkState?.detail ? ` · ${networkState.detail}` : ""}</p>
                {version.content.characterLimit !== null && <p className={`social-relay-char-count ${version.content.characterCount > version.content.characterLimit ? "over" : ""}`}>{version.content.characterCount} / {version.content.characterLimit} caracteres</p>}
                {version.content.durationSeconds && <p className="social-relay-char-count">Duración estimada: {version.content.durationSeconds} s · guion, no vídeo renderizado</p>}
                {(network === "reddit" || network === "youtube") && <p className="social-relay-version-post-title">{version.content.title}</p>}<pre className="social-relay-version-copy">{version.content.text}</pre>
                <details className="social-relay-integrity"><summary>Hash de la adaptación</summary><p className="social-relay-hash">{version.contentSha256}</p></details>
                <div className="social-relay-version-actions">
                  <button type="button" onClick={() => void copyVersion(publication, version)}><Clipboard size={14} /> Copiar</button>
                  <a href={PLATFORM_URL[network]} target="_blank" rel="noopener noreferrer" onClick={() => void track(publication.id, network, "opened_platform")}>Publicar manualmente <ExternalLink size={13} /></a>
                  <button type="button" onClick={() => void recordEvidence(publication, version)}>Registrar evidencia</button>
                  <button type="button" onClick={() => void recordManualOutcome(publication, version)}>Marcar como publicado (declaración)</button>
                  {version.status === "failed" ? <button type="button" onClick={() => void updateManualState(publication, version, "set-ready")}>Restablecer a listo</button> : <button type="button" onClick={() => void updateManualState(publication, version, "record-failure")}>Registrar fallo</button>}
                </div>
                {version.status === "user_reported_published" && <p className="social-relay-warning">Declaración manual guardada; TAMV no ha verificado la publicación en la red externa.</p>}{version.status === "failed" && version.failureReason && <p className="social-relay-warning">Fallo registrado: {version.failureReason}</p>}
                {version.externalUrl && version.status !== "published" && <p className="social-relay-warning">Referencia externa aportada por usuario, no verificada: <a href={version.externalUrl} target="_blank" rel="noopener noreferrer">{version.externalUrl}</a></p>}
                {version.status === "published" && <p className="social-relay-verified">Confirmación registrada: {version.externalUrl ?? "sin URL externa"}</p>}
              </div>;
            })}</div>}
          </article>)}</div>
        }
      </section>

      <section className="social-relay-networks"><div className="social-relay-section-heading"><div><p className="eyebrow">ESTADO DE CONEXIÓN</p><h2>Panel de repetidores</h2></div><span className="social-relay-chip">Sin publicación automática</span></div><p className="social-relay-disclaimer">El estado de conexión se calcula a partir de la configuración disponible en el servidor. Credenciales presentes no equivalen a una prueba real de la API; ninguna red se declara publicada por esta pantalla.</p>
        <div className="social-relay-network-grid">{SOCIAL_NETWORKS.map((network) => { const state = networkStates[network]; return <article key={network}><div><h3>{NETWORK_METADATA[network].label}</h3><span className={`social-relay-status ${state?.state ?? "pending"}`}>{state?.label ?? "No verificado"}</span></div><p>{state?.detail ?? "No se ha comprobado la conexión desde el servidor."}</p><small>Formato: {NETWORK_METADATA[network].format}{NETWORK_METADATA[network].limit ? ` · límite ${NETWORK_METADATA[network].limit}` : ""}</small></article>; })}</div>
      </section>
      <footer className="social-relay-footer">TAMV ONLINE NETWORK · Orgullosamente Latinoamericanos <span>La evidencia precede al claim.</span></footer>
    </div>
  );
}

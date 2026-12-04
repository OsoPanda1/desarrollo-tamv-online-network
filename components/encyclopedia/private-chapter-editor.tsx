"use client"

import { useCallback, useEffect, useState } from "react"
import type { FormEvent } from "react"
import { BookOpen, CheckCircle2, FilePlus2, RefreshCw, ShieldCheck } from "lucide-react"
import type { Locale } from "@/lib/i18n"

type EditorialStatus = "draft" | "published" | "withdrawn"
type ChapterSummary = { slug: string; title: string; summary: string; status: EditorialStatus; accessTier: string; version: number; license: string; rightsConfirmed: boolean; updatedAt: string }
type ChapterRecord = ChapterSummary & { contentMarkdown: string; sourceUrl: string | null }
type EditorForm = { slug: string; title: string; summary: string; contentMarkdown: string; status: EditorialStatus; sourceUrl: string; license: string; rightsConfirmed: boolean }
const emptyForm: EditorForm = { slug: "", title: "", summary: "", contentMarkdown: "", status: "draft", sourceUrl: "", license: "TAMV-PRIVATE-CONTENT-DRAFT", rightsConfirmed: false }

export function PrivateChapterEditor({ locale }: { locale: Locale }) {
  const english = locale === "en"
  const [chapters, setChapters] = useState<ChapterSummary[]>([])
  const [form, setForm] = useState<EditorForm>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const loadChapters = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/encyclopedia/private/admin", { cache: "no-store" })
      const body = await response.json() as { chapters?: ChapterSummary[]; error?: string }
      if (!response.ok || !Array.isArray(body.chapters)) throw new Error(body.error || "unavailable")
      setChapters(body.chapters)
    } catch {
      setError(english ? "Could not load editorial records. Check the database migration and editor role." : "No fue posible cargar los registros editoriales. Comprueba la migración de base de datos y el rol editorial.")
    } finally {
      setLoading(false)
    }
  }, [english])

  useEffect(() => { void loadChapters() }, [loadChapters])

  const selectChapter = async (slug: string) => {
    setError("")
    setMessage("")
    try {
      const response = await fetch("/api/encyclopedia/private/admin?slug=" + encodeURIComponent(slug), { cache: "no-store" })
      const body = await response.json() as { chapter?: ChapterRecord; error?: string }
      if (!response.ok || !body.chapter) throw new Error(body.error || "not_found")
      const chapter = body.chapter
      setForm({ slug: chapter.slug, title: chapter.title, summary: chapter.summary, contentMarkdown: chapter.contentMarkdown, status: chapter.status, sourceUrl: chapter.sourceUrl ?? "", license: chapter.license, rightsConfirmed: chapter.rightsConfirmed })
    } catch {
      setError(english ? "Could not load that chapter." : "No fue posible cargar ese capítulo.")
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    setMessage("")
    try {
      const response = await fetch("/api/encyclopedia/private/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, accessTier: "individual" }),
      })
      const body = await response.json() as { ok?: boolean; error?: string; slug?: string; status?: EditorialStatus }
      if (!response.ok || !body.ok) throw new Error(body.error || "save_failed")
      setMessage(english ? `Saved ${body.slug} as ${body.status}. Version increments on subsequent saves.` : `Se guardó ${body.slug} con estado ${body.status}. La versión aumenta en las siguientes guardadas.`)
      await loadChapters()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : english ? "Save failed." : "No se pudo guardar.")
    } finally {
      setSaving(false)
    }
  }

  return <div className="encyclopedia-editor">
    <div className="encyclopedia-editor__notice"><ShieldCheck size={20} aria-hidden="true" /><p>{english ? "Only admin/editor roles can write. Published content is delivered only to members with an active individual entitlement. Enterprise tier is intentionally disabled. Confirm rights and license before publishing." : "Solo los roles admin/editor pueden escribir. El contenido publicado se entrega únicamente a miembros con entitlement individual vigente. El nivel empresarial está deshabilitado intencionalmente. Confirma derechos y licencia antes de publicar."}</p></div>
    <div className="encyclopedia-editor__layout">
      <aside className="encyclopedia-editor__records"><div className="encyclopedia-editor__records-head"><h2>{english ? "Editorial records" : "Registros editoriales"}</h2><button type="button" className="knowledge-icon-button" onClick={() => void loadChapters()} disabled={loading} aria-label={english ? "Refresh records" : "Actualizar registros"}><RefreshCw size={16} aria-hidden="true" /></button></div>
        {loading && <p>{english ? "Loading…" : "Cargando…"}</p>}
        {!loading && chapters.length === 0 && <p>{english ? "No records yet. Create the first draft." : "Aún no hay registros. Crea el primer borrador."}</p>}
        {chapters.map((chapter) => <button key={chapter.slug} type="button" onClick={() => void selectChapter(chapter.slug)}><span>{chapter.status.toUpperCase()} · v{chapter.version}</span><strong>{chapter.title}</strong><small>{chapter.slug}</small></button>)}
      </aside>
      <form className="encyclopedia-editor__form" onSubmit={submit}>
        <header><FilePlus2 size={22} aria-hidden="true" /><div><p className="eyebrow">{english ? "PRIVATE CONTENT WORKFLOW" : "FLUJO DE CONTENIDO PRIVADO"}</p><h2>{english ? "Create or revise a chapter" : "Crear o revisar un capítulo"}</h2></div></header>
        <label>{english ? "Slug" : "Slug"}<input required minLength={3} maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} placeholder="research-methods-v1" /></label>
        <label>{english ? "Title" : "Título"}<input required minLength={5} maxLength={240} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} /></label>
        <label>{english ? "Summary" : "Resumen"}<textarea required minLength={12} maxLength={1200} rows={2} value={form.summary} onChange={(event) => setForm((current) => ({ ...current, summary: event.target.value }))} /></label>
        <label>{english ? "Markdown content" : "Contenido Markdown"}<textarea required minLength={50} maxLength={180000} rows={18} value={form.contentMarkdown} onChange={(event) => setForm((current) => ({ ...current, contentMarkdown: event.target.value }))} placeholder={english ? "Use headings, sections, references, source links and explicit evidence status." : "Usa encabezados, secciones, referencias, enlaces fuente y estado explícito de evidencia."} /></label>
        <div className="encyclopedia-editor__row"><label>{english ? "Editorial status" : "Estado editorial"}<select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as EditorialStatus }))}><option value="draft">{english ? "Draft" : "Borrador"}</option><option value="published">{english ? "Publish to members" : "Publicar para miembros"}</option><option value="withdrawn">{english ? "Withdraw" : "Retirar"}</option></select></label><label>{english ? "License / authorization" : "Licencia / autorización"}<input required minLength={3} maxLength={160} value={form.license} onChange={(event) => setForm((current) => ({ ...current, license: event.target.value }))} /></label></div>
        <label className="encyclopedia-editor__rights-check"><input type="checkbox" checked={form.rightsConfirmed} onChange={(event) => setForm((current) => ({ ...current, rightsConfirmed: event.target.checked }))} /><span>{english ? "I confirm that TAMV has the right or authorization to publish this content to members, and the stated license/terms are accurate." : "Confirmo que TAMV tiene derecho o autorización para publicar este contenido a sus miembros y que la licencia/condiciones declaradas son correctas."}</span></label>
        <label>{english ? "Source URL (HTTPS)" : "URL de fuente (HTTPS)"}<input type="url" value={form.sourceUrl} onChange={(event) => setForm((current) => ({ ...current, sourceUrl: event.target.value }))} placeholder="https://…" /></label>
        <div className="encyclopedia-editor__actions"><button className="knowledge-action knowledge-action--dark" type="submit" disabled={saving}>{saving ? (english ? "Saving…" : "Guardando…") : (english ? "Save version" : "Guardar versión")}</button><button className="knowledge-action knowledge-action--light" type="button" onClick={() => { setForm(emptyForm); setError(""); setMessage("") }}><BookOpen size={15} aria-hidden="true" /> {english ? "New chapter" : "Nuevo capítulo"}</button></div>
        {error && <p className="encyclopedia-editor__error" role="alert">{error}</p>}
        {message && <p className="encyclopedia-editor__success" role="status"><CheckCircle2 size={17} aria-hidden="true" /> {message}</p>}
      </form>
    </div>
  </div>
}

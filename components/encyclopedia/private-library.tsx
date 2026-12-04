"use client"

import { useCallback, useEffect, useState } from "react"
import { ArrowUpRight, BookOpen, LockKeyhole, RefreshCw, ShieldAlert } from "lucide-react"
import type { Locale } from "@/lib/i18n"

type PrivateChapter = { slug: string; title: string; summary: string; version: number; license: string; updatedAt: string }
type ChapterPayload = PrivateChapter & { contentMarkdown: string; sourceUrl?: string | null; publishedAt: string | null }
type ApiError = { error?: string }

export function PrivateEncyclopediaLibrary({ locale }: { locale: Locale }) {
  const english = locale === "en"
  const [chapters, setChapters] = useState<PrivateChapter[]>([])
  const [selected, setSelected] = useState<ChapterPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingContent, setLoadingContent] = useState(false)
  const [error, setError] = useState<"authentication_required" | "individual_membership_required" | "unavailable" | "">("")
  const [notice, setNotice] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    setNotice("")
    try {
      const response = await fetch("/api/encyclopedia/private", { cache: "no-store", headers: { Accept: "application/json" } })
      const body = await response.json() as { chapters?: PrivateChapter[] } & ApiError
      if (response.status === 401) { setError("authentication_required"); return }
      if (response.status === 403) { setError("individual_membership_required"); return }
      if (!response.ok || !Array.isArray(body.chapters)) { setError("unavailable"); return }
      setChapters(body.chapters)
      if (body.chapters.length === 0) setNotice(english ? "No private chapter has been published yet. The access gate is ready, but the private corpus still needs approved content and a database migration." : "Todavía no se ha publicado ningún capítulo privado. La puerta de acceso está preparada, pero el corpus privado aún necesita contenido aprobado y la migración de base de datos.")
    } catch {
      setError("unavailable")
    } finally {
      setLoading(false)
    }
  }, [english])

  useEffect(() => { void load() }, [load])

  const openChapter = async (slug: string) => {
    setLoadingContent(true)
    setSelected(null)
    setError("")
    try {
      const response = await fetch("/api/encyclopedia/private/" + encodeURIComponent(slug), { cache: "no-store", headers: { Accept: "application/json" } })
      const body = await response.json() as { chapter?: ChapterPayload } & ApiError
      if (response.status === 401) { setError("authentication_required"); return }
      if (response.status === 403) { setError("individual_membership_required"); return }
      if (!response.ok || !body.chapter) { setError("unavailable"); return }
      setSelected(body.chapter)
    } catch {
      setError("unavailable")
    } finally {
      setLoadingContent(false)
    }
  }

  return <div className="encyclopedia-private-library">
    <div className="encyclopedia-private-library__header"><div><p className="eyebrow">{english ? "MEMBERSHIP-GATED CORPUS" : "CORPUS PROTEGIDO POR MEMBRESÍA"}</p><h2>{english ? "Private research chapters" : "Capítulos privados de investigación"}</h2></div><button type="button" className="knowledge-icon-button" onClick={() => void load()} disabled={loading} aria-label={english ? "Reload private library" : "Recargar biblioteca privada"}><RefreshCw size={17} aria-hidden="true" /></button></div>
    {loading && <p className="knowledge-state-message">{english ? "Checking session and membership…" : "Verificando sesión y membresía…"}</p>}
    {!loading && error && <div className="encyclopedia-private-state" role="status"><ShieldAlert size={24} aria-hidden="true" /><h3>{error === "authentication_required" ? (english ? "Sign in required" : "Necesitas iniciar sesión") : error === "individual_membership_required" ? (english ? "Active individual membership required" : "Se requiere una membresía individual vigente") : (english ? "Private library unavailable" : "Biblioteca privada no disponible")}</h3><p>{error === "authentication_required" ? (english ? "Sign in or create a profile to continue. Registration alone does not grant paid access." : "Inicia sesión o crea un perfil para continuar. El registro por sí solo no concede acceso de pago.") : error === "individual_membership_required" ? (english ? "A confirmed active or trialing individual subscription is required. Business plans do not grant access until organization permissions exist." : "Se requiere una suscripción individual confirmada en estado active o trialing. Los planes empresariales no conceden acceso hasta que existan permisos organizacionales.") : (english ? "The database migration may be pending, or the service is temporarily unavailable. No content has been exposed." : "La migración de base de datos puede estar pendiente o el servicio no está disponible temporalmente. No se ha expuesto contenido.")}</p><div className="encyclopedia-private-library__actions">{error !== "unavailable" && <a className="knowledge-action knowledge-action--dark" href={error === "authentication_required" ? "/sign-in?next=%2Fenciclopedia%2Fprivado" : "/membresias"}>{error === "authentication_required" ? (english ? "Sign in" : "Iniciar sesión") : (english ? "View membership" : "Consultar membresía")} <ArrowUpRight size={15} aria-hidden="true" /></a>}<button type="button" className="knowledge-action knowledge-action--ghost" onClick={() => void load()}>{english ? "Try again" : "Reintentar"}</button></div></div>}
    {!loading && !error && notice && <div className="encyclopedia-private-state" role="status"><BookOpen size={25} aria-hidden="true" /><h3>{english ? "Private corpus not published yet" : "Corpus privado aún no publicado"}</h3><p>{notice}</p></div>}
    {!loading && !error && chapters.length > 0 && <div className="encyclopedia-private-layout"><nav className="encyclopedia-private-chapters" aria-label={english ? "Private chapters" : "Capítulos privados"}>{chapters.map((chapter) => <button key={chapter.slug} type="button" onClick={() => void openChapter(chapter.slug)} className={selected?.slug === chapter.slug ? "is-selected" : ""}><span>{english ? "VERSION" : "VERSIÓN"} {chapter.version}</span><strong>{chapter.title}</strong><small>{chapter.summary}</small></button>)}</nav><article className="encyclopedia-private-document">{loadingContent && <p className="knowledge-state-message">{english ? "Loading protected chapter…" : "Cargando capítulo protegido…"}</p>}{selected && !loadingContent && <><p className="eyebrow"><LockKeyhole size={14} aria-hidden="true" /> {english ? "AUTHORIZED PRIVATE CONTENT" : "CONTENIDO PRIVADO AUTORIZADO"}</p><h2>{selected.title}</h2><p>{selected.summary}</p><div className="encyclopedia-private-document__body">{selected.contentMarkdown}</div><dl><div><dt>{english ? "Version" : "Versión"}</dt><dd>{selected.version}</dd></div><div><dt>{english ? "License" : "Licencia"}</dt><dd>{selected.license}</dd></div><div><dt>{english ? "Updated" : "Actualizado"}</dt><dd>{new Date(selected.updatedAt).toLocaleDateString(english ? "en-US" : "es-MX")}</dd></div></dl>{selected.sourceUrl && <a className="text-link" href={selected.sourceUrl} target="_blank" rel="noopener noreferrer">{english ? "Source / reference" : "Fuente / referencia"} <ArrowUpRight size={14} aria-hidden="true" /></a>}</>}</article></div>}
  </div>
}

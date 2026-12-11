import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, BookOpenCheck, ShieldCheck, Waypoints } from "lucide-react"
import type { Locale } from "@/lib/i18n"
import styles from "./tamv-mcp-spotlight.module.css"

export function TamvMcpSpotlight({ locale = "es" }: { locale?: Locale }) {
  const english = locale === "en"
  return (
    <section className={`${styles.section} tamv-mcp-spotlight`} aria-labelledby="tamv-mcp-spotlight-title" lang={locale}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{english ? "OPEN RESEARCH · MCP INTEROPERABILITY" : "INVESTIGACIÓN ABIERTA · INTEROPERABILIDAD MCP"}</p>
          <h2 id="tamv-mcp-spotlight-title">
            {english ? "From papers to governed tools." : "De los artículos a herramientas gobernadas."}
          </h2>
          <p className={styles.description}>
            {english
              ? "A server-side bridge is being integrated to let authorized agents discover research, read papers and inspect repositories through alphaXiv's native Model Context Protocol."
              : "Se integra un puente de servidor para que agentes autorizados descubran investigación, lean artículos y exploren repositorios mediante el protocolo nativo MCP de alphaXiv."}
          </p>
          <div className={styles.pillars}>
            <span><BookOpenCheck aria-hidden="true" />{english ? "Research corpus" : "Corpus científico"}</span>
            <span><ShieldCheck aria-hidden="true" />{english ? "Server-side credentials" : "Credenciales en servidor"}</span>
            <span><Waypoints aria-hidden="true" />{english ? "Dynamic tool discovery" : "Descubrimiento dinámico"}</span>
          </div>
          <Link className={styles.link} href={english ? "/mcp?lang=en" : "/mcp"}>
            {english ? "Explore the MCP bridge" : "Explorar el puente MCP"} <ArrowUpRight aria-hidden="true" />
          </Link>
          <p className={styles.note}>
            {english
              ? "Operational availability depends on server secrets and deployment verification; this section does not claim a live connection."
              : "La disponibilidad operativa depende de secretos del servidor y de verificar el despliegue; esta sección no afirma que la conexión esté activa."}
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src="/visuals/tamv-pat-bridge.svg"
            alt={english
              ? "TAMV PAT research bridge: an illuminated networked globe, ethical AI scales, and multimodal research anchors."
              : "Puente de investigación TAMV PAT: globo conectado, balanza de ética en IA y anclas multimodales para investigación."}
            width={520}
            height={293}
            sizes="(max-width: 720px) 100vw, 44vw"
            className={styles.image}
            loading="lazy"
          />
          <figcaption>
            <span>TAMV PAT</span>
            <strong>{english ? "Evidence · Governance · Research" : "Evidencia · Gobernanza · Investigación"}</strong>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

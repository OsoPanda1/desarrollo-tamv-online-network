import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight, BookOpenCheck, Code2, Network, Search, ShieldCheck, UsersRound } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { PageIntro } from "@/components/shared/page-intro"
import { resolveLocale } from "@/lib/i18n"
import styles from "./page.module.css"

type SearchParams = Promise<{ lang?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? { title: "TAMV MCP Server | alphaXiv Research Bridge", description: "Learn how TAMV can connect authorized agents to alphaXiv research through a server-side Model Context Protocol bridge." }
    : { title: "Servidor MCP TAMV | Puente de investigación alphaXiv", description: "Conoce cómo TAMV conecta agentes autorizados con investigación de alphaXiv mediante un puente Model Context Protocol de servidor." }
}

const capabilities = [
  { icon: Search, es: "Descubrimiento de literatura", en: "Literature discovery", detailEs: "Feeds, búsquedas por tema, ranking de trabajos y lectura de artículos.", detailEn: "Feeds, topic search, ranked papers and paper reading." },
  { icon: BookOpenCheck, es: "Lectura y análisis", en: "Reading and analysis", detailEs: "Contenido de artículos, consultas por páginas de PDF y extracción de pasajes para citar.", detailEn: "Paper content, PDF page queries and extraction of citable passages." },
  { icon: Code2, es: "Repositorios y código", en: "Repositories and code", detailEs: "Exploración de repositorios públicos enlazados con la investigación.", detailEn: "Exploration of public repositories linked to research." },
  { icon: UsersRound, es: "Investigadores", en: "Researchers", detailEs: "Búsqueda de autores, perfiles, trabajos recientes y relaciones de coautoría.", detailEn: "Author search, profiles, recent work and co-author relationships." },
  { icon: Network, es: "Biblioteca personal", en: "Personal library", detailEs: "Carpetas, notas y seguimiento de artículos con las autorizaciones de la cuenta.", detailEn: "Folders, notes and paper tracking under the account's permissions." },
  { icon: ShieldCheck, es: "Publicación y procedencia", en: "Publication and provenance", detailEs: "Flujos de carga y publicación donde la cuenta tiene autorización; la divulgación del uso de IA debe ser veraz.", detailEn: "Upload and publication workflows when the account is authorized; AI-use disclosure must be truthful." },
]

export default async function McpPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  return (
    <TamvAppShell locale={locale} vertical="study">
      <div className={styles.page} lang={locale}>
        <PageIntro
          number="MCP"
          eyebrow={english ? "OPEN RESEARCH INFRASTRUCTURE" : "INFRAESTRUCTURA DE INVESTIGACIÓN ABIERTA"}
          title={english ? "Research, connected with control." : "Investigación conectada, con control."}
          accent={english ? "TAMV × alphaXiv Model Context Protocol" : "Model Context Protocol de TAMV × alphaXiv"}
          description={english
            ? "A server-side integration concept for authorized AI clients to discover papers, inspect research sources and organize literature. Credentials stay on the server; tool availability depends on runtime configuration."
            : "Una integración de servidor para que clientes de IA autorizados descubran artículos, inspeccionen fuentes y organicen literatura. Las credenciales permanecen en el servidor; la disponibilidad depende de la configuración del runtime."}
          locale={locale}
        />
        <section className={styles.hero} aria-labelledby="mcp-hero-heading">
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>{english ? "TAMV PAT · RESEARCH BRIDGE" : "TAMV PAT · PUENTE DE INVESTIGACIÓN"}</p>
            <h2 id="mcp-hero-heading">{english ? "From an idea to its evidence trail." : "De una pregunta a su rastro de evidencia."}</h2>
            <p>{english
              ? "The bridge forwards MCP tool discovery and authorized calls to alphaXiv's native endpoint. It does not scrape the corpus in browser JavaScript or embed an API key in the website."
              : "El puente reenvía el descubrimiento de herramientas MCP y las llamadas autorizadas al endpoint nativo de alphaXiv. No consulta el corpus desde JavaScript del navegador ni incrusta claves API en el sitio."}</p>
            <div className={styles.endpoint}>
              <span>{english ? "ALPHAXIV UPSTREAM" : "ENDPOINT ALPHAXIV"}</span>
              <code>https://api.alphaxiv.org/mcp/v1</code>
            </div>
            <div className={styles.endpoint}>
              <span>{english ? "TAMV SERVICE ROUTE" : "RUTA DEL SERVICIO TAMV"}</span>
              <code>POST /api/mcp</code>
            </div>
            <p className={styles.caveat}>{english
              ? "The TAMV route is implemented in the Isabella service. A live public deployment and alphaXiv credential are not implied by the source code alone."
              : "La ruta TAMV se implementa en el servicio Isabella. El código por sí solo no demuestra que el despliegue público esté activo ni que exista una credencial alphaXiv configurada."}</p>
          </div>
          <figure className={styles.heroImage}>
            <Image
              src="/visuals/tamv-research-atlas-evolved.svg"
              alt={english ? "TAMV Research Atlas: globo conectado, observatorio de evidencia, investigación, gobernanza e interoperabilidad." : "Atlas de investigación TAMV: globo conectado, observatorio de evidencia, gobernanza e interoperabilidad científica."}
              width={520}
              height={293}
              priority
              sizes="(max-width: 900px) 100vw, 48vw"
            />
            <figcaption>{english ? "Research · Evidence · Governance" : "Investigación · Evidencia · Gobernanza"}</figcaption>
          </figure>
        </section>
        <section className={styles.capabilitySection} aria-labelledby="mcp-capabilities">
          <div className={styles.sectionHeading}>
            <p className={styles.kicker}>{english ? "TOOL FAMILIES" : "FAMILIAS DE HERRAMIENTAS"}</p>
            <h2 id="mcp-capabilities">{english ? "One protocol, several research workflows." : "Un protocolo, varios flujos de investigación."}</h2>
            <p>{english
              ? "The exact tool catalogue is discovered dynamically from alphaXiv rather than hard-coded in TAMV, so upstream changes can be observed at connection time."
              : "El catálogo exacto se descubre dinámicamente desde alphaXiv, en lugar de fijarse en TAMV; así se observan los cambios del proveedor al conectar."}</p>
          </div>
          <div className={styles.capabilityGrid}>
            {capabilities.map(({ icon: Icon, es, en, detailEs, detailEn }, index) => (
              <article className={styles.capabilityCard} key={es}>
                <span className={styles.cardIndex}>0{index + 1}</span>
                <Icon aria-hidden="true" />
                <h3>{english ? en : es}</h3>
                <p>{english ? detailEn : detailEs}</p>
              </article>
            ))}
          </div>
        </section>
        <section className={styles.submissionSection} aria-labelledby="mcp-submissions-heading">
          <div className={styles.sectionHeading}>
            <p className={styles.kicker}>{english ? "EDITORIAL FORMAT · SUBMISSION POLICY" : "FORMATO EDITORIAL · POLÍTICA DE ENVÍOS"}</p>
            <h2 id="mcp-submissions-heading">{english ? "Publishing must preserve provenance." : "Publicar también exige preservar la procedencia."}</h2>
            <p>{english
              ? "alphaXiv exposes separate tools for upload instructions, private saving and public submission. The bridge does not fabricate documents, authors or AI-use declarations, and it does not execute a shell upload on a caller's behalf."
              : "alphaXiv ofrece herramientas distintas para obtener instrucciones de carga, guardar en privado y enviar a publicación. El puente no inventa documentos, autores ni declaraciones de uso de IA, y no ejecuta por su cuenta una carga de shell en nombre del cliente."}</p>
          </div>
          <div className={styles.submissionGrid}>
            <article className={styles.submissionCard}>
              <span className={styles.submissionNumber}>01 / {english ? "PREPARE" : "PREPARAR"}</span>
              <h3>{english ? "Original PDF" : "PDF original"}</h3>
              <p>{english
                ? "Call get_upload_instructions before upload. The supplied flow supports PDFs up to 50 MB and returns a pdfId used by later tools. The operator or a shell-capable client performs the upload."
                : "Ejecuta get_upload_instructions antes de cargar. El flujo descrito acepta PDF de hasta 50 MB y devuelve un pdfId para las herramientas posteriores. La carga la realiza el operador o un cliente con capacidad de shell."}</p>
            </article>
            <article className={styles.submissionCard}>
              <span className={styles.submissionNumber}>02 / {english ? "DISCLOSE" : "DECLARAR"}</span>
              <h3>{english ? "Authorship and AI disclosure" : "Autoría y divulgación de IA"}</h3>
              <p>{english
                ? "Public submission requires an ai_disclosure describing idea, literature, experiments, analysis and writing as human, AI or mixed, with tools and contributions when applicable. Author names and title metadata must be truthful."
                : "El envío público requiere ai_disclosure con idea, literatura, experimentos, análisis y redacción declarados como humanos, IA o mixtos, además de herramientas y contribuciones cuando corresponda. Autores y metadatos deben ser veraces."}</p>
            </article>
            <article className={styles.submissionCard}>
              <span className={styles.submissionNumber}>03 / {english ? "CHOOSE" : "ELEGIR"}</span>
              <h3>{english ? "Private or public" : "Privado o público"}</h3>
              <p>{english
                ? "Use save_private_paper for a private library copy, or publish_paper for the AI-paper submission workflow where the account is authorized. An uploaded file can be submitted only once and concurrent submissions may be rejected."
                : "Usa save_private_paper para guardar una copia privada, o publish_paper para el flujo de envío de artículos de IA cuando la cuenta esté autorizada. Cada archivo cargado puede enviarse una sola vez y los envíos concurrentes pueden rechazarse."}</p>
            </article>
          </div>
          <p className={styles.submissionNote}>
            {english
              ? "alphaXiv feeds may include linked blog posts; the supplied MCP catalogue has no standalone blog-post creation tool. Public submission here is the PDF-based publish_paper flow for the AI-paper section. TAMV gates account-write tools by default: ALPHAXIV_MCP_ALLOW_MUTATIONS=true is an operator-only opt-in, not an automatic publication switch. alphaXiv review outcomes remain authoritative."
              : "Los feeds de alphaXiv pueden incluir entradas de blog enlazadas; el catálogo MCP descrito no incluye una herramienta independiente para crear entradas de blog. El envío público disponible es publish_paper, basado en PDF y destinado a la sección de artículos de IA. TAMV bloquea por defecto las herramientas de escritura: ALPHAXIV_MCP_ALLOW_MUTATIONS=true requiere habilitación del operador y no publica automáticamente. Los resultados de revisión de alphaXiv siguen siendo la autoridad."}
          </p>
        </section>
        <section className={styles.blogSection} aria-labelledby="mcp-blog-format-heading">
          <div className={styles.sectionHeading}>
            <p className={styles.kicker}>{english ? "BLOG FORMAT · TAMV EDITORIAL GUIDANCE" : "FORMATO DEL BLOG · GUÍA EDITORIAL TAMV"}</p>
            <h2 id="mcp-blog-format-heading">{english ? "Readable narrative, traceable evidence." : "Narrativa legible, evidencia rastreable."}</h2>
            <p>{english
              ? "The supplied alphaXiv MCP catalogue includes feeds that can contain links to blogs, but does not define a standalone tool for creating blog posts. The following is TAMV's recommended editorial structure—not an official alphaXiv format."
              : "El catálogo MCP de alphaXiv descrito aquí incluye feeds que pueden contener enlaces a blogs, pero no define una herramienta independiente para crear entradas. La siguiente estructura es una recomendación editorial de TAMV, no un formato oficial de alphaXiv."}</p>
          </div>
          <div className={styles.blogGrid}>
            <article className={styles.blogCard}>
              <span className={styles.submissionNumber}>01 / {english ? "EDITORIAL STRUCTURE" : "ESTRUCTURA EDITORIAL"}</span>
              <h3>{english ? "A clear, auditable post" : "Una entrada clara y auditable"}</h3>
              <ol>
                <li>{english ? "Specific title and short abstract." : "Título específico y resumen breve."}</li>
                <li>{english ? "Question, context and why the topic matters." : "Pregunta, contexto y relevancia del tema."}</li>
                <li>{english ? "Evidence, source links, method and reproducibility notes." : "Evidencia, enlaces a fuentes, método y notas de reproducibilidad."}</li>
                <li>{english ? "Findings, uncertainties, limitations and counter-evidence." : "Hallazgos, incertidumbres, límites y evidencia contraria."}</li>
                <li>{english ? "References, persistent identifiers and a truthful authorship/AI disclosure." : "Referencias, identificadores persistentes y declaración veraz de autoría/uso de IA."}</li>
              </ol>
            </article>
            <article className={styles.blogCard}>
              <span className={styles.submissionNumber}>02 / {english ? "WHAT THE MCP DOES" : "QUÉ HACE EL MCP"}</span>
              <h3>{english ? "Discover, read, then choose a route" : "Descubrir, leer y elegir el flujo adecuado"}</h3>
              <p>{english
                ? "Use feeds and paper-reading tools to find and review research. For a private PDF, use the private-save workflow. For public submission to alphaXiv's AI-paper section, the supplied tool is publish_paper and requires a PDF plus AI disclosure. A linked blog in a feed is not proof that TAMV can create or publish a blog entry through MCP."
                : "Usa los feeds y las herramientas de lectura para encontrar y revisar investigación. Para un PDF privado, usa el flujo de guardado privado. Para enviar públicamente a la sección de artículos de IA de alphaXiv, la herramienta descrita es publish_paper y requiere PDF y divulgación de IA. Que un feed enlace a un blog no demuestra que TAMV pueda crear o publicar entradas de blog mediante MCP."}</p>
              <p className={styles.blogGuardrail}>{english
                ? "Policy rule: do not invent author names, paper metadata, source links or AI contributions. Keep the review state returned by alphaXiv as the authoritative outcome."
                : "Regla de política: no inventar nombres de autores, metadatos, enlaces de fuentes ni contribuciones de IA. El estado de revisión devuelto por alphaXiv es el resultado autoritativo."}</p>
            </article>
          </div>
        </section>
        <section className={styles.flowSection} aria-labelledby="mcp-flow-heading">
          <div className={styles.flowCopy}>
            <p className={styles.kicker}>{english ? "GOVERNED DATA FLOW" : "FLUJO DE DATOS GOBERNADO"}</p>
            <h2 id="mcp-flow-heading">{english ? "The browser never receives the upstream secret." : "El navegador nunca recibe el secreto upstream."}</h2>
            <p>{english
              ? "The request is authenticated at the TAMV boundary, forwarded over HTTPS with a server-held AlphaXiv key, bounded by a timeout and response-size limit, then returned to the MCP client. Session IDs are not persisted."
              : "La petición se autentica en el límite de TAMV, se reenvía por HTTPS con una clave alphaXiv custodiada por el servidor, queda limitada por timeout y tamaño de respuesta, y vuelve al cliente MCP. No se persisten identificadores de sesión."}</p>
            <ul>
              <li>{english ? "Bearer token for the TAMV inbound boundary." : "Token Bearer para la frontera de entrada de TAMV."}</li>
              <li>{english ? "ALPHAXIV_MCP_API_KEY is server-only and must never use a NEXT_PUBLIC_ prefix." : "ALPHAXIV_MCP_API_KEY es solo de servidor y nunca debe llevar el prefijo NEXT_PUBLIC_."}</li>
              <li>{english ? "OAuth browser login is not implemented by this API-key bridge; no OAuth support is claimed." : "Este puente con clave API no implementa el inicio de sesión OAuth de navegador; no se afirma soporte OAuth."}</li>
              <li>{english ? "Upstream tools that write to the account are disabled by default and require an explicit operator opt-in." : "Las herramientas que escriben en la cuenta upstream están desactivadas por defecto y requieren habilitación explícita del operador."}</li>
              <li>{english ? "Personal library, notes and personalized feeds need ALPHAXIV_MCP_ALLOW_PRIVATE_LIBRARY=true, independently of the write toggle." : "Biblioteca personal, notas y feeds personalizados requieren ALPHAXIV_MCP_ALLOW_PRIVATE_LIBRARY=true, independiente del permiso de escritura."}</li>
              <li>{english ? "discover_papers can consume assistant quota and stays disabled unless ALPHAXIV_MCP_ALLOW_MODEL_DISCOVERY=true." : "discover_papers puede consumir cuota de asistente y sigue deshabilitado hasta ALPHAXIV_MCP_ALLOW_MODEL_DISCOVERY=true."}</li>
            </ul>
          </div>
          <figure className={styles.flowVisual}>
            <Image
              src="/visuals/alphaxiv-mcp-flow.svg"
              alt={english ? "Architecture diagram from authorized clients through the TAMV gateway to alphaXiv, showing server-side credential custody." : "Diagrama de arquitectura desde clientes autorizados, a través de la pasarela TAMV, hasta alphaXiv; muestra la custodia de credenciales en el servidor."}
              width={1440}
              height={780}
              sizes="(max-width: 900px) 100vw, 58vw"
            />
            <figcaption>{english ? "Conceptual architecture · deployment evidence required" : "Arquitectura conceptual · requiere evidencia de despliegue"}</figcaption>
          </figure>
        </section>
        <section className={styles.setupSection} aria-labelledby="mcp-setup-heading">
          <div>
            <p className={styles.kicker}>{english ? "OPERATOR SETUP" : "CONFIGURACIÓN DEL OPERADOR"}</p>
            <h2 id="mcp-setup-heading">{english ? "Enable the bridge in the runtime." : "Habilita el puente en el runtime."}</h2>
            <p>{english
              ? "Create an alphaXiv API key in the provider's MCP/API settings for unattended clients, then add it to the Isabella service secret store. Configure a separate high-entropy MCP_SERVER_TOKEN for inbound TAMV clients."
              : "Crea una clave alphaXiv en la sección MCP/API del proveedor para clientes no interactivos y guárdala en el gestor de secretos del servicio Isabella. Configura también un MCP_SERVER_TOKEN independiente y de alta entropía para los clientes de entrada de TAMV."}</p>
          </div>
          <div className={styles.setupCard}>
            <div className={styles.setupRow}><span>ALPHAXIV_MCP_API_KEY</span><strong>{english ? "Server secret required" : "Secreto del servidor requerido"}</strong></div>
            <div className={styles.setupRow}><span>MCP_SERVER_TOKEN</span><strong>{english ? "Inbound bearer required" : "Bearer de entrada requerido"}</strong></div>
            <div className={styles.setupRow}><span>{english ? "Protocol compatibility" : "Compatibilidad de protocolo"}</span><strong>2026-07-28 (TAMV) · 2025-11-25 (alphaXiv)</strong></div>
            <div className={styles.setupRow}><span>ALPHAXIV_MCP_ALLOW_MUTATIONS</span><strong>{english ? "false · default deny" : "false · denegado por defecto"}</strong></div>
            <div className={styles.setupRow}><span>ALPHAXIV_MCP_ALLOW_PRIVATE_LIBRARY</span><strong>{english ? "false · privacy gate" : "false · acceso privado bloqueado"}</strong></div>
            <div className={styles.setupRow}><span>ALPHAXIV_MCP_ALLOW_MODEL_DISCOVERY</span><strong>{english ? "false · quota gate" : "false · cuota protegida"}</strong></div>
            <div className={styles.setupRow}><span>{english ? "Transport" : "Transporte"}</span><strong>HTTP POST · JSON-RPC · SSE</strong></div>
            <p>{english
              ? "No credentials belong in Git, query strings, browser bundles or public client configuration. Rotate the provider key immediately if exposed."
              : "Ninguna credencial debe residir en Git, parámetros de URL, paquetes del navegador ni configuración pública de clientes. Rota de inmediato la clave del proveedor si queda expuesta."}</p>
          </div>
        </section>
        <div className={styles.footerNav}>
          <Link href={english ? "/estudio?lang=en" : "/estudio"}><ArrowLeft aria-hidden="true" /> {english ? "Back to study and research" : "Volver a estudio e investigación"}</Link>
          <Link href="https://www.alphaxiv.org" target="_blank" rel="noopener noreferrer">{english ? "Visit alphaXiv" : "Visitar alphaXiv"} <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
    </TamvAppShell>
  )
}

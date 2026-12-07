import type { Metadata } from "next"
import type { CSSProperties } from "react"
import styles from "./page.module.css"

export const metadata: Metadata = {
  title: "Atlas de Infraestructura Digital Soberana | TAMV",
  description:
    "Atlas institucional de la arquitectura heptafederada TAMV, sus superficies de gobernanza, evidencias técnicas y brechas de preparación.",
  alternates: { canonical: "/atlas-infraestructura-digital" },
}

const federations = [
  {
    id: "F01",
    name: "Cognición",
    purpose: "Asistentes, agentes y capacidades de razonamiento acotadas por políticas.",
    evidence: "Revisar los módulos Isabella y sus límites locales.",
    status: "Por verificar por componente",
    boundary: "Una respuesta generada no demuestra verdad ni concede autoridad de ejecución.",
  },
  {
    id: "F02",
    name: "Identidad",
    purpose: "Identidades humanas y no humanas, sesiones, credenciales y atribución de acciones.",
    evidence: "Verificar autenticación, autorización, ciclo de vida y revocación en código.",
    status: "Por verificar por componente",
    boundary: "Un identificador o una declaración de identidad no equivale a una credencial validada.",
  },
  {
    id: "F03",
    name: "Bóveda",
    purpose: "Custodia de secretos, claves, material criptográfico y recursos sensibles.",
    evidence: "Revisar límites de secretos, rotación, acceso y exposición en logs.",
    status: "Por verificar por componente",
    boundary: "La documentación de un algoritmo no prueba su uso efectivo ni la custodia segura de claves.",
  },
  {
    id: "F04",
    name: "Gobernanza",
    purpose: "Políticas, decisiones, restricciones, revocaciones y supervisión humana.",
    evidence: "Relacionar LATAMV, CROWN y los puntos de aplicación efectivos.",
    status: "En evolución; integración debe probarse",
    boundary: "Un motor de decisión no protege una operación si la ruta de ejecución puede omitirlo.",
  },
  {
    id: "F05",
    name: "Persistencia",
    purpose: "Eventos, recibos verificables, continuidad y registros de auditoría.",
    evidence: "Inspeccionar MSR, BookPI, TTS Ledger, migraciones y pruebas de integridad.",
    status: "Por verificar por entorno",
    boundary: "Una cadena de hashes detecta cambios respecto a su referencia; no demuestra por sí sola consenso distribuido.",
  },
  {
    id: "F06",
    name: "Territorio",
    purpose: "Datos geoespaciales, memoria territorial, cartografía y gemelos digitales.",
    evidence: "Separar datos reales, datos sintéticos y conectores físicos habilitados.",
    status: "Diferenciar simulación de telemetría real",
    boundary: "Una visualización 3D no prueba la existencia de sensores conectados ni datos en tiempo real.",
  },
  {
    id: "F07",
    name: "Educación y cultura",
    purpose: "Investigación abierta, patrimonio, formación, documentación y participación comunitaria.",
    evidence: "Validar procedencia, licencias, atribuciones y versiones de cada recurso.",
    status: "Por verificar por recurso",
    boundary: "Un DOI identifica un registro; no constituye por sí mismo una certificación institucional.",
  },
]

const stages = [
  ["Especificado", "Existe un requisito, contrato o diseño versionado."],
  ["Implementado", "El código correspondiente existe y está conectado a una ruta identificable."],
  ["Probado", "Hay pruebas reproducibles y resultados de ejecución asociados a una revisión concreta."],
  ["Integrado", "La ruta completa entre componentes se verifica, incluidos errores y denegaciones."],
  ["Producción", "Existe evidencia del entorno real, configuración, observabilidad y operación."],
]

const controls = [
  ["Política por defecto", "Denegar si no hay regla válida, autoridad vigente o contexto suficiente."],
  ["Precedencia", "Una denegación explícita prevalece sobre permisos contradictorios."],
  ["Revocación", "Las acciones críticas comprueban autoridad actual; una caché expirada no sustituye la revocación."],
  ["Evidencia", "Los eventos sensibles deben producir recibos verificables y una política clara ante fallos de auditoría."],
  ["Privacidad", "Minimizar datos personales, documentar consentimiento y evitar secretos en registros."],
  ["Resiliencia", "Definir comportamiento ante pérdida de base de datos, clave, nodo, red o cola de auditoría."],
]

export default function SovereignInfrastructureAtlasPage() {
  return (
    <main className={styles.page}>
      <a className={styles.skipLink} href="#contenido">Saltar al contenido</a>
      <header className={styles.hero}>
        <div className={styles.topline}>
          <a className={styles.brand} href="/">TAMV <span>ONLINE NETWORK</span></a>
          <span className={styles.edition}>ATLAS / INFRAESTRUCTURA SOBERANA</span>
        </div>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>INVESTIGACIÓN · GOBERNANZA · EVIDENCIA</p>
            <h1>Atlas de Infraestructura <em>Digital Soberana</em></h1>
            <p className={styles.lead}>
              Una vista estructurada del ecosistema TAMV: sus siete federaciones,
              controles de confianza, superficies técnicas y límites de verificación.
            </p>
            <div className={styles.heroActions}>
              <a className={styles.primaryAction} href="#arquitectura">Explorar arquitectura <span aria-hidden="true">↘</span></a>
              <a className={styles.secondaryAction} href="#metodo">Cómo se verifica</a>
            </div>
            <p className={styles.heroNote}>
              Estado de esta vista: mapa arquitectónico informativo. No representa por sí solo
              una certificación de producción ni una prueba de que todos los conectores estén activos.
            </p>
          </div>
          <div className={styles.orbit} aria-label="Diagrama conceptual de siete federaciones">
            <div className={styles.orbitRing} />
            <div className={styles.orbitCore}><span>TAMV</span><small>GOBERNANZA<br />Y EVIDENCIA</small></div>
            {federations.map((f, i) => (
              <a key={f.id} className={styles.orbitNode} style={{ "--i": i } as CSSProperties} href={`#${f.id.toLowerCase()}`}>
                <small>{f.id}</small><span>{f.name}</span>
              </a>
            ))}
          </div>
        </div>
        <div className={styles.heroFooter}>
          <span>Mineral del Monte, Hidalgo · México</span>
          <span>Principio rector: especificado ≠ implementado ≠ probado ≠ producción</span>
        </div>
      </header>

      <nav className={styles.sectionNav} aria-label="Navegación del Atlas">
        <a href="#arquitectura">01 Arquitectura</a>
        <a href="#gobernanza">02 Gobernanza</a>
        <a href="#evidencia">03 Evidencia</a>
        <a href="#madurez">04 Madurez</a>
        <a href="#metodo">05 Método</a>
      </nav>

      <div id="contenido" className={styles.content}>
        <section className={styles.introSection}>
          <div>
            <p className={styles.eyebrow}>01 / VISTA GENERAL</p>
            <h2>Una infraestructura legible, no una caja negra</h2>
          </div>
          <p className={styles.introText}>
            El Atlas organiza el sistema por dominios y controles. Cada ficha describe una
            responsabilidad arquitectónica y qué evidencia debe consultarse antes de atribuirle
            capacidad operativa. Las etiquetas de estado son cautelas metodológicas, no resultados
            automáticos de una auditoría ejecutada.
          </p>
        </section>

        <section id="arquitectura" className={styles.section}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>02 / ARQUITECTURA</p><h2>Las siete federaciones</h2></div>
            <p>Responsabilidades separadas; confianza ganada por evidencia.</p>
          </div>
          <div className={styles.federationGrid}>
            {federations.map((f) => (
              <article id={f.id.toLowerCase()} key={f.id} className={styles.federationCard}>
                <div className={styles.cardTop}><span className={styles.fedId}>{f.id}</span><span className={styles.status}>{f.status}</span></div>
                <h3>{f.name}</h3>
                <p>{f.purpose}</p>
                <div className={styles.evidenceBlock}><strong>Qué inspeccionar</strong><span>{f.evidence}</span></div>
                <div className={styles.boundary}><strong>Límite de confianza</strong><span>{f.boundary}</span></div>
              </article>
            ))}
          </div>
        </section>

        <section id="gobernanza" className={styles.section}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>03 / CONTROLES</p><h2>Gobernanza que debe llegar hasta la ejecución</h2></div>
            <p>Una política solo protege cuando los puntos de aplicación no pueden eludirse.</p>
          </div>
          <div className={styles.controlGrid}>
            {controls.map(([title, body], i) => (
              <article key={title} className={styles.controlCard}>
                <span className={styles.controlNumber}>{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{title}</h3><p>{body}</p></div>
              </article>
            ))}
          </div>
          <div className={styles.warningStrip}>
            <span className={styles.warningMark} aria-hidden="true">!</span>
            <p><strong>Regla de seguridad:</strong> una decisión local en memoria puede ser rápida, pero las acciones críticas deben verificar la vigencia de la autoridad y aplicar el control en la ruta real de ejecución.</p>
          </div>
        </section>

        <section id="evidencia" className={styles.section}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>04 / CADENA DE EVIDENCIA</p><h2>Del cambio de código a una afirmación comprobable</h2></div>
            <p>Los recibos criptográficos ayudan a detectar alteraciones; no sustituyen una revisión del sistema completo.</p>
          </div>
          <div className={styles.evidenceFlow}>
            {[
              ["01", "Artefacto", "Archivo, especificación, migración o configuración identificable."],
              ["02", "Prueba", "Comando reproducible, entorno y resultado asociado a un commit."],
              ["03", "Recibo", "Hash, firma, secuencia y referencia previa verificables."],
              ["04", "Contexto", "Quién verificó, cuándo, con qué claves y bajo qué alcance."],
              ["05", "Conclusión", "Afirmación limitada a lo que la evidencia permite sostener."],
            ].map(([n, title, body]) => <div key={n} className={styles.flowStep}><span>{n}</span><h3>{title}</h3><p>{body}</p></div>)}
          </div>
          <div className={styles.sourcePanel}>
            <div><p className={styles.eyebrow}>FUENTES PRIMARIAS</p><h3>Consultar registros y código originales</h3><p>Los identificadores persistentes facilitan localizar versiones publicadas. Comprueba la versión exacta y su correspondencia con el commit auditado.</p></div>
            <div className={styles.sourceLinks}>
              <a href="https://github.com/OsoPanda1/desarrollo-tamv-online-network" target="_blank" rel="noreferrer">Repositorio principal <span>↗</span></a>
              <a href="https://doi.org/10.5281/zenodo.19436662" target="_blank" rel="noreferrer">Registro Zenodo 19436662 <span>↗</span></a>
              <a href="https://doi.org/10.5281/zenodo.20606361" target="_blank" rel="noreferrer">Registro Zenodo 20606361 <span>↗</span></a>
              <a href="https://doi.org/10.17605/OSF.IO/T3WMY" target="_blank" rel="noreferrer">Registro OSF T3WMY <span>↗</span></a>
              <a href="https://doi.org/10.6084/m9.figshare.32135389" target="_blank" rel="noreferrer">Registro Figshare 32135389 <span>↗</span></a>
            </div>
          </div>
        </section>

        <section id="madurez" className={styles.section}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>05 / PREPARACIÓN</p><h2>Escala de madurez verificable</h2></div>
            <p>No se publica un porcentaje global sin un denominador definido y evidencia actual.</p>
          </div>
          <div className={styles.maturityList}>
            {stages.map(([title, body], i) => <div key={title} className={styles.maturityRow}><span className={styles.maturityIndex}>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div><span className={styles.maturityTag}>Criterio</span></div>)}
          </div>
          <p className={styles.methodNote}>La madurez se debe calcular por control y versión, no por volumen de documentación. Los estados pendientes deben permanecer visibles hasta que una ejecución reproducible aporte evidencia suficiente.</p>
        </section>

        <section id="metodo" className={styles.methodSection}>
          <div><p className={styles.eyebrow}>06 / MÉTODO FORENSE</p><h2>Cómo leer este Atlas</h2><p>Este portal es una capa de navegación y explicación. No reemplaza la auditoría de código, el análisis de dependencias, las pruebas de integración, la verificación criptográfica ni la inspección del entorno desplegado.</p></div>
          <ol>
            <li>Fijar el commit, rama y fecha de la revisión.</li>
            <li>Identificar los archivos y rutas que implementan cada control.</li>
            <li>Ejecutar pruebas y conservar logs, artefactos y códigos de salida.</li>
            <li>Verificar firmas y claves desde una raíz de confianza documentada.</li>
            <li>Probar denegaciones, revocaciones, fallos de red y degradación.</li>
            <li>Contrastar la configuración del repositorio con el entorno de producción.</li>
            <li>Publicar hallazgos, limitaciones y evidencia negativa sin extrapolar resultados.</li>
          </ol>
        </section>
      </div>

      <footer className={styles.footer}>
        <a className={styles.brand} href="/">TAMV <span>ONLINE NETWORK</span></a>
        <p>Investigación abierta, soberanía digital y memoria territorial.</p>
        <span>Orgullosamente Latinoamericanos.</span>
      </footer>
    </main>
  )
}

"use client"

import Link from "next/link"
import { ArrowUpRight, FlaskConical, MessageSquareText } from "lucide-react"
import type { Locale } from "@/lib/i18n"

const investigations = [
  {
    id: "architecture",
    areaEs: "Arquitectura y gobernanza",
    areaEn: "Architecture and governance",
    titleEs: "Arquitectura funcional unificada de TAMV",
    titleEn: "TAMV unified functional architecture",
    questionEs: "¿Qué componentes deben consolidarse en un plano de control modular y qué capacidades deben permanecer aisladas hasta demostrar su necesidad?",
    questionEn: "Which components should be consolidated into a modular control plane, and which capabilities should remain isolated until their need is demonstrated?",
    evidenceEs: "Mapa de componentes, límites de confianza, contratos de API, dependencias y puertas de aceptación reproducibles.",
    evidenceEn: "Component map, trust boundaries, API contracts, dependencies, and reproducible acceptance gates.",
    statusEs: "Abierta · diseño y validación pendientes",
    statusEn: "Open · design and validation pending",
  },
  {
    id: "quantum-bridge",
    areaEs: "Computación cuántica y seguridad de ejecución",
    areaEn: "Quantum computing and execution security",
    titleEs: "Quantum Bridge: límites del simulador y seguridad del worker",
    titleEn: "Quantum Bridge: simulator boundaries and worker security",
    questionEs: "¿Cómo aislar tareas de laboratorio, validar la autorización y evitar que simulaciones se presenten como resultados de hardware cuántico?",
    questionEn: "How can lab tasks be isolated, authorization validated, and simulations prevented from being presented as quantum-hardware results?",
    evidenceEs: "Pruebas de aislamiento, autorización, idempotencia, límites de recursos, reinicio del worker y etiquetado explícito de resultados.",
    evidenceEn: "Isolation, authorization, idempotency, resource-bound, worker-restart, and explicit result-labeling tests.",
    statusEs: "Abierta · bloqueos críticos identificados; correcciones por validar",
    statusEn: "Open · critical blockers identified; fixes remain to be validated",
  },
  {
    id: "crypto-agility",
    areaEs: "Criptografía y migración poscuántica",
    areaEn: "Cryptography and post-quantum migration",
    titleEs: "Agilidad criptográfica y piloto PQC verificable",
    titleEn: "Cryptographic agility and a verifiable PQC pilot",
    questionEs: "¿Cómo inventariar algoritmos y claves y evaluar ML-KEM/ML-DSA sin confundir mocks, criptografía clásica y estándares poscuánticos reales?",
    questionEn: "How can algorithms and keys be inventoried and ML-KEM/ML-DSA evaluated without conflating mocks, classical cryptography, and real post-quantum standards?",
    evidenceEs: "Inventario, proveedor mantenido, vectores de prueba conocidos, interoperabilidad, gestión de claves y pruebas de rechazo de mocks en producción.",
    evidenceEn: "Inventory, maintained provider, known-answer tests, interoperability, key management, and production mock-rejection tests.",
    statusEs: "Abierta · investigación; integración no acreditada",
    statusEn: "Open · research; integration not evidenced",
  },
  {
    id: "bookpi-tpva",
    areaEs: "Trazabilidad y procedencia de evidencia",
    areaEn: "Evidence provenance and traceability",
    titleEs: "BookPI + TPVA: procedencia de eventos y releases",
    titleEn: "BookPI + TPVA: event and release provenance",
    questionEs: "¿Qué evidencia reproducible permite reconstruir quién produjo un artefacto, qué se verificó y qué permanece desconocido?",
    questionEn: "What reproducible evidence makes it possible to reconstruct who produced an artifact, what was verified, and what remains unknown?",
    evidenceEs: "Esquemas versionados, firmas gestionadas, secuencia transaccional, outbox, idempotencia, manifiestos y recuperación ensayada.",
    evidenceEn: "Versioned schemas, managed signatures, transactional sequencing, outbox, idempotency, manifests, and rehearsed recovery.",
    statusEs: "Abierta · contrato de evidencia por definir y probar",
    statusEn: "Open · evidence contract to be defined and tested",
  },
  {
    id: "isabella-crown-soar",
    areaEs: "IA responsable y seguridad de agentes",
    areaEn: "Responsible AI and agent security",
    titleEs: "Isabella + CROWN + SOAR: intención, política y ejecución",
    titleEn: "Isabella + CROWN + SOAR: intent, policy, and execution",
    questionEs: "¿Cómo separar la propuesta de una IA, la decisión determinista de política, la aprobación humana y la ejecución limitada de acciones?",
    questionEn: "How should AI proposals, deterministic policy decisions, human approval, and bounded action execution be separated?",
    evidenceEs: "Matriz de autorización, pruebas de tenant/identidad, playbooks defensivos aprobados, auditoría, límites de impacto y rollback.",
    evidenceEn: "Authorization matrix, tenant/identity tests, approved defensive playbooks, audit trail, impact bounds, and rollback.",
    statusEs: "Abierta · arquitectura objetivo; comportamiento productivo no demostrado",
    statusEn: "Open · target architecture; production behavior not demonstrated",
  },
  {
    id: "aegis-kineta",
    areaEs: "Sistemas ciberfísicos y seguridad operacional",
    areaEn: "Cyber-physical systems and operational safety",
    titleEs: "AEGIS-KINETA: requisitos antes de cualquier integración física",
    titleEn: "AEGIS-KINETA: requirements before any physical integration",
    questionEs: "¿Qué sensores, actuadores, límites específicos del equipo y mecanismos independientes de parada serían necesarios para evaluar un caso de uso real?",
    questionEn: "Which sensors, actuators, equipment-specific limits, and independent stop mechanisms would be needed to evaluate a real use case?",
    evidenceEs: "Modelo de peligro, documentación del equipo, simulación, pruebas hardware-in-the-loop y revisión independiente de seguridad.",
    evidenceEn: "Hazard model, equipment documentation, simulation, hardware-in-the-loop tests, and independent safety review.",
    statusEs: "Exploratoria · no habilitada para control físico",
    statusEn: "Exploratory · not enabled for physical control",
  },
]

export function OpenInvestigations({ locale = "es" }: { locale?: Locale }) {
  const en = locale === "en"
  return <section className="section public-list-section" id="investigaciones-abiertas" aria-labelledby="open-investigations-title">
    <div className="container">
      <div className="public-list-heading">
        <div><p className="eyebrow">{en ? "OPEN RESEARCH REGISTER" : "REGISTRO DE INVESTIGACIONES ABIERTAS"}</p><h2 id="open-investigations-title">{en ? "Work in progress, open to scrutiny." : "Trabajo en curso, abierto al escrutinio."}</h2></div>
        <p>{en ? "These research tracks are intentionally published as incomplete. Their inclusion records a question and a collaboration opportunity, not a claim of implementation, scientific validation, certification, or production readiness." : "Estas líneas se publican intencionalmente como incompletas. Su inclusión registra una pregunta y una oportunidad de colaboración; no afirma implementación, validación científica, certificación ni preparación para producción."}</p>
      </div>
      <div className="topic-directory-grid">
        {investigations.map((item, index) => <article className="directory-card" key={item.id}>
          <div className="directory-card-top"><span>{String(index + 1).padStart(2, "0")}</span><span className="status-pill">{en ? "OPEN / INCOMPLETE" : "ABIERTA / INCOMPLETA"}</span></div>
          <p className="topic-area">{en ? item.areaEn : item.areaEs}</p>
          <h3>{en ? item.titleEn : item.titleEs}</h3>
          <p className="directory-question">{en ? item.questionEn : item.questionEs}</p>
          <p><strong>{en ? "Evidence sought" : "Evidencia por construir"}:</strong> {en ? item.evidenceEn : item.evidenceEs}</p>
          <p className="investigation-status"><FlaskConical aria-hidden="true" /> {en ? item.statusEn : item.statusEs}</p>
          <Link className="text-link" href={"/portal/propuestas/nueva?lang=" + locale}>{en ? "Propose a contribution" : "Proponer una contribución"} <ArrowUpRight aria-hidden="true" /></Link>
        </article>)}
      </div>
      <aside className="api-callout">
        <div><p className="eyebrow">{en ? "COMMUNITY PARTICIPATION" : "PARTICIPACIÓN COMUNITARIA"}</p><h3>{en ? "Review, reproduce, challenge, document." : "Revisar, reproducir, cuestionar, documentar."}</h3><p>{en ? "Contributions should state their scope, method, sources, limitations, and reproducible evidence. Do not submit credentials, private keys, personal data, or confidential third-party material." : "Las contribuciones deben declarar alcance, método, fuentes, limitaciones y evidencia reproducible. No envíes credenciales, claves privadas, datos personales ni material confidencial de terceros."}</p></div>
        <Link className="button button-outline-light" href={"/portal/propuestas/nueva?lang=" + locale}><MessageSquareText aria-hidden="true" /> {en ? "Open a proposal" : "Abrir una propuesta"} <ArrowUpRight aria-hidden="true" /></Link>
      </aside>
      <p className="federated-setup-note">{en ? "Editorial status only. A public listing does not mean that a contribution channel, project team, funding, peer review, or deployment has been activated. Access to proposals follows the current portal's authentication and moderation rules." : "Estado editorial únicamente. La publicación de una línea no significa que exista un canal de contribución, equipo, financiación, revisión por pares o despliegue activado. El acceso a propuestas se rige por las reglas actuales de autenticación y moderación del portal."}</p>
    </div>
  </section>
}

"use client"

import { ClipboardCheck, FileSearch, GitPullRequest, ShieldAlert } from "lucide-react"
import type { Locale } from "@/lib/i18n"

const gates = [
  {
    n: "G0",
    titleEs: "Recepción y clasificación",
    titleEn: "Intake and classification",
    es: "Registrar autoría, alcance, objetivo, tipo de contribución, dependencias, licencia y posibles riesgos. Asignar un identificador y una persona responsable de seguimiento.",
    en: "Record authorship, scope, objective, contribution type, dependencies, license, and potential risks. Assign an identifier and a follow-up owner.",
    passEs: "Expediente completo o devolución al autor para subsanar.",
    passEn: "Complete dossier or return to author for correction.",
  },
  {
    n: "G1",
    titleEs: "Revisión técnica y de fuentes",
    titleEn: "Technical and source review",
    es: "Comprobar que las afirmaciones se apoyan en fuentes identificables, que las versiones y procedencia están claras y que se distinguen hechos, hipótesis, opiniones y resultados.",
    en: "Check that claims are supported by identifiable sources, versions and provenance are clear, and facts, hypotheses, opinions, and results are distinguished.",
    passEs: "Revisor registra hallazgos, dudas, contradicciones y evidencia faltante.",
    passEn: "Reviewer records findings, questions, contradictions, and missing evidence.",
  },
  {
    n: "G2",
    titleEs: "Viabilidad, seguridad y privacidad",
    titleEn: "Feasibility, security, and privacy",
    es: "Evaluar factibilidad técnica, coste y recursos, mantenibilidad, licencias, riesgos, tratamiento de datos, superficie de ataque y efectos sobre sistemas o personas.",
    en: "Assess technical feasibility, cost and resources, maintainability, licensing, risks, data handling, attack surface, and effects on systems or people.",
    passEs: "Riesgos mitigados o aceptados explícitamente por la autoridad competente; bloqueos críticos impiden avanzar.",
    passEn: "Risks mitigated or explicitly accepted by the responsible authority; critical blockers prevent progression.",
  },
  {
    n: "G3",
    titleEs: "Reproducción en entorno aislado",
    titleEn: "Reproduction in an isolated environment",
    es: "Cuando corresponda, reproducir el procedimiento en un entorno no productivo, con dependencias fijadas, datos sintéticos o autorizados, pasos repetibles y criterios de éxito definidos antes de ejecutar.",
    en: "Where applicable, reproduce the procedure in a non-production environment, with pinned dependencies, synthetic or authorized data, repeatable steps, and success criteria defined before execution.",
    passEs: "Resultado, entorno, versión, logs relevantes y desviaciones documentados; si no es reproducible, queda como no verificado.",
    passEn: "Result, environment, version, relevant logs, and deviations documented; if not reproducible, it remains unverified.",
  },
  {
    n: "G4",
    titleEs: "Auditoría independiente o segunda revisión",
    titleEn: "Independent audit or second review",
    es: "Una persona distinta de quien propuso o implementó revisa la evidencia y los resultados. En cambios de alto impacto se exige doble revisión y pruebas específicas de abuso, fallo y recuperación.",
    en: "A person other than the proposer or implementer reviews evidence and results. High-impact changes require dual review and specific abuse, failure, and recovery tests.",
    passEs: "Revisión registrada con conflictos de interés declarados y observaciones resueltas o aceptadas.",
    passEn: "Review recorded with conflicts of interest declared and findings resolved or explicitly accepted.",
  },
  {
    n: "G5",
    titleEs: "Decisión formal antes de implementar",
    titleEn: "Formal decision before implementation",
    es: "El responsable autorizado decide: aprobar para implementación limitada, solicitar cambios, mantener en investigación, rechazar o pausar. La contribución por sí sola nunca autoriza despliegues, acceso a secretos ni cambios productivos.",
    en: "An authorized owner decides: approve for limited implementation, request changes, keep under research, reject, or pause. A contribution alone never authorizes deployments, secret access, or production changes.",
    passEs: "Decisión, alcance autorizado, responsable, controles y criterios de reversión registrados.",
    passEn: "Decision, authorized scope, owner, controls, and rollback criteria recorded.",
  },
  {
    n: "G6",
    titleEs: "Validación posterior y cierre de auditoría",
    titleEn: "Post-change validation and audit closure",
    es: "Después de una implementación autorizada, verificar pruebas, seguridad, regresiones, observabilidad, recuperación y correspondencia entre el cambio aprobado y el entregado. Publicar límites y resultado.",
    en: "After an authorized implementation, verify tests, security, regressions, observability, recovery, and correspondence between the approved and delivered change. Publish limitations and outcome.",
    passEs: "Evidencia enlazada al commit y entorno; si falla, detener o revertir según el plan aprobado.",
    passEn: "Evidence linked to commit and environment; if it fails, stop or roll back under the approved plan.",
  },
]

export function ResearchReviewProtocol({ locale = "es" }: { locale?: Locale }) {
  const en = locale === "en"
  return <section className="section public-list-section" id="protocolo-revision-auditoria" aria-labelledby="review-protocol-title">
    <div className="container">
      <div className="public-list-heading">
        <div><p className="eyebrow">{en ? "RESEARCH GOVERNANCE / REQUIRED REVIEW" : "GOBERNANZA DE INVESTIGACIÓN / REVISIÓN REQUERIDA"}</p><h2 id="review-protocol-title">{en ? "No implementation without evidence and approval." : "Ninguna implementación sin evidencia y aprobación."}</h2></div>
        <p>{en ? "Every contribution follows a documented review path before it can be considered for implementation. Passing a gate is a recorded decision, not an automatic guarantee of correctness." : "Toda contribución sigue una ruta documentada de revisión antes de considerarse para implementación. Superar una etapa requiere una decisión registrada; no garantiza automáticamente que algo sea correcto."}</p>
      </div>
      <div className="topic-directory-grid">
        {gates.map((gate) => <article className="directory-card" key={gate.n}>
          <div className="directory-card-top"><span>{gate.n}</span><span className="status-pill">{en ? "REVIEW GATE" : "PUERTA DE REVISIÓN"}</span></div>
          <h3>{en ? gate.titleEn : gate.titleEs}</h3>
          <p>{en ? gate.en : gate.es}</p>
          <p><strong>{en ? "Required outcome" : "Resultado requerido"}:</strong> {en ? gate.passEn : gate.passEs}</p>
        </article>)}
      </div>
      <div className="api-callout">
        <div><p className="eyebrow">{en ? "NON-NEGOTIABLE CONTROLS" : "CONTROLES OBLIGATORIOS"}</p><h3>{en ? "Fail closed. Keep the audit trail." : "Si falta evidencia, no avanzar. Conservar la auditoría."}</h3>
          <ul>
            <li>{en ? "No production credentials, real personal data, external system access, or physical actuation during exploratory validation without explicit authorization and an approved safety plan." : "No usar credenciales productivas, datos personales reales, acceso a sistemas externos ni actuadores físicos en validaciones exploratorias sin autorización explícita y un plan de seguridad aprobado."}</li>
            <li>{en ? "No merge or deployment solely because a proposal is popular, an AI recommends it, or a demo appears to work." : "No integrar ni desplegar solo porque una propuesta sea popular, una IA la recomiende o una demostración parezca funcionar."}</li>
            <li>{en ? "Record reviewer, date, commit or artifact version, test environment, evidence links, findings, exceptions, decision, and rollback path." : "Registrar revisor, fecha, commit o versión del artefacto, entorno de prueba, enlaces de evidencia, hallazgos, excepciones, decisión y vía de reversión."}</li>
            <li>{en ? "Separate proposal author, implementer, approver, and independent reviewer where feasible; disclose conflicts of interest." : "Separar, cuando sea viable, autoría de la propuesta, implementación, aprobación y revisión independiente; declarar conflictos de interés."}</li>
            <li>{en ? "Security-critical, cryptographic, identity, payment, AI-agent action, and cyber-physical changes require specialist review and explicit risk acceptance." : "Los cambios críticos de seguridad, criptografía, identidad, pagos, acciones de agentes de IA y sistemas ciberfísicos requieren revisión especializada y aceptación explícita del riesgo."}</li>
          </ul>
        </div>
      </div>
      <p className="federated-setup-note">{en ? "This is the governance policy proposed in the repository change. It becomes an operational guarantee only after adoption, assignment of accountable reviewers, and implementation of the corresponding workflow and evidence storage. No review can guarantee absolute correctness; the process reduces risk and makes decisions auditable." : "Esta es la política de gobernanza propuesta en el cambio del repositorio. Solo se convierte en garantía operativa tras su adopción, la asignación de revisores responsables y la implementación del flujo de trabajo y del almacenamiento de evidencias. Ninguna revisión garantiza una corrección absoluta; el proceso reduce riesgos y permite auditar las decisiones."}</p>
    </div>
  </section>
}

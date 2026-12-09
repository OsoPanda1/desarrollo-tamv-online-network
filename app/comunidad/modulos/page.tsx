import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Boxes } from "lucide-react";

import { LanguageSwitch } from "@/components/shared/language-switch";
import { PageIntro } from "@/components/shared/page-intro";
import { TamvAppShell } from "@/components/tamv-app-shell";
import { collectCommunityModules } from "@/lib/community/modules-probe";
import type { CommunityModulesPayload, ModuleState } from "@/lib/community/modules";
import { resolveLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchParams = Promise<{ lang?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en";
  return english
    ? {
        title: "Community modules | TAMV Online Network",
        description:
          "Registry of community modules with declared state, verified evidence and explicit blockers. Not a deployment, certification or SLA.",
      }
    : {
        title: "Módulos comunitarios | TAMV Online Network",
        description:
          "Registro de módulos comunitarios con estado declarado, evidencia verificada y bloqueos explícitos. No es despliegue, certificación ni SLA.",
      };
}

const STATE_LABELS: Record<ModuleState, { es: string; en: string }> = {
  "implemented-local": { es: "Implementado y probado localmente", en: "Implemented and tested locally" },
  "partial-local": { es: "Parcial local", en: "Partial local" },
  declared: { es: "Declarado, no implementado", en: "Declared, not implemented" },
  blocked: { es: "Bloqueado", en: "Blocked" },
};

function stateClass(state: ModuleState): string {
  if (state === "implemented-local") return "community-status-pill is-true";
  if (state === "partial-local") return "community-status-pill is-partial";
  if (state === "blocked") return "community-status-pill is-false";
  return "community-status-pill is-unknown";
}

function licenseClass(license: string): string {
  if (license === "AGPL-3.0" || license === "GPL-3.0" || license === "GPL-2.0" || license === "OSL-3.0") {
    return "community-module-license is-copyleft";
  }
  if (license === "NOASSERTION" || license === "unverified") {
    return "community-module-license is-unknown";
  }
  return "community-module-license";
}

export default async function CommunityModulesPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang);
  const english = locale === "en";

  let report: CommunityModulesPayload | null = null;
  try {
    report = await collectCommunityModules();
  } catch {
    console.error("Community modules probe failed");
  }

  return (
    <TamvAppShell locale={locale} vertical="community">
      <PageIntro
        number="03 / 07"
        eyebrow="TAMV ONLINE NETWORK · COMMUNITY DEVS"
        title={english ? "Community modules." : "Módulos comunitarios."}
        accent={english ? "Declared versus verified." : "Declarado frente a verificado."}
        description={
          english
            ? "What exists, what is only declared and what blocks each module. A verified state never exceeds the declared one: a missing file or test downgrades the label. This is not a deployment, certification or SLA."
            : "Qué existe, qué sólo está declarado y qué bloquea cada módulo. El estado verificado nunca supera al declarado: si falta un archivo o una prueba, la etiqueta baja. Esto no es despliegue, certificación ni SLA."
        }
        locale={locale}
        actions={<LanguageSwitch pathname="/comunidad/modulos" locale={locale} />}
      />

      <section className="section">
        <div className="container">
          {!report ? (
            <div className="community-status-unavailable">
              <Boxes aria-hidden="true" />
              <div>
                <h2>{english ? "Registry unavailable" : "Registro no disponible"}</h2>
                <p>
                  {english
                    ? "The registry did not pass its evidence rules, so nothing is published. A module table that contradicts the tree would be worse than no table."
                    : "El registro no superó sus reglas de evidencia, así que no se publica nada. Una tabla de módulos que contradiga el árbol sería peor que no tener tabla."}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="community-status-summary">
                <div>
                  <p className="eyebrow">{english ? "MODULES" : "MÓDULOS"}</p>
                  <p className="community-module-total">{report.summary.modules}</p>
                </div>
                <dl>
                  <div>
                    <dt>{english ? "Implemented local" : "Implementados local"}</dt>
                    <dd>{report.summary.implementedLocal}</dd>
                  </div>
                  <div>
                    <dt>{english ? "Partial local" : "Parciales local"}</dt>
                    <dd>{report.summary.partialLocal}</dd>
                  </div>
                  <div>
                    <dt>{english ? "Declared" : "Declarados"}</dt>
                    <dd>{report.summary.declared}</dd>
                  </div>
                  <div>
                    <dt>{english ? "Blocked" : "Bloqueados"}</dt>
                    <dd>{report.summary.blocked}</dd>
                  </div>
                </dl>
                <p className="community-status-generated">
                  {english ? "Generated" : "Generado"}: <time dateTime={report.generatedAt}>{report.generatedAt}</time>
                  {" · "}
                  {english
                    ? `${report.summary.upstreamRepos} upstream references, ${report.summary.incorporatedRepos} incorporated`
                    : `${report.summary.upstreamRepos} referencias upstream, ${report.summary.incorporatedRepos} incorporadas`}
                  {" · "}
                  {english
                    ? `${report.summary.evidenceMissing} missing evidence paths`
                    : `${report.summary.evidenceMissing} rutas de evidencia faltantes`}
                </p>
              </div>

              <div className="community-module-list">
                {report.modules.map((module) => (
                  <article className="community-module-card" key={module.id}>
                    <header>
                      <div>
                        <span className="community-status-code">{module.federationCodes.join(" · ")}</span>
                        <h2>{english ? module.nameEn : module.nameEs}</h2>
                        <p className="community-module-area">{module.specArea}</p>
                      </div>
                      <div className="community-module-states">
                        <span className="community-module-state-label">
                          {english ? "Declared" : "Declarado"}
                        </span>
                        <span className={stateClass(module.declaredState)}>
                          {english ? STATE_LABELS[module.declaredState].en : STATE_LABELS[module.declaredState].es}
                        </span>
                        <span className="community-module-state-label">{english ? "Verified" : "Verificado"}</span>
                        <span className={stateClass(module.verifiedState)}>
                          {english ? STATE_LABELS[module.verifiedState].en : STATE_LABELS[module.verifiedState].es}
                        </span>
                      </div>
                    </header>

                    {module.evidence.length > 0 || module.tests.length > 0 ? (
                      <div className="community-module-evidence">
                        <h3>{english ? "Evidence" : "Evidencia"}</h3>
                        <ul>
                          {[...module.evidence, ...module.tests].map((item) => (
                            <li key={item.path} className={item.observed ? "is-present" : "is-missing"}>
                              <code>{item.path}</code>
                              <span>{item.observed ? (english ? "present" : "presente") : english ? "missing" : "falta"}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="community-module-note">
                        {english
                          ? "No local evidence is cited for this module; it exists only as a design declaration."
                          : "Este módulo no cita evidencia local; existe sólo como declaración de diseño."}
                      </p>
                    )}

                    {module.upstream.length > 0 ? (
                      <div className="community-module-upstream">
                        <h3>{english ? "Upstream references" : "Referencias upstream"}</h3>
                        <ul>
                          {module.upstream.map((entry) => (
                            <li key={entry.repo}>
                              <code>{entry.repo}</code>
                              <span className={licenseClass(entry.license)}>{entry.license}</span>
                              <span className="community-module-integration">
                                {entry.integration === "none"
                                  ? english
                                    ? "not incorporated"
                                    : "no incorporado"
                                  : english
                                    ? "referenced"
                                    : "referenciado"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {module.blockedBy.length > 0 ? (
                      <div className="community-module-blockers">
                        <h3>{english ? "What blocks it" : "Qué lo bloquea"}</h3>
                        <ul>
                          {module.blockedBy.map((blocker) => (
                            <li key={blocker}>{blocker}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="community-module-limits">
                      <h3>{english ? "What it does not claim" : "Qué no afirma"}</h3>
                      <ul>
                        {(english ? module.notIncludedEn : module.notIncludedEs).map((limit) => (
                          <li key={limit}>{limit}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>

              <section className="community-status-limits" aria-labelledby="community-modules-limits-title">
                <h2 id="community-modules-limits-title">
                  {english ? "Limits of this registry" : "Límites de este registro"}
                </h2>
                <ul>
                  {report.limitations.map((limitation) => (
                    <li key={limitation}>{limitation}</li>
                  ))}
                </ul>
              </section>

              <div className="community-status-links">
                <Link href="/api/v1/community/modules">
                  {english ? "Open the JSON endpoint" : "Abrir el endpoint JSON"} <ArrowUpRight aria-hidden="true" />
                </Link>
                <Link href="/comunidad/estado">
                  {english ? "Group status" : "Estado por grupo"} <ArrowUpRight aria-hidden="true" />
                </Link>
                <a
                  href="https://github.com/OsoPanda1/desarrollo-tamv-online-network/blob/main/docs/community/modules.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {english ? "Read the module map" : "Leer el mapa de módulos"} <ArrowUpRight aria-hidden="true" />
                </a>
                <Link href="/comunidad">
                  {english ? "Back to community" : "Volver a comunidad"} <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </TamvAppShell>
  );
}

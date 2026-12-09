import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

import { LanguageSwitch } from "@/components/shared/language-switch";
import { PageIntro } from "@/components/shared/page-intro";
import { TamvAppShell } from "@/components/tamv-app-shell";
import { collectCommunityStatus } from "@/lib/community/probe";
import type { CommunityStatusPayload, ConditionType } from "@/lib/community/status";
import { resolveLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchParams = Promise<{ lang?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en";
  return english
    ? {
        title: "Community status | TAMV Online Network",
        description:
          "Machine-readable status of the seven community working groups. Reports artifacts and probes, not certification.",
      }
    : {
        title: "Estado de la comunidad | TAMV Online Network",
        description:
          "Estado legible por máquina de los siete grupos comunitarios. Reporta artefactos y sondas, no certificación.",
      };
}

const CONDITION_LABELS: Record<ConditionType, { es: string; en: string }> = {
  ArtifactPresent: { es: "Artefacto presente", en: "Artifact present" },
  ConfigurationValid: { es: "Configuración válida", en: "Configuration valid" },
  RuntimeReachable: { es: "Runtime alcanzable", en: "Runtime reachable" },
  HumanRatified: { es: "Ratificación humana", en: "Human ratified" },
};

const STATE_LABELS = {
  operational: { es: "Operativo", en: "Operational" },
  partial: { es: "Parcial", en: "Partial" },
  degraded: { es: "Degradado", en: "Degraded" },
  unverified: { es: "Sin verificar", en: "Unverified" },
  True: { es: "Verdadero", en: "True" },
  False: { es: "Falso", en: "False" },
  Unknown: { es: "Desconocido", en: "Unknown" },
} as const;

function statusClass(value: string): string {
  if (value === "True" || value === "operational") return "community-status-pill is-true";
  if (value === "False" || value === "degraded") return "community-status-pill is-false";
  if (value === "partial") return "community-status-pill is-partial";
  return "community-status-pill is-unknown";
}

export default async function CommunityStatusPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang);
  const english = locale === "en";

  let status: CommunityStatusPayload | null = null;
  try {
    status = await collectCommunityStatus();
  } catch {
    console.error("Community status probe failed");
  }

  return (
    <TamvAppShell locale={locale} vertical="community">
      <PageIntro
        number="02 / 07"
        eyebrow={english ? "TAMV ONLINE NETWORK · COMMUNITY DEVS" : "TAMV ONLINE NETWORK · COMMUNITY DEVS"}
        title={english ? "Community status." : "Estado de la comunidad."}
        accent={english ? "Evidence, not a badge." : "Evidencia, no una insignia."}
        description={
          english
            ? "Status of the seven canonical working groups, built from artifacts and probes. A green condition only means what its message says; it is not certification, external audit or production authorization."
            : "Estado de los siete grupos canónicos, construido con artefactos y sondas. Una condición verde sólo significa lo que dice su mensaje; no es certificación, auditoría externa ni autorización de producción."
        }
        locale={locale}
        actions={<LanguageSwitch pathname="/comunidad/estado" locale={locale} />}
      />

      <section className="section">
        <div className="container">
          {!status ? (
            <div className="community-status-unavailable">
              <ShieldCheck aria-hidden="true" />
              <div>
                <h2>{english ? "Status unavailable" : "Estado no disponible"}</h2>
                <p>
                  {english
                    ? "The status probe could not build a response. No component is reported as healthy while this condition persists."
                    : "La sonda no pudo construir una respuesta. Ningún componente se reporta como saludable mientras persista esta condición."}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="community-status-summary">
                <div>
                  <p className="eyebrow">{english ? "OVERALL" : "GLOBAL"}</p>
                  <p className={statusClass(status.overall)}>
                    {english ? STATE_LABELS[status.overall].en : STATE_LABELS[status.overall].es}
                  </p>
                </div>
                <dl>
                  <div>
                    <dt>{english ? "Components" : "Componentes"}</dt>
                    <dd>{status.summary.components}</dd>
                  </div>
                  <div>
                    <dt>{english ? "Operational" : "Operativos"}</dt>
                    <dd>{status.summary.operational}</dd>
                  </div>
                  <div>
                    <dt>{english ? "Degraded" : "Degradados"}</dt>
                    <dd>{status.summary.degraded}</dd>
                  </div>
                  <div>
                    <dt>{english ? "Unverified" : "Sin verificar"}</dt>
                    <dd>{status.summary.unverified}</dd>
                  </div>
                </dl>
                <p className="community-status-generated">
                  {english ? "Generated" : "Generado"}: <time dateTime={status.generatedAt}>{status.generatedAt}</time>
                </p>
              </div>

              <div className="community-status-list">
                {status.components.map((component) => (
                  <article className="community-status-card" key={component.id}>
                    <header>
                      <div>
                        <span className="community-status-code">{component.federationCode}</span>
                        <h2>{english ? component.nameEn : component.nameEs}</h2>
                      </div>
                      <span className={statusClass(component.assessedState)}>
                        {english ? STATE_LABELS[component.assessedState].en : STATE_LABELS[component.assessedState].es}
                      </span>
                    </header>
                    <ul>
                      {component.conditions.map((condition) => (
                        <li key={condition.type}>
                          <div>
                            <strong>
                              {english ? CONDITION_LABELS[condition.type].en : CONDITION_LABELS[condition.type].es}
                            </strong>
                            <span className="community-status-reason">{condition.reason}</span>
                          </div>
                          <span className={statusClass(condition.status)}>
                            {english ? STATE_LABELS[condition.status].en : STATE_LABELS[condition.status].es}
                          </span>
                          <p>{condition.message}</p>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>

              <section className="community-status-limits" aria-labelledby="community-status-limits-title">
                <h2 id="community-status-limits-title">{english ? "What this status does not prove" : "Lo que este estado no prueba"}</h2>
                <ul>
                  {status.limitations.map((limitation) => (
                    <li key={limitation}>{limitation}</li>
                  ))}
                </ul>
              </section>

              <div className="community-status-links">
                <Link href="/api/v1/community/status">
                  {english ? "Open the JSON endpoint" : "Abrir el endpoint JSON"} <ArrowUpRight aria-hidden="true" />
                </Link>
                <a
                  href="https://github.com/OsoPanda1/desarrollo-tamv-online-network/blob/main/docs/community/governance-charter.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {english ? "Read the governance charter" : "Leer la carta de gobernanza"} <ArrowUpRight aria-hidden="true" />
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

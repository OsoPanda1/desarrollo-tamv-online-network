import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TamvAppShell } from "@/components/tamv-app-shell";
import { PageIntro } from "@/components/shared/page-intro";
import { getAppRole, getServerSession } from "@/lib/auth-helpers";
import { AiUsageBillingPanel } from "@/components/admin/ai-usage-billing-panel";
import { resolveLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Control de uso y presupuestos de IA | TAMV",
  robots: { index: false, follow: false },
};

export default async function AiUsageBillingPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const locale = resolveLocale((await searchParams).lang);
  const session = await getServerSession();
  if (!session?.user) redirect("/sign-in?next=%2Fportal%2Fadministracion%2Fuso-ia");
  if (await getAppRole(session.user.id) !== "admin") redirect("/portal");
  return <TamvAppShell locale={locale}>
    <PageIntro
      eyebrow={locale === "en" ? "FINOPS · AI GOVERNANCE" : "FINOPS · GOBERNANZA DE IA"}
      title={locale === "en" ? "AI usage and budget controls" : "Uso de IA y controles presupuestarios"}
      accent={locale === "en" ? "Observe tokens, cost estimates and enforceable spending limits." : "Supervisa tokens, estimaciones de coste y límites de gasto aplicables."}
      description={locale === "en"
        ? "Native TAMV accounting and budget controls. This is not GitHub Copilot billing and does not charge money."
        : "Contabilidad y presupuestos nativos de TAMV. No es facturación de GitHub Copilot ni realiza cobros monetarios."}
      locale={locale}
    />
    <section className="section"><div className="container"><AiUsageBillingPanel locale={locale} /></div></section>
  </TamvAppShell>;
}

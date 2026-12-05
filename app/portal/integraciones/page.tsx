import type { Metadata } from "next"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { PortalNav } from "@/components/portal/portal-nav"
import { IntegrationHub } from "@/components/integrations/integration-hub"
import { buildIntegrationRegistry } from "@/lib/integrations/registry"
import { requireUser } from "@/lib/auth-helpers"

export const metadata: Metadata = {
  title: "Integraciones y conectores · TAMV",
  description: "Estado verificable de conectores, webhooks, APIs de investigación y publicación.",
  robots: { index: false },
}
export const dynamic = "force-dynamic"

export default async function IntegrationsPage() {
  await requireUser("/portal/integraciones")
  const integrations = buildIntegrationRegistry(process.env)
  return (
    <TamvAppShell>
      <section className="portal-section container integration-hub-page">
        <PortalNav active="/portal/integraciones" />
        <IntegrationHub integrations={integrations} />
      </section>
    </TamvAppShell>
  )
}

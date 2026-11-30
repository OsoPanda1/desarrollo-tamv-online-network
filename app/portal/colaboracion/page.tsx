import type { Metadata } from "next"
import { CollaborationConsole } from "@/components/portal/collaboration-console"
import { PortalNav } from "@/components/portal/portal-nav"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { getAppRole, requireUser } from "@/lib/auth-helpers"

export const metadata: Metadata = { title: "Consola de colaboración", robots: { index: false } }
export const dynamic = "force-dynamic"
type SearchParams = Promise<{ github?: string | string[] }>

export default async function CollaborationPage({ searchParams }: { searchParams: SearchParams }) {
  const account = await requireUser("/portal/colaboracion")
  const [{ github }, role] = await Promise.all([searchParams, getAppRole(account.id)])
  const githubValue = Array.isArray(github) ? github[0] : github
  const initialGithubStatus = githubValue === "linked" || githubValue === "failed" || githubValue === "cancelled" ? githubValue : null

  return <TamvAppShell>
    <section className="portal-section container">
      <PortalNav active="/portal/colaboracion" />
      <CollaborationConsole userId={account.id} isAdmin={role === "admin"} initialGithubStatus={initialGithubStatus} />
    </section>
  </TamvAppShell>
}

import type { Metadata } from "next";
import { TamvAppShell } from "@/components/tamv-app-shell";
import { ForumBoard } from "@/components/forum/forum-board";
import { ForumModerationPanel } from "@/components/forum/forum-moderation-panel";
import { getAppRole, getServerSession } from "@/lib/auth-helpers";

export const metadata: Metadata = {
  title: "Foro comunitario TAMV",
  description: "Conversaciones persistentes de la comunidad TAMV sobre investigación, proyectos y participación.",
};
export const dynamic = "force-dynamic";

export default async function ForumPage() {
  const session = await getServerSession();
  const role = session?.user ? await getAppRole(session.user.id) : "member";
  const canModerate = ["admin", "editor", "reviewer"].includes(role);

  return <TamvAppShell>
    {canModerate && <ForumModerationPanel />}
    <ForumBoard />
  </TamvAppShell>;
}

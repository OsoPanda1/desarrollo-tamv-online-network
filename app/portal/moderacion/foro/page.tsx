import { TamvAppShell } from "@/components/tamv-app-shell";
import { ForumModerationBoard } from "@/components/forum/forum-moderation-board";
import { requireModeratorPage } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function ForumModerationPage() {
  await requireModeratorPage();
  return <TamvAppShell><ForumModerationBoard /></TamvAppShell>;
}

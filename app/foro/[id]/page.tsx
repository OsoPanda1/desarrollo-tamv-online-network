import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TamvAppShell } from "@/components/tamv-app-shell";
import { ForumTopicView } from "@/components/forum/forum-topic-view";

export const metadata: Metadata = {
  title: "Conversación · Foro comunitario TAMV",
  description: "Conversación pública del foro comunitario TAMV.",
};
export const dynamic = "force-dynamic";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function ForumTopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();
  return <TamvAppShell><ForumTopicView topicId={id} /></TamvAppShell>;
}

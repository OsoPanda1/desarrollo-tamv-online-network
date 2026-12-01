import type { Metadata } from "next";
import { TamvAppShell } from "@/components/tamv-app-shell";
import { ForumBoard } from "@/components/forum/forum-board";

export const metadata: Metadata = {
  title: "Foro comunitario TAMV",
  description: "Conversaciones persistentes de la comunidad TAMV sobre investigación, proyectos y participación.",
};
export const dynamic = "force-dynamic";

export default function ForumPage() {
  return <TamvAppShell><ForumBoard /></TamvAppShell>;
}

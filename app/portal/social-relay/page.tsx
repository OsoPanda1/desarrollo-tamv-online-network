import type { Metadata } from "next";
import { TamvAppShell } from "@/components/tamv-app-shell";
import { PortalNav } from "@/components/portal/portal-nav";
import { SocialRelayCenter } from "@/components/social-relay/social-relay-center";
import { requireUser } from "@/lib/auth-helpers";

export const metadata: Metadata = { title: "TAMV Social Relay · Centro de publicación", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SocialRelayPage() {
  await requireUser("/portal/social-relay");
  return <TamvAppShell><section className="portal-section container social-relay-page"><PortalNav active="/portal/social-relay" /><SocialRelayCenter /></section></TamvAppShell>;
}

import { createHash } from "node:crypto";

export const SOCIAL_NETWORKS = [
  "facebook", "instagram", "threads", "tiktok", "youtube",
  "telegram", "reddit", "linkedin", "x", "whatsapp",
] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];
export type PublicationType = "evidence" | "debate" | "history" | "announcement";
export type DeliveryStatus = "pending" | "ready" | "published" | "failed" | "user_reported_published";

export type CanonicalPublication = {
  schemaVersion: 1;
  title: string;
  body: string;
  type: PublicationType;
  sourceUrl: string | null;
  imageSha256: string | null;
};

export type RelayContent = {
  title: string;
  text: string;
  hashtags: string[];
  sourceUrl: string | null;
  format: string;
  characterLimit: number | null;
  characterCount: number;
  durationSeconds: number | null;
  mediaRequired: boolean;
};

export const NETWORK_METADATA: Record<SocialNetwork, { label: string; format: string; limit: number | null }> = {
  facebook: { label: "Facebook", format: "Publicación institucional", limit: 63206 },
  instagram: { label: "Instagram", format: "Caption y hashtags", limit: 2200 },
  threads: { label: "Threads", format: "Texto breve", limit: 500 },
  tiktok: { label: "TikTok", format: "Guion vertical", limit: null },
  youtube: { label: "YouTube Shorts", format: "Guion vertical", limit: null },
  telegram: { label: "Telegram", format: "Mensaje con enlace", limit: 4096 },
  reddit: { label: "Reddit", format: "Título y cuerpo", limit: 40000 },
  linkedin: { label: "LinkedIn", format: "Publicación profesional", limit: 3000 },
  x: { label: "X", format: "Texto corto", limit: 280 },
  whatsapp: { label: "WhatsApp Channels", format: "Actualización para suscriptores", limit: 7000 },
};

export function sha256(value: string | Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

export function canonicalizePublication(input: CanonicalPublication): string {
  // Fixed field order and schema version. Keep this contract stable for reproducible hashes.
  return JSON.stringify({
    schemaVersion: input.schemaVersion,
    title: input.title,
    body: input.body,
    type: input.type,
    sourceUrl: input.sourceUrl,
    imageSha256: input.imageSha256,
  });
}

export function canonicalPublicationHash(input: CanonicalPublication): string {
  return sha256(canonicalizePublication(input));
}

function withSource(text: string, sourceUrl: string | null): string {
  return sourceUrl ? `${text}\n\nFuente TAMV: ${sourceUrl}` : text;
}

function fitText(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const suffix = "…";
  return text.slice(0, Math.max(0, limit - suffix.length)).trimEnd() + suffix;
}

function buildVideoScript(title: string, body: string, sourceUrl: string | null, platform: "TikTok" | "YouTube Shorts"): string {
  const sourceLine = sourceUrl ? `Consulta la fuente en TAMV: ${sourceUrl}` : "Consulta la fuente canónica en TAMV.";
  return [
    `GUION VERTICAL · ${platform} · 45–55 SEGUNDOS`,
    `[0–7 s | APERTURA] ${title}. ¿Cómo compartir información sin perder su origen?`,
    `[7–22 s | CONTEXTO] ${body.slice(0, 260)}`,
    "[22–38 s | DEMOSTRACIÓN] TAMV crea un registro canónico, calcula su hash SHA-256 y prepara adaptaciones específicas por plataforma.",
    "[38–48 s | TRANSPARENCIA] Cada repetidor conserva su estado real. Preparado no significa publicado.",
    `[48–55 s | CIERRE] TAMV es la fuente. Las redes son repetidores autorizados. El usuario conserva el control. ${sourceLine}`,
    "PRODUCCIÓN: formato 9:16; añadir subtítulos; verificar que las afirmaciones coincidan con las funciones realmente desplegadas.",
  ].join("\n\n");
}

export function generateRelayContent(input: {
  title: string; body: string; type: PublicationType; sourceUrl: string | null;
}): Record<SocialNetwork, RelayContent> {
  const { title, body, sourceUrl } = input;
  const announcement = `${title}\n\n${body}`;
  const instagramText = fitText(withSource(`${title}\n\n${body}\n\n#TAMV #InnovaciónLatinoamericana #MemoriaDigital`, sourceUrl), 2200);
  const threadsText = fitText(withSource(announcement, sourceUrl), 500);
  const xText = fitText(withSource(`${title}: ${body}`, sourceUrl), 280);
  const values: Record<SocialNetwork, Omit<RelayContent, "characterCount">> = {
    facebook: { title, text: withSource(announcement, sourceUrl), hashtags: ["TAMV", "InnovaciónLatinoamericana"], sourceUrl, format: NETWORK_METADATA.facebook.format, characterLimit: NETWORK_METADATA.facebook.limit, durationSeconds: null, mediaRequired: false },
    instagram: { title, text: instagramText, hashtags: ["TAMV", "InnovaciónLatinoamericana", "MemoriaDigital"], sourceUrl, format: NETWORK_METADATA.instagram.format, characterLimit: 2200, durationSeconds: null, mediaRequired: false },
    threads: { title, text: threadsText, hashtags: [], sourceUrl, format: NETWORK_METADATA.threads.format, characterLimit: 500, durationSeconds: null, mediaRequired: false },
    tiktok: { title, text: buildVideoScript(title, body, sourceUrl, "TikTok"), hashtags: ["TAMV", "Tecnología", "Latinoamérica"], sourceUrl, format: NETWORK_METADATA.tiktok.format, characterLimit: null, durationSeconds: 55, mediaRequired: true },
    youtube: { title: fitText(title, 100), text: buildVideoScript(title, body, sourceUrl, "YouTube Shorts"), hashtags: ["TAMV", "Innovación"], sourceUrl, format: NETWORK_METADATA.youtube.format, characterLimit: null, durationSeconds: 55, mediaRequired: true },
    telegram: { title, text: withSource(announcement, sourceUrl), hashtags: [], sourceUrl, format: NETWORK_METADATA.telegram.format, characterLimit: 4096, durationSeconds: null, mediaRequired: false },
    reddit: { title: fitText(title, 300), text: withSource(body, sourceUrl), hashtags: [], sourceUrl, format: NETWORK_METADATA.reddit.format, characterLimit: 40000, durationSeconds: null, mediaRequired: false },
    linkedin: { title, text: fitText(withSource(`${title}\n\n${body}\n\nTAMV prioriza la trazabilidad, la procedencia y la transparencia del estado de distribución.`, sourceUrl), 3000), hashtags: ["TAMV", "Innovación", "TransformaciónDigital"], sourceUrl, format: NETWORK_METADATA.linkedin.format, characterLimit: 3000, durationSeconds: null, mediaRequired: false },
    x: { title, text: xText, hashtags: [], sourceUrl, format: NETWORK_METADATA.x.format, characterLimit: 280, durationSeconds: null, mediaRequired: false },
    whatsapp: { title, text: fitText(withSource(`${title}\n${body}`, sourceUrl), 7000), hashtags: [], sourceUrl, format: NETWORK_METADATA.whatsapp.format, characterLimit: 7000, durationSeconds: null, mediaRequired: false },
  };
  return Object.fromEntries(SOCIAL_NETWORKS.map((network) => {
    const item = values[network];
    return [network, { ...item, characterCount: item.text.length }];
  })) as Record<SocialNetwork, RelayContent>;
}

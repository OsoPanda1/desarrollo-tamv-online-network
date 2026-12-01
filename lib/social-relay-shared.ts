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
  x: { label: "X", format: "Texto corto (conteo aproximado por puntos de código; URLs no ponderadas)", limit: 280 },
  whatsapp: { label: "WhatsApp Channels", format: "Actualización para suscriptores", limit: 7000 },
};

const countCharacters = (text: string) => Array.from(text).length;

function fitText(text: string, limit: number): string {
  const characters = Array.from(text);
  if (characters.length <= limit) return text;
  if (limit <= 0) return "";
  return characters.slice(0, limit - 1).join("").trimEnd() + "…";
}

function withSourceWithinLimit(text: string, sourceUrl: string | null, limit: number): string {
  if (!sourceUrl) return fitText(text, limit);
  const suffix = `\n\nFuente TAMV: ${sourceUrl}`;
  // Preserve the canonical link even when it alone exceeds the platform limit; callers
  // can see the accurate count and must not treat an over-limit version as ready.
  const remaining = limit - countCharacters(suffix);
  return remaining >= 0 ? `${fitText(text, remaining)}${suffix}` : suffix.trimStart();
}

function withSource(text: string, sourceUrl: string | null): string {
  return sourceUrl ? `${text}\n\nFuente TAMV: ${sourceUrl}` : text;
}

function buildVideoScript(title: string, body: string, sourceUrl: string | null, platform: "TikTok" | "YouTube Shorts"): string {
  const sourceLine = sourceUrl ? `Consulta la fuente en TAMV: ${sourceUrl}` : "Consulta la fuente canónica en TAMV.";
  return [
    `GUION VERTICAL · ${platform} · 45–55 SEGUNDOS`,
    `[0–7 s | APERTURA] ${title}. ¿Cómo compartir información sin perder su origen?`,
    `[7–22 s | CONTEXTO] ${fitText(body, 260)}`,
    "[22–38 s | DEMOSTRACIÓN] TAMV prepara un registro canónico y adaptaciones específicas por plataforma.",
    "[38–48 s | TRANSPARENCIA] Cada repetidor conserva su estado real. Preparado no significa publicado.",
    `[48–55 s | CIERRE] Distribución manual, sujeta a verificación por el usuario. ${sourceLine}`,
    "PRODUCCIÓN: formato 9:16; añadir subtítulos; verificar que las afirmaciones coincidan con las funciones realmente desplegadas.",
  ].join("\n\n");
}

function hashtagsText(tags: string[]): string {
  return tags.map((tag) => `#${tag.replace(/^#/, "")}`).join(" ");
}

export function generateRelayContent(input: {
  title: string; body: string; type: PublicationType; sourceUrl: string | null;
}): Record<SocialNetwork, RelayContent> {
  const { title, body, sourceUrl } = input;
  const announcement = `${title}\n\n${body}`;
  const instagramTags = ["TAMV", "InnovaciónLatinoamericana", "MemoriaDigital"];
  const facebookTags = ["TAMV", "InnovaciónLatinoamericana"];
  const tiktokTags = ["TAMV", "Tecnología", "Latinoamérica"];
  const youtubeTags = ["TAMV", "Innovación"];
  const linkedinTags = ["TAMV", "Innovación", "TransformaciónDigital"];
  const instagramText = withSourceWithinLimit(`${title}\n\n${body}\n\n${hashtagsText(instagramTags)}`, sourceUrl, NETWORK_METADATA.instagram.limit!);
  const threadsText = withSourceWithinLimit(announcement, sourceUrl, NETWORK_METADATA.threads.limit!);
  const xText = withSourceWithinLimit(`${title}: ${body}`, sourceUrl, NETWORK_METADATA.x.limit!);
  const facebookText = withSource(`${announcement}\n\n${hashtagsText(facebookTags)}`, sourceUrl);
  const linkedinText = withSourceWithinLimit(`${title}\n\n${body}\n\nTAMV prioriza la trazabilidad, la procedencia y la transparencia del estado de distribución.\n\n${hashtagsText(linkedinTags)}`, sourceUrl, NETWORK_METADATA.linkedin.limit!);
  const tiktokText = `${buildVideoScript(title, body, sourceUrl, "TikTok")}\n\n${hashtagsText(tiktokTags)}`;
  const youtubeText = `${buildVideoScript(title, body, sourceUrl, "YouTube Shorts")}\n\n${hashtagsText(youtubeTags)}`;
  const values: Record<SocialNetwork, Omit<RelayContent, "characterCount">> = {
    facebook: { title, text: facebookText, hashtags: facebookTags, sourceUrl, format: NETWORK_METADATA.facebook.format, characterLimit: NETWORK_METADATA.facebook.limit, durationSeconds: null, mediaRequired: false },
    instagram: { title, text: instagramText, hashtags: instagramTags, sourceUrl, format: NETWORK_METADATA.instagram.format, characterLimit: NETWORK_METADATA.instagram.limit, durationSeconds: null, mediaRequired: true },
    threads: { title, text: threadsText, hashtags: [], sourceUrl, format: NETWORK_METADATA.threads.format, characterLimit: NETWORK_METADATA.threads.limit, durationSeconds: null, mediaRequired: false },
    tiktok: { title, text: tiktokText, hashtags: tiktokTags, sourceUrl, format: NETWORK_METADATA.tiktok.format, characterLimit: null, durationSeconds: 55, mediaRequired: true },
    youtube: { title: fitText(title, 100), text: youtubeText, hashtags: youtubeTags, sourceUrl, format: NETWORK_METADATA.youtube.format, characterLimit: null, durationSeconds: 55, mediaRequired: true },
    telegram: { title, text: withSourceWithinLimit(announcement, sourceUrl, NETWORK_METADATA.telegram.limit!), hashtags: [], sourceUrl, format: NETWORK_METADATA.telegram.format, characterLimit: NETWORK_METADATA.telegram.limit, durationSeconds: null, mediaRequired: false },
    reddit: { title: fitText(title, 300), text: withSource(body, sourceUrl), hashtags: [], sourceUrl, format: NETWORK_METADATA.reddit.format, characterLimit: NETWORK_METADATA.reddit.limit, durationSeconds: null, mediaRequired: false },
    linkedin: { title, text: linkedinText, hashtags: linkedinTags, sourceUrl, format: NETWORK_METADATA.linkedin.format, characterLimit: NETWORK_METADATA.linkedin.limit, durationSeconds: null, mediaRequired: false },
    x: { title, text: xText, hashtags: [], sourceUrl, format: NETWORK_METADATA.x.format, characterLimit: NETWORK_METADATA.x.limit, durationSeconds: null, mediaRequired: false },
    whatsapp: { title, text: withSourceWithinLimit(`${title}\n${body}`, sourceUrl, NETWORK_METADATA.whatsapp.limit!), hashtags: [], sourceUrl, format: NETWORK_METADATA.whatsapp.format, characterLimit: NETWORK_METADATA.whatsapp.limit, durationSeconds: null, mediaRequired: false },
  };
  return Object.fromEntries(SOCIAL_NETWORKS.map((network) => {
    const item = values[network];
    return [network, { ...item, characterCount: countCharacters(item.text) }];
  })) as Record<SocialNetwork, RelayContent>;
}

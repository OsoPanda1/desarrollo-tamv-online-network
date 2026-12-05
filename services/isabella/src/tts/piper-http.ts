/**
 * state: draft
 * Piper HTTP adapter (open source, runs locally). Contract of the Piper HTTP server:
 *   POST {base}/  body = plain text (UTF-8)  →  response = WAV audio
 * The voice model is fixed when the server starts (one server = one canonical voice), so this adapter
 * never selects a voice per request. Configured ONLY by env PIPER_TTS_URL.
 * Fails closed: any error, timeout, non-WAV or oversized response returns null. Never fabricates audio.
 */

export interface PiperConfig {
  readonly baseUrl: string;
}

export interface PiperAudio {
  readonly mimeType: 'audio/wav';
  readonly dataUrl: string;
  readonly bytes: number;
}

export const PIPER_MAX_TEXT_CHARS = 2_000;
export const PIPER_MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const WAV_HEADER_BYTES = 44;

export function piperConfigFromEnv(env: Readonly<Record<string, string | undefined>>): PiperConfig | null {
  const raw = env.PIPER_TTS_URL?.trim();
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  // No cleartext to a remote host in production.
  if (
    url.protocol === 'http:' &&
    env.NODE_ENV === 'production' &&
    !['localhost', '127.0.0.1', '::1'].includes(url.hostname)
  )
    return null;
  return Object.freeze({ baseUrl: url.origin + url.pathname.replace(/\/+$/, '') });
}

/** True only for a RIFF/WAVE container, the format Piper returns. */
export function isWavBuffer(buf: Uint8Array): boolean {
  if (buf.byteLength < WAV_HEADER_BYTES) return false;
  const tag = (from: number, to: number): string => String.fromCharCode(...buf.slice(from, to));
  return tag(0, 4) === 'RIFF' && tag(8, 12) === 'WAVE';
}

export async function synthesizeWithPiper(
  config: PiperConfig,
  text: string,
  options: { readonly timeoutMs?: number; readonly fetchImpl?: typeof fetch } = {}
): Promise<PiperAudio | null> {
  const body = text.trim().slice(0, PIPER_MAX_TEXT_CHARS);
  if (!body) return null;
  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(`${config.baseUrl}/`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain; charset=utf-8', accept: 'audio/wav' },
      body,
      signal: AbortSignal.timeout(options.timeoutMs ?? 20_000),
    });
    if (!response.ok) return null;
    const buffer = new Uint8Array(await response.arrayBuffer());
    if (buffer.byteLength > PIPER_MAX_AUDIO_BYTES) return null;
    if (!isWavBuffer(buffer)) return null;
    return {
      mimeType: 'audio/wav',
      dataUrl: `data:audio/wav;base64,${Buffer.from(buffer).toString('base64')}`,
      bytes: buffer.byteLength,
    };
  } catch {
    return null;
  }
}

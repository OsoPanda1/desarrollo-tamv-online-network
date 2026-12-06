/**
 * state: draft
 * Isabella ElevenLabs voice registry (DATA ONLY — no network calls, no secrets).
 *
 * The voice identifier is public metadata of the ElevenLabs account. The API key is NOT stored here
 * and must come only from the environment (ELEVENLABS_API_KEY).
 *
 * Provenance: the voice was created from scratch with ElevenLabs Voice Design, from the
 * characteristics described below. It is NOT a clone of any real person. This statement is the
 * owner's declaration; the supporting evidence is the ElevenLabs account record and the C2PA
 * provenance manifest embedded in the reference audio (kept outside the repo).
 *
 * Fields set to null are not yet confirmed by the owner and must not be guessed.
 */
export interface ElevenLabsVoiceRecord {
  readonly id: 'isabella-elevenlabs-esmx-female-v1';
  readonly state: 'draft';
  readonly provider: 'elevenlabs';
  readonly voiceId: string;
  readonly label: 'Isabella Villaseñor';
  readonly language: 'es-MX';
  readonly gender: 'female';
  readonly age: 'young';
  readonly cloning: false;
  readonly creation: {
    readonly method: 'voice-design';
    readonly createdOn: '2026-12-05';
    readonly designDescription: string;
    readonly creatorPseudonym: 'Anubis Villaseñor';
    readonly evidence: readonly string[];
  };
  /** Settings must be pinned to keep the identity stable. null = not yet confirmed. */
  readonly settings: {
    readonly modelId: string | null;
    readonly stability: number | null;
    readonly similarityBoost: number | null;
    readonly style: number | null;
    readonly speakerBoost: boolean | null;
  };
}

export const ISABELLA_ELEVENLABS_VOICE: ElevenLabsVoiceRecord = Object.freeze({
  id: 'isabella-elevenlabs-esmx-female-v1',
  state: 'draft',
  provider: 'elevenlabs',
  voiceId: 'k9WSj5egqBd3SjQGkJrO',
  label: 'Isabella Villaseñor',
  language: 'es-MX',
  gender: 'female',
  age: 'young',
  cloning: false,
  creation: Object.freeze({
    method: 'voice-design',
    createdOn: '2026-12-05',
    designDescription:
      'Voz femenina, joven, español mexicano. Timbre cristalino con matiz cálido y textura aterciopelada; ' +
      'tono medio-bajo entre autoridad y empatía; ritmo fluido y medido; elegancia sin ornamentación.',
    creatorPseudonym: 'Anubis Villaseñor',
    evidence: Object.freeze([
      'Registro de la cuenta de ElevenLabs (fecha y parámetros de voice design)',
      'Manifiesto de procedencia C2PA del audio de referencia (fuera del repo)',
    ]),
  }),
  settings: Object.freeze({
    modelId: null,
    stability: null,
    similarityBoost: null,
    style: null,
    speakerBoost: null,
  }),
});

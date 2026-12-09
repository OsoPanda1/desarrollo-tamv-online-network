"use client";

import { useEffect, useState } from "react";
import { Volume2, Square } from "lucide-react";

type SectionAudioGuideProps = {
  title: string;
  description: string;
  locale?: "es" | "en";
  className?: string;
};

/**
 * Accessible, browser-local narration for a section. No audio is uploaded,
 * recorded, or sent to a third-party service. Speech synthesis availability
 * varies by browser/device; text remains available when it is unsupported.
 */
export function SectionAudioGuide({
  title,
  description,
  locale = "es",
  className = "",
}: SectionAudioGuideProps) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof window.SpeechSynthesisUtterance !== "undefined",
    );
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const narration = [title.trim(), description.trim()].filter(Boolean).join(". ");

  function startNarration() {
    if (!supported || !narration) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.lang = locale === "en" ? "en-US" : "es-MX";
    utterance.rate = 0.96;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function stopNarration() {
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return (
    <div className={`mt-4 flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={startNarration}
        disabled={!supported || !narration}
        aria-label={locale === "en" ? `Listen to the ${title} section description` : `Escuchar la descripción de la sección ${title}`}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-current/20 bg-white/70 px-4 py-2 text-sm font-semibold text-inherit transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Volume2 size={16} aria-hidden="true" />
        {speaking
          ? (locale === "en" ? "Replay description" : "Repetir descripción")
          : (locale === "en" ? "Listen to description" : "Escuchar descripción")}
      </button>
      {speaking && (
        <button
          type="button"
          onClick={stopNarration}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-current/20 px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Square size={14} aria-hidden="true" />
          {locale === "en" ? "Stop audio" : "Detener audio"}
        </button>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {!supported
          ? (locale === "en" ? "Speech synthesis is not supported in this browser. The description remains available as text." : "Este navegador no admite síntesis de voz. La descripción sigue disponible como texto.")
          : speaking
            ? (locale === "en" ? "Reading section description aloud." : "Leyendo en voz alta la descripción de la sección.")
            : ""}
      </span>
    </div>
  );
}

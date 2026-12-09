"use client"

import { useEffect, useState } from "react"

// Reads a short text aloud with the browser's built-in speech synthesis.
// No audio file is shipped or generated; the button only appears where the browser supports it.
export function ListenButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [supported, setSupported] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    try {
      setSupported(typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined")
    } catch {
      setSupported(false)
    }
    return () => {
      try { window.speechSynthesis?.cancel() } catch { /* ignore */ }
    }
  }, [])

  if (!supported) return null

  function toggle() {
    try {
      if (speaking) {
        window.speechSynthesis.cancel()
        setSpeaking(false)
        return
      }
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = document.documentElement.lang || "es"
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      window.speechSynthesis.speak(utterance)
      setSpeaking(true)
    } catch {
      setSpeaking(false)
    }
  }

  const style = className
    ? { font: "inherit", cursor: "pointer" }
    : { marginTop: 8, font: "inherit", padding: "6px 12px", cursor: "pointer" }

  return <button type="button" className={className} onClick={toggle} aria-pressed={speaking} style={style}>
    {speaking ? "■ " : "▶ "}{label}
  </button>
}

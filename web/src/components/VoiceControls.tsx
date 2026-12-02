"use client";

import { Volume2, VolumeX, Mic, MicOff } from "lucide-react";
import { useEffect, useState } from "react";

interface VoiceToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export function VoiceToggle({ enabled, onToggle }: VoiceToggleProps) {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
        enabled
          ? "bg-[#2A9D8F] text-white border-[#2A9D8F]"
          : "bg-transparent text-[#52606D] border-[#CBD5E1] hover:border-[#2A9D8F]"
      }`}
      title="Activar o desactivar lectura en voz alta"
    >
      {enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
      <span>{enabled ? "Voz activa" : "Modo voz"}</span>
    </button>
  );
}

export function speakShort(text: string, enabled: boolean) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-PE";
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
}

interface DictationButtonProps {
  onTranscript: (text: string) => void;
}

export function DictationButton({ onTranscript }: DictationButtonProps) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as unknown as Record<string, unknown>;
    setSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  if (!supported) return null;

  const handleListen = () => {
    const w = window as unknown as Record<string, unknown>;
    const SpeechRec = (w.SpeechRecognition || w.webkitSpeechRecognition) as
      | (new () => {
          lang: string;
          interimResults: boolean;
          maxAlternatives: number;
          onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
        })
      | undefined;

    if (!SpeechRec) return;

    const recognition = new SpeechRec();
    recognition.lang = "es-PE";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event) => {
      const text = event.results?.[0]?.[0]?.transcript;
      if (text) onTranscript(text);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <button
      type="button"
      onClick={handleListen}
      disabled={listening}
      aria-label="Responder hablando con el micrófono"
      className={`inline-flex items-center justify-center rounded-xl px-3 py-2.5 text-sm font-medium border transition-colors ${
        listening
          ? "bg-[#E07A5F] text-white border-[#E07A5F]"
          : "bg-white text-[#0F4C5C] border-[#CBD5E1] hover:bg-slate-50"
      }`}
      title="Dictar respuesta por voz"
    >
      {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
    </button>
  );
}

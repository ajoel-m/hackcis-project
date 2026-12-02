"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import carrerasData from "@/data/carreras_maestro.json";
import institucionesData from "@/data/instituciones_region.json";
import perfilesData from "@/data/perfiles_prueba.json";
import { evaluateProfile } from "@/lib/scoring";
import {
  buildFallbackExplanation,
  type ExplainedResult,
} from "@/lib/explanations";
import type {
  Career,
  EvaluationResult,
  Institution,
  StudentProfile,
} from "@/lib/types";
import { GuidedChat } from "@/components/GuidedChat";
import { ResultsView } from "@/components/ResultsView";
import { MinigameDialog } from "@/components/MinigameDialog";
import { VoiceToggle, speakShort } from "@/components/VoiceControls";
import { RocketTransition } from "@/components/RocketTransition";
import {
  RumboAvatar,
  RumboMascot,
  type AppFlowStage,
} from "@/components/RumboMascot";
import {
  setSoundEnabled as applySoundSetting,
  playClick,
  playDiscover,
  playResultsReveal,
  playRocketLaunch,
  playToggle,
  stopAmbientSoundscape,
  syncAmbientStage,
} from "@/lib/soundEffects";

const carreras = carrerasData as Career[];
const instituciones = institucionesData as Institution[];
const perfilesDemo = perfilesData as StudentProfile[];

export default function HomePage() {
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [chatStage, setChatStage] = useState<AppFlowStage>("step-0-dusk");
  const [viewMode, setViewMode] = useState<"estudiante" | "familia">("estudiante");
  const [activeProfile, setActiveProfile] = useState<StudentProfile | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [explanation, setExplanation] = useState<ExplainedResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [minigameCareer, setMinigameCareer] = useState<Career | null>(null);
  const juryDialogRef = useRef<HTMLDialogElement>(null);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      applySoundSetting(next);
      if (next) playClick();
      return next;
    });
  };

  const currentStage: AppFlowStage = loading
    ? "loading"
    : evaluation && activeProfile && explanation
    ? viewMode === "familia"
      ? "results-family"
      : "results-student"
    : chatStage;

  useEffect(() => {
    syncAmbientStage(currentStage, soundEnabled);

    if (!soundEnabled) return;
    const wakeAmbient = () => {
      syncAmbientStage(currentStage, true);
    };
    window.addEventListener("pointerdown", wakeAmbient, { once: true });
    window.addEventListener("keydown", wakeAmbient, { once: true });
    return () => {
      window.removeEventListener("pointerdown", wakeAmbient);
      window.removeEventListener("keydown", wakeAmbient);
    };
  }, [currentStage, soundEnabled]);

  useEffect(() => {
    let active = true;
    fetch("/api/chat")
      .then((res) => (res.ok ? res.json() : { aiAvailable: false }))
      .then((data: { aiAvailable?: boolean }) => {
        if (active) setAiAvailable(Boolean(data.aiAvailable));
      })
      .catch(() => {
        if (active) setAiAvailable(false);
      });
    return () => {
      active = false;
      stopAmbientSoundscape();
    };
  }, []);

  const cities = useMemo(
    () => Array.from(new Set(instituciones.map((i) => i.ciudad))).sort(),
    []
  );

  const runEvaluation = async (profile: StudentProfile) => {
    setLoading(true);
    playRocketLaunch();

    const evalRes = evaluateProfile(profile, carreras, instituciones);
    const fallback = buildFallbackExplanation(profile, evalRes);

    const minDelay = new Promise((resolve) => setTimeout(resolve, 1750));
    let finalExplanation: ExplainedResult =
      aiAvailable === false ? { ...fallback, source: "no-api-key" } : fallback;

    if (aiAvailable !== false) {
      try {
        const [res] = await Promise.all([
          fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profile, evaluation: evalRes }),
          }),
          minDelay,
        ]);
        if (res.ok) {
          finalExplanation = (await res.json()) as ExplainedResult;
        }
      } catch {
        await minDelay;
      }
    } else {
      await minDelay;
    }

    setActiveProfile(profile);
    setEvaluation(evalRes);
    setExplanation(finalExplanation);
    speakShort(finalExplanation.empathyMessage, voiceEnabled);
    setLoading(false);
    playResultsReveal();
  };

  const handleSelectDemo = (profileId: string) => {
    const found = perfilesDemo.find((p) => p.id === profileId);
    if (found) {
      juryDialogRef.current?.close();
      void runEvaluation(found);
    }
  };

  const handleSelectAffine = (careerId: string) => {
    const found = carreras.find((c) => c.id === careerId);
    if (found) {
      playDiscover();
      setMinigameCareer(found);
    }
  };

  const handleReset = () => {
    playClick();
    setActiveProfile(null);
    setEvaluation(null);
    setExplanation(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <RocketTransition active={loading} />
      {/* Uncluttered Header: Left Rumbo Logo | Center Student/Family Switch | Right Quiet Controls */}
      <header className="w-full px-6 py-5 no-print">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2.5 text-left group"
          >
            <RumboAvatar
              mood={
                currentStage === "results-student" || currentStage === "results-family"
                  ? "celebrating"
                  : "happy"
              }
              size={40}
              className="transition-transform group-hover:scale-105"
            />
            <span className="leading-tight">
              <span className="font-editorial text-xl font-bold text-[#1F2937] block">
                Rumbo
              </span>
              <span className="text-[11px] font-semibold tracking-wide text-[#2A9D8F] block">
                Tu guía vocacional
              </span>
            </span>
          </button>

          {/* Center Informal Sliding Switch */}
          <div
            role="group"
            aria-label="Modo de lectura"
            className="inline-flex items-center rounded-full border border-[#CBD5E1] bg-white/70 p-1 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => {
                playToggle(true);
                setViewMode("estudiante");
              }}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                viewMode === "estudiante"
                  ? "bg-[#2A9D8F] text-white"
                  : "text-[#52606D] hover:text-[#1F2937]"
              }`}
            >
              Estudiante
            </button>
            <button
              type="button"
              onClick={() => {
                playToggle(false);
                setViewMode("familia");
              }}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                viewMode === "familia"
                  ? "bg-[#1E40AF] text-white"
                  : "text-[#52606D] hover:text-[#1F2937]"
              }`}
            >
              Familia
            </button>
          </div>

          {/* Right Quiet Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? "Silenciar sonidos" : "Activar sonidos"}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                soundEnabled
                  ? "border-[#2A9D8F]/40 bg-[#2A9D8F]/10 text-[#1F2937]"
                  : "border-[#CBD5E1] bg-white/70 text-[#52606D]"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#2A9D8F]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? "Sonidos" : "Silencio"}
              </span>
            </button>
            <VoiceToggle
              enabled={voiceEnabled}
              onToggle={() => setVoiceEnabled((v) => !v)}
            />
            <button
              type="button"
              onClick={() => juryDialogRef.current?.showModal()}
              className="text-[11px] font-medium text-[#94A3B8] hover:text-[#1F2937] transition-colors"
            >
              Modo jurado
            </button>
          </div>
        </div>
      </header>

      {/* Main Open Canvas */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-2 sm:py-4">
        {aiAvailable === false && !evaluation && (
          <div
            role="status"
            className="mb-3 rounded-xl border border-dashed border-[#D97706]/60 bg-[#E9C46A]/20 px-4 py-2.5 text-xs text-[#1F2937] no-print"
          >
            <strong className="font-bold text-[#92400E]">
              Funcionalidad con IA no disponible:{" "}
            </strong>
            El módulo de inteligencia artificial está bloqueado porque no tiene una clave de acceso configurada. Puede continuar usando la evaluación vocacional local.
          </div>
        )}
        {!evaluation || !activeProfile || !explanation ? (
          <GuidedChat
            cities={cities}
            voiceEnabled={voiceEnabled}
            onStageChange={setChatStage}
            onComplete={(profile) => void runEvaluation(profile)}
          />
        ) : (
          <div className="space-y-4">
            {loading && (
              <p className="text-xs text-[#52606D] animate-pulse no-print">
                Ajustando recomendaciones...
              </p>
            )}
            <ResultsView
              profile={activeProfile}
              evaluation={evaluation}
              explanation={explanation}
              viewMode={viewMode}
              voiceEnabled={voiceEnabled}
              onReset={handleReset}
              onPlayMinigame={(c) => {
                playDiscover();
                setMinigameCareer(c);
              }}
              onSelectAffine={handleSelectAffine}
            />
          </div>
        )}
      </main>

      {/* Quiet Technical Dialog for Jury / Observability */}
      <dialog
        ref={juryDialogRef}
        aria-labelledby="jury-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          juryDialogRef.current?.close();
        }}
        className="m-auto w-[92vw] max-w-2xl rounded-xl border border-[#CBD5E1] bg-[#FAF7F2] p-6 text-[#1F2937] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-dashed border-[#CBD5E1] pb-3 mb-4">
          <h1 id="jury-dialog-title" className="font-editorial text-lg font-bold">
            Modo jurado · Perfiles ficticios y Observabilidad
          </h1>
          <button
            type="button"
            onClick={() => juryDialogRef.current?.close()}
            aria-label="Cerrar modo jurado"
            className="p-1 text-[#52606D] hover:text-[#1F2937]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 text-xs">
          <div>
            <p className="font-semibold text-[#52606D] mb-2">
              Cargar cualquiera de los 10 perfiles de prueba (sin datos reales de menores):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {perfilesDemo.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectDemo(p.id)}
                  className="text-left rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 hover:border-[#1E40AF]"
                >
                  <span className="font-bold text-[#1E40AF]">{p.id}</span> ·{" "}
                  <strong>{p.ciudad}</strong> (S/ {p.presupuesto_mensual_soles})
                  <span className="block text-[11px] text-[#52606D] truncate">
                    {p.intereses.join(", ")} — {p.preocupacion}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {evaluation && explanation && (
            <div className="border-t border-dashed border-[#CBD5E1] pt-3 space-y-2">
              <p className="font-semibold text-[#1F2937]">
                Observabilidad del cálculo actual ({explanation.source})
              </p>
              <p className="text-[#52606D]">
                Pesos: Vocación 30% · Notas 20% · FinOps 25% · Ubicación 15% · Futuro IA 10%.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {evaluation.top3.map((item) => (
                  <div key={item.id} className="rounded-lg bg-white p-2.5 border border-slate-200">
                    <p className="font-bold">{item.nombre}</p>
                    <p className="text-[11px] text-[#52606D]">
                      A:{item.desglose.afinidad} · N:{item.desglose.academica} · F:{item.desglose.economica} · U:{item.desglose.geografica} · IA:{item.desglose.prospectiva}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </dialog>

      <MinigameDialog
        career={minigameCareer}
        onClose={() => setMinigameCareer(null)}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      {!minigameCareer && (
        <RumboMascot
          stage={currentStage}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}
    </div>
  );
}

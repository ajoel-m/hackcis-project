"use client";

import { useState } from "react";
import { MessageCircle, Minus, Volume2, VolumeX, Sparkles } from "lucide-react";
import { playClick, playMascotChirp } from "@/lib/soundEffects";

export type RumboMood = "happy" | "thinking" | "celebrating" | "curious";

interface RumboAvatarProps {
  mood?: RumboMood;
  size?: number;
  className?: string;
  paused?: boolean;
}

export function RumboAvatar({
  mood = "happy",
  size = 56,
  className = "",
  paused = false,
}: RumboAvatarProps) {
  const eyeColor =
    mood === "celebrating"
      ? "#E9C46A"
      : mood === "thinking"
      ? "#60A5FA"
      : "#2A9D8F";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={`${paused ? "" : "rumbo-bob"} ${className}`}
    >
      {/* Soft sage watercolor aura */}
      <circle cx="40" cy="44" r="32" fill="#2A9D8F" fillOpacity="0.14" />

      {/* Compass antenna */}
      <path
        d="M40 18 V9"
        stroke="#1F2937"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle
        cx="40"
        cy="7"
        r="4.2"
        fill={mood === "celebrating" ? "#E9C46A" : "#E07A5F"}
        stroke="#1F2937"
        strokeWidth="2"
      />

      {/* Side ear bolts */}
      <rect
        x="11"
        y="36"
        width="6"
        height="13"
        rx="3"
        fill="#E9C46A"
        stroke="#1F2937"
        strokeWidth="2"
      />
      <rect
        x="63"
        y="36"
        width="6"
        height="13"
        rx="3"
        fill="#E9C46A"
        stroke="#1F2937"
        strokeWidth="2"
      />

      {/* Rounded cream head */}
      <rect
        x="16"
        y="18"
        width="48"
        height="42"
        rx="16"
        fill="#FAF7F2"
        stroke="#1F2937"
        strokeWidth="2.4"
      />

      {/* Visor screen */}
      <rect
        x="22"
        y="25"
        width="36"
        height="22"
        rx="9"
        fill="#1F2937"
      />

      {/* Expressive eyes */}
      {mood === "celebrating" ? (
        <>
          <path
            d="M28 37 Q32 32 36 37"
            stroke={eyeColor}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M44 37 Q48 32 52 37"
            stroke={eyeColor}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      ) : mood === "thinking" ? (
        <>
          <circle cx="32" cy="36" r="3.4" fill={eyeColor} />
          <path
            d="M44 36 H52"
            stroke={eyeColor}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="32" cy="36" r="3.6" fill={eyeColor} className={paused ? "" : "rumbo-blink"} />
          <circle cx="48" cy="36" r="3.6" fill={eyeColor} className={paused ? "" : "rumbo-blink"} />
          <circle cx="33.2" cy="34.6" r="1.1" fill="#FAF7F2" />
          <circle cx="49.2" cy="34.6" r="1.1" fill="#FAF7F2" />
        </>
      )}

      {/* Rosy cheeks */}
      <circle cx="25" cy="52" r="2.6" fill="#E07A5F" fillOpacity="0.65" />
      <circle cx="55" cy="52" r="2.6" fill="#E07A5F" fillOpacity="0.65" />

      {/* Friendly smile */}
      {mood === "thinking" ? (
        <path
          d="M35 52 Q40 50 45 52"
          stroke="#1F2937"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M33 50 Q40 56 47 50"
          stroke="#1F2937"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* Mini collar / body base */}
      <path
        d="M27 60 H53 L56 71 Q40 75 24 71 Z"
        fill="#2A9D8F"
        stroke="#1F2937"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="66" r="2.5" fill="#E9C46A" stroke="#1F2937" strokeWidth="1.5" />
    </svg>
  );
}

export type AppFlowStage =
  | "step-0-dusk"
  | "step-0-lit"
  | "step-1"
  | "step-2"
  | "step-3"
  | "loading"
  | "results-student"
  | "results-family";

interface RumboMascotProps {
  stage: AppFlowStage;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const STAGE_MESSAGES: Record<AppFlowStage, { mood: RumboMood; tips: string[] }> = {
  "step-0-dusk": {
    mood: "curious",
    tips: [
      "¡Hola! Soy Rumbo, tu guía vocacional. Enciende 3 luciérnagas para iluminar tu cuaderno.",
      "También puedes escribir cualquier pasatiempo que te guste abajo.",
    ],
  },
  "step-0-lit": {
    mood: "happy",
    tips: [
      "¡Qué buena luz! Ya tenemos pistas claras para empezar tu ruta.",
      "Cuando estés listo, presiona Continuar para explorar cómo trabajas mejor.",
    ],
  },
  "step-1": {
    mood: "thinking",
    tips: [
      "Piensa en un proyecto real: ¿prefieres analizar, crear, construir o acompañar personas?",
      "No hay respuestas buenas o malas; solo estilos distintos.",
    ],
  },
  "step-2": {
    mood: "happy",
    tips: [
      "Saber qué cursos disfrutas y cuáles pesan más nos ayuda a equilibrar tu ruta.",
      "Marca al menos un curso donde sientas mayor soltura.",
    ],
  },
  "step-3": {
    mood: "curious",
    tips: [
      "¡Último paso! Tu ciudad y presupuesto nos permiten mostrarte opciones reales del Perú.",
      "Cuéntanos tu mayor duda para darte una respuesta honesta y práctica.",
    ],
  },
  loading: {
    mood: "thinking",
    tips: [
      "¡Despegando! Estoy cruzando tu perfil con 40 carreras y datos de SUNEDU...",
    ],
  },
  "results-student": {
    mood: "celebrating",
    tips: [
      "¡Listo! Explora tu Top 3 y abre los minijuegos para probar cómo se siente cada carrera.",
      "Si quieres comparar costos y becas, cambia a la vista Familia arriba.",
    ],
  },
  "results-family": {
    mood: "happy",
    tips: [
      "En esta vista comparamos pensión mensual, becas disponibles y retorno real en tu región.",
      "También pueden probar juntos los minijuegos de cada carrera recomendada.",
    ],
  },
};

export function RumboMascot({
  stage,
  soundEnabled,
  onToggleSound,
}: RumboMascotProps) {
  const [minimized, setMinimized] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);

  const info = STAGE_MESSAGES[stage];
  const currentTip = info.tips[tipIndex % info.tips.length];

  const handleCycleTip = () => {
    playMascotChirp();
    setTipIndex((prev) => prev + 1);
  };

  if (minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-40 no-print">
        <button
          type="button"
          onClick={() => {
            playMascotChirp();
            setMinimized(false);
          }}
          aria-label="Abrir asistente Rumbo"
          className="flex items-center gap-2 rounded-full border border-[#1F2937]/20 bg-[#FAF7F2]/95 px-3 py-2 shadow-lg backdrop-blur-sm hover:border-[#2A9D8F] transition-colors"
        >
          <RumboAvatar mood={info.mood} size={34} paused={motionPaused} />
          <span className="text-xs font-bold text-[#1F2937]">Rumbo</span>
          <MessageCircle className="w-3.5 h-3.5 text-[#2A9D8F]" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Asistente Rumbo"
      className="fixed bottom-4 right-4 z-40 w-[min(90vw,330px)] no-print"
    >
      <div className="rounded-2xl border border-[#CBD5E1] bg-[#FAF7F2]/95 p-3.5 shadow-xl backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={handleCycleTip}
            title="Toca a Rumbo para otro consejo"
            className="shrink-0 rounded-xl p-0.5 hover:bg-[#2A9D8F]/10 transition-colors"
          >
            <RumboAvatar mood={info.mood} size={56} paused={motionPaused} />
          </button>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#1F2937]">Rumbo</span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#2A9D8F]/15 px-2 py-0.5 text-[10px] font-semibold text-[#2A9D8F]">
                  <Sparkles className="w-2.5 h-2.5" />
                  Guía IA
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onToggleSound();
                  }}
                  aria-label={soundEnabled ? "Silenciar sonidos" : "Activar sonidos"}
                  title={soundEnabled ? "Silenciar sonidos" : "Activar sonidos"}
                  className="rounded-md p-1 text-[#52606D] hover:bg-slate-200/70 hover:text-[#1F2937] transition-colors"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#2A9D8F]" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setMotionPaused((p) => !p);
                  }}
                  aria-label={motionPaused ? "Reanudar animación de Rumbo" : "Pausar animación de Rumbo"}
                  title={motionPaused ? "Reanudar animación" : "Pausar animación"}
                  className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-[#52606D] hover:bg-slate-200/70 hover:text-[#1F2937] transition-colors"
                >
                  {motionPaused ? "Animar" : "Pausa"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setMinimized(true);
                  }}
                  aria-label="Minimizar a Rumbo"
                  title="Minimizar"
                  className="rounded-md p-1 text-[#52606D] hover:bg-slate-200/70 hover:text-[#1F2937] transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#334155]">
              {currentTip}
            </p>

            {info.tips.length > 1 && (
              <button
                type="button"
                onClick={handleCycleTip}
                className="text-[11px] font-semibold text-[#1E40AF] hover:underline"
              >
                Otro consejo de Rumbo →
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}

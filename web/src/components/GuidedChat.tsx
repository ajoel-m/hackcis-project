"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Send, Wrench, Palette, Users, Cpu } from "lucide-react";
import type { RiasecVector, StudentProfile } from "@/lib/types";
import {
  BackgroundChaosLayer,
  FireflySpotlightLayer,
  LandingHeroIllustration,
} from "./HandDrawnAssets";
import { DictationButton, speakShort } from "./VoiceControls";

interface GuidedChatProps {
  cities: string[];
  voiceEnabled: boolean;
  onComplete: (profile: StudentProfile) => void;
}

const INTEREST_CHIPS = [
  "tecnología",
  "programar",
  "videojuegos",
  "salud",
  "ayudar a personas",
  "dibujar",
  "diseño",
  "redes sociales",
  "negocios",
  "emprender",
  "máquinas",
  "autos",
  "medio ambiente",
  "debatir",
  "números",
  "idiomas",
  "música",
];

const SUBJECTS = [
  "Matemática",
  "Comunicación",
  "Ciencia y Tecnología",
  "Ciencias Sociales",
  "Inglés",
  "Arte y Cultura",
  "Educación para el Trabajo",
];

const CONCERN_CHIPS = [
  "que la universidad sea muy cara",
  "elegir mal y perder dinero",
  "la presión familiar sobre qué estudiar",
  "que no haya la carrera en mi ciudad",
  "sentir que todos ya decidieron menos yo",
  "no saber si aguantaré una carrera larga",
];

const DILEMMA_ROLE = [
  {
    id: "tech",
    label: "Armo lo técnico o analizo datos",
    boost: { I: 3.5, R: 1.5 } as Partial<RiasecVector>,
    icon: Cpu,
  },
  {
    id: "create",
    label: "Diseño la idea o la comunico",
    boost: { A: 3.5, E: 1.5 } as Partial<RiasecVector>,
    icon: Palette,
  },
  {
    id: "build",
    label: "Construyo o reparo con mis manos",
    boost: { R: 3.5, C: 1.5 } as Partial<RiasecVector>,
    icon: Wrench,
  },
  {
    id: "people",
    label: "Organizo y acompaño a las personas",
    boost: { S: 3.0, E: 2.0 } as Partial<RiasecVector>,
    icon: Users,
  },
];

const DILEMMA_PROBLEM = [
  {
    id: "sys",
    label: "Descubrir por qué falla un sistema o cálculo",
    boost: { I: 3.0, C: 2.0 } as Partial<RiasecVector>,
  },
  {
    id: "care",
    label: "Mejorar directamente la vida de alguien",
    boost: { S: 3.5, I: 1.0 } as Partial<RiasecVector>,
  },
  {
    id: "biz",
    label: "Crear una marca, obra o negocio propio",
    boost: { E: 3.0, A: 2.0 } as Partial<RiasecVector>,
  },
  {
    id: "field",
    label: "Hacer funcionar una máquina o proyecto físico",
    boost: { R: 3.5, I: 1.0 } as Partial<RiasecVector>,
  },
];

const STEP_QUESTIONS = [
  "¿Qué actividades disfruta hacer o qué temas le despiertan curiosidad?",
  "En un proyecto real, ¿qué rol prefiere asumir y qué problema disfruta resolver?",
  "En el colegio, ¿en qué cursos destaca y cuál se le hace más pesado?",
  "¿En qué ciudad vive, qué presupuesto maneja su familia y qué le preocupa más?",
];

export function GuidedChat({
  cities,
  voiceEnabled,
  onComplete,
}: GuidedChatProps) {
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>([]);
  const [freeInterest, setFreeInterest] = useState("");
  const [roleChoice, setRoleChoice] = useState<string>("");
  const [problemChoice, setProblemChoice] = useState<string>("");
  const [strongSubjects, setStrongSubjects] = useState<string[]>([]);
  const [hardSubjects, setHardSubjects] = useState<string[]>([]);
  const [preocupacion, setPreocupacion] = useState("");
  const [ciudad, setCiudad] = useState("Lima");
  const [presupuesto, setPresupuesto] = useState(800);
  const [preferencia, setPreferencia] = useState("todavía no sabe");

  const hasPendingInterest = freeInterest.trim().length > 0;
  const isStepValid =
    step === 0
      ? interests.length > 0 || hasPendingInterest
      : step === 1
      ? Boolean(roleChoice && problemChoice)
      : step === 2
      ? strongSubjects.length > 0
      : Boolean(ciudad && preocupacion.trim().length > 0);

  const stepHint =
    step === 0
      ? "Elija al menos un interés o escriba uno para continuar."
      : step === 1
      ? "Responda ambas preguntas rápidas para continuar."
      : step === 2
      ? "Seleccione al menos un curso donde le va mejor."
      : "Elija o escriba qué le preocupa más para ver su ruta.";

  useEffect(() => {
    speakShort(STEP_QUESTIONS[step], voiceEnabled);
  }, [step, voiceEnabled]);

  const toggleItem = (
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const addFreeInterest = () => {
    const trimmed = freeInterest.trim().toLowerCase();
    if (!trimmed) return;
    const parts = trimmed
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setInterests((prev) => Array.from(new Set([...prev, ...parts])));
    setFreeInterest("");
  };

  const buildProfile = (): StudentProfile => {
    const notas: Record<string, string> = {};
    for (const s of SUBJECTS) {
      if (strongSubjects.includes(s)) notas[s] = "AD";
      else if (hardSubjects.includes(s)) notas[s] = "C";
      else notas[s] = "B";
    }

    const boost: Partial<RiasecVector> = {};
    const rPick = DILEMMA_ROLE.find((d) => d.id === roleChoice);
    const pPick = DILEMMA_PROBLEM.find((d) => d.id === problemChoice);
    for (const pick of [rPick, pPick]) {
      if (!pick) continue;
      for (const [k, v] of Object.entries(pick.boost)) {
        const key = k as keyof RiasecVector;
        boost[key] = (boost[key] ?? 0) + (v ?? 0);
      }
    }

    return {
      id: "CUSTOM",
      edad: 16,
      grado: "5.° de secundaria",
      ciudad,
      intereses: interests.length > 0 ? interests : ["tecnología", "organizar"],
      fortalezas: strongSubjects.length > 0 ? strongSubjects : ["curiosidad"],
      notas,
      presupuesto_mensual_soles: presupuesto,
      preferencia,
      preocupacion: preocupacion || "elegir una carrera con futuro claro",
      riasec_boost: boost,
    };
  };

  const totalInterests = interests.length + (hasPendingInterest ? 1 : 0);
  const inDusk = step === 0 && totalInterests < 3;

  const clarity = Math.min(
    1,
    step === 0
      ? Math.min(0.36, totalInterests * 0.12)
      : step === 1
      ? 0.45 + (roleChoice ? 0.1 : 0) + (problemChoice ? 0.1 : 0)
      : step === 2
      ? 0.72 + Math.min(0.12, strongSubjects.length * 0.04)
      : 0.9 + (preocupacion.trim().length > 0 ? 0.1 : 0)
  );

  return (
    <div className="relative">
      <FireflySpotlightLayer selectedCount={totalInterests} step={step} />
      <BackgroundChaosLayer clarity={clarity} />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-10 lg:gap-14 items-start py-4 sm:py-8">
        {/* Left Editorial Anchor */}
        <aside className="space-y-5 lg:sticky lg:top-8">
          <div className="space-y-3">
            <h2
              className={`font-editorial text-3xl sm:text-4xl font-bold leading-[1.15] tracking-tight transition-colors duration-700 ${
                inDusk ? "text-[#FAF7F2]" : "text-[#1F2937]"
              }`}
            >
              Elige tu camino con <span className="brush-ochre text-[#1F2937]">claridad</span>, no a ciegas.
            </h2>
            <p
              className={`text-sm leading-relaxed transition-colors duration-700 ${
                inDusk ? "text-[#CBD5E1]" : "text-[#52606D]"
              }`}
            >
              {inDusk
                ? `Encienda ${3 - totalInterests} ${3 - totalInterests === 1 ? "luciérnaga más" : "luciérnagas más"} para iluminar todo su cuaderno de ruta.`
                : "Cuatro preguntas rápidas para cruzar tus intereses, tu ciudad y tu presupuesto familiar con datos reales del Perú."}
            </p>
          </div>

          <div className="animate-float-slow">
            <LandingHeroIllustration clarity={clarity} />
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-[#1F2937]">
            <span className="brush-sage bg-[#FAF7F2]/90">40 carreras y técnicos</span>
            <span className="brush-cobalt bg-[#FAF7F2]/90">26 ciudades</span>
            <span className="brush-terracotta bg-[#FAF7F2]/90">Beca 18 y S/ 0 pública</span>
          </div>
        </aside>

        {/* Right Interactive Flow */}
        <section className="lg:border-l lg:border-dashed lg:border-[#CBD5E1] lg:pl-12 space-y-7">
          {/* Progress dots */}
          <div
            className={`flex items-center justify-between text-xs transition-colors duration-700 ${
              inDusk ? "text-[#CBD5E1]" : "text-[#52606D]"
            }`}
          >
            <span className="font-semibold">Paso {step + 1} de 4</span>
            <div className="flex items-center gap-2">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    i <= step ? "bg-[#2A9D8F]" : "bg-[#CBD5E1]"
                  }`}
                />
              ))}
            </div>
          </div>

          <div key={step} className="animate-step-enter space-y-6">
            <h1
              className={`font-editorial text-2xl sm:text-[26px] font-bold leading-snug transition-colors duration-700 ${
                inDusk ? "text-[#FAF7F2]" : "text-[#1F2937]"
              }`}
            >
              {STEP_QUESTIONS[step]}
            </h1>

            {/* Step 0: Firefly interest pills */}
            {step === 0 && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2.5">
                  {INTEREST_CHIPS.map((chip, idx) => {
                    const active = interests.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => toggleItem(chip, setInterests)}
                        style={
                          inDusk && !active
                            ? { animationDelay: `${(idx % 5) * 0.45}s` }
                            : undefined
                        }
                        className={`organic-pill px-4 py-2 text-sm font-medium border transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                          active
                            ? "bg-[#E9C46A] text-[#1F2937] border-[#E9C46A] font-semibold shadow-[0_0_18px_rgba(233,196,106,0.65)]"
                            : inDusk
                            ? "animate-firefly bg-[#1E293B]/85 text-[#FAF7F2] border-[#E9C46A]/55 hover:border-[#E9C46A]"
                            : "bg-white/75 text-[#1F2937] border-[#CBD5E1] hover:border-[#2A9D8F] hover:bg-white"
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2 border-b border-dashed border-[#94A3B8] pb-2">
                  <input
                    id="free-interest-input"
                    name="freeInterest"
                    type="text"
                    value={freeInterest}
                    onChange={(e) => setFreeInterest(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addFreeInterest();
                      }
                    }}
                    placeholder="O escriba otros intereses (ej. robótica, cocinar, enseñar)..."
                    className={`flex-1 bg-transparent py-1.5 text-sm placeholder:text-[#94A3B8] focus:outline-none transition-colors duration-700 ${
                      inDusk ? "text-[#FAF7F2]" : "text-[#1F2937]"
                    }`}
              />
              <DictationButton
                onTranscript={(t) =>
                  setFreeInterest((prev) => (prev ? `${prev}, ${t}` : t))
                }
              />
              <button
                type="button"
                onClick={addFreeInterest}
                className="text-xs font-semibold text-[#1E40AF] px-2 hover:underline"
              >
                + Agregar
              </button>
            </div>
          </div>
        )}

        {/* Step 1: 2 Micro-Dilemmas (high RIASEC signal, minimal text) */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#52606D]">
                1. En un trabajo en equipo, usted suele decir:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DILEMMA_ROLE.map((d) => {
                  const Icon = d.icon;
                  const active = roleChoice === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setRoleChoice(d.id)}
                      className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        active
                          ? "border-[#2A9D8F] bg-[#2A9D8F] text-white"
                          : "border-[#CBD5E1] bg-white/70 text-[#1F2937] hover:border-[#2A9D8F]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{d.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#52606D]">
                2. ¿Qué problema le da más satisfacción resolver?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DILEMMA_PROBLEM.map((d) => {
                  const active = problemChoice === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setProblemChoice(d.id)}
                      className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        active
                          ? "border-[#1E40AF] bg-[#1E40AF] text-white"
                          : "border-[#CBD5E1] bg-white/70 text-[#1F2937] hover:border-[#1E40AF]"
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: 2-click Academic Strengths & Friction */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#2A9D8F]">
                Cursos donde le va mejor (elija los que apliquen):
              </p>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((subj) => {
                  const active = strongSubjects.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => {
                        toggleItem(subj, setStrongSubjects);
                        setHardSubjects((prev) => prev.filter((x) => x !== subj));
                      }}
                      className={`organic-pill px-3.5 py-1.5 text-sm font-medium border transition-colors ${
                        active
                          ? "bg-[#2A9D8F] text-white border-[#2A9D8F]"
                          : "bg-white/60 text-[#1F2937] border-[#CBD5E1] hover:border-[#2A9D8F]"
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-dashed border-[#CBD5E1]">
              <p className="text-xs font-semibold text-[#E07A5F]">
                ¿Alguno se le hace pesado? (opcional):
              </p>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((subj) => {
                  const active = hardSubjects.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => {
                        toggleItem(subj, setHardSubjects);
                        setStrongSubjects((prev) => prev.filter((x) => x !== subj));
                      }}
                      className={`organic-pill px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                        active
                          ? "bg-[#E07A5F] text-white border-[#E07A5F]"
                          : "bg-transparent text-[#52606D] border-[#CBD5E1] hover:border-[#E07A5F]"
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: City, Budget, Preference & Concern */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <label htmlFor="city-select" className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52606D]">
                  Ciudad donde vive
                </span>
                <select
                  id="city-select"
                  name="ciudad"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="w-full border-b border-dashed border-[#94A3B8] bg-transparent py-2 text-sm font-medium text-[#1F2937] focus:border-[#1E40AF] focus:outline-none"
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label htmlFor="pref-select" className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52606D]">
                  Preferencia de estudio
                </span>
                <select
                  id="pref-select"
                  name="preferencia"
                  value={preferencia}
                  onChange={(e) => setPreferencia(e.target.value)}
                  className="w-full border-b border-dashed border-[#94A3B8] bg-transparent py-2 text-sm font-medium text-[#1F2937] focus:border-[#1E40AF] focus:outline-none"
                >
                  <option value="todavía no sabe">Todavía no lo sé (ver opciones)</option>
                  <option value="carrera corta para trabajar pronto">
                    Programa técnico corto (3 años)
                  </option>
                  <option value="universidad">Carrera universitaria (5+ años)</option>
                  <option value="opción pública o con beca">
                    Opción pública (S/ 0) o con beca
                  </option>
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#52606D]">
                  Presupuesto mensual familiar
                </span>
                <span className="font-bold text-[#1F2937] brush-ochre">
                  S/ {presupuesto.toLocaleString("es-PE")} / mes
                </span>
              </div>
              <input
                id="budget-range"
                name="presupuesto"
                type="range"
                min={0}
                max={3000}
                step={100}
                value={presupuesto}
                onChange={(e) => setPresupuesto(Number(e.target.value))}
                className="w-full accent-[#2A9D8F]"
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-dashed border-[#CBD5E1]">
              <p className="text-xs font-semibold text-[#52606D]">
                ¿Qué le preocupa más? (ajusta las recomendaciones):
              </p>
              <div className="flex flex-wrap gap-2">
                {CONCERN_CHIPS.map((chip) => {
                  const active = preocupacion === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setPreocupacion(chip)}
                      className={`organic-pill px-3.5 py-1.5 text-xs font-medium border text-left transition-colors ${
                        active
                          ? "bg-[#E07A5F] text-white border-[#E07A5F]"
                          : "bg-transparent text-[#1F2937] border-[#CBD5E1] hover:border-[#E07A5F]"
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 border-b border-dashed border-[#94A3B8] pb-1.5 pt-1">
                <input
                  id="concern-input"
                  name="preocupacion"
                  type="text"
                  value={preocupacion}
                  onChange={(e) => setPreocupacion(e.target.value)}
                  placeholder="O escríbala con sus propias palabras..."
                  className="flex-1 bg-transparent py-1 text-xs text-[#1F2937] placeholder:text-[#94A3B8] focus:outline-none"
                />
                <DictationButton onTranscript={(t) => setPreocupacion(t)} />
              </div>
            </div>
          </div>
        )}
        </div>

        {/* Validation hint + Navigation */}
        {!isStepValid && (
          <p className="text-xs text-[#D97706] font-medium">{stepHint}</p>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-dashed border-[#CBD5E1]">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="text-xs font-medium text-[#52606D] hover:text-[#1F2937] disabled:opacity-30"
          >
            ← Anterior
          </button>

          {step < 3 ? (
            <button
              type="button"
              disabled={!isStepValid}
              onClick={() => {
                if (step === 0 && hasPendingInterest) {
                  addFreeInterest();
                }
                setStep((s) => s + 1);
              }}
              className="inline-flex items-center gap-2 organic-pill bg-[#1E40AF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1e3a8a] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!isStepValid}
              onClick={() => onComplete(buildProfile())}
              className="inline-flex items-center gap-2 organic-pill bg-[#2A9D8F] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#238579] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              <span>Ver mi ruta recomendada</span>
            </button>
          )}
        </div>
      </section>
      </div>
    </div>
  );
}

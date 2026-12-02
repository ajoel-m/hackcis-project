"use client";

import { useState } from "react";
import {
  MessageCircle,
  Download,
  Gamepad2,
  RotateCcw,
  ChevronDown,
  Volume2,
  ExternalLink,
} from "lucide-react";
import type { BecaItem, Career, EvaluationResult, StudentProfile } from "@/lib/types";
import type { ExplainedResult } from "@/lib/explanations";
import becasData from "@/data/becas.json";
import {
  CalendarDoodle,
  CampusDoodle,
  VictoryDoodle,
  WingedEnvelopeDoodle,
} from "./HandDrawnAssets";
import {
  CareerTimeline,
  FinOpsBalance,
  ParallelDualComparison,
  PassTags,
  RadarPentagonChart,
  ThreeBubblesQuadrant,
} from "./CareerVisuals";
import { speakShort } from "./VoiceControls";

interface ResultsViewProps {
  profile: StudentProfile;
  evaluation: EvaluationResult;
  explanation: ExplainedResult;
  viewMode: "estudiante" | "familia";
  voiceEnabled: boolean;
  onReset: () => void;
  onPlayMinigame: (career: Career) => void;
  onSelectAffine: (careerId: string) => void;
}

export function ResultsView({
  profile,
  evaluation,
  explanation,
  viewMode,
  voiceEnabled,
  onReset,
  onPlayMinigame,
  onSelectAffine,
}: ResultsViewProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeItem = evaluation.top3[activeIdx] ?? evaluation.top3[0];
  const c = activeItem.carrera;
  const becas = (becasData as BecaItem[]).filter(
    (b) => b.id !== "B03" || c.tiene_opcion_publica
  );

  const primaryInst = activeItem.instituciones_locales[0];
  const instLabel = primaryInst
    ? `${primaryInst.nombre || primaryInst.sigla} (${primaryInst.gestion})`
    : c.tiene_opcion_publica
    ? c.universidades_referencia_publica[0] || "Universidad Pública"
    : c.universidades_referencia_privada[0] || "Modalidad Virtual";

  const costText = c.tiene_opcion_publica
    ? "S/ 0 (pública)"
    : `S/ ${c.pension_min_soles}–${c.pension_max_soles}/mes`;

  const whatsappText = encodeURIComponent(
    `Hola, revisé mi orientación vocacional y mi camino principal es *${c.nombre}* (${c.duracion_anios} años) en *${instLabel}*.\n` +
      `• Costo referencial: ${costText}${c.beca18_elegible ? " · Aplica a Beca 18" : ""}\n` +
      `• Sueldo inicial estimado: S/ ${c.salario_egresado_min_soles}–${c.salario_egresado_max_soles}/mes\n` +
      `• Por qué encaja: ${explanation.careerReasons[c.id] || ""}`
  );

  return (
    <div className="space-y-10">
      {explanation.source === "no-api-key" && (
        <div
          role="status"
          className="rounded-xl border border-dashed border-[#D97706]/60 bg-[#E9C46A]/20 px-4 py-3 text-xs text-[#1F2937] no-print"
        >
          <strong className="font-bold text-[#92400E]">
            Funcionalidad con IA no disponible:{" "}
          </strong>
          El servicio de inteligencia artificial está deshabilitado porque no cuenta con una clave de acceso configurada. Se muestran los resultados calculados localmente.
        </div>
      )}

      {/* Subtle top path switcher (no card boxes, editorial underline) */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-[#CBD5E1] pb-4 no-print">
        <div role="tablist" aria-label="Caminos recomendados" className="flex flex-wrap gap-6">
          {evaluation.top3.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`pb-2 text-left transition-colors border-b-2 ${
                  isActive
                    ? "border-[#1E40AF] text-[#1F2937]"
                    : "border-transparent text-[#52606D] hover:text-[#1F2937]"
                }`}
              >
                <span className="block text-[11px] font-semibold uppercase tracking-wide">
                  Camino {idx + 1} · {item.score_total}%
                </span>
                <span className="font-editorial text-lg font-semibold">
                  {item.nombre}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {voiceEnabled && (
            <button
              type="button"
              onClick={() =>
                speakShort(
                  `${c.nombre}. ${explanation.careerReasons[c.id] || ""}`,
                  true
                )
              }
              aria-label="Escuchar resumen"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E40AF] hover:underline"
            >
              <Volume2 className="w-4 h-4" />
              <span>Escuchar</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52606D] hover:text-[#1F2937]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Nueva consulta</span>
          </button>
        </div>
      </div>

      {/* Main 2-column open layout: Left = 3-Step Route + Visuals | Right = Open Summary & Action */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10 lg:gap-12 items-start">
        {/* LEFT: Open Route & Visuals (zero card borders) */}
        <div className="space-y-10">
          {/* 3-Step Hand-Drawn Dotted Route */}
          <section aria-label="Ruta de Viaje Educativo" className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Step 1: Tu Meta */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <CampusDoodle />
                  <span className="text-xs font-semibold text-[#1E40AF]">
                    1. Tu Meta
                  </span>
                </div>
                <h1 className="font-editorial text-2xl font-bold leading-snug text-[#1F2937]">
                  <span className="brush-cobalt">{c.nombre}</span> en {instLabel}
                </h1>
                <p className="text-sm text-[#52606D]">
                  Duración: <strong className="text-[#1F2937]">{c.duracion_detalle}</strong>
                </p>
                {activeItem.region_summary && (
                  <p className="text-xs font-medium text-[#1E40AF]">
                    {activeItem.region_summary.total} opciones SUNEDU en{" "}
                    {activeItem.region_summary.departamento}
                  </p>
                )}
                <p className="text-base font-bold text-[#1F2937]">
                  <span className="brush-ochre">Costo: {costText}</span>
                </p>
              </div>

              {/* Step 2: Tu Respaldo */}
              <div className="space-y-2.5 md:border-l md:border-dashed md:border-[#CBD5E1] md:pl-6">
                <div className="flex items-center gap-2.5">
                  <WingedEnvelopeDoodle />
                  <span className="text-xs font-semibold text-[#E07A5F]">
                    2. Tu Respaldo
                  </span>
                </div>
                <h2 className="font-editorial text-xl font-bold leading-snug text-[#1F2937]">
                  {c.beca18_elegible ? "Beca 18 y Financiamiento" : "Becas Institucionales"}
                </h2>
                <p className="text-sm text-[#52606D] leading-relaxed">
                  {c.beca18_elegible
                    ? `Elegible a Beca 18 (PRONABEC). ${c.becas_otras}.`
                    : c.becas_otras}
                </p>
                <p className="text-xs font-semibold text-[#E07A5F]">
                  <span className="brush-terracotta">
                    {activeItem.etiqueta_economica}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 no-print">
                  {becas.slice(0, 3).map((b) => (
                    <a
                      key={b.id}
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#CBD5E1] px-2.5 py-0.5 text-[11px] font-medium text-[#1E40AF] hover:border-[#1E40AF]"
                    >
                      <span>{b.nombre}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Step 3: Próximo Paso */}
              <div className="space-y-2.5 md:border-l md:border-dashed md:border-[#CBD5E1] md:pl-6">
                <div className="flex items-center gap-2.5">
                  <CalendarDoodle />
                  <span className="text-xs font-semibold text-[#2A9D8F]">
                    3. Próximo Paso
                  </span>
                </div>
                <h2 className="font-editorial text-xl font-bold leading-snug text-[#1F2937]">
                  {viewMode === "estudiante"
                    ? "Explora cómo se vive"
                    : "Admisión y Requisitos"}
                </h2>
                <p className="text-sm text-[#52606D] leading-relaxed">
                  {c.requisitos.join(" · ")}
                </p>
                {viewMode === "estudiante" && (
                  <button
                    type="button"
                    onClick={() => onPlayMinigame(c)}
                    className="inline-flex items-center gap-2 organic-pill bg-[#E07A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#cf6b50] transition-colors no-print"
                  >
                    <Gamepad2 className="w-4 h-4" />
                    <span>Jugar: un día en esta carrera</span>
                  </button>
                )}
              </div>
            </div>

            {/* Pass Tags */}
            <div className="pt-1">
              <PassTags item={activeItem} ciudad={profile.ciudad} />
            </div>

            {/* Concise tailored note depending on Student vs Family switch */}
            <p className="text-sm sm:text-base leading-relaxed text-[#1F2937] max-w-3xl border-l-2 border-[#2A9D8F] pl-4">
              {viewMode === "estudiante"
                ? explanation.careerReasons[c.id] || explanation.empathyMessage
                : explanation.familyNotes[c.id] || explanation.empathyMessage}
            </p>
          </section>

          <hr className="border-t border-dashed border-[#CBD5E1]" />

          {/* Visual Exploration Row: Radar + Quadrant + FinOps + Timeline */}
          <section className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#52606D] text-center">
                  Encaje de 5 dimensiones
                </p>
                <RadarPentagonChart breakdown={activeItem.desglose} />
              </div>

              <ThreeBubblesQuadrant
                top3={evaluation.top3}
                activeIdx={activeIdx}
                onSelect={setActiveIdx}
              />
            </div>

            <FinOpsBalance
              career={c}
              budget={profile.presupuesto_mensual_soles}
            />

            <CareerTimeline career={c} />

            <hr className="border-t border-dashed border-[#CBD5E1]" />

            <ParallelDualComparison
              top3={evaluation.top3}
              activeIdx={activeIdx}
              onSelect={setActiveIdx}
            />
          </section>

          {/* Understated optional disclosures */}
          <div className="space-y-3 pt-2 border-t border-dashed border-[#CBD5E1]">
            <details className="group">
              <summary className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E40AF]">
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                <span>Ver instituciones en su región, salidas laborales e impacto IA</span>
              </summary>
              <div className="pt-3 space-y-2.5 text-xs text-[#52606D] max-w-2xl">
                {activeItem.region_summary && (
                  <div className="space-y-1">
                    <p className="font-semibold text-[#1F2937]">
                      Universidades licenciadas en {activeItem.region_summary.departamento} (SUNEDU 2026):
                    </p>
                    <ul className="flex flex-wrap gap-x-4 gap-y-1">
                      {activeItem.region_summary.top.map((u) => (
                        <li key={u.universidad}>
                          <strong className="text-[#1F2937]">{u.universidad}</strong>{" "}
                          <span>({u.gestion} · {u.denominacion})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <p>
                  <strong className="text-[#1F2937]">Trabajos posibles:</strong>{" "}
                  {c.salidas_laborales.join(" · ")}
                </p>
                <p>
                  <strong className="text-[#1F2937]">Impacto IA ({c.impacto_ia}):</strong>{" "}
                  {c.impacto_ia_detalle} ({c.impacto_ia_fuente})
                </p>
                <p>
                  <strong className="text-[#1F2937]">Fuentes:</strong>{" "}
                  {c.salario_fuente} · {c.instituciones_becas_fuente}
                </p>
                {activeItem.carreras_afines.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1 no-print">
                    {activeItem.carreras_afines.map((af) => (
                      <button
                        key={af.id}
                        type="button"
                        onClick={() => onSelectAffine(af.id)}
                        className="underline text-[#1E40AF] hover:text-[#1F2937]"
                      >
                        Probar minijuego de {af.nombre}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </details>
          </div>
        </div>

        {/* RIGHT: Open Summary & Action Panel (no card box, separated by subtle dashed line) */}
        <aside className="lg:border-l lg:border-dashed lg:border-[#CBD5E1] lg:pl-8 space-y-6">
          <div className="flex items-center gap-3">
            <VictoryDoodle />
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#1F2937]">
                ¡Buen Trabajo!
              </h2>
              <p className="text-xs text-[#52606D]">Ficha de Ruta Familiar</p>
            </div>
          </div>

          <dl className="space-y-3.5 text-sm">
            <div>
              <dt className="text-xs text-[#52606D]">Meta elegida</dt>
              <dd className="font-semibold text-[#1F2937] mt-0.5">
                <span className="brush-cobalt">{c.nombre} · {instLabel}</span>
              </dd>
            </div>

            <div>
              <dt className="text-xs text-[#52606D]">Respaldo</dt>
              <dd className="font-semibold text-[#1F2937] mt-0.5">
                <span className="brush-sage">
                  {c.beca18_elegible ? "Beca 18 (PRONABEC)" : c.becas_otras}
                </span>
              </dd>
            </div>

            <div>
              <dt className="text-xs text-[#52606D]">Tu costo mensual</dt>
              <dd className="font-semibold text-[#1F2937] mt-0.5">
                <span className="brush-ochre">{costText}</span>
              </dd>
            </div>

            <div>
              <dt className="text-xs text-[#52606D]">Sueldo inicial ref.</dt>
              <dd className="font-semibold text-[#2A9D8F] mt-0.5">
                S/ {c.salario_egresado_min_soles.toLocaleString("es-PE")} – S/{" "}
                {c.salario_egresado_max_soles.toLocaleString("es-PE")}/mes
              </dd>
            </div>
          </dl>

          <div className="space-y-3 pt-2 no-print">
            <a
              href={`https://wa.me/?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 organic-pill bg-[#2A9D8F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#238579] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enviar a Papá y Mamá por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full inline-flex items-center justify-center gap-2 organic-pill border border-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-[#1E40AF] hover:bg-[#1E40AF]/5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Mapa de Ruta</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

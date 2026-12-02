"use client";

import { useEffect, useRef, useState } from "react";
import {
  Gamepad2,
  X,
  RotateCcw,
  HeartPulse,
  Ear,
  ClipboardCheck,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { Career } from "@/lib/types";
import { getMinigameForCareer, type SceneTool } from "@/lib/minigames";
import { RumboAvatar } from "@/components/RumboMascot";
import {
  playClick,
  playDiscover,
  playError,
  playMascotChirp,
  playRotate,
  playSlide,
  playSuccess,
  playToggle,
} from "@/lib/soundEffects";

interface MinigameDialogProps {
  career: Career | null;
  onClose: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

function arcPath(cx: number, cy: number, r: number, startPct: number, endPct: number) {
  const startRad = ((-180 + startPct * 1.8) * Math.PI) / 180;
  const endRad = ((-180 + endPct * 1.8) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endPct - startPct > 50 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function MinigameDialog({
  career,
  onClose,
  soundEnabled = true,
  onToggleSound,
}: MinigameDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [rotations, setRotations] = useState<number[]>([90, 180, 90]);
  const [sliderVals, setSliderVals] = useState<number[]>([35, 40, 80]);
  const [mixerConfirmed, setMixerConfirmed] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [toolResult, setToolResult] = useState<SceneTool | null>(null);

  // New mechanics states
  const [orderedBlockIds, setOrderedBlockIds] = useState<string[]>([]);
  const [packetDecisions, setPacketDecisions] = useState<Record<string, "allow" | "block">>({});
  const [selectedBudgetIds, setSelectedBudgetIds] = useState<string[]>([]);
  const [selectedLedgerIds, setSelectedLedgerIds] = useState<string[]>([]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (career) {
      const sc = getMinigameForCareer(career);
      setOrderedBlockIds([]);
      setPacketDecisions({});
      setSelectedBudgetIds([]);
      setSelectedLedgerIds([]);
      setSelectedHotspot(null);
      setDiscoveredIds([]);
      setToolResult(null);
      setMixerConfirmed(false);

      if (sc.mode === "circuit") {
        setRotations(sc.pieces.map((p) => p.initialRotation));
      } else if (sc.mode === "mixer") {
        setSliderVals(sc.sliders.map((s) => s.initial));
      }

      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [career]);

  if (!career) {
    return <dialog ref={dialogRef} className="hidden" />;
  }

  const scenario = getMinigameForCareer(career);

  const resetCurrent = () => {
    playClick();
    setOrderedBlockIds([]);
    setPacketDecisions({});
    setSelectedBudgetIds([]);
    setSelectedLedgerIds([]);
    setSelectedHotspot(null);
    setDiscoveredIds([]);
    setToolResult(null);
    setMixerConfirmed(false);
    if (scenario.mode === "circuit") {
      setRotations(scenario.pieces.map((p) => p.initialRotation));
    } else if (scenario.mode === "mixer") {
      setSliderVals(scenario.sliders.map((s) => s.initial));
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="minigame-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[94vw] max-w-2xl rounded-xl border border-[#CBD5E1] bg-[#FAF7F2] p-0 text-[#1F2937] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-dashed border-[#CBD5E1] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <Gamepad2 className="w-5 h-5 text-[#E07A5F]" />
          <h1 id="minigame-title" className="font-editorial text-lg font-bold">
            {scenario.title}
          </h1>
        </div>
        <div className="flex items-center gap-1.5">
          {onToggleSound && (
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? "Silenciar sonidos" : "Activar sonidos"}
              title={soundEnabled ? "Silenciar sonidos" : "Activar sonidos"}
              className="rounded-lg p-1.5 text-[#52606D] hover:bg-slate-200/60 hover:text-[#1F2937]"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#2A9D8F]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar minijuego"
            className="rounded-lg p-1 text-[#52606D] hover:text-[#1F2937]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-[#CBD5E1]/80 bg-white/70 px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => playMascotChirp()}
            title="Rumbo te acompaña en este reto"
            className="shrink-0"
          >
            <RumboAvatar mood="curious" size={38} />
          </button>
          <div className="text-xs leading-relaxed text-[#52606D]">
            <span className="font-bold text-[#1F2937]">Rumbo: </span>
            {scenario.mission}
          </div>
        </div>

        {/* 1. CODE BLOCKS (Software & Web) */}
        {scenario.mode === "code-blocks" && (() => {
          const allPlaced = orderedBlockIds.length === scenario.blocks.length;
          const isOrderCorrect =
            allPlaced &&
            orderedBlockIds.every((id, idx) => {
              const blk = scenario.blocks.find((b) => b.id === id);
              return blk?.correctOrder === idx + 1;
            });

          return (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Available scrambled blocks */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#52606D]">
                    Bloques disponibles (toca en orden):
                  </p>
                  {scenario.blocks.map((blk) => {
                    const used = orderedBlockIds.includes(blk.id);
                    return (
                      <button
                        key={blk.id}
                        type="button"
                        disabled={used}
                        onClick={() => {
                          const next = [...orderedBlockIds, blk.id];
                          setOrderedBlockIds(next);
                          if (next.length === scenario.blocks.length) {
                            const correct = next.every((id, idx) => {
                              const found = scenario.blocks.find((b) => b.id === id);
                              return found?.correctOrder === idx + 1;
                            });
                            if (correct) playSuccess();
                            else playError();
                          } else {
                            playClick();
                          }
                        }}
                        className={`w-full text-left rounded-lg border px-3.5 py-2.5 text-xs font-mono font-semibold transition-all ${
                          used
                            ? "border-dashed border-slate-200 bg-slate-100 text-slate-400"
                            : "border-[#CBD5E1] bg-white text-[#1E40AF] hover:border-[#1E40AF] hover:-translate-y-0.5"
                        }`}
                      >
                        {blk.label}
                      </button>
                    );
                  })}
                </div>

                {/* Execution pipeline */}
                <div className="rounded-xl border border-dashed border-[#94A3B8] bg-[#1F2937] p-4 text-[#FAF7F2] space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Play className="w-3 h-3 text-[#2A9D8F]" />
                      app.ts
                    </span>
                    <span>{orderedBlockIds.length}/4 pasos</span>
                  </div>

                  {orderedBlockIds.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-6 text-center">
                      Selecciona los bloques en orden 1 → 4
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {orderedBlockIds.map((id, idx) => {
                        const blk = scenario.blocks.find((b) => b.id === id);
                        const match = blk?.correctOrder === idx + 1;
                        return (
                          <div
                            key={id}
                            className={`rounded-md px-2.5 py-1.5 text-xs font-mono ${
                              match
                                ? "bg-[#2A9D8F]/25 text-[#A7F3D0]"
                                : "bg-[#E07A5F]/25 text-[#FED7AA]"
                            }`}
                          >
                            {blk?.label}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {allPlaced && (
                <div
                  className={`rounded-lg border p-3.5 space-y-1 ${
                    isOrderCorrect
                      ? "border-[#2A9D8F] bg-[#2A9D8F]/10"
                      : "border-[#E9C46A] bg-[#E9C46A]/20"
                  }`}
                >
                  <p className="text-xs font-bold text-[#1F2937]">
                    {isOrderCorrect
                      ? `Rasgo observado: ${scenario.successTrait}`
                      : "El orden aún tiene un fallo lógico. Presiona Reiniciar e inténtalo de nuevo."}
                  </p>
                  {isOrderCorrect && (
                    <p className="text-sm text-[#1F2937]">{scenario.successMessage}</p>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* 2. CYBER SHIELD / FIREWALL (Sistemas, Ciberseguridad, Redes, Soporte) */}
        {scenario.mode === "cyber-shield" && (() => {
          const decidedCount = Object.keys(packetDecisions).length;
          const allDecided = decidedCount === scenario.packets.length;
          const correctCount = scenario.packets.filter((pk) => {
            const dec = packetDecisions[pk.id];
            return (pk.shouldBlock && dec === "block") || (!pk.shouldBlock && dec === "allow");
          }).length;
          const allCorrect = allDecided && correctCount === scenario.packets.length;

          return (
            <div className="space-y-4">
              <div className="divide-y divide-dashed divide-[#CBD5E1] rounded-xl border border-[#CBD5E1] bg-white/80 px-4">
                {scenario.packets.map((pk) => {
                  const dec = packetDecisions[pk.id];
                  return (
                    <div
                      key={pk.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#1F2937]">{pk.label}</p>
                        <p className="text-[11px] text-[#52606D]">{pk.detail}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const next = { ...packetDecisions, [pk.id]: "allow" as const };
                            setPacketDecisions(next);
                            if (Object.keys(next).length === scenario.packets.length) {
                              const ok = scenario.packets.every((p) =>
                                p.shouldBlock ? next[p.id] === "block" : next[p.id] === "allow"
                              );
                              if (ok) playSuccess();
                              else playError();
                            } else {
                              playToggle(true);
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                            dec === "allow"
                              ? "bg-[#2A9D8F] text-white border-[#2A9D8F]"
                              : "bg-white text-[#52606D] border-[#CBD5E1] hover:border-[#2A9D8F]"
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Permitir</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = { ...packetDecisions, [pk.id]: "block" as const };
                            setPacketDecisions(next);
                            if (Object.keys(next).length === scenario.packets.length) {
                              const ok = scenario.packets.every((p) =>
                                p.shouldBlock ? next[p.id] === "block" : next[p.id] === "allow"
                              );
                              if (ok) playSuccess();
                              else playError();
                            } else {
                              playToggle(false);
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                            dec === "block"
                              ? "bg-[#E07A5F] text-white border-[#E07A5F]"
                              : "bg-white text-[#52606D] border-[#CBD5E1] hover:border-[#E07A5F]"
                          }`}
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>Bloquear</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {allDecided && (
                <div
                  className={`rounded-lg border p-3.5 space-y-1 ${
                    allCorrect
                      ? "border-[#2A9D8F] bg-[#2A9D8F]/10"
                      : "border-[#E9C46A] bg-[#E9C46A]/20"
                  }`}
                >
                  <p className="text-xs font-bold text-[#1F2937]">
                    {allCorrect
                      ? `Rasgo observado: ${scenario.successTrait}`
                      : `Acertaste ${correctCount} de ${scenario.packets.length}. Revisa qué conexión parece sospechosa.`}
                  </p>
                  {allCorrect && (
                    <p className="text-sm text-[#1F2937]">{scenario.successMessage}</p>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* 3. BUDGET KANBAN (Administración, Negocios Int., Industrial, Logística) */}
        {scenario.mode === "budget-kanban" && (() => {
          const totalSpent = scenario.cards
            .filter((c) => selectedBudgetIds.includes(c.id))
            .reduce((acc, c) => acc + c.cost, 0);
          const totalImpact = scenario.cards
            .filter((c) => selectedBudgetIds.includes(c.id))
            .reduce((acc, c) => acc + c.impact, 0);
          const overBudget = totalSpent > scenario.maxBudget;
          const won = !overBudget && totalImpact >= scenario.targetImpact;

          return (
            <div className="space-y-4">
              {/* Live Cash & Impact Bar */}
              <div className="grid grid-cols-2 gap-4 rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 p-3.5">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Caja usada</span>
                    <span className={overBudget ? "text-[#E07A5F]" : "text-[#1F2937]"}>
                      S/ {totalSpent.toLocaleString("es-PE")} / S/ {scenario.maxBudget.toLocaleString("es-PE")}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full transition-all ${overBudget ? "bg-[#E07A5F]" : "bg-[#1E40AF]"}`}
                      style={{ width: `${Math.min(100, (totalSpent / scenario.maxBudget) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Impacto operativo</span>
                    <span className={won ? "text-[#2A9D8F]" : "text-[#1F2937]"}>
                      {totalImpact} / {scenario.targetImpact} pts
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-[#2A9D8F] transition-all"
                      style={{ width: `${Math.min(100, (totalImpact / 100) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 4 Investment Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {scenario.cards.map((card) => {
                  const active = selectedBudgetIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        const removing = selectedBudgetIds.includes(card.id);
                        const next = removing
                          ? selectedBudgetIds.filter((x) => x !== card.id)
                          : [...selectedBudgetIds, card.id];
                        setSelectedBudgetIds(next);
                        const nextSpent = scenario.cards
                          .filter((c) => next.includes(c.id))
                          .reduce((acc, c) => acc + c.cost, 0);
                        const nextImpact = scenario.cards
                          .filter((c) => next.includes(c.id))
                          .reduce((acc, c) => acc + c.impact, 0);
                        if (nextSpent > scenario.maxBudget) {
                          playError();
                        } else if (nextImpact >= scenario.targetImpact) {
                          playSuccess();
                        } else {
                          playToggle(!removing);
                        }
                      }}
                      className={`text-left rounded-lg border p-3 transition-all ${
                        active
                          ? "border-[#2A9D8F] bg-[#2A9D8F]/10"
                          : "border-[#CBD5E1] bg-white/80 hover:border-[#1E40AF]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#52606D] mb-1">
                        <span>{card.category}</span>
                        <span className="brush-ochre text-[#1F2937]">
                          S/ {card.cost.toLocaleString("es-PE")}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#1F2937]">{card.label}</p>
                      <p className="text-[11px] text-[#2A9D8F] font-semibold mt-1">
                        +{card.impact} pts de impacto
                      </p>
                    </button>
                  );
                })}
              </div>

              {won && (
                <div className="rounded-lg border border-[#2A9D8F] bg-[#2A9D8F]/10 p-3.5 space-y-1">
                  <p className="text-xs font-bold text-[#2A9D8F]">
                    Rasgo observado: {scenario.successTrait}
                  </p>
                  <p className="text-sm text-[#1F2937]">{scenario.successMessage}</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* 4. LEDGER / DATA ANOMALY MATCH (Contabilidad, Economía, Ciencia de Datos) */}
        {scenario.mode === "ledger-match" && (() => {
          const allAnomalies = scenario.rows.filter((r) => r.hasAnomaly).map((r) => r.id);
          const solved =
            selectedLedgerIds.length === allAnomalies.length &&
            allAnomalies.every((id) => selectedLedgerIds.includes(id));

          return (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#CBD5E1] bg-white/85 overflow-hidden text-xs">
                <div className="grid grid-cols-[1fr_95px_95px] bg-[#F4F6F9] px-4 py-2 font-bold text-[#52606D] border-b border-[#CBD5E1]">
                  <span>Concepto</span>
                  <span>Registro</span>
                  <span>Referencia</span>
                </div>
                <div className="divide-y divide-dashed divide-[#CBD5E1]">
                  {scenario.rows.map((row) => {
                    const picked = selectedLedgerIds.includes(row.id);
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => {
                          const removing = selectedLedgerIds.includes(row.id);
                          const next = removing
                            ? selectedLedgerIds.filter((x) => x !== row.id)
                            : [...selectedLedgerIds, row.id];
                          setSelectedLedgerIds(next);
                          const isSolved =
                            next.length === allAnomalies.length &&
                            allAnomalies.every((id) => next.includes(id));
                          if (isSolved) {
                            playSuccess();
                          } else if (!removing && !row.hasAnomaly) {
                            playError();
                          } else {
                            playToggle(!removing);
                          }
                        }}
                        className={`w-full grid grid-cols-[1fr_95px_95px] px-4 py-3 text-left transition-colors ${
                          picked
                            ? row.hasAnomaly
                              ? "bg-[#2A9D8F]/15 font-semibold"
                              : "bg-[#E9C46A]/25"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-[#1F2937] font-medium">{row.concept}</span>
                        <span className="text-[#52606D]">{row.recorded}</span>
                        <span className="text-[#1E40AF] font-semibold">{row.bank}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {solved && (
                <div className="rounded-lg border border-[#2A9D8F] bg-[#2A9D8F]/10 p-3.5 space-y-1">
                  <p className="text-xs font-bold text-[#2A9D8F]">
                    Rasgo observado: {scenario.successTrait}
                  </p>
                  <p className="text-sm text-[#1F2937]">{scenario.successMessage}</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* 5. CIRCUIT BOARD (Ingeniería Física & Industria) */}
        {scenario.mode === "circuit" && (() => {
          const allConnected = scenario.pieces.every((p, idx) =>
            p.validRotations.includes(rotations[idx] % 360)
          );
          const alignedCount = scenario.pieces.filter((p, idx) =>
            p.validRotations.includes(rotations[idx] % 360)
          ).length;

          return (
            <div className="space-y-4">
              <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white/75 p-4">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#52606D] mb-3">
                  <span>Tablero interactivo (toque cada módulo para rotarlo)</span>
                  <span className={allConnected ? "text-[#2A9D8F]" : "text-[#1E40AF]"}>
                    {alignedCount}/3 alineados
                  </span>
                </div>

                <div className="relative flex items-center justify-between gap-1 sm:gap-2">
                  <div
                    className={`pointer-events-none absolute left-8 right-8 top-1/2 -translate-y-4 h-1 rounded-full transition-colors duration-300 ${
                      allConnected ? "bg-[#2A9D8F]/40" : "bg-slate-200"
                    }`}
                  />

                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <div className="h-12 w-12 rounded-full border-2 border-[#1E40AF] bg-[#FAF7F2] flex items-center justify-center text-[11px] font-bold text-[#1E40AF]">
                      IN
                    </div>
                    <span className="text-[11px] font-semibold text-[#52606D]">
                      {scenario.sourceLabel}
                    </span>
                  </div>

                  {scenario.pieces.map((piece, idx) => {
                    const rot = rotations[idx] ?? 0;
                    const isAligned = piece.validRotations.includes(rot % 360);
                    return (
                      <button
                        key={piece.id}
                        type="button"
                        onClick={() => {
                          const next = rotations.map((r, i) =>
                            i === idx ? (r + 90) % 360 : r
                          );
                          setRotations(next);
                          const nowConnected = scenario.pieces.every((p, pIdx) =>
                            p.validRotations.includes(next[pIdx] % 360)
                          );
                          if (nowConnected) playSuccess();
                          else playRotate();
                        }}
                        className={`relative z-10 flex flex-col items-center gap-1 rounded-xl border-2 p-2 transition-all hover:-translate-y-0.5 active:scale-95 ${
                          isAligned
                            ? "border-[#2A9D8F] bg-[#2A9D8F]/10"
                            : "border-dashed border-[#94A3B8] bg-[#FAF7F2] hover:border-[#1E40AF]"
                        }`}
                      >
                        <svg
                          width="64"
                          height="64"
                          viewBox="0 0 68 68"
                          className="transition-transform duration-200"
                          style={{ transform: `rotate(${rot}deg)` }}
                        >
                          <circle cx="8" cy="34" r="3" fill="#CBD5E1" />
                          <circle cx="60" cy="34" r="3" fill="#CBD5E1" />
                          {piece.shape === "straight" ? (
                            <path
                              d="M8 34H60"
                              stroke={isAligned ? "#2A9D8F" : "#1E40AF"}
                              strokeWidth="6"
                              strokeLinecap="round"
                            />
                          ) : (
                            <path
                              d="M8 34H34V8"
                              fill="none"
                              stroke={isAligned ? "#2A9D8F" : "#1E40AF"}
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          )}
                          <circle
                            cx="34"
                            cy="34"
                            r="6"
                            fill="#FAF7F2"
                            stroke={isAligned ? "#2A9D8F" : "#1E40AF"}
                            strokeWidth="2.5"
                          />
                        </svg>
                        <span className="text-[11px] font-bold text-[#1F2937]">
                          {piece.label}
                        </span>
                      </button>
                    );
                  })}

                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <div
                      className={`h-12 w-12 rounded-full border-2 flex items-center justify-center text-[11px] font-bold transition-all ${
                        allConnected
                          ? "border-[#2A9D8F] bg-[#2A9D8F] text-white scale-105"
                          : "border-dashed border-[#94A3B8] bg-[#FAF7F2] text-[#52606D]"
                      }`}
                    >
                      {allConnected ? "ON" : "META"}
                    </div>
                    <span className="text-[11px] font-semibold text-[#52606D]">
                      {scenario.targetLabel}
                    </span>
                  </div>
                </div>
              </div>

              {allConnected && (
                <div className="rounded-lg border border-[#2A9D8F] bg-[#2A9D8F]/10 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#2A9D8F] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Rasgo observado: {scenario.successTrait}</span>
                  </p>
                  <p className="text-sm text-[#1F2937]">{scenario.successMessage}</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* 6. REAL-TIME VISUAL MIXER (Diseño, Marketing, Arquitectura, Gastronomía) */}
        {scenario.mode === "mixer" && (() => {
          const score = Math.round(
            scenario.sliders.reduce(
              (acc, s, i) => acc + (sliderVals[i] ?? s.initial) * s.weight,
              0
            )
          );
          const inZone = score >= scenario.targetMin && score <= scenario.targetMax;
          const needleAngle = -90 + (Math.min(100, Math.max(0, score)) / 100) * 180;
          const targetArc = arcPath(110, 105, 86, scenario.targetMin, scenario.targetMax);
          const sliderColors = ["#1E40AF", "#2A9D8F", "#E07A5F"];

          return (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-6 items-center rounded-xl border border-dashed border-[#CBD5E1] bg-white/75 p-4">
                <div className="flex flex-col items-center">
                  <svg viewBox="0 0 220 124" className="w-52">
                    <path
                      d="M 24 105 A 86 86 0 0 1 196 105"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <path
                      d={targetArc}
                      fill="none"
                      stroke="#2A9D8F"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeOpacity="0.85"
                    />
                    <g
                      style={{
                        transform: `rotate(${needleAngle}deg)`,
                        transformOrigin: "110px 105px",
                        transition: "transform 220ms ease-out",
                      }}
                    >
                      <line
                        x1="110"
                        y1="105"
                        x2="110"
                        y2="28"
                        stroke="#1F2937"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </g>
                    <circle cx="110" cy="105" r="6" fill="#E07A5F" />
                    <text
                      x="110"
                      y="86"
                      textAnchor="middle"
                      className="fill-[#1F2937] text-base font-bold"
                    >
                      {score}%
                    </text>
                  </svg>
                  <span
                    className={`text-[11px] font-semibold text-center ${
                      inZone ? "brush-sage text-[#1F2937]" : "text-[#52606D]"
                    }`}
                  >
                    {inZone
                      ? "¡En zona verde!"
                      : `Meta: ${scenario.targetMin}%–${scenario.targetMax}%`}
                  </span>
                </div>

                <div className="space-y-3.5">
                  {scenario.sliders.map((s, idx) => (
                    <div key={s.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#1F2937]">{s.label}</span>
                        <span style={{ color: sliderColors[idx] }}>
                          {sliderVals[idx]}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={sliderVals[idx]}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          playSlide(val / 100);
                          setMixerConfirmed(false);
                          setSliderVals((prev) =>
                            prev.map((v, i) => (i === idx ? val : v))
                          );
                        }}
                        className="w-full accent-[#2A9D8F]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {inZone && !mixerConfirmed && (
                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    setMixerConfirmed(true);
                  }}
                  className="w-full organic-pill bg-[#2A9D8F] py-2.5 text-xs font-semibold text-white hover:bg-[#238579]"
                >
                  Confirmar equilibrio
                </button>
              )}

              {mixerConfirmed && (
                <div className="rounded-lg border border-[#2A9D8F] bg-[#2A9D8F]/10 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#2A9D8F]">
                    Rasgo observado: {scenario.successTrait}
                  </p>
                  <p className="text-sm text-[#1F2937]">{scenario.successMessage}</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* 7. ILLUSTRATED SCENE (Salud, Sociales, Educación, Derecho, Turismo) */}
        {scenario.mode === "scene" && (() => {
          const activeSpot = scenario.hotspots.find((h) => h.id === selectedHotspot);
          const isClinic = scenario.setting === "clinic";

          return (
            <div className="space-y-4">
              <svg
                viewBox="0 0 360 165"
                className="w-full rounded-xl border border-dashed border-[#CBD5E1] bg-white/85"
                role="img"
                aria-label="Escena ilustrada interactiva"
              >
                <rect x="0" y="132" width="360" height="33" fill="#E9C46A" fillOpacity="0.12" />
                <line x1="16" y1="132" x2="344" y2="132" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />

                {isClinic ? (
                  <>
                    <rect x="128" y="96" width="84" height="36" rx="6" fill="#2A9D8F" fillOpacity="0.12" stroke="#94A3B8" strokeWidth="1.5" />
                    <rect x="234" y="108" width="64" height="24" rx="4" fill="#E9C46A" fillOpacity="0.2" stroke="#94A3B8" strokeWidth="1.4" />
                  </>
                ) : (
                  <>
                    <rect x="130" y="106" width="166" height="26" rx="4" fill="#E9C46A" fillOpacity="0.2" stroke="#94A3B8" strokeWidth="1.5" />
                    <rect x="148" y="24" width="76" height="50" rx="5" fill="#1E40AF" fillOpacity="0.06" stroke="#94A3B8" strokeWidth="1.4" />
                  </>
                )}

                {scenario.hotspots.map((h) => {
                  const visited = discoveredIds.includes(h.id);
                  const isSelected = selectedHotspot === h.id;
                  const stroke = visited
                    ? h.hasAlert
                      ? "#E07A5F"
                      : "#2A9D8F"
                    : "#1E40AF";

                  return (
                    <g
                      key={h.id}
                      onClick={() => {
                        playDiscover();
                        setSelectedHotspot(h.id);
                        setDiscoveredIds((prev) =>
                          prev.includes(h.id) ? prev : [...prev, h.id]
                        );
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={h.x}
                        cy={h.y}
                        r={isSelected ? 25 : 22}
                        fill={stroke}
                        fillOpacity={isSelected ? 0.16 : 0.08}
                        stroke={stroke}
                        strokeWidth={isSelected ? 2.2 : 1.5}
                        strokeDasharray={visited ? "1 0" : "3 3"}
                      />

                      {h.label === "Monitor" && (
                        <g transform={`translate(${h.x - 12}, ${h.y - 10})`}>
                          <rect x="0" y="0" width="24" height="17" rx="3" fill="#FAF7F2" stroke={stroke} strokeWidth="1.8" />
                          <path d="M3 9H8L10 4L13 13L16 8H21" stroke="#E07A5F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </g>
                      )}
                      {(h.label === "Paciente" || h.label === "Persona") && (
                        <g transform={`translate(${h.x - 10}, ${h.y - 13})`}>
                          <circle cx="10" cy="6" r="5" fill="#FAF7F2" stroke={stroke} strokeWidth="1.8" />
                          <path d="M2 23C2 17 6 14 10 14C14 14 18 17 18 23" fill="#FAF7F2" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
                        </g>
                      )}
                      {(h.label === "Receta" || h.label === "Carpeta") && (
                        <g transform={`translate(${h.x - 10}, ${h.y - 12})`}>
                          <rect x="2" y="0" width="16" height="22" rx="2" fill="#FAF7F2" stroke={stroke} strokeWidth="1.8" />
                          <path d="M6 7H14M6 12H14M6 17H11" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
                        </g>
                      )}
                      {h.label === "Mapa / Pizarra" && (
                        <g transform={`translate(${h.x - 12}, ${h.y - 10})`}>
                          <rect x="0" y="0" width="24" height="18" rx="2" fill="#FAF7F2" stroke={stroke} strokeWidth="1.8" />
                          <path d="M4 13L9 8L14 11L20 5" stroke="#2A9D8F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </g>
                      )}
                      {h.label === "Reloj" && (
                        <g transform={`translate(${h.x - 11}, ${h.y - 11})`}>
                          <circle cx="11" cy="11" r="10" fill="#FAF7F2" stroke={stroke} strokeWidth="1.8" />
                          <path d="M11 6V11L15 13" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
                        </g>
                      )}

                      <text
                        x={h.x}
                        y={h.y + 34}
                        textAnchor="middle"
                        className="fill-[#1F2937] text-[10px] font-bold"
                      >
                        {h.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {activeSpot ? (
                <div className="border-l-3 border-[#E07A5F] bg-white/70 px-3.5 py-2 rounded-r-lg text-xs text-[#1F2937]">
                  <strong>{activeSpot.label}:</strong> {activeSpot.clue}
                </div>
              ) : (
                <p className="text-xs text-[#52606D] italic">
                  Toque cualquiera de los 4 elementos dibujados para inspeccionar la escena.
                </p>
              )}

              {discoveredIds.length > 0 && !toolResult && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-semibold text-[#52606D]">
                    Elige la acción para resolverlo:
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {scenario.tools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => {
                          if (tool.isCorrect) playSuccess();
                          else playClick();
                          setToolResult(tool);
                        }}
                        className="flex flex-col items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white p-3 text-xs font-semibold hover:border-[#2A9D8F] hover:-translate-y-0.5 transition-all"
                      >
                        {tool.icon === "listen" && <Ear className="w-5 h-5 text-[#1E40AF]" />}
                        {tool.icon === "stabilize" && <HeartPulse className="w-5 h-5 text-[#E07A5F]" />}
                        {tool.icon === "plan" && <ClipboardCheck className="w-5 h-5 text-[#2A9D8F]" />}
                        <span className="text-center">{tool.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {toolResult && (
                <div
                  className={`rounded-lg border p-3.5 space-y-1 ${
                    toolResult.isCorrect
                      ? "border-[#2A9D8F] bg-[#2A9D8F]/10"
                      : "border-[#E9C46A] bg-[#E9C46A]/20"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F2937]">
                    <CheckCircle2 className="w-4 h-4 text-[#2A9D8F]" />
                    <span>{scenario.successTrait}</span>
                  </div>
                  <p className="text-sm text-[#1F2937]">{toolResult.feedback}</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* Shared footer */}
        <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#CBD5E1]">
          <button
            type="button"
            onClick={resetCurrent}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52606D] hover:text-[#1F2937]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="organic-pill bg-[#1E40AF] px-5 py-2 text-xs font-semibold text-white"
          >
            Volver a mi ruta
          </button>
        </div>
      </div>
    </dialog>
  );
}

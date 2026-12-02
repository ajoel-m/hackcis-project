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
} from "lucide-react";
import type { Career } from "@/lib/types";
import { getMinigameForCareer, type SceneTool } from "@/lib/minigames";

interface MinigameDialogProps {
  career: Career | null;
  onClose: () => void;
}

export function MinigameDialog({ career, onClose }: MinigameDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Circuit state
  const [rotations, setRotations] = useState<number[]>([90, 180, 90]);

  // Mixer state
  const [sliderVals, setSliderVals] = useState<number[]>([35, 40, 80]);
  const [mixerConfirmed, setMixerConfirmed] = useState(false);

  // Illustrated scene state
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [toolResult, setToolResult] = useState<SceneTool | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (career) {
      const sc = getMinigameForCareer(career);
      if (sc.mode === "circuit") {
        setRotations(sc.pieces.map((p) => p.initialRotation));
      } else if (sc.mode === "mixer") {
        setSliderVals(sc.sliders.map((s) => s.initial));
        setMixerConfirmed(false);
      } else {
        setSelectedHotspot(null);
        setDiscoveredIds([]);
        setToolResult(null);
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
    if (scenario.mode === "circuit") {
      setRotations(scenario.pieces.map((p) => p.initialRotation));
    } else if (scenario.mode === "mixer") {
      setSliderVals(scenario.sliders.map((s) => s.initial));
      setMixerConfirmed(false);
    } else {
      setSelectedHotspot(null);
      setDiscoveredIds([]);
      setToolResult(null);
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
      className="m-auto w-[92vw] max-w-2xl rounded-xl border border-[#CBD5E1] bg-[#FAF7F2] p-0 text-[#1F2937] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-dashed border-[#CBD5E1] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <Gamepad2 className="w-5 h-5 text-[#E07A5F]" />
          <h1 id="minigame-title" className="font-editorial text-lg font-bold">
            {scenario.title}
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar minijuego"
          className="rounded-lg p-1 text-[#52606D] hover:text-[#1F2937]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-5">
        <p className="text-sm text-[#52606D] leading-relaxed">
          {scenario.mission}
        </p>

        {/* GAME 1: ROTATABLE SVG CIRCUIT */}
        {scenario.mode === "circuit" && (() => {
          const allConnected = scenario.pieces.every((p, idx) =>
            p.validRotations.includes(rotations[idx] % 360)
          );
          const strokeColor = allConnected ? "#2A9D8F" : "#1E40AF";

          return (
            <div className="space-y-5">
              <div className="flex items-center justify-center gap-2 sm:gap-4 py-4 border-y border-dashed border-[#CBD5E1]">
                {/* Source node */}
                <div className="text-center space-y-1">
                  <div className="h-12 w-12 rounded-full border-2 border-[#1E40AF] bg-[#1E40AF]/10 flex items-center justify-center text-[11px] font-bold text-[#1E40AF]">
                    IN
                  </div>
                  <span className="text-[11px] font-semibold text-[#52606D]">
                    {scenario.sourceLabel}
                  </span>
                </div>

                {/* 3 Rotatable SVG tiles */}
                {scenario.pieces.map((piece, idx) => {
                  const rot = rotations[idx] ?? 0;
                  const isAligned = piece.validRotations.includes(rot % 360);
                  return (
                    <button
                      key={piece.id}
                      type="button"
                      onClick={() =>
                        setRotations((prev) =>
                          prev.map((r, i) => (i === idx ? (r + 90) % 360 : r))
                        )
                      }
                      className={`group flex flex-col items-center gap-1 rounded-lg border p-2 transition-colors ${
                        isAligned
                          ? "border-[#2A9D8F] bg-[#2A9D8F]/10"
                          : "border-dashed border-[#94A3B8] bg-white/70 hover:border-[#1E40AF]"
                      }`}
                      title="Toca para girar 90°"
                    >
                      <svg
                        width="64"
                        height="64"
                        viewBox="0 0 64 64"
                        className="transition-transform duration-200"
                        style={{ transform: `rotate(${rot}deg)` }}
                      >
                        {piece.shape === "straight" ? (
                          <path
                            d="M4 32H60"
                            stroke={isAligned ? "#2A9D8F" : strokeColor}
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                        ) : (
                          <path
                            d="M4 32H32V4"
                            fill="none"
                            stroke={isAligned ? "#2A9D8F" : strokeColor}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>
                      <span className="text-[11px] font-semibold text-[#1F2937]">
                        {piece.label} (girar)
                      </span>
                    </button>
                  );
                })}

                {/* Target node */}
                <div className="text-center space-y-1">
                  <div
                    className={`h-12 w-12 rounded-full border-2 flex items-center justify-center text-[11px] font-bold transition-colors ${
                      allConnected
                        ? "border-[#2A9D8F] bg-[#2A9D8F] text-white"
                        : "border-dashed border-[#94A3B8] text-[#52606D]"
                    }`}
                  >
                    {allConnected ? "OK" : "META"}
                  </div>
                  <span className="text-[11px] font-semibold text-[#52606D]">
                    {scenario.targetLabel}
                  </span>
                </div>
              </div>

              {allConnected && (
                <div className="rounded-lg border border-[#2A9D8F] bg-[#2A9D8F]/10 p-4 space-y-2">
                  <p className="text-xs font-bold text-[#2A9D8F]">
                    Rasgo observado: {scenario.successTrait}
                  </p>
                  <p className="text-sm text-[#1F2937]">{scenario.successMessage}</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* GAME 2: REAL-TIME VISUAL MIXER */}
        {scenario.mode === "mixer" && (() => {
          const score = Math.round(
            scenario.sliders.reduce(
              (acc, s, i) => acc + (sliderVals[i] ?? s.initial) * s.weight,
              0
            )
          );
          const inZone = score >= scenario.targetMin && score <= scenario.targetMax;
          const needleAngle = -90 + (Math.min(100, Math.max(0, score)) / 100) * 180;

          return (
            <div className="space-y-5">
              {/* Live SVG Gauge Arc */}
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 220 120" className="w-56">
                  <path
                    d="M20 105 A90 90 0 0 1 200 105"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  {/* Green target arc */}
                  <path
                    d="M148 25 A90 90 0 0 1 196 76"
                    fill="none"
                    stroke="#2A9D8F"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  {/* Needle */}
                  <g transform={`rotate(${needleAngle} 110 105)`}>
                    <line
                      x1="110"
                      y1="105"
                      x2="110"
                      y2="30"
                      stroke="#1F2937"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </g>
                  <circle cx="110" cy="105" r="6" fill="#E07A5F" />
                  <text
                    x="110"
                    y="88"
                    textAnchor="middle"
                    className="fill-[#1F2937] text-sm font-bold"
                  >
                    {score}%
                  </text>
                </svg>
                <span
                  className={`text-xs font-semibold ${
                    inZone ? "brush-sage text-[#1F2937]" : "text-[#52606D]"
                  }`}
                >
                  {inZone
                    ? "¡En zona verde de equilibrio!"
                    : `Objetivo: llevar la aguja entre ${scenario.targetMin}% y ${scenario.targetMax}%`}
                </span>
              </div>

              {/* 3 Sliders */}
              <div className="space-y-3">
                {scenario.sliders.map((s, idx) => (
                  <div key={s.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{s.label}</span>
                      <span>{sliderVals[idx]}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sliderVals[idx]}
                      onChange={(e) =>
                        setSliderVals((prev) =>
                          prev.map((v, i) => (i === idx ? Number(e.target.value) : v))
                        )
                      }
                      className="w-full accent-[#2A9D8F]"
                    />
                  </div>
                ))}
              </div>

              {inZone && !mixerConfirmed && (
                <button
                  type="button"
                  onClick={() => setMixerConfirmed(true)}
                  className="w-full organic-pill bg-[#2A9D8F] py-2.5 text-xs font-semibold text-white"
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

        {/* GAME 3: ILLUSTRATED SCENE "TAP & SOLVE" */}
        {scenario.mode === "scene" && (() => {
          const activeSpot = scenario.hotspots.find((h) => h.id === selectedHotspot);
          return (
            <div className="space-y-4">
              {/* Hand-drawn SVG Scene with clickable objects */}
              <svg
                viewBox="0 0 360 150"
                className="w-full rounded-lg border border-dashed border-[#CBD5E1] bg-white/70"
                role="img"
                aria-label="Escena ilustrada interactiva"
              >
                {/* Room horizon line */}
                <line x1="16" y1="126" x2="344" y2="126" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />
                {/* Desk / table */}
                <rect x="135" y="102" width="150" height="24" rx="4" fill="#E9C46A" fillOpacity="0.22" stroke="#94A3B8" strokeWidth="1.2" />

                {scenario.hotspots.map((h) => {
                  const visited = discoveredIds.includes(h.id);
                  const fill = visited
                    ? h.hasAlert
                      ? "#E07A5F"
                      : "#2A9D8F"
                    : "#1E40AF";
                  return (
                    <g
                      key={h.id}
                      onClick={() => {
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
                        r="18"
                        fill={fill}
                        fillOpacity="0.18"
                        stroke={fill}
                        strokeWidth="2"
                        strokeDasharray={visited ? "1 0" : "3 3"}
                      />
                      <text
                        x={h.x}
                        y={h.y + 30}
                        textAnchor="middle"
                        className="fill-[#1F2937] text-[10px] font-semibold"
                      >
                        {h.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {activeSpot && (
                <div className="border-l-2 border-[#E07A5F] pl-3 text-xs text-[#1F2937]">
                  <strong>{activeSpot.label}:</strong> {activeSpot.clue}
                </div>
              )}

              {/* Icon-based tool selector */}
              {discoveredIds.length > 0 && !toolResult && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#52606D]">
                    Elige la acción visual para resolverlo:
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {scenario.tools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setToolResult(tool)}
                        className="flex flex-col items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs font-semibold hover:border-[#2A9D8F]"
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

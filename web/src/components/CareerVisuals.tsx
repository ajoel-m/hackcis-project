"use client";

import type { Career, ScoreBreakdown, ScoredCareer } from "@/lib/types";

export function RadarPentagonChart({ breakdown }: { breakdown: ScoreBreakdown }) {
  const axes = [
    { label: "Vocación", value: breakdown.afinidad },
    { label: "Notas", value: breakdown.academica },
    { label: "FinOps", value: breakdown.economica },
    { label: "Ciudad", value: breakdown.geografica },
    { label: "Futuro IA", value: breakdown.prospectiva },
  ];

  const cx = 130;
  const cy = 115;
  const r = 74;

  const pointAt = (index: number, pct: number) => {
    const angle = (-90 + index * 72) * (Math.PI / 180);
    const dist = (pct / 100) * r;
    return [cx + dist * Math.cos(angle), cy + dist * Math.sin(angle)];
  };

  const polygonPoints = (pct: number) =>
    axes.map((_, i) => pointAt(i, pct).map((n) => n.toFixed(1)).join(",")).join(" ");

  const dataPoints = axes
    .map((a, i) => pointAt(i, Math.max(12, a.value)).map((n) => n.toFixed(1)).join(","))
    .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 260 225"
        className="w-full max-w-[260px]"
        role="img"
        aria-label="Gráfico radar de compatibilidad en 5 dimensiones"
      >
        {[25, 50, 75, 100].map((ring) => (
          <polygon
            key={ring}
            points={polygonPoints(ring)}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        ))}
        {axes.map((_, i) => {
          const [x, y] = pointAt(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#CBD5E1"
              strokeWidth="1"
            />
          );
        })}
        <polygon
          points={dataPoints}
          fill="#2A9D8F"
          fillOpacity="0.24"
          stroke="#2A9D8F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {axes.map((a, i) => {
          const [dx, dy] = pointAt(i, Math.max(12, a.value));
          const [lx, ly] = pointAt(i, 122);
          return (
            <g key={a.label}>
              <circle cx={dx} cy={dy} r="3.5" fill="#1E40AF" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#1F2937] text-[10px] font-semibold"
              >
                {a.label} ({Math.round(a.value)})
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function CareerTimeline({ career }: { career: Career }) {
  const isTech = career.tipo === "Programa técnico";
  const nodes = isTech
    ? [
        { stage: "Año 1", title: "Base técnica", detail: career.cursos_representativos[0] || "Fundamentos" },
        { stage: "Año 2", title: "Prácticas reales", detail: career.cursos_representativos[1] || "Taller aplicado" },
        { stage: `Año ${career.duracion_anios}`, title: "Título técnico", detail: "Listo para trabajar" },
        { stage: "Continuidad", title: "Escala", detail: "Convalidación / Certs." },
      ]
    : [
        { stage: "Año 1–2", title: "Base general", detail: career.cursos_representativos[0] || "Fundamentos" },
        { stage: "Año 3–4", title: "Especialidad", detail: career.cursos_representativos[1] || "Prácticas" },
        { stage: `Año ${career.duracion_anios}`, title: "Egreso", detail: career.duracion_detalle },
        { stage: "Primer empleo", title: "Inserción", detail: career.tiempo_primer_empleo_ref.split(";")[0] },
      ];

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-[#52606D]">
        Línea de tiempo año por año
      </p>
      <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        {nodes.map((n, idx) => (
          <div key={n.stage} className="relative flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span
                className={`h-3 w-3 rounded-full shrink-0 ${
                  idx === 0
                    ? "bg-[#1E40AF]"
                    : idx === 1
                    ? "bg-[#2A9D8F]"
                    : idx === 2
                    ? "bg-[#E9C46A]"
                    : "bg-[#E07A5F]"
                }`}
              />
              <span className="text-[11px] font-bold text-[#1F2937]">
                {n.stage}
              </span>
              {idx < nodes.length - 1 && (
                <span className="hidden sm:block flex-1 border-t border-dashed border-[#94A3B8]" />
              )}
            </div>
            <p className="text-xs font-semibold text-[#1F2937] pl-5">{n.title}</p>
            <p className="text-[11px] text-[#52606D] pl-5 leading-snug">
              {n.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FinOpsBalance({
  career,
  budget,
}: {
  career: Career;
  budget: number;
}) {
  const maxRef = Math.max(
    career.salario_egresado_max_soles,
    career.pension_max_soles,
    budget,
    3000
  );
  const costBarPct = Math.max(
    6,
    ((career.tiene_opcion_publica ? 0 : career.pension_min_soles) / maxRef) * 100
  );
  const costMaxPct = Math.max(8, (career.pension_max_soles / maxRef) * 100);
  const salaryMinPct = (career.salario_egresado_min_soles / maxRef) * 100;
  const salaryMaxPct = (career.salario_egresado_max_soles / maxRef) * 100;

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-semibold text-[#52606D]">
          Balanza FinOps: lo que invierte vs. lo que puede ganar
        </span>
        <span className="text-[11px] text-[#52606D]">
          Su tope: <strong className="text-[#1F2937]">S/ {budget}/mes</strong>
        </span>
      </div>

      <div className="space-y-2 text-xs">
        <div className="grid grid-cols-[115px_1fr_95px] items-center gap-2">
          <span className="text-[#52606D]">Pensión mensual</span>
          <div className="h-3 bg-[#E2E8F0]/60 rounded-full relative overflow-hidden">
            <div
              className="h-full bg-[#E9C46A] rounded-full"
              style={{ width: `${costMaxPct}%` }}
            />
            {career.tiene_opcion_publica && (
              <span
                className="absolute left-0 top-0 bottom-0 bg-[#2A9D8F] rounded-full"
                style={{ width: `${costBarPct}%` }}
              />
            )}
          </div>
          <span className="text-right font-semibold text-[#1F2937]">
            {career.tiene_opcion_publica
              ? `S/ 0–${career.pension_max_soles}`
              : `S/ ${career.pension_min_soles}–${career.pension_max_soles}`}
          </span>
        </div>

        <div className="grid grid-cols-[115px_1fr_95px] items-center gap-2">
          <span className="text-[#52606D]">Sueldo inicial ref.</span>
          <div className="h-3 bg-[#E2E8F0]/60 rounded-full relative overflow-hidden">
            <div
              className="absolute top-0 bottom-0 bg-[#2A9D8F] rounded-full"
              style={{
                left: `${salaryMinPct}%`,
                width: `${Math.max(8, salaryMaxPct - salaryMinPct)}%`,
              }}
            />
          </div>
          <span className="text-right font-semibold text-[#2A9D8F]">
            S/ {career.salario_egresado_min_soles.toLocaleString("es-PE")}–
            {career.salario_egresado_max_soles.toLocaleString("es-PE")}
          </span>
        </div>

        {typeof career.puestos_proyectados_2026 === "number" && (
          <div className="grid grid-cols-[115px_1fr_95px] items-center gap-2 pt-0.5">
            <span className="text-[#52606D]">Puestos EDO 2026</span>
            <div className="h-2.5 bg-[#E2E8F0]/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1E40AF] rounded-full"
                style={{
                  width: `${Math.min(100, Math.max(12, (career.puestos_proyectados_2026 / 7500) * 100))}%`,
                }}
              />
            </div>
            <span className="text-right font-semibold text-[#1E40AF]">
              {career.puestos_proyectados_2026.toLocaleString("es-PE")} (grupo)
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ThreeBubblesQuadrant({
  top3,
  activeIdx,
  onSelect,
}: {
  top3: ScoredCareer[];
  activeIdx: number;
  onSelect: (idx: number) => void;
}) {
  const colors = ["#1E40AF", "#2A9D8F", "#E07A5F"];
  const maxSal = Math.max(...top3.map((x) => x.carrera.salario_egresado_max_soles), 6000);

  // Group by duration to spread overlapping bubbles horizontally
  const durationGroups = new Map<number, number[]>();
  top3.forEach((item, idx) => {
    const d = item.carrera.duracion_anios;
    durationGroups.set(d, [...(durationGroups.get(d) ?? []), idx]);
  });

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#52606D]">
          Cuadrante comparativo de sus 3 caminos
        </span>
        <span className="text-[11px] text-[#52606D]">
          Toque una burbuja
        </span>
      </div>

      <svg
        viewBox="0 0 360 175"
        className="w-full max-w-[400px]"
        role="img"
        aria-label="Cuadrante comparativo de los 3 caminos por duración y sueldo"
      >
        <line x1="54" y1="145" x2="340" y2="145" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 3" />
        <line x1="54" y1="18" x2="54" y2="145" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 3" />

        <text x="197" y="166" textAnchor="middle" className="fill-[#52606D] text-[10px]">
          Duración (3 años ← → 7 años)
        </text>
        <text
          x="16"
          y="82"
          textAnchor="middle"
          transform="rotate(-90 16 82)"
          className="fill-[#52606D] text-[10px]"
        >
          Sueldo inicial (S/)
        </text>

        {top3.map((item, idx) => {
          const c = item.carrera;
          const group = durationGroups.get(c.duracion_anios) ?? [idx];
          const posInGroup = group.indexOf(idx);
          const offset =
            group.length === 1
              ? 0
              : (posInGroup - (group.length - 1) / 2) * 34;

          const baseX = 96 + ((c.duracion_anios - 3) / 4) * 205;
          const x = Math.max(80, Math.min(315, baseX + offset));
          const avgSal = (c.salario_egresado_min_soles + c.salario_egresado_max_soles) / 2;
          const y = 128 - (avgSal / maxSal) * 92;
          const isSelected = idx === activeIdx;

          return (
            <g
              key={item.id}
              onClick={() => onSelect(idx)}
              className="cursor-pointer"
            >
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 17 : 13}
                fill={colors[idx]}
                fillOpacity={isSelected ? 0.92 : 0.72}
                stroke={isSelected ? "#1F2937" : "none"}
                strokeWidth="2"
              />
              <text
                x={x}
                y={y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-white text-[10px] font-bold pointer-events-none"
              >
                {idx + 1}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Clean collision-free legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
        {top3.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(idx)}
            className={`inline-flex items-center gap-1.5 text-left ${
              idx === activeIdx ? "font-bold text-[#1F2937]" : "text-[#52606D] hover:text-[#1F2937]"
            }`}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: colors[idx] }}
            />
            <span>
              {idx + 1}. {item.nombre}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PassTags({
  item,
  ciudad,
}: {
  item: ScoredCareer;
  ciudad: string;
}) {
  const c = item.carrera;
  const hasLocal = item.instituciones_locales.length > 0;

  return (
    <div className="flex flex-wrap gap-2 text-xs font-medium">
      <span
        className={
          hasLocal ? "brush-sage text-[#1F2937]" : "brush-ochre text-[#1F2937]"
        }
      >
        {hasLocal ? `✓ En ${ciudad}` : `Virtual / otra ciudad`}
      </span>

      <span
        className={
          c.tiene_opcion_publica
            ? "brush-cobalt text-[#1F2937]"
            : "brush-ochre text-[#1F2937]"
        }
      >
        {c.tiene_opcion_publica ? "Pública S/ 0 disponible" : `Privada S/ ${c.pension_min_soles}+`}
      </span>

      {c.beca18_elegible && (
        <span className="brush-terracotta text-[#1F2937]">
          Beca 18 ✓
        </span>
      )}

      <span className="brush-sage text-[#1F2937]">
        IA: {c.impacto_ia}
      </span>
    </div>
  );
}

function DualBalanceSvg({
  effortScore,
  returnScore,
}: {
  effortScore: number;
  returnScore: number;
}) {
  // Tilt angle: positive tilts right (return heavier), negative tilts left (effort heavier)
  const diff = Math.max(-18, Math.min(18, (returnScore - effortScore) * 0.35));
  const label =
    returnScore - effortScore >= 8
      ? "Alto retorno"
      : effortScore - returnScore >= 8
      ? "Mayor inversión"
      : "Equilibrada";

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 110 64"
        className="w-24 h-14"
        aria-label={`Balanza esfuerzo vs retorno: ${label}`}
      >
        {/* Base & pillar */}
        <path d="M55 56V18M42 56H68" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
        {/* Tilting beam */}
        <g transform={`rotate(${diff.toFixed(1)} 55 20)`}>
          <line x1="18" y1="20" x2="92" y2="20" stroke="#1E40AF" strokeWidth="2.2" strokeLinecap="round" />
          {/* Left pan: Effort */}
          <path d="M18 20L12 36H24L18 20Z" fill="#E9C46A" fillOpacity="0.45" stroke="#D97706" strokeWidth="1.2" />
          {/* Right pan: Return */}
          <path d="M92 20L86 36H98L92 20Z" fill="#2A9D8F" fillOpacity="0.45" stroke="#2A9D8F" strokeWidth="1.2" />
        </g>
        <circle cx="55" cy="20" r="2.8" fill="#E07A5F" />
      </svg>
      <span className="text-[10px] font-semibold text-[#52606D] -mt-1">{label}</span>
    </div>
  );
}

export function ParallelDualComparison({
  top3,
  activeIdx,
  onSelect,
}: {
  top3: ScoredCareer[];
  activeIdx: number;
  onSelect: (idx: number) => void;
}) {
  const maxSalary = Math.max(
    ...top3.map((x) => x.carrera.salario_egresado_max_soles),
    6000
  );
  const maxPension = Math.max(
    ...top3.map((x) => x.carrera.pension_max_soles),
    2500
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-editorial text-xl font-bold text-[#1F2937]">
            Comparativa visual: carriles y balanza esfuerzo vs. retorno
          </h2>
          <p className="text-xs text-[#52606D]">
            Compare duración, pensión, sueldo inicial y equilibrio de inversión de un vistazo
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[#52606D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E9C46A]" />
            Esfuerzo (años + costo)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2A9D8F]" />
            Retorno (sueldo + demanda)
          </span>
        </div>
      </div>

      <div className="divide-y divide-dashed divide-[#CBD5E1]">
        {top3.map((item, idx) => {
          const c = item.carrera;
          const isSelected = idx === activeIdx;
          const salPct = (c.salario_egresado_max_soles / maxSalary) * 100;
          const costVal = c.tiene_opcion_publica ? 0 : c.pension_min_soles;
          const costPct = Math.max(6, (c.pension_max_soles / maxPension) * 100);

          const effortScore = (c.duracion_anios / 7) * 55 + (costVal / 2500) * 45;
          const demandBonus = c.demanda_laboral === "Alta" ? 30 : 18;
          const returnScore = (c.salario_egresado_max_soles / maxSalary) * 70 + demandBonus;

          return (
            <div
              key={item.id}
              onClick={() => onSelect(idx)}
              className={`grid grid-cols-1 md:grid-cols-[210px_1fr_115px] gap-4 items-center py-4 px-2 cursor-pointer transition-colors ${
                isSelected ? "bg-[#2A9D8F]/6" : "hover:bg-white/50"
              }`}
            >
              {/* Career name + city/scholarship seal */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                      idx === 0
                        ? "bg-[#1E40AF]"
                        : idx === 1
                        ? "bg-[#2A9D8F]"
                        : "bg-[#E07A5F]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <p className="font-editorial text-sm font-bold text-[#1F2937]">
                    {c.nombre}
                  </p>
                </div>
                <p className="text-[11px] text-[#52606D] pl-7">
                  {c.tipo === "Programa técnico" ? "Técnica" : "Universitaria"} ·{" "}
                  {item.instituciones_locales.length > 0
                    ? item.instituciones_locales
                        .slice(0, 2)
                        .map((i) => i.nombre || i.sigla)
                        .join(", ")
                    : "Virtual / otra ciudad"}
                </p>
              </div>

              {/* Parallel Proportional Lanes */}
              <div className="space-y-2 text-[11px]">
                {/* Duration blocks */}
                <div className="grid grid-cols-[80px_1fr_75px] items-center gap-2">
                  <span className="text-[#52606D]">Duración</span>
                  <div className="flex gap-1">
                    {Array.from({ length: 7 }).map((_, yr) => (
                      <span
                        key={yr}
                        className={`h-2.5 flex-1 rounded-xs ${
                          yr < c.duracion_anios ? "bg-[#1E40AF]" : "bg-[#E2E8F0]/60"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-right font-semibold text-[#1F2937]">
                    {c.duracion_anios} años
                  </span>
                </div>

                {/* Cost bar */}
                <div className="grid grid-cols-[80px_1fr_75px] items-center gap-2">
                  <span className="text-[#52606D]">Pensión</span>
                  <div className="h-2.5 rounded-full bg-[#E2E8F0]/60 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        c.tiene_opcion_publica ? "bg-[#2A9D8F]" : "bg-[#E9C46A]"
                      }`}
                      style={{ width: `${costPct}%` }}
                    />
                  </div>
                  <span className="text-right font-semibold text-[#1F2937]">
                    {c.tiene_opcion_publica ? "S/ 0+" : `S/ ${c.pension_min_soles}+`}
                  </span>
                </div>

                {/* Salary bar */}
                <div className="grid grid-cols-[80px_1fr_75px] items-center gap-2">
                  <span className="text-[#52606D]">Sueldo ref.</span>
                  <div className="h-2.5 rounded-full bg-[#E2E8F0]/60 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2A9D8F]"
                      style={{ width: `${salPct}%` }}
                    />
                  </div>
                  <span className="text-right font-semibold text-[#2A9D8F]">
                    S/ {c.salario_egresado_max_soles.toLocaleString("es-PE")}
                  </span>
                </div>
              </div>

              {/* Dual Balance SVG */}
              <div className="flex justify-center">
                <DualBalanceSvg
                  effortScore={effortScore}
                  returnScore={returnScore}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

"use client";

export function BrandIsotype() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M6 27C10 17 15 11 29 8"
        stroke="#2A9D8F"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray="1 0"
      />
      <path
        d="M8 15C14 14 21 19 28 26"
        stroke="#E9C46A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      <circle cx="29" cy="8" r="3.5" fill="#E07A5F" />
    </svg>
  );
}

export function CampusDoodle() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M5 15L18 7L31 15"
        stroke="#1E40AF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 16V28M15 16V28M21 16V28M28 16V28"
        stroke="#1E40AF"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M4 29H32"
        stroke="#2A9D8F"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WingedEnvelopeDoodle() {
  return (
    <svg width="36" height="32" viewBox="0 0 40 32" fill="none" aria-hidden="true">
      <path
        d="M9 11H29V24H9V11Z"
        fill="#E07A5F"
        fillOpacity="0.18"
        stroke="#E07A5F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 11L19 19L29 11"
        stroke="#E07A5F"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 15C4 13 2 10 3 7C6 8 8 10 9 12"
        stroke="#E9C46A"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M30 15C34 13 36 10 35 7C32 8 30 10 29 12"
        stroke="#E9C46A"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CalendarDoodle() {
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect
        x="6"
        y="9"
        width="24"
        height="21"
        rx="4"
        fill="#2A9D8F"
        fillOpacity="0.14"
        stroke="#2A9D8F"
        strokeWidth="2"
      />
      <path d="M12 5V11M24 5V11M6 16H30" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="14" cy="22" r="2" fill="#E07A5F" />
      <circle cx="22" cy="22" r="2" fill="#E9C46A" />
    </svg>
  );
}

export function VictoryDoodle() {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="#E9C46A" fillOpacity="0.28" />
      <path
        d="M15 22L18 10M21 21L24 10M14 22C13 26 15 31 20 31C25 31 27 26 26 22C25 20 22 20 20 21C18 20 15 20 14 22Z"
        stroke="#1F2937"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const FLOATING_THOUGHTS = [
  { text: "¿Qué estudio?", pos: "left-[3%] top-[14%]", anim: "animate-chaos-a", color: "border-[#E07A5F]/45 text-[#9A3412]/70" },
  { text: "¿Y la pensión?", pos: "right-[5%] top-[16%]", anim: "animate-chaos-b", color: "border-[#D97706]/45 text-[#92400E]/70" },
  { text: "¿Técnico o U?", pos: "left-[6%] bottom-[16%]", anim: "animate-chaos-c", color: "border-[#1E40AF]/35 text-[#1E3A8A]/65" },
  { text: "¿Habrá trabajo?", pos: "right-[6%] bottom-[18%]", anim: "animate-chaos-a", color: "border-[#2A9D8F]/45 text-[#115E59]/70" },
  { text: "¿Me alcanza el puntaje?", pos: "left-[28%] top-[10%]", anim: "animate-chaos-b", color: "border-[#94A3B8]/50 text-[#475569]/65" },
  { text: "¿Y si me equivoco?", pos: "right-[26%] bottom-[9%]", anim: "animate-chaos-c", color: "border-[#E07A5F]/40 text-[#9A3412]/65" },
  { text: "Beca · Ciudad · Futuro", pos: "left-[42%] bottom-[14%]", anim: "animate-chaos-a", color: "border-[#2A9D8F]/35 text-[#0F766E]/60" },
];

export function FireflySpotlightLayer({
  selectedCount,
  step,
}: {
  selectedCount: number;
  step: number;
}) {
  // Dusk fades from 0 -> 1 -> 2 -> 3+ selections (or immediately at step > 0)
  const lightProgress = step > 0 ? 1 : Math.min(1, selectedCount / 3);
  const duskOpacity = Math.max(0, 1 - lightProgress);
  const haloRadius = 180 + lightProgress * 950;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-700"
      style={{ opacity: duskOpacity }}
    >
      {/* Hand-crafted warm nocturnal dusk with expanding radial spotlight */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle ${haloRadius}px at 30% 34%, rgba(250, 247, 242, 0.08) 0%, rgba(19, 27, 46, 0.88) 65%, rgba(11, 15, 25, 0.96) 100%)`,
        }}
      />

      {/* Hand-drawn diagonal watercolor light beam from top-left */}
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-55"
      >
        <path
          d="M-40 -20 L520 340 L260 540 L-40 160 Z"
          fill="url(#handDrawnBeam)"
        />
        <defs>
          <linearGradient id="handDrawnBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E9C46A" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#2A9D8F" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function BackgroundChaosLayer({ clarity }: { clarity: number }) {
  const noiseOpacity = Math.max(0, 1 - clarity * 1.15);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none transition-all duration-700"
      style={{
        opacity: noiseOpacity * 0.85,
        transform: `scale(${1 - clarity * 0.04})`,
      }}
    >
      {/* Floating hand-drawn clouds & goals */}
      {FLOATING_THOUGHTS.map((item) => (
        <div
          key={item.text}
          className={`hidden md:flex items-center gap-1.5 absolute ${item.pos} ${item.anim}`}
        >
          <span
            className={`organic-pill border border-dashed bg-[#FAF7F2]/80 px-3.5 py-1.5 text-xs font-medium ${item.color}`}
          >
            {item.text}
          </span>
        </div>
      ))}

      {/* Hand-drawn floating cloud doodles */}
      <svg
        width="130"
        height="72"
        viewBox="0 0 130 72"
        fill="none"
        className="absolute left-[14%] top-[44%] animate-chaos-c opacity-55"
      >
        <path
          d="M28 52H96C106 52 114 44 114 35C114 27 107 20 99 20C96 11 86 6 75 8C67 2 53 4 47 14C37 14 28 21 27 31C20 33 16 40 19 46C21 50 24 52 28 52Z"
          fill="#E9C46A"
          fillOpacity="0.16"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>

      <svg
        width="120"
        height="68"
        viewBox="0 0 120 68"
        fill="none"
        className="absolute right-[12%] top-[48%] animate-chaos-b opacity-55"
      >
        <path
          d="M24 48H90C99 48 106 41 106 33C106 25 100 19 92 19C89 10 80 6 70 8C62 2 49 4 44 13C34 13 26 20 25 29C18 31 15 37 17 43C19 46 21 48 24 48Z"
          fill="#2A9D8F"
          fillOpacity="0.12"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>
    </div>
  );
}

export function LandingHeroIllustration({ clarity = 0 }: { clarity?: number }) {
  const noiseOpacity = Math.max(0, 1 - clarity * 1.35);

  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[300px]"
    >
      {/* Soft watercolor washes */}
      <g className="animate-wash-breathe">
        <ellipse cx="95" cy="120" rx="68" ry="48" fill="#E9C46A" fillOpacity="0.22" />
        <ellipse cx="220" cy="82" rx="62" ry="44" fill="#2A9D8F" fillOpacity="0.14" />
        <ellipse cx="195" cy="160" rx="48" ry="30" fill="#E07A5F" fillOpacity="0.14" />
      </g>

      {/* Chaotic decoy branches that fade out as clarity rises */}
      <g
        style={{
          opacity: noiseOpacity,
          transition: "opacity 600ms ease",
        }}
      >
        <path
          d="M42 166C70 198 145 190 198 158"
          stroke="#E07A5F"
          strokeWidth="1.6"
          strokeDasharray="3 5"
          className="animate-chaos-a"
        />
        <path
          d="M42 166C24 115 62 52 135 42"
          stroke="#94A3B8"
          strokeWidth="1.6"
          strokeDasharray="3 5"
          className="animate-chaos-b"
        />
        <text x="148" y="40" className="fill-[#E07A5F] text-xs font-bold">
          ?
        </text>
        <text x="202" y="164" className="fill-[#94A3B8] text-xs font-bold">
          ?
        </text>
      </g>

      {/* Hand-drawn dotted journey path */}
      <path
        d="M36 168C76 162 84 110 132 106C180 102 186 64 256 54"
        stroke="#1E40AF"
        strokeWidth={2 + clarity * 0.8}
        strokeDasharray="6 5"
        strokeLinecap="round"
        className="animate-dash-flow"
      />

      {/* Milestone 1: Compass */}
      <circle cx="42" cy="166" r="18" fill="#FAF7F2" stroke="#1F2937" strokeWidth="2" />
      <path
        d="M42 154L46 166L42 178L38 166L42 154Z"
        fill="#E07A5F"
        fillOpacity="0.75"
        stroke="#1F2937"
        strokeWidth="1.4"
        strokeLinejoin="round"
        className="animate-needle-sway"
      />

      {/* Milestone 2: Book / Interests */}
      <rect
        x="114"
        y="86"
        width="36"
        height="34"
        rx="6"
        fill="#FAF7F2"
        stroke="#2A9D8F"
        strokeWidth="2"
      />
      <path
        d="M123 98H141M123 106H136"
        stroke="#1F2937"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Milestone 3: Flag / Goal */}
      <circle cx="260" cy="54" r="20" fill="#FAF7F2" stroke="#2A9D8F" strokeWidth="2.2" />
      <path
        d="M254 66V42L272 48L254 55"
        fill="#E9C46A"
        fillOpacity="0.65"
        stroke="#1F2937"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Paper plane accent */}
      <path
        d="M224 146L262 132L242 162L236 150L224 146Z"
        fill="#1E40AF"
        fillOpacity="0.16"
        stroke="#1E40AF"
        strokeWidth="1.8"
        strokeLinejoin="round"
        className="animate-plane-glide"
      />
    </svg>
  );
}

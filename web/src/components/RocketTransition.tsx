"use client";

export function RocketTransition({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF7F2]/96 backdrop-blur-xs overflow-hidden"
    >
      {/* Passing hand-drawn diagonal speed streaks */}
      <svg
        viewBox="0 0 400 300"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        aria-hidden="true"
      >
        <line
          x1="90"
          y1="60"
          x2="50"
          y2="100"
          stroke="#2A9D8F"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
          className="animate-streak"
        />
        <line
          x1="310"
          y1="80"
          x2="260"
          y2="130"
          stroke="#E9C46A"
          strokeWidth="3"
          strokeDasharray="8 6"
          strokeLinecap="round"
          className="animate-streak"
        />
        <line
          x1="220"
          y1="190"
          x2="170"
          y2="240"
          stroke="#1E40AF"
          strokeWidth="2"
          strokeDasharray="5 6"
          strokeLinecap="round"
          className="animate-streak"
        />
      </svg>

      {/* Hand-drawn flying rocket with flickering flame */}
      <div className="animate-rocket-fly">
        <svg
          width="140"
          height="140"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          {/* Exhaust flame */}
          <path
            d="M52 84C46 98 54 108 60 118C66 108 74 98 68 84"
            fill="#E9C46A"
            fillOpacity="0.8"
            stroke="#E07A5F"
            strokeWidth="2.4"
            strokeLinejoin="round"
            className="animate-rocket-flame"
          />
          {/* Left & right fins */}
          <path
            d="M42 66L28 82L44 78Z"
            fill="#E07A5F"
            stroke="#1F2937"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M78 66L92 82L76 78Z"
            fill="#E07A5F"
            stroke="#1F2937"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Rocket body */}
          <path
            d="M60 16C45 32 42 54 44 80H76C78 54 75 32 60 16Z"
            fill="#FFFFFF"
            stroke="#1E40AF"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Window */}
          <circle
            cx="60"
            cy="46"
            r="9"
            fill="#2A9D8F"
            fillOpacity="0.3"
            stroke="#1E40AF"
            strokeWidth="2.2"
          />
        </svg>
      </div>

      <div className="mt-4 text-center space-y-1.5 relative z-10">
        <p className="font-editorial text-xl font-bold text-[#1F2937]">
          Despegando hacia sus 3 caminos…
        </p>
        <p className="text-xs text-[#52606D]">
          Cruzando vocación, presupuesto y oferta licenciada en su región
        </p>
      </div>
    </div>
  );
}

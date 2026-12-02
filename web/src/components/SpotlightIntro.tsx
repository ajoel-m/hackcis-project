"use client";

import { useEffect, useState } from "react";

export function SpotlightIntro() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setVisible(false);
      return;
    }

    const timer = setTimeout(() => setVisible(false), 2550);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* #050505 curtain with subtle noise & expanding radial mask reveal */}
      <div
        className="absolute inset-0 bg-[#050505] animate-spotlight-curtain"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)",
          backgroundSize: "3px 3px",
        }}
      />

      {/* Directional volumetric spotlight beam from top-left */}
      <div
        className="absolute -left-[25%] -top-[35%] h-[160vh] w-[95vw] animate-spotlight-beam"
        style={{
          mixBlendMode: "screen",
          background:
            "conic-gradient(from 132deg at 18% 12%, transparent 0deg, rgba(250, 247, 242, 0.12) 12deg, rgba(233, 196, 106, 0.24) 22deg, rgba(250, 247, 242, 0.12) 32deg, transparent 44deg)",
          filter: "blur(24px)",
        }}
      />
    </div>
  );
}

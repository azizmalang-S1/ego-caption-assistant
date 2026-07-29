"use client";

import { motion, useReducedMotion } from "framer-motion";

const ORBS = [
  {
    id: "indigo",
    className: "left-[-12rem] top-[-10rem] h-[28rem] w-[28rem] bg-indigo-500/18",
    animate: { x: [0, 40, 0], y: [0, 30, 0] },
    duration: 22,
  },
  {
    id: "cyan",
    className: "right-[-10rem] bottom-[-8rem] h-[26rem] w-[26rem] bg-cyan-400/14",
    animate: { x: [0, -35, 0], y: [0, -25, 0] },
    duration: 26,
  },
  {
    id: "violet",
    className: "left-1/2 top-[35%] h-[22rem] w-[22rem] -translate-x-1/2 bg-violet-500/10",
    animate: { x: ["-50%", "calc(-50% + 20px)", "-50%"], y: [0, -20, 0] },
    duration: 30,
  },
];

export default function BackgroundEffects() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Base depth gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e17] via-[color:var(--color-background)] to-[#04060a]" />

      {/* Grid mesh — crypto dashboard backdrop */}
      <div className="bg-grid-mesh absolute inset-0" />

      {/* Film grain noise */}
      <div className="bg-noise-texture absolute inset-0" />

      {/* Ambient glow orbs */}
      {ORBS.map((orb) =>
        prefersReducedMotion ? (
          <div
            key={orb.id}
            className={`absolute rounded-full blur-3xl ${orb.className}`}
          />
        ) : (
          <motion.div
            key={orb.id}
            className={`absolute rounded-full blur-3xl ${orb.className}`}
            animate={orb.animate}
            transition={{
              duration: orb.duration,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )
      )}

      {/* Top edge highlight — premium workspace rim light */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}

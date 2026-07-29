"use client";

import { motion } from "framer-motion";
import { Zap, GraduationCap } from "@/utils/icons";

type Mode = "quick" | "guided";

interface ModeSelectorProps {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

export default function ModeSelector({ mode, setMode }: ModeSelectorProps) {
  return (
    <div className="glass-panel relative mb-0 flex shrink-0 gap-1 rounded-xl p-0.5">
      {(
        [
          { id: "quick" as const, label: "Quick", icon: Zap },
          { id: "guided" as const, label: "Guided", icon: GraduationCap },
        ] as const
      ).map((item) => {
        const active = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              active
                ? "text-white"
                : "text-[color:var(--color-muted)] hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId="builder-mode"
                className="absolute inset-0 rounded-lg bg-[color:var(--color-primary)]/25 shadow-[inset_0_0_0_1px_var(--glow-primary),0_0_20px_var(--glow-primary)]"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <item.icon className="relative z-10 h-3.5 w-3.5" />
            <span className="relative z-10">{item.label} Mode</span>
          </button>
        );
      })}
    </div>
  );
}

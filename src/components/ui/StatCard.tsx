"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  accent?: "primary" | "accent" | "success" | "warning" | "error" | "muted";
  delay?: number;
}

const ACCENT: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "text-[color:var(--color-primary-light)]",
  accent: "text-[color:var(--color-accent)]",
  success: "text-[color:var(--color-success)]",
  warning: "text-[color:var(--color-warning)]",
  error: "text-[color:var(--color-error)]",
  muted: "text-[color:var(--color-muted)]",
};

/**
 * Dashboard / overview metric card — presentation only.
 */
export default function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = "primary",
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25 }}
      className="glass-panel-elevated rounded-2xl p-5 transition hover:border-[color:var(--glass-border-hover)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] ${ACCENT[accent]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        {sub && (
          <span className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
            {sub}
          </span>
        )}
      </div>
      <p className="mt-3 font-data text-2xl font-semibold tracking-tight text-white">
        {value}
      </p>
      <p className="mt-1 text-sm text-[color:var(--color-muted)]">{label}</p>
    </motion.div>
  );
}

"use client";

import { motion } from "framer-motion";

interface LoadingStateProps {
  label?: string;
  className?: string;
}

/**
 * Lightweight loading panel — presentation only.
 */
export default function LoadingState({
  label = "Loading…",
  className = "",
}: LoadingStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`glass-panel flex flex-col items-center justify-center rounded-2xl px-6 py-14 ${className}`.trim()}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[color:var(--color-primary-light)] border-t-transparent" />
      <p className="mt-3 font-data text-xs text-[color:var(--color-muted)]">
        {label}
      </p>
    </motion.div>
  );
}

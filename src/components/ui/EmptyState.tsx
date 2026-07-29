"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Inbox } from "@/utils/icons";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Shared empty-state panel — presentation only.
 */
export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-panel flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center ${className}`.trim()}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] text-[color:var(--color-muted)]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-xs text-[color:var(--color-muted)]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}

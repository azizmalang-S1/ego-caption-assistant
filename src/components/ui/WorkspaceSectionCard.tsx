"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface WorkspaceSectionCardProps {
  title: string;
  icon?: LucideIcon;
  badge?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Orange accent (#f97316) for major workspace zones */
  accent?: "orange" | "none";
  /** Extra top content under the zone header */
  headerExtra?: ReactNode;
  /** When true, skip built-in header (children supply their own) */
  hideHeader?: boolean;
}

/**
 * Major workspace zone card — orange accent separates Build / Preview / Validation areas.
 * Presentation only.
 */
export default function WorkspaceSectionCard({
  title,
  icon: Icon,
  badge,
  children,
  className = "",
  accent = "orange",
  headerExtra,
  hideHeader = false,
}: WorkspaceSectionCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`glass-panel-elevated flex h-full flex-col rounded-2xl p-5 sm:p-6 ${
        accent === "orange" ? "workspace-zone" : ""
      } ${className}`.trim()}
    >
      {!hideHeader && (
        <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {Icon && (
              <Icon className="h-3.5 w-3.5 text-[color:var(--color-workspace)]" />
            )}
            <h2 className="text-sm font-semibold text-white">{title}</h2>
            <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-1.5 py-0.5 font-data text-[8px] uppercase tracking-wider text-[color:var(--color-workspace)]">
              Zone
            </span>
          </div>
          {badge}
        </div>
      )}
      {headerExtra}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
    </motion.section>
  );
}

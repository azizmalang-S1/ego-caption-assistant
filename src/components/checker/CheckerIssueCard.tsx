"use client";

import { motion } from "framer-motion";
import { Lightbulb, XCircle } from "@/utils/icons";

export interface CheckerIssue {
  problem: string;
  reason: string;
  suggestion: string;
}

interface CheckerIssueCardProps {
  issue: CheckerIssue;
  index: number;
}

/**
 * Compact glass issue card — layout only.
 */
export default function CheckerIssueCard({
  issue,
  index,
}: CheckerIssueCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: index * 0.04, ease: [0.25, 0.1, 0.25, 1] }}
      className="glass-panel group relative overflow-hidden rounded-lg px-2.5 py-2"
    >
      <div className="absolute bottom-0 left-0 top-0 w-0.5 bg-[color:var(--color-error)]" />

      <div className="flex items-start gap-2 pl-1.5">
        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[color:var(--color-error)]/10 text-[color:var(--color-error)]">
          <XCircle className="h-3.5 w-3.5" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold leading-tight text-[color:var(--color-error)]">
              {issue.problem}
            </h4>
            <span className="shrink-0 rounded border border-[color:var(--color-error)]/30 bg-[color:var(--color-error)]/10 px-1.5 py-0.5 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-error)]">
              #{index + 1}
            </span>
          </div>

          <p className="text-[11px] leading-snug text-[color:var(--color-muted)]">
            <span className="text-white/40">Reason: </span>
            {issue.reason}
          </p>

          <div className="rounded-md border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2 py-1">
            <p className="flex items-start gap-1 text-[11px] leading-snug text-[color:var(--color-success)]">
              <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-[color:var(--color-accent)]" />
              <span>
                <span className="text-[color:var(--color-muted)]">Fix: </span>
                {issue.suggestion}
              </span>
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

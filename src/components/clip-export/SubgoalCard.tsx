"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Clock,
  FileText,
  Trash2,
} from "@/utils/icons";

export interface SubgoalDraft {
  id: number;
  caption: string;
  durationSec: number;
}

export type SubgoalWarningKind =
  | "missing_caption"
  | "invalid_verb"
  | "duration"
  | "empty";

export interface SubgoalWarning {
  kind: SubgoalWarningKind;
  message: string;
}

interface SubgoalCardProps {
  index: number;
  total: number;
  subgoal: SubgoalDraft;
  warnings: SubgoalWarning[];
  onChange: (id: number, patch: Partial<Pick<SubgoalDraft, "caption" | "durationSec">>) => void;
  onRemove: (id: number) => void;
}

/**
 * Single subgoal card on the annotation timeline.
 * Warnings are UI guidance only — does not alter EGO engines.
 */
export default function SubgoalCard({
  index,
  total,
  subgoal,
  warnings,
  onChange,
  onRemove,
}: SubgoalCardProps) {
  const hasWarnings = warnings.length > 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className={`relative rounded-2xl border p-4 ${
        hasWarnings
          ? "border-[color:var(--color-warning)]/35 bg-[color:var(--color-warning)]/5"
          : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color:var(--color-primary)]/20 font-data text-xs font-semibold text-[color:var(--color-primary-light)]">
            {index + 1}
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Subgoal {index + 1}</p>
            <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
              {index + 1} / {total}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onRemove(subgoal.id)}
          className="rounded-lg p-1.5 text-[color:var(--color-muted)] transition hover:bg-[color:var(--glass-fill)] hover:text-[color:var(--color-error)]"
          aria-label={`Remove subgoal ${index + 1}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <label className="mt-3 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
        <FileText className="h-3 w-3" /> Caption
      </label>
      <textarea
        value={subgoal.caption}
        onChange={(e) => onChange(subgoal.id, { caption: e.target.value })}
        placeholder='e.g. "Pick Up black bottle with Right hand"'
        rows={2}
        className="glass-input mt-1.5 w-full resize-y text-sm"
      />

      <div className="mt-3 max-w-[10rem]">
        <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
          <Clock className="h-3 w-3" /> Duration (sec)
        </label>
        <input
          type="number"
          min={0}
          step={1}
          value={subgoal.durationSec || ""}
          onChange={(e) =>
            onChange(subgoal.id, {
              durationSec: Math.max(0, Number(e.target.value) || 0),
            })
          }
          placeholder="0"
          className="glass-input mt-1.5 w-full font-data"
        />
      </div>

      {hasWarnings && (
        <div className="mt-3 space-y-1">
          {warnings.map((w) => (
            <p
              key={w.kind + w.message}
              className="flex items-start gap-1.5 text-[11px] text-[color:var(--color-warning)]"
            >
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
              {w.message}
            </p>
          ))}
        </div>
      )}
    </motion.div>
  );
}

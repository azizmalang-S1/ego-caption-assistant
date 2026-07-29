"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle,
  ClipboardCopy,
  FileText,
  Star,
  XCircle,
} from "@/utils/icons";

export interface WorkspaceWarning {
  id: string;
  tone: "warning" | "error" | "success" | "info";
  title: string;
  detail: string;
}

interface ValidationSummaryProps {
  grammarIssues: string[];
  warnings: WorkspaceWarning[];
  hasOutput: boolean;
}

/**
 * Aggregated validation / guidance for the clip workspace.
 * Grammar issues come from existing checkGrammar(); other warnings are UI-only.
 */
export default function ValidationSummary({
  grammarIssues,
  warnings,
  hasOutput,
}: ValidationSummaryProps) {
  const allEmpty = !hasOutput && warnings.length === 0 && grammarIssues.length === 0;

  return (
    <div className="glass-panel workspace-zone flex h-full min-h-0 flex-col overflow-hidden rounded-2xl p-4">
      <h3 className="flex shrink-0 items-center gap-2 text-sm font-semibold text-white">
        <AlertTriangle className="h-4 w-4 text-[color:var(--color-workspace)]" />{" "}
        Validation
        <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-2 py-0.5 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-workspace)]">
          Zone
        </span>
      </h3>

      <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto">
        {allEmpty && (
          <p className="text-xs text-[color:var(--color-muted)]">
            Format a clip export or add subgoals to see checks here.
          </p>
        )}

        {warnings.map((w) => (
          <motion.div
            key={w.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl border px-3 py-2.5 ${
              w.tone === "success"
                ? "border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10"
                : w.tone === "error"
                  ? "border-[color:var(--color-error)]/30 bg-[color:var(--color-error)]/10"
                  : "border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10"
            }`}
          >
            <div className="flex items-start gap-2">
              {w.tone === "success" ? (
                <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--color-success)]" />
              ) : w.tone === "error" ? (
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--color-error)]" />
              ) : (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--color-warning)]" />
              )}
              <div>
                <p
                  className={`text-xs font-semibold ${
                    w.tone === "success"
                      ? "text-[color:var(--color-success)]"
                      : w.tone === "error"
                        ? "text-[color:var(--color-error)]"
                        : "text-[color:var(--color-warning)]"
                  }`}
                >
                  {w.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[color:var(--color-muted)]">
                  {w.detail}
                </p>
              </div>
            </div>
          </motion.div>
        ))}

        {grammarIssues.map((issue, i) => (
          <div
            key={`g-${i}`}
            className="rounded-xl border border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 px-3 py-2.5"
          >
            <p className="flex items-start gap-2 text-xs text-[color:var(--color-warning)]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {issue}
            </p>
          </div>
        ))}

        {hasOutput && grammarIssues.length === 0 && warnings.every((w) => w.tone === "success") && (
          <p className="flex items-center gap-1.5 text-xs text-[color:var(--color-success)]">
            <CheckCheck className="h-3.5 w-3.5" /> Passes Clip Export checks
          </p>
        )}
      </div>
    </div>
  );
}

interface CaptionPreviewPanelProps {
  output: string;
  copied: boolean;
  onCopy: () => void;
  onFavorite: () => void;
}

export function CaptionPreviewPanel({
  output,
  copied,
  onCopy,
  onFavorite,
}: CaptionPreviewPanelProps) {
  return (
    <div className="glass-panel-elevated workspace-zone flex h-full min-h-0 flex-col overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-white">
          <FileText className="h-4 w-4 text-[color:var(--color-workspace)]" />{" "}
          Preview
          <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-2 py-0.5 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-workspace)]">
            Zone
          </span>
        </h2>
        {output && (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--color-accent)] opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--color-accent)]" />
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-[color:var(--color-muted)]">
        EGO-compliant clip export. Copy this into your task.
      </p>

      <motion.div
        key={output || "empty"}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        className="glass-panel-inset mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl p-3"
      >
        <p
          className={`font-data text-sm leading-relaxed ${
            output ? "text-[color:var(--color-data)]" : "text-[color:var(--color-muted)]"
          }`}
        >
          {output || "Formatted clip export will appear here…"}
        </p>
      </motion.div>

      <div className="mt-3 flex shrink-0 flex-col gap-2 sm:flex-row">
        <motion.button
          type="button"
          onClick={onCopy}
          disabled={!output}
          whileTap={{ scale: 0.98 }}
          className="btn-primary flex flex-1 items-center justify-center gap-1 py-3 disabled:opacity-40"
        >
          {copied ? (
            <>
              <CheckCheck className="h-4 w-4" /> Copied!
            </>
          ) : (
            <>
              <ClipboardCopy className="h-4 w-4" /> Copy to Clipboard
            </>
          )}
        </motion.button>
        <button
          type="button"
          onClick={onFavorite}
          disabled={!output}
          className="btn-ghost flex items-center justify-center gap-1 px-4 py-3 disabled:opacity-40"
        >
          <Star className="h-4 w-4" /> Save
        </button>
      </div>
    </div>
  );
}

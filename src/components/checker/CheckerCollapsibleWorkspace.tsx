"use client";

import { motion } from "framer-motion";
import type { CheckerResultView } from "./CheckerResults";
import CheckerResults from "./CheckerResults";
import { CAPTION_INPUT_ID } from "./SuggestedCaptionCard";
import { CheckCheck, Zap } from "@/utils/icons";

interface CheckerCollapsibleWorkspaceProps {
  caption: string;
  onCaptionChange: (value: string) => void;
  onCheck: () => void;
  result: CheckerResultView | null;
  onApplySuggestion: (caption: string) => void;
  wordCount: number;
  charCount: number;
}

/**
 * Caption Checker layout shell — presentation only.
 * Top: Input | Analysis. Bottom: full-width Validation (Suggested Caption).
 * No workspace panel / collapse controls.
 */
export default function CheckerCollapsibleWorkspace({
  caption,
  onCaptionChange,
  onCheck,
  result,
  onApplySuggestion,
  wordCount,
  charCount,
}: CheckerCollapsibleWorkspaceProps) {
  const isValid = !!result && result.issues.length === 0;

  return (
    <div className="checker-shell mt-1.5 flex min-h-0 w-full flex-1 flex-col gap-1.5 overflow-hidden">
      <div className="checker-panel-header glass-panel-elevated flex shrink-0 items-center gap-2 rounded-xl border border-[color:var(--color-workspace)]/35 px-3 py-2">
        <CheckCheck className="h-4 w-4 shrink-0 text-[color:var(--color-workspace)]" />
        <p className="truncate text-sm font-semibold text-white">
          Caption Checker
        </p>
        {result && (
          <span
            className={`rounded-full border px-2 py-0.5 font-data text-[10px] uppercase tracking-wider ${
              isValid
                ? "border-[color:var(--color-success)]/40 text-[color:var(--color-success)]"
                : "border-[color:var(--color-warning)]/40 text-[color:var(--color-warning)]"
            }`}
          >
            {isValid
              ? "Last check: valid"
              : `Last check: ${result.issues.length} issue${result.issues.length === 1 ? "" : "s"}`}
          </span>
        )}
      </div>

      {/* Top: Input | Analysis — equal height */}
      <div className="checker-top-grid grid min-h-0 h-[150px] shrink-0 grid-cols-1 gap-1.5 sm:h-[160px] sm:grid-cols-2 lg:h-[170px]">
        <InputZone
          caption={caption}
          onCaptionChange={onCaptionChange}
          onCheck={onCheck}
          wordCount={wordCount}
          charCount={charCount}
        />
        <CheckerResults
          result={result}
          caption={caption}
          layout="analysis"
        />
      </div>

      {/* Bottom: Validation full width */}
      <CheckerResults
        result={result}
        caption={caption}
        onApplySuggestion={onApplySuggestion}
        layout="validation"
      />
    </div>
  );
}

function InputZone({
  caption,
  onCaptionChange,
  onCheck,
  wordCount,
  charCount,
}: {
  caption: string;
  onCaptionChange: (value: string) => void;
  onCheck: () => void;
  wordCount: number;
  charCount: number;
}) {
  return (
    <section className="glass-panel-elevated workspace-zone checker-zone checker-input-zone flex h-full min-h-0 flex-col overflow-hidden rounded-2xl p-2">
      <div className="mb-1 flex shrink-0 items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Zap className="h-3.5 w-3.5 text-[color:var(--color-workspace)]" /> Input
          <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-1.5 py-0.5 font-data text-[8px] uppercase tracking-wider text-[color:var(--color-workspace)]">
            Zone
          </span>
        </h2>
        <p className="font-data text-[11px] text-[color:var(--color-muted)]">
          {wordCount}w · {charCount}c
        </p>
      </div>

      <textarea
        id={CAPTION_INPUT_ID}
        value={caption}
        onChange={(e) => onCaptionChange(e.target.value)}
        placeholder="Paste caption here..."
        className="glass-input min-h-0 w-full flex-1 resize-none overflow-y-auto px-2.5 py-1.5 font-data text-sm leading-snug placeholder:text-[color:var(--color-muted)]"
      />

      <div className="mt-1 shrink-0">
        <motion.button
          type="button"
          onClick={onCheck}
          whileTap={{ scale: 0.97 }}
          className="btn-primary inline-flex w-full items-center justify-center gap-2 px-3 py-1.5 text-sm font-semibold"
        >
          <Zap className="h-3.5 w-3.5" />
          Check Caption
        </motion.button>
      </div>
    </section>
  );
}

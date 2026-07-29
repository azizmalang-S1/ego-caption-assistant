"use client";

import { motion } from "framer-motion";
import ScoreRing from "./ScoreRing";
import CheckerIssueCard, { type CheckerIssue } from "./CheckerIssueCard";
import SuggestedCaptionCard from "./SuggestedCaptionCard";
import { CheckCheck, FileText, Lightbulb, Sparkles } from "@/utils/icons";
import type { ValidatorIssueInput } from "@/utils/suggestCaption";

const EMPTY_VALIDATOR_ISSUES: ValidatorIssueInput[] = [];

export interface CheckerResultView {
  rule: string;
  issues: CheckerIssue[];
  score: number;
  suggestion: string;
}

interface CheckerResultsProps {
  result: CheckerResultView | null;
  caption?: string;
  onApplySuggestion?: (caption: string) => void;
  /** analysis / validation for grid layout; stack for legacy cards */
  layout?:
    | "stack"
    | "workstation"
    | "compact"
    | "vertical"
    | "analysis"
    | "validation";
}

/**
 * Caption Checker analysis — presentation only.
 */
export default function CheckerResults({
  result,
  caption = "",
  onApplySuggestion,
  layout = "stack",
}: CheckerResultsProps) {
  const isValid = !!result && result.issues.length === 0;

  if (
    layout === "analysis" ||
    layout === "validation" ||
    layout === "workstation" ||
    layout === "compact" ||
    layout === "vertical"
  ) {
    const analysis = (
      <section className="glass-panel-elevated workspace-zone checker-zone checker-analysis-zone flex h-full min-h-0 flex-col overflow-hidden rounded-2xl p-2">
        <h2 className="flex shrink-0 items-center gap-2 text-sm font-semibold text-white">
          <Sparkles className="h-4 w-4 text-[color:var(--color-workspace)]" />{" "}
          Analysis
          <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-2 py-0.5 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-workspace)]">
            Zone
          </span>
        </h2>

        <div className="mt-1 flex shrink-0 flex-wrap gap-1.5">
          <div className="rounded-md border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2 py-1">
            <p className="font-data text-[8px] uppercase text-[color:var(--color-muted)]">
              Verb
            </p>
            <p className="flex items-center gap-1 text-[11px] text-[color:var(--color-accent)]">
              <FileText className="h-3 w-3" />
              {result?.rule || "—"}
            </p>
          </div>
          <div className="rounded-md border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2 py-1">
            <p className="font-data text-[8px] uppercase text-[color:var(--color-muted)]">
              Status
            </p>
            <p
              className={`text-[11px] font-medium ${
                !result
                  ? "text-[color:var(--color-muted)]"
                  : isValid
                    ? "text-[color:var(--color-success)]"
                    : "text-[color:var(--color-warning)]"
              }`}
            >
              {!result ? "Waiting" : isValid ? "Valid" : "Review"}
            </p>
          </div>
        </div>

        <div className="mt-1 min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pr-0.5">
          {!result ? (
            <div className="rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2 text-center">
              <p className="text-xs text-[color:var(--color-muted)]">
                Run a check to see validator issues here.
              </p>
            </div>
          ) : isValid ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 px-3 py-3 text-center">
              <CheckCheck className="h-5 w-5 text-[color:var(--color-success)]" />
              <p className="mt-1 text-xs text-[color:var(--color-success)]">
                Caption is valid
              </p>
            </div>
          ) : (
            result.issues.map((issue, idx) => (
              <CheckerIssueCard key={idx} issue={issue} index={idx} />
            ))
          )}
        </div>
      </section>
    );

    const validation = (
      <section className="glass-panel-elevated workspace-zone checker-zone checker-validation-zone flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl p-2 sm:p-2.5">
        <h2 className="flex shrink-0 items-center gap-2 text-sm font-semibold text-white">
          <CheckCheck className="h-4 w-4 text-[color:var(--color-workspace)]" />{" "}
          Validation
          <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-2 py-0.5 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-workspace)]">
            Zone
          </span>
        </h2>

        <div className="checker-score-section mt-1 flex shrink-0 items-center gap-2.5">
          {result ? (
            <>
              <ScoreRing
                score={result.score}
                size={56}
                strokeWidth={5}
                showLabel={false}
                className="checker-score-ring shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium leading-tight text-white">
                  {isValid ? "Passed EGO checks" : "Issues found"}
                </p>
                <p className="mt-0.5 font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                  {result.issues.length} issue
                  {result.issues.length === 1 ? "" : "s"}
                </p>
              </div>
            </>
          ) : (
            <p className="py-1.5 text-sm text-[color:var(--color-muted)]">
              Score appears after analysis.
            </p>
          )}
        </div>

        {onApplySuggestion && (
          <SuggestedCaptionCard
            caption={caption}
            validatorIssues={result?.issues ?? EMPTY_VALIDATOR_ISSUES}
            onUseSuggestion={onApplySuggestion}
            className="checker-suggest-card mt-1.5 min-h-0 flex-1"
          />
        )}
      </section>
    );

    if (layout === "analysis") return analysis;
    if (layout === "validation") return validation;

    return (
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden">
        {analysis}
        {validation}
      </div>
    );
  }

  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-6"
    >
      <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
        <div className="glass-panel-elevated flex items-center justify-center rounded-2xl p-6">
          <ScoreRing score={result.score} />
        </div>

        <div className="glass-panel flex flex-col justify-center gap-4 rounded-2xl p-6">
          <div>
            <p className="font-data text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-muted)]">
              AI Analysis Result
            </p>
            <h3 className="mt-1 text-lg font-semibold text-white">
              {isValid ? "Caption passed EGO checks" : "Issues found in caption"}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2">
              <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                Matched Verb
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-[color:var(--color-accent)]">
                <FileText className="h-3.5 w-3.5" />
                {result.rule}
              </p>
            </div>

            <div className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2">
              <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                Issues
              </p>
              <p
                className={`mt-0.5 font-data text-sm font-medium tabular-nums ${
                  isValid
                    ? "text-[color:var(--color-success)]"
                    : "text-[color:var(--color-error)]"
                }`}
              >
                {result.issues.length}
              </p>
            </div>

            <div className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2">
              <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                Status
              </p>
              <p
                className={`mt-0.5 text-sm font-medium ${
                  isValid
                    ? "text-[color:var(--color-success)]"
                    : "text-[color:var(--color-warning)]"
                }`}
              >
                {isValid ? "Valid" : "Review required"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            {isValid ? (
              <CheckCheck className="h-4 w-4 text-[color:var(--color-success)]" />
            ) : (
              <Sparkles className="h-4 w-4 text-[color:var(--color-primary-light)]" />
            )}
            Issues ({result.issues.length})
          </h3>
        </div>

        {isValid ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center rounded-xl border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 px-4 py-8 text-center"
          >
            <CheckCheck className="h-8 w-8 text-[color:var(--color-success)]" />
            <p className="mt-3 text-sm font-medium text-[color:var(--color-success)]">
              Caption is valid
            </p>
            <p className="mt-1 text-xs text-[color:var(--color-muted)]">
              All checked EGO rules passed for this caption.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {result.issues.map((issue, idx) => (
              <CheckerIssueCard key={idx} issue={issue} index={idx} />
            ))}
          </div>
        )}

        {onApplySuggestion && (
          <SuggestedCaptionCard
            caption={caption}
            validatorIssues={result.issues}
            onUseSuggestion={onApplySuggestion}
          />
        )}
      </div>

      {result.suggestion && (
        <div className="glass-panel relative overflow-hidden rounded-2xl p-5">
          <div className="absolute bottom-0 left-0 top-0 w-1 bg-[color:var(--color-accent)] shadow-[0_0_12px_var(--glow-accent)]" />
          <p className="flex items-center gap-1.5 pl-2 text-xs text-[color:var(--color-muted)]">
            <Lightbulb className="h-3.5 w-3.5 text-[color:var(--color-accent)]" />
            Suggested Caption Format
          </p>
          <p className="mt-2 pl-2 font-data text-sm leading-relaxed text-[color:var(--color-data)]">
            {result.suggestion}
          </p>
        </div>
      )}
    </motion.div>
  );
}

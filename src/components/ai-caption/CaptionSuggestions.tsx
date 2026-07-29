"use client";

import { motion } from "framer-motion";
import type { AICaptionResult } from "@/types/ai";
import ScoreRing from "@/components/checker/ScoreRing";
import UseCaptionTracker from "@/components/builder/UseCaptionTracker";
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle,
  ClipboardCopy,
  Lightbulb,
  Rocket,
  Sparkles,
} from "@/utils/icons";

export interface CaptionSuggestion {
  id: string;
  label: string;
  verb: string;
  hand: string;
  result: AICaptionResult;
}

interface CaptionSuggestionsProps {
  suggestions: CaptionSuggestion[];
  activeId: string | null;
  copied: boolean;
  onSelect: (id: string) => void;
  onCopy: () => void;
  onSendToBuilder: () => void;
}

/**
 * Multiple caption suggestions + export actions — presentation only.
 * Captions are produced by existing generateFromAI().
 */
export default function CaptionSuggestions({
  suggestions,
  activeId,
  copied,
  onSelect,
  onCopy,
  onSendToBuilder,
}: CaptionSuggestionsProps) {
  const active = suggestions.find((s) => s.id === activeId) || suggestions[0];

  if (suggestions.length === 0) {
    return (
      <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-white">
          <Sparkles className="h-4 w-4 text-[color:var(--color-accent)]" /> Caption
          suggestions
        </h2>
        <p className="mt-3 text-sm text-[color:var(--color-muted)]">
          Select a detected object, set verb/hand, then generate captions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-white">
          <Sparkles className="h-4 w-4 text-[color:var(--color-accent)]" /> Caption
          suggestions
        </h2>
        <p className="mt-1 text-xs text-[color:var(--color-muted)]">
          Primary and alternate EGO captions from the same detection. Pick one to
          copy or send to Caption Builder.
        </p>

        <div className="mt-4 space-y-2">
          {suggestions.map((s, i) => {
            const selected = active?.id === s.id;
            return (
              <motion.button
                key={s.id}
                type="button"
                onClick={() => onSelect(s.id)}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                  selected
                    ? "border-[color:var(--color-accent)]/40 bg-[color:var(--color-accent)]/10"
                    : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] hover:border-[color:var(--glass-border-hover)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                    {s.label}
                  </span>
                  <span
                    className={`font-data text-xs ${
                      s.result.score >= 80
                        ? "text-[color:var(--color-success)]"
                        : s.result.score >= 50
                          ? "text-[color:var(--color-warning)]"
                          : "text-[color:var(--color-error)]"
                    }`}
                  >
                    {s.result.score}%
                  </span>
                </div>
                <p className="mt-1.5 font-data text-sm leading-relaxed text-[color:var(--color-data)]">
                  {s.result.caption}
                </p>
                <p className="mt-1 text-[11px] text-[color:var(--color-muted)]">
                  {s.verb} · {s.hand} hand
                </p>
              </motion.button>
            );
          })}
        </div>

        {active && (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <motion.button
              type="button"
              onClick={onCopy}
              whileTap={{ scale: 0.98 }}
              className="btn-primary flex flex-1 items-center justify-center gap-1 py-3"
            >
              {copied ? (
                <>
                  <CheckCheck className="h-4 w-4" /> Copied!
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-4 w-4" /> Copy
                </>
              )}
            </motion.button>
            <button
              type="button"
              onClick={onSendToBuilder}
              className="btn-ghost flex flex-1 items-center justify-center gap-1 py-3"
            >
              <Rocket className="h-4 w-4" /> Send to Caption Builder
            </button>
          </div>
        )}
      </div>

      {active && (
        <>
          <div className="glass-panel grid gap-4 rounded-2xl p-5 sm:grid-cols-[auto_1fr] sm:items-center">
            <ScoreRing score={active.result.score} size={110} strokeWidth={9} />
            <div>
              <p className="font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
                Validation
              </p>
              <p className="mt-1 text-lg font-semibold text-white">
                {active.result.status}
              </p>
              <p className="mt-1 text-xs text-[color:var(--color-muted)]">
                Score from existing EGO caption checks.
              </p>
            </div>
          </div>

          {active.result.issues.length > 0 ? (
            <div className="glass-panel rounded-2xl p-5">
              <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-white">
                <AlertTriangle className="h-4 w-4 text-[color:var(--color-warning)]" />{" "}
                Issues
              </h3>
              <div className="space-y-2">
                {active.result.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`rounded-xl border px-3 py-2.5 text-xs ${
                      issue.severity === "error"
                        ? "border-[color:var(--color-error)]/30 bg-[color:var(--color-error)]/10 text-[color:var(--color-error)]"
                        : issue.severity === "warning"
                          ? "border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)]"
                          : "border-[color:var(--color-info)]/30 bg-[color:var(--color-info)]/10 text-[color:var(--color-info)]"
                    }`}
                  >
                    <span className="font-medium">{issue.title}</span>
                    <p className="mt-0.5 opacity-80">{issue.message}</p>
                    <p className="mt-0.5 flex items-center gap-1 opacity-70">
                      <Lightbulb className="h-3 w-3" /> {issue.suggestion}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-5 text-center">
              <CheckCircle className="mx-auto h-8 w-8 text-[color:var(--color-success)]" />
              <p className="mt-2 text-sm font-medium text-[color:var(--color-success)]">
                All EGO validation rules passed
              </p>
            </div>
          )}

          <UseCaptionTracker caption={active.result.caption} />
        </>
      )}
    </div>
  );
}

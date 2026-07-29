"use client";

import { useEffect, useMemo, useState } from "react";
import { ClipboardCopy, Edit, Lightbulb, Zap } from "@/utils/icons";
import {
  suggestCaption,
  type ValidatorIssueInput,
} from "@/utils/suggestCaption";

interface SuggestedCaptionCardProps {
  caption: string;
  validatorIssues?: ValidatorIssueInput[];
  onUseSuggestion: (suggestion: string) => void;
  /** Optional layout classes (e.g. flex-1 in Validation zone) */
  className?: string;
}

const EMPTY_ISSUES: ValidatorIssueInput[] = [];

const CAPTION_INPUT_ID = "ego-checker-caption-input";

function focusCaptionInput(selectAll = false) {
  const el = document.getElementById(
    CAPTION_INPUT_ID
  ) as HTMLTextAreaElement | null;
  if (!el) return;
  el.focus();
  const len = el.value.length;
  if (selectAll) {
    el.setSelectionRange(0, len);
  } else {
    el.setSelectionRange(len, len);
  }
}

/**
 * Suggested Caption card — one-click apply for annotator speed.
 */
export default function SuggestedCaptionCard({
  caption,
  validatorIssues = EMPTY_ISSUES,
  onUseSuggestion,
  className = "",
}: SuggestedCaptionCardProps) {
  const [copied, setCopied] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const result = useMemo(() => {
    try {
      return suggestCaption(caption, validatorIssues);
    } catch {
      return {
        suggestion: "Pick up the [object]",
        suggestions: [
          "Pick up the [object]",
          "Pick up the [object] with the right hand",
          "Pick up the [object] with both hands",
          "Pick up the [object] with the left hand",
        ],
        issues: [],
        objectCandidates: [] as string[],
      };
    }
  }, [caption, validatorIssues]);

  useEffect(() => {
    setDismissed(false);
    setSelectedIndex(0);
  }, [caption, validatorIssues]);

  const activeSuggestion =
    result?.suggestions[selectedIndex] ?? result?.suggestion ?? "";

  function applySuggestion(text: string, selectForEdit = false) {
    if (!text) return;
    onUseSuggestion(text);
    // Focus after React applies the new value
    window.requestAnimationFrame(() => {
      focusCaptionInput(selectForEdit);
    });
  }

  useEffect(() => {
    if (!result || dismissed) return;

    function onKeyDown(e: KeyboardEvent) {
      const meta = e.ctrlKey || e.metaKey;

      if (meta && e.key === "Enter") {
        e.preventDefault();
        applySuggestion(activeSuggestion, false);
        return;
      }

      if (meta && e.shiftKey && (e.key === "C" || e.key === "c")) {
        e.preventDefault();
        void handleCopy();
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        setDismissed(true);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers close over latest suggestion
  }, [result, dismissed, activeSuggestion]);

  async function handleCopy() {
    if (!activeSuggestion) return;
    try {
      await navigator.clipboard.writeText(activeSuggestion);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  if (!result || dismissed) return null;

  const suggestionText = result.suggestion || result.suggestions?.[0] || "";
  const variantList =
    result.suggestions?.length > 0
      ? result.suggestions
      : suggestionText
        ? [suggestionText]
        : [];

  if (
    (result.issues?.length ?? 0) === 0 &&
    (result.objectCandidates?.length ?? 0) === 0 &&
    normalizeEq(suggestionText, caption)
  ) {
    return null;
  }

  if (variantList.length === 0) return null;

  const variants = variantList;

  return (
    <div
      className={`flex min-h-0 max-h-full w-full flex-col overflow-hidden rounded-xl border border-[color:var(--color-accent)]/30 bg-[color:var(--color-surface)] shadow-[0_8px_24px_rgba(0,0,0,0.35)] ${className}`}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-2.5 py-1.5 sm:px-3 sm:py-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.14em] text-[color:var(--color-accent)]">
          <Lightbulb className="h-4 w-4 shrink-0" />
          Suggested Caption
        </p>
        <span className="font-data text-[9px] uppercase tracking-wider text-[color:var(--color-muted)]">
          Click to apply
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain px-2.5 py-1.5 sm:px-3">
        {result.issues.length > 0 && (
          <div>
            <p className="mb-0.5 font-data text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-muted)]">
              Detected Issues
            </p>
            <ul className="space-y-0.5">
              {result.issues.map((issue) => (
                <li
                  key={issue.id}
                  className="text-[13px] leading-snug text-[color:var(--color-warning)]"
                >
                  · {issue.error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.objectCandidates.length > 0 && (
          <div>
            <p className="mb-0.5 font-data text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-muted)]">
              Object matches
            </p>
            <div className="flex flex-wrap gap-1">
              {result.objectCandidates.map((obj) => (
                <span
                  key={obj}
                  className="rounded-full border border-[color:var(--color-primary)]/30 bg-[color:var(--color-primary)]/10 px-2 py-0.5 text-xs text-[color:var(--color-primary-light)]"
                >
                  {obj}
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="mb-0.5 font-data text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-muted)]">
            Suggestions
          </p>
          <div className="space-y-1">
            {variants.map((text, index) => {
              const selected = index === selectedIndex;
              return (
                <button
                  key={`${index}-${text}`}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(index);
                    applySuggestion(text, false);
                  }}
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition ${
                    selected
                      ? "border-[color:var(--color-accent)]/50 bg-[color:var(--color-accent)]/10"
                      : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] hover:border-white/20"
                  }`}
                >
                  <p className="font-data text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-muted)]">
                    Suggestion {index + 1}
                    {index === 0 ? " · primary" : ""}
                  </p>
                  <p className="mt-0.5 font-data text-sm leading-snug text-white">
                    {text}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-white/10 bg-[#0b1220] px-2.5 py-1.5 sm:px-3 sm:py-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applySuggestion(activeSuggestion, false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[color:var(--color-accent)]/40 bg-[color:var(--color-accent)]/15 px-3 py-1.5 text-xs font-medium text-[color:var(--color-accent)] transition hover:bg-[color:var(--color-accent)]/25"
          >
            <Zap className="h-3.5 w-3.5" />
            Apply Suggestion
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-1.5 text-xs text-[color:var(--color-muted)] transition hover:text-white"
          >
            <ClipboardCopy className="h-3.5 w-3.5" />
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={() => applySuggestion(activeSuggestion, true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-1.5 text-xs text-[color:var(--color-muted)] transition hover:text-white"
          >
            <Edit className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>
        <p className="mt-1 font-data text-[9px] text-[color:var(--color-muted)]">
          Click suggestion · Ctrl+Enter apply · Ctrl+Shift+C copy · Esc
        </p>
      </div>
    </div>
  );
}

export { CAPTION_INPUT_ID };

function normalizeEq(a: string, b: string): boolean {
  const n = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/\.+$/, "")
      .replace(/\s+/g, " ");
  return n(a) === n(b);
}

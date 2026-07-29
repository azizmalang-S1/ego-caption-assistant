"use client";

import { useState } from "react";

import { checkCaption as runEgoCheck } from "@/utils/checkCaption";
import { suggestCaption } from "@/utils/suggestCaption";
import { allowedVerbs, actionTemplates } from "@/rule-library/egoCanon";
import PageShell from "@/components/PageShell";
import CheckerCollapsibleWorkspace from "@/components/checker/CheckerCollapsibleWorkspace";
import { CAPTION_INPUT_ID } from "@/components/checker/SuggestedCaptionCard";
import type { CheckerResultView } from "@/components/checker/CheckerResults";

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

/** Detect leading allowed verb for the Analysis "Verb" chip (egoCanon). */
function leadingAllowedVerb(caption: string): string {
  const lower = normalize(caption);
  const sorted = [...allowedVerbs].sort((a, b) => b.length - a.length);
  for (const verb of sorted) {
    const v = normalize(verb);
    if (!lower.startsWith(v)) continue;
    const end = v.length;
    if (end < lower.length && !/[\s.]/.test(lower[end])) continue;
    return verb.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return "None";
}

const DEFAULT_SUGGESTION =
  actionTemplates.oneAction[0]?.replace("[object]", "bottle") ||
  "Pick up the bottle with the right hand";

export default function CaptionCheckerPage() {
  const [caption, setCaption] = useState("");
  const [result, setResult] = useState<CheckerResultView | null>(null);

  function checkCaption() {
    const text = caption.trim();

    if (!text) {
      setResult({
        rule: "None",
        issues: [
          {
            problem: "Empty caption",
            reason: "Caption is empty. Nothing to check.",
            suggestion: "Paste or type a caption to validate.",
          },
        ],
        score: 0,
        suggestion: "",
      });
      return;
    }

    // egoCanon-powered validation (ruleEngine via checkCaption)
    const validation = runEgoCheck(text);

    const issues = validation.issues.map((issue) => ({
      problem: issue.title,
      reason: issue.message,
      suggestion: issue.suggestion,
    }));

    const rule = leadingAllowedVerb(text);

    // Suggested caption from egoCanon-backed assistant (same path as SuggestedCaptionCard)
    const assistant = suggestCaption(
      text,
      issues.map((i) => ({
        problem: i.problem,
        reason: i.reason,
        suggestion: i.suggestion,
      }))
    );

    setResult({
      rule,
      issues,
      score: validation.score,
      suggestion: assistant?.suggestion || DEFAULT_SUGGESTION,
    });
  }

  const charCount = caption.length;
  const wordCount = caption.trim() ? caption.trim().split(/\s+/).length : 0;

  return (
    <PageShell
      maxWidth="full"
      className="checker-workspace !flex h-[calc(100vh-3.5rem)] !max-h-[calc(100vh-3.5rem)] !flex-col !overflow-hidden !p-2 sm:!p-3"
    >
      <CheckerCollapsibleWorkspace
        caption={caption}
        onCaptionChange={setCaption}
        onCheck={checkCaption}
        result={result}
        onApplySuggestion={(next) => {
          setCaption(next);
          window.requestAnimationFrame(() => {
            const el = document.getElementById(
              CAPTION_INPUT_ID
            ) as HTMLTextAreaElement | null;
            el?.focus();
            if (el) {
              const len = el.value.length;
              el.setSelectionRange(len, len);
            }
          });
        }}
        wordCount={wordCount}
        charCount={charCount}
      />
    </PageShell>
  );
}

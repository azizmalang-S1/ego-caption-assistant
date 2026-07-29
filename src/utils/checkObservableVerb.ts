import {
  allowedVerbs,
  forbiddenVerbs,
  verbCorrections,
  subgoalRules,
} from "@/rule-library/egoCanon";
import type { Issue } from "@/types/rule";

const ALLOWED_SORTED = [...allowedVerbs].sort((a, b) => b.length - a.length);
const FORBIDDEN_SORTED = [...forbiddenVerbs].sort((a, b) => b.length - a.length);

function startsWithVerb(text: string, verb: string): boolean {
  if (!text.startsWith(verb)) return false;
  const end = verb.length;
  return end >= text.length || /[\s.]/.test(text[end]);
}

function leadingForbidden(text: string): string | null {
  for (const word of FORBIDDEN_SORTED) {
    if (startsWithVerb(text, word)) return word;
  }
  return null;
}

function leadingAllowed(text: string): string | null {
  for (const verb of ALLOWED_SORTED) {
    if (startsWithVerb(text, verb)) return verb;
  }
  return null;
}

function leadingCorrection(text: string): { from: string; to: string[] } | null {
  const keys = Object.keys(verbCorrections).sort((a, b) => b.length - a.length);
  for (const from of keys) {
    if (startsWithVerb(text, from)) {
      return { from, to: verbCorrections[from] };
    }
  }
  return null;
}

export function checkObservableVerb(caption: string): Issue[] {
  const issues: Issue[] = [];

  if (!subgoalRules.startsWithObservableVerb) return issues;

  const text = caption.trim().toLowerCase().replace(/\s+/g, " ");
  if (!text) return issues;

  const forbidden = leadingForbidden(text);
  if (forbidden) {
    issues.push({
      id: 3,
      title: "Forbidden Starting Verb",
      severity: "error",
      message: `Caption starts with forbidden verb "${forbidden}".`,
      suggestion: "Replace with an approved physical action verb (Pick up, Put, Fold, …).",
    });
    return issues;
  }

  const correction = leadingCorrection(text);
  if (correction) {
    const replacements = correction.to
      .map((t) => t.replace(/\b\w/g, (c) => c.toUpperCase()))
      .join('" or "');
    issues.push({
      id: 3,
      title: "Invalid Starting Verb",
      severity: "error",
      message: `"${correction.from}" is not an allowed EGO verb.`,
      suggestion:
        correction.from === "grab"
          ? 'Use "Pick up" instead of "Grab".'
          : correction.from === "transfer"
            ? 'Use "Move" or "Pass" instead of "Transfer" based on the visible action.'
            : `Use "${replacements}" instead.`,
    });
    return issues;
  }

  if (!leadingAllowed(text)) {
    issues.push({
      id: 3,
      title: "Invalid Starting Verb",
      severity: "error",
      message: "Caption should start with an allowed EGO verb.",
      suggestion: "Start the caption with an approved physical action (Pick up, Put, Fold, …).",
    });
  }

  return issues;
}

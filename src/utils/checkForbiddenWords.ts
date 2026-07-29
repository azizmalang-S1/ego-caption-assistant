import { forbiddenVerbs } from "@/rule-library/egoCanon";
import type { Issue } from "@/types/rule";

/** Longest-first so multi-word phrases like "reach for" match first. */
const FORBIDDEN_SORTED = [...forbiddenVerbs].sort((a, b) => b.length - a.length);

function containsForbiddenWord(text: string): string | null {
  const lower = text.toLowerCase();
  for (const word of FORBIDDEN_SORTED) {
    if (!word) continue;
    if (word.includes(" ")) {
      if (lower.includes(word)) return word;
      continue;
    }
    const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
    if (re.test(lower)) return word;
  }
  return null;
}

export function checkForbiddenWords(caption: string): Issue[] {
  const issues: Issue[] = [];
  const hit = containsForbiddenWord(caption);

  if (hit) {
    issues.push({
      id: 2,
      title: "Forbidden Word",
      severity: "error",
      message: `Caption contains a forbidden word ("${hit}").`,
      suggestion: "Replace the forbidden word with an observable physical action.",
    });
  }

  return issues;
}

import { forbiddenWords } from "@/rule-library/forbiddenWords";
import type { Issue } from "@/types/rule";

export function checkForbiddenWords(caption: string): Issue[] {
  const issues: Issue[] = [];

  const text = caption.toLowerCase();

  if (forbiddenWords.some((word) => text.includes(word))) {
    issues.push({
      id: 2,
      title: "Forbidden Word",
      severity: "error",
      message: "Caption contains a forbidden word.",
      suggestion: "Replace the forbidden word with an observable action.",
    });
  }

  return issues;
}
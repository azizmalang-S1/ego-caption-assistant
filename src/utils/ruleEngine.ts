import { forbiddenWords } from "@/rule-library/forbiddenWords";
import { observableVerbs } from "@/rule-library/observableVerbs";
import { subgoalRules } from "@/rule-library/subgoalRules";
import type { Issue } from "@/types/rule";

export function ruleEngine(caption: string): Issue[] {
  const issues: Issue[] = [];

  const text = caption.trim().toLowerCase();

  // Empty caption
  if (!text) {
    issues.push({
      id: 1,
      title: "Empty Caption",
      severity: "error",
      message: "Caption cannot be empty.",
      suggestion: "Enter a valid subgoal caption.",
    });

    return issues;
  }

  // Forbidden words
  if (
    subgoalRules.allowForbiddenWords === false &&
    forbiddenWords.some((word) => text.includes(word))
  ) {
    issues.push({
      id: 2,
      title: "Forbidden Word",
      severity: "error",
      message: "Caption contains a forbidden word.",
      suggestion: "Replace the forbidden word with an observable action.",
    });
  }

  // Starts with observable verb
  if (
    subgoalRules.startsWithObservableVerb &&
    !observableVerbs.some((verb) => text.startsWith(verb))
  ) {
    issues.push({
      id: 3,
      title: "Invalid Starting Verb",
      severity: "error",
      message: "Caption should start with an observable verb.",
      suggestion: "Start the caption with an observable action.",
    });
  }

  // Period check
  if (!subgoalRules.allowPeriod && text.endsWith(".")) {
    issues.push({
      id: 4,
      title: "Period Not Allowed",
      severity: "warning",
      message: "Subgoal captions should not end with a period.",
      suggestion: "Remove the period at the end.",
    });
  }

  return issues;
}
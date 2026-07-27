import { observableVerbs } from "@/rule-library/observableVerbs";
import { subgoalRules } from "@/rule-library/subgoalRules";
import type { Issue } from "@/types/rule";

export function checkObservableVerb(caption: string): Issue[] {
  const issues: Issue[] = [];

  const text = caption.trim().toLowerCase();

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

  return issues;
}
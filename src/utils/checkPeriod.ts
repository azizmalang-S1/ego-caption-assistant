import { subgoalRules } from "@/rule-library/subgoalRules";
import type { Issue } from "@/types/rule";

export function checkPeriod(caption: string): Issue[] {
  const issues: Issue[] = [];

  if (
    !subgoalRules.allowPeriod &&
    caption.trim().endsWith(".")
  ) {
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
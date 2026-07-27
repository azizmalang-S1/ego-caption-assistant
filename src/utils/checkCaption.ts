import { rules } from "@/data/rules";
import { CheckResult, Issue } from "@/types/rule";

export function checkCaption(caption: string): CheckResult {
  const issues: Issue[] = [];

  for (const rule of rules) {
    if (!rule.check(caption)) continue;

    issues.push({
      id: rule.id,
      title: rule.title,
      severity: rule.severity,
      message: rule.message,
      suggestion:
        typeof rule.suggestion === "function"
          ? rule.suggestion(caption)
          : rule.suggestion,
    });
  }

  let score = 100;

  for (const issue of issues) {
    switch (issue.severity) {
      case "error":
        score -= 25;
        break;

      case "warning":
        score -= 10;
        break;

      case "info":
        score -= 5;
        break;
    }
  }

  score = Math.max(0, score);

  return {
    score,
    status:
      issues.length === 0
        ? "✅ Excellent!"
        : "⚠️ Issues Found",
    issues,
  };
}
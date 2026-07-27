import { ruleEngine } from "@/utils/ruleEngine";
import { CheckResult } from "@/types/rule";
import { scoreRules } from "@/rule-library/scoreRules";

export function checkCaption(caption: string): CheckResult {
  const issues = ruleEngine(caption);

  let score = scoreRules.initialScore;

  for (const issue of issues) {
    switch (issue.severity) {
      case "error":
        score -= scoreRules.deductions.error;
        break;

      case "warning":
        score -= scoreRules.deductions.warning;
        break;

      case "info":
        score -= scoreRules.deductions.info;
        break;
    }
  }

  score = Math.max(scoreRules.minimumScore, score);

  return {
    score,
    status: issues.length === 0 ? "✅ Excellent!" : "⚠️ Issues Found",
    issues,
  };
}
import { destinationRules } from "@/rule-library/destinationRules";
import type { Issue } from "@/types/rule";

export function checkDestination(caption: string): Issue[] {
  const issues: Issue[] = [];

  const text = caption.trim().toLowerCase();

  const needsDestination = destinationRules.placementVerbs.some((verb) =>
    text.startsWith(verb)
  );

  if (!needsDestination) {
    return issues;
  }

  const hasDestination = destinationRules.destinationKeywords.some((keyword) =>
    text.includes(` ${keyword} `)
  );

  if (!hasDestination) {
    issues.push({
      id: 5,
      title: "Missing Destination",
      severity: "error",
      message: "Placement actions should include a destination.",
      suggestion: "Specify where the object is placed.",
    });
  }

  return issues;
}
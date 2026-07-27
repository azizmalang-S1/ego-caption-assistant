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

  // Missing destination
  const placementVerbs = [
    "put",
    "place",
    "set",
    "hang",
    "insert",
    "stack",
  ];

  const destinationKeywords = [
    " on ",
    " onto ",
    " in ",
    " into ",
    " inside ",
    " over ",
    " under ",
    " beside ",
    " next to ",
  ];

  const requiresDestination = placementVerbs.some((verb) =>
    text.startsWith(verb)
  );

  if (requiresDestination) {
    const hasDestination = destinationKeywords.some((keyword) =>
      text.includes(keyword)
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
  }

  // Missing hand
  const handRequiredVerbs = [
    "pick up",
    "put",
    "place",
    "hold",
    "lift",
    "remove",
    "insert",
    "pour",
    "spread",
    "wipe",
  ];

  const requiresHand = handRequiredVerbs.some((verb) =>
    text.startsWith(verb)
  );

  const hasHand =
    text.includes("with the left hand") ||
    text.includes("with the right hand") ||
    text.includes("with both hands");

  if (requiresHand && !hasHand) {
    issues.push({
      id: 6,
      title: "Missing Hand",
      severity: "warning",
      message: "The acting hand is not specified.",
      suggestion: "Specify the left hand, right hand, or both hands.",
    });
  }  // Generic object
  const genericObjects = [
    "item",
    "object",
    "thing",
    "stuff",
    "material",
    "equipment",
    "tool",
    "container",
  ];

  const hasGenericObject = genericObjects.some((object) =>
    text.includes(` ${object}`)
  );

  if (hasGenericObject) {
    issues.push({
      id: 7,
      title: "Generic Object",
      severity: "warning",
      message: "Caption uses a generic object name.",
      suggestion: "Use the specific object instead.",
    });
  }// Pronoun detection
const pronouns = [
  "it",
  "them",
  "this",
  "that",
  "these",
  "those",
];

const hasPronoun = pronouns.some((pronoun) =>
  text.split(/\s+/).includes(pronoun)
);

if (hasPronoun) {
  issues.push({
    id: 8,
    title: "Pronoun Detected",
    severity: "warning",
    message: "Caption contains a pronoun.",
    suggestion: "Replace the pronoun with the specific object name.",
  });
}

  return issues;
}
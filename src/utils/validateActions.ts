import { verbs } from "@/data/verbs";
import { checkPronoun } from "@/utils/checkPronoun";
import {
  forbiddenVerbs,
  allowedVerbs,
  verbCorrections,
  placementVerbs,
  destinationRules,
  handRules,
} from "@/rule-library/egoCanon";

interface Action {
  id: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}

interface Issue {
  type: "error" | "warning";
  message: string;
}

const FORBIDDEN_SET = new Set(forbiddenVerbs.map((v) => v.toLowerCase()));
const ALLOWED_SET = new Set(allowedVerbs.map((v) => v.toLowerCase()));
const PLACEMENT_SET = new Set(placementVerbs.map((v) => v.toLowerCase()));
const VALID_HAND_TOKENS = new Set(["right", "left", "both"]);

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

export function validateActions(actions: Action[]): Issue[] {
  const issues: Issue[] = [];

  actions.forEach((action, index) => {
    const verbLower = normalize(action.verb);
    const verbRule = verbs.find(
      (item) => item.name.toLowerCase() === verbLower
    );

    // --- Verb check ---
    if (!action.verb) {
      issues.push({
        type: "error",
        message: `Action ${index + 1}: Missing verb`,
      });
      return;
    }

    // --- Forbidden verbs (egoCanon / Master) ---
    if (FORBIDDEN_SET.has(verbLower)) {
      issues.push({
        type: "error",
        message: `"${action.verb}" is a forbidden verb per EGO Master rules`,
      });
    } else if (verbCorrections[verbLower]) {
      const targets = verbCorrections[verbLower]
        .map((t) => t.replace(/\b\w/g, (c) => c.toUpperCase()))
        .join('" or "');
      issues.push({
        type: "error",
        message:
          verbLower === "grab"
            ? `"Grab" is not allowed — use "Pick up"`
            : verbLower === "transfer"
              ? `"Transfer" is not allowed — use "Move" or "Pass" based on the visible action`
              : `"${action.verb}" is not allowed — use "${targets}"`,
      });
    } else if (verbLower && !ALLOWED_SET.has(verbLower)) {
      issues.push({
        type: "error",
        message: `"${action.verb}" is not an allowed EGO verb`,
      });
    }

    // --- Verb must be imperative ---
    if (verbLower.endsWith("ing")) {
      issues.push({
        type: "error",
        message: `"${action.verb}" must be imperative (no -ing). Use "${verbLower.replace(/ing$/, "")}" instead`,
      });
    }

    // --- Hand: never invent; validate only when provided ---
    const handToken = normalize(action.hand);
    if (handToken) {
      if (!VALID_HAND_TOKENS.has(handToken)) {
        issues.push({
          type: "error",
          message: `Invalid hand "${action.hand}". Use right, left, or both (${handRules.validHands.join(", ")}).`,
        });
      }
      if (handToken === "both" && handRules.allowBothHands === false) {
        issues.push({
          type: "error",
          message: `"with both hands" is not allowed by current hand rules`,
        });
      }
    } else if (verbRule?.needsHand && handRules.includeVisibleHand) {
      // Flag missing hand when the verb library requires it — do not invent a value
      issues.push({
        type: "error",
        message: `${action.verb}: hand is required when visible (left, right, or both) — do not guess`,
      });
    }

    // --- First action must have object ---
    if (index === 0 && !action.object && action.reference !== "it") {
      issues.push({
        type: "error",
        message: "First action needs an object name",
      });
    }

    // --- Destination (egoCanon placement verbs) — do not invent ---
    const requiresDestination =
      destinationRules.requireDestinationForPlacement &&
      (PLACEMENT_SET.has(verbLower) || !!verbRule?.needsLocation);

    if (requiresDestination && !action.location) {
      issues.push({
        type: "error",
        message: `${action.verb} requires a destination (on = surface, into = container). Do not invent one.`,
      });
    }

    // --- Object descriptions ---
    if (action.object && action.object.length > 30) {
      issues.push({
        type: "warning",
        message: "Object description is too long. Keep it minimally descriptive",
      });
    }

    if (index > 0 && !action.reference && !action.object) {
      issues.push({
        type: "warning",
        message: `Action ${index + 1}: Missing reference or object`,
      });
    }
  });

  issues.push(...checkPronoun(actions));

  return issues;
}

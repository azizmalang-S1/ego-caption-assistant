import { verbs } from "@/data/verbs";
import { checkPronoun } from "@/utils/checkPronoun";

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

// Per EGO spec: banned verbs from the prohibited list
const BANNED_VERBS = [
  "analyze", "assess", "browse", "check", "choose", "compare", "confirm",
  "count", "detail", "disengage", "ensure", "examine", "fine tune", "finesse",
  "group", "inspect", "look", "match", "measure", "monitor", "observe",
  "organize", "portion", "prepare", "reach for", "refine", "review", "rummage",
  "search", "select", "survey", "test", "tune", "verify", "view", "weigh",
  "begin", "complete", "continue", "finalize", "finish", "initiate", "maintain",
  "start", "assemble", "fix", "handle", "manipulate", "pace", "perform",
  "rearrange", "work", "unhang", "retrieve", "adjust", "additional", "again",
  "another", "current", "extra", "final", "further", "more", "new", "old",
  "other", "remaining", "specific",
];

export function validateActions(actions: Action[]): Issue[] {
  const issues: Issue[] = [];

  actions.forEach((action, index) => {
    const verbLower = action.verb.toLowerCase();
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

    // --- Banned verb check (EGO spec) ---
    if (BANNED_VERBS.includes(verbLower)) {
      issues.push({
        type: "error",
        message: `"${action.verb}" is a banned verb per EGO specification`,
      });
    }

    // --- Verb must be imperative (EGO spec) ---
    if (verbLower.endsWith("ing")) {
      issues.push({
        type: "error",
        message: `"${action.verb}" must be imperative (no -ing). Use "${verbLower.replace(/ing$/, "")}" instead`,
      });
    }
    if (verbLower.endsWith("s") && verbLower !== "press" && verbLower !== "toss") {
      // crude check for 3rd person singular
      const stem = verbLower.endsWith("es") ? verbLower.slice(0, -2) : verbLower.slice(0, -1);
      if (verbs.some((v) => v.name.toLowerCase() === stem)) {
        issues.push({
          type: "error",
          message: `"${action.verb}" is in third person. Use imperative "${stem}" instead`,
        });
      }
    }

    // --- Hand required per EGO spec ---
    if (verbRule?.needsHand && !action.hand) {
      issues.push({
        type: "error",
        message: `${action.verb}: every subgoal must name a hand (left, right, or both)`,
      });
    }

    // --- First action must have object ---
    if (index === 0 && !action.object) {
      issues.push({
        type: "error",
        message: "First action needs an object name",
      });
    }

    // --- Location requirement ---
    if (verbRule?.needsLocation && !action.location) {
      issues.push({
        type: "error",
        message: `${action.verb} requires a destination (EGO: every "Put" action needs a destination)`,
      });
    }

    // --- Object descriptions per EGO spec ---
    if (action.object && action.object.length > 30) {
      issues.push({
        type: "warning",
        message: "Object description is too long. Keep it minimally descriptive",
      });
    }

    // --- Pronoun checks for subsequent actions ---
    if (index > 0 && !action.reference && !action.object) {
      issues.push({
        type: "warning",
        message: `Action ${index + 1}: Missing reference or object`,
      });
    }
  });

  // Pronoun rules
  const pronounIssues = checkPronoun(actions);
  issues.push(...pronounIssues);

  return issues;
}

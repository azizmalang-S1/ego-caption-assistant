import { pronounRules } from "@/rule-library/egoCanon";

interface Action {
  id: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}

interface PronounIssue {
  type: "error" | "warning";
  message: string;
}

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

/**
 * Master pronoun rules:
 * - "it" allowed when the same concrete object clearly continues
 * - Reject ambiguous pronouns
 * - Do not reject valid same-object continuation
 */
export function checkPronoun(actions: Action[]): PronounIssue[] {
  const issues: PronounIssue[] = [];
  if (actions.length === 0) return issues;

  let lastKnownObject = "";
  const distinctObjects = new Set<string>();

  actions.forEach((action, index) => {
    const reference = normalize(action.reference || "");
    const objectName = normalize(action.object || "");

    if (index === 0) {
      if (objectName) {
        lastKnownObject = objectName;
        distinctObjects.add(objectName);
      }
      if (reference === "it" || reference === "them") {
        issues.push({
          type: "error",
          message: "First action cannot use a pronoun — name the object.",
        });
      }
      return;
    }

    // --- "it" (Master: same-object continuation) ---
    if (reference === "it") {
      if (!pronounRules.allowSameObjectIt) {
        issues.push({
          type: "error",
          message: "Pronouns are not allowed — use the specific object name.",
        });
        return;
      }

      if (!lastKnownObject) {
        issues.push({
          type: "error",
          message: "Pronoun 'it' has no prior object reference.",
        });
        return;
      }

      // Ambiguous if multiple different objects already appeared
      if (
        pronounRules.forbidAmbiguousIt &&
        distinctObjects.size > 1
      ) {
        issues.push({
          type: "error",
          message:
            "Pronoun 'it' is ambiguous because multiple objects are active. Repeat the object name.",
        });
        return;
      }

      // Explicit different object while using "it"
      if (
        objectName &&
        objectName !== lastKnownObject &&
        pronounRules.requireFullNameOnObjectChange
      ) {
        issues.push({
          type: "error",
          message: `Pronoun 'it' cannot refer to a different object ("${action.object}"). Use the full object name.`,
        });
        return;
      }

      // Ambiguous destination patterns like "beside it" / nested "it"
      const loc = normalize(action.location || "");
      if (
        /\b(beside|near|by)\s+it\b/.test(loc) ||
        loc === "it" ||
        /\bit\b/.test(loc)
      ) {
        issues.push({
          type: "error",
          message:
            "Ambiguous pronoun destination (e.g. \"beside it\"). Name the destination clearly.",
        });
      }

      // Valid same-object "it" — keep lastKnownObject
      return;
    }

    // --- "them" / other invalid standalone pronouns ---
    if (
      reference === "them" ||
      (pronounRules.invalidStandaloneObjects as readonly string[]).includes(
        reference
      )
    ) {
      issues.push({
        type: "error",
        message: `Pronoun "${action.reference}" is not allowed — use a specific object name.`,
      });
      return;
    }

    if (objectName) {
      lastKnownObject = objectName;
      distinctObjects.add(objectName);
    }
  });

  return issues;
}

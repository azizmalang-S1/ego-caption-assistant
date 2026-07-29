import {
  forbiddenVerbs,
  allowedVerbs,
  verbCorrections,
  placementVerbs,
  destinationRules,
  handRules,
  handPhrases,
  connectors,
  maxActions,
  objectRules,
  actionTemplates,
} from "@/rule-library/egoCanon";
import { needsLocation } from "@/utils/needsLocation";
import { PHASE3B_SEQUENCE_TEMPLATES } from "@/utils/builderCaptionHelpers";

interface Action {
  id: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}

const FORBIDDEN_SET = new Set(forbiddenVerbs.map((v) => v.toLowerCase()));
const ALLOWED_SET = new Set(allowedVerbs.map((v) => v.toLowerCase()));

/** Verbs that commonly use both hands in Action Library templates. */
const BOTH_HAND_HINT_VERBS = (() => {
  const found = new Set<string>();
  const pools = [
    ...actionTemplates.oneAction,
    ...actionTemplates.twoActions,
    ...actionTemplates.threeActions,
    ...PHASE3B_SEQUENCE_TEMPLATES.map((s) => s.pattern),
  ];
  for (const tmpl of pools) {
    const lower = tmpl.toLowerCase();
    if (!lower.includes("both hands")) continue;
    // Capture verb immediately before "the [object] with both hands" or similar
    const match = lower.match(
      /\b([a-z]+(?:\s+[a-z]+)?)\s+the\s+(?:\[[^\]]+\]|\w+)\s+with both hands/
    );
    if (match) found.add(match[1].trim());
  }
  // Stable fallbacks seen in Action Library fold/carry patterns
  found.add("fold");
  found.add("carry");
  found.add("roll");
  found.add("stack");
  return found;
})();

function normalizeVerb(verb: string): string {
  return verb.toLowerCase().trim().replace(/\s+/g, " ");
}

/** Master verb corrections: Grab → Pick up; Transfer → Move / Pass */
function correctionHint(verb: string, location: string): string | null {
  const v = normalizeVerb(verb);
  const targets = verbCorrections[v];
  if (!targets || targets.length === 0) return null;

  if (v === "grab") {
    return `Use "Pick up" instead of "Grab"`;
  }
  if (v === "transfer") {
    const loc = location.toLowerCase();
    const preferPass =
      loc.includes("hand") || loc.includes("left") || loc.includes("right");
    const choice = preferPass ? "Pass" : "Move";
    return `Use "${choice}" instead of "Transfer" (Master: Transfer → Move / Pass)`;
  }
  const labeled = targets.map((t) => t.replace(/\b\w/g, (c) => c.toUpperCase()));
  return `Use "${labeled.join('" or "')}" instead of "${verb}"`;
}

function actionNeedsDestination(verb: string): boolean {
  const v = normalizeVerb(verb);
  if (needsLocation(v)) return true;
  if (
    destinationRules.requireDestinationForPlacement &&
    (placementVerbs.includes(v) ||
      (destinationRules.corePlacementVerbs as readonly string[]).includes(v))
  ) {
    return true;
  }
  return false;
}

export function smartAssistant(actions: Action[]): {
  suggestions: string[];
  objectSuggestions: string[];
} {
  const suggestions: string[] = [];
  const objectSuggestions: string[] = [];

  if (actions.length > maxActions) {
    suggestions.push(
      `🔴 Max ${maxActions} actions per subgoal (egoCanon.maxActions)`
    );
  }

  actions.forEach((action) => {
    const verb = normalizeVerb(action.verb);
    const idx = action.id;

    // --- Forbidden / allowed verb check (egoCanon only) ---
    if (FORBIDDEN_SET.has(verb)) {
      suggestions.push(
        `🔴 "${action.verb}" is forbidden. Use a specific physical action verb (Pick up, Put, Fold, Wipe, etc.)`
      );
    } else {
      const hint = correctionHint(action.verb, action.location || "");
      if (hint) {
        suggestions.push(`🔴 ${hint}`);
      } else if (verb && !ALLOWED_SET.has(verb)) {
        suggestions.push(
          `🔴 "${action.verb}" is not an allowed EGO verb. Use an approved physical action.`
        );
      }
    }

    // --- Object required (egoCanon.objectRules) ---
    if (objectRules.requireObject && !action.object) {
      suggestions.push(
        `⚠️ Action ${idx}: name the object. EGO: "Verb + the + Object + Destination + hand"`
      );
    }

    // --- Hand required when handRules ask for visible hand ---
    if (handRules.includeVisibleHand !== false && !action.hand) {
      const examples =
        (handRules.validHands || handPhrases).slice(0, 3).join(", ") ||
        "with the right hand";
      suggestions.push(
        `⚠️ Action ${idx}: every subgoal must name a hand (${examples})`
      );
    }

    // --- Destination required (egoCanon placement / needsLocation) ---
    if (actionNeedsDestination(verb) && !action.location) {
      suggestions.push(
        `⚠️ "${action.verb}" needs a destination (e.g. "on the table", "into the cup")`
      );
    }

    // --- "Both hands" check from Action Library patterns ---
    if (
      action.hand === "both" &&
      handRules.allowBothHands !== false &&
      verb &&
      !BOTH_HAND_HINT_VERBS.has(verb)
    ) {
      suggestions.push(
        `💡 "${action.verb}" with both hands: if hands do different things, separate them (e.g. "Hold with left, Pick up with right")`
      );
    }

    // --- Verb form: imperative (no -ing) ---
    if (verb.endsWith("ing")) {
      const stem = verb.replace(/ing$/, "");
      suggestions.push(`🔴 "${action.verb}" must be imperative. Use "${stem}" instead`);
    }

    // --- Object too verbose ---
    if (action.object && action.object.split(" ").length > 4) {
      suggestions.push(
        "💡 Object description too long. Keep it minimally descriptive per EGO spec"
      );
    }
  });

  // --- Suggest objects for the first verb ---
  const firstVerb = normalizeVerb(actions[0]?.verb || "");
  const lookupVerb =
    firstVerb === "grab"
      ? "pick up"
      : firstVerb === "transfer"
        ? "move"
        : firstVerb;
  if (lookupVerb && !actions[0]?.object) {
    // Soft object hints from Action Library template nouns are not available;
    // keep lightweight common-object prompts without a second verb list.
    objectSuggestions.push(
      ...["bottle", "cup", "plate", "towel", "shirt", "book", "box", "spoon", "key", "pen"]
    );
  }

  // --- Multi-action sequence hints from Action Library templates ---
  if (actions.length >= 2) {
    const verbs = actions.map((a) => {
      const v = normalizeVerb(a.verb);
      if (v === "grab") return "pick up";
      if (v === "transfer") return "move";
      return v;
    });

    const matchesLibrary = PHASE3B_SEQUENCE_TEMPLATES.some(
      (spec) =>
        spec.verbs.length === verbs.length &&
        spec.verbs.every((sv, i) => sv === verbs[i])
    );

    if (matchesLibrary) {
      suggestions.push(
        "💡 Verb sequence matches an Action Library template — keep object/hand/destination consistent"
      );
    } else {
      const hasPickUp = verbs.includes("pick up");
      const hasPut = verbs.includes("put");
      const hasMoveOrPass = verbs.includes("move") || verbs.includes("pass");
      if (hasPickUp && hasPut && !hasMoveOrPass && actions.length === 2) {
        suggestions.push(
          connectors.forbidThen
            ? '💡 Optional middle action: Pick up → Move / Pass → Put (max 3; join with "and", never "then")'
            : "💡 Optional middle action: Pick up → Move / Pass → Put (max 3 actions per subgoal)"
        );
      }
    }
  }

  return { suggestions, objectSuggestions };
}

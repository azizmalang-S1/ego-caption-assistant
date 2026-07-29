import type { AICaptionInput, AICaptionResult } from "@/types/ai";
import { generateCaption } from "@/utils/generateCaption";
import { formatCaption } from "@/utils/formatCaption";
import { checkCaption } from "@/utils/checkCaption";
import {
  verbCorrections,
  placementVerbs,
  destinationRules,
  preferredDestinationPreposition,
} from "@/rule-library/egoCanon";
import { needsLocation } from "@/utils/needsLocation";

/**
 * Whether AI should attach a camera-derived location for this verb.
 * Source: egoCanon placement rules + needsLocation (verbs.ts metadata).
 */
function verbNeedsDestination(verb: string): boolean {
  const value = verb.toLowerCase().trim();
  if (!value) return false;
  if (needsLocation(value)) return true;
  if (
    destinationRules.requireDestinationForPlacement &&
    (placementVerbs.includes(value) ||
      (destinationRules.corePlacementVerbs as readonly string[]).includes(value))
  ) {
    return true;
  }
  return false;
}

/** Apply Master corrections (Grab → Pick up; Transfer → Move / Pass). */
function resolveAiVerb(verb: string, location: string): string {
  const v = verb.toLowerCase().trim().replace(/\s+/g, " ");
  const corrections = verbCorrections[v];
  if (!corrections?.length) return verb;

  if (v === "grab") return "Pick up";
  if (v === "transfer") {
    const loc = location.toLowerCase();
    const preferPass =
      loc.includes("hand") || loc.includes("left") || loc.includes("right");
    return preferPass ? "Pass" : "Move";
  }
  const chosen = corrections[0];
  return chosen.charAt(0).toUpperCase() + chosen.slice(1);
}

/**
 * Generate an EGO-compliant caption from AI-detected object data.
 *
 * Flow:
 * 1. Construct an Action[] from the user's verb/hand + detected object info
 * 2. Determine whether to include location based on egoCanon placement rules
 * 3. Run through existing generateCaption() (Builder core — unchanged)
 * 4. Run through existing checkCaption() for EGO validation
 * 5. Return caption + score + issues
 *
 * Key behavior:
 * - For Pick Up / Remove / Hold: no location is added.
 * - For Put / Place / Pour / Insert / Stack / Hang / Move: location is added
 *   from camera position info when available.
 * - No hardcoded surface names ("table") — only the position descriptor is used.
 * - Color is included when detected (AI identity signal).
 */
export function generateFromAI(input: AICaptionInput): AICaptionResult {
  const { verb, hand, selectedObject } = input;

  // Determine the object name: prefer matchedObject from objects.ts, fall back to raw label
  const objectName = selectedObject.matchedObject || selectedObject.label;

  // If we detected a color, prepend it as a descriptor
  const objectDisplay = selectedObject.color
    ? `${selectedObject.color} ${objectName}`
    : objectName;

  // Build location string ONLY for verbs that need a destination (egoCanon)
  let location = "";
  if (verbNeedsDestination(verb) && selectedObject.position) {
    const pos = selectedObject.position;
    if (pos === "left") location = "left side";
    else if (pos === "right") location = "right side";
    else if (pos === "top") location = "top";
    else if (pos === "bottom") location = "bottom";
    else if (pos === "center") location = "center";
    else if (pos === "top-left") location = "upper-left";
    else if (pos === "top-right") location = "upper-right";
    else if (pos === "bottom-left") location = "lower-left";
    else if (pos === "bottom-right") location = "lower-right";
  }

  const resolvedVerb = resolveAiVerb(verb, location);

  // Build a single action (most AI captions use 1 action for simplicity)
  const actions = [
    {
      id: 1,
      verb: resolvedVerb,
      object: objectDisplay,
      hand,
      reference: "object",
      location,
    },
  ];

  // Generate via existing Builder engine (do not change generateCaption internals here)
  const rawCaption = generateCaption(actions);

  // Format per EGO rules
  let caption = formatCaption(rawCaption);

  // Align placement preposition when a concrete destination noun is present
  if (location && verbNeedsDestination(resolvedVerb)) {
    const prep = preferredDestinationPreposition(location);
    caption = caption.replace(
      new RegExp(
        `\\b(on|into|to|from)\\s+the\\s+${location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
        "gi"
      ),
      `${prep} the ${location}`
    );
  }

  const validation = checkCaption(caption);

  return {
    caption,
    score: validation.score,
    status: validation.status,
    issues: validation.issues,
  };
}

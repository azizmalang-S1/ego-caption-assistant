import type { AICaptionInput, AICaptionResult } from "@/types/ai";
import { generateCaption } from "@/utils/generateCaption";
import { formatCaption } from "@/utils/formatCaption";
import { checkCaption } from "@/utils/checkCaption";

/**
 * Verbs that need a destination/position phrase.
 * For these verbs, the AI location data from camera position is included.
 */
const VERBS_NEED_DESTINATION = new Set([
  "put",
  "place",
  "set down",
  "pour",
  "insert",
  "stack",
  "hang",
  "move",
  "push",
  "pull",
  "slide",
  "transfer",
  "scoop",
  "spread",
  "carry",
  "plug",
  "attach",
]);

/**
 * Generate an EGO-compliant caption from AI-detected object data.
 *
 * Flow:
 * 1. Construct an Action[] from the user's verb/hand + detected object info
 * 2. Determine whether to include location based on verb type
 * 3. Run through existing generateCaption()
 * 4. Run through existing checkCaption() for EGO validation
 * 5. Return caption + score + issues
 *
 * Key behaviour:
 * - For Pick Up / Grab / Remove / Hold: no location is added.
 *   The example "Pick up the black cable with the left hand" is the target.
 * - For Put / Place / Pour / Insert / Stack / Hang / Move: location is added
 *   from camera position info when available.
 * - No hardcoded surface names ("table") — only the position descriptor is used.
 * - Color is always included when detected.
 */
export function generateFromAI(input: AICaptionInput): AICaptionResult {
  const { verb, hand, selectedObject } = input;
  const verbLower = verb.toLowerCase();

  // Determine the object name: prefer matchedObject from objects.ts, fall back to raw label
  const objectName = selectedObject.matchedObject || selectedObject.label;

  // If we detected a color, prepend it as a descriptor
  // E.g. "black cable" instead of just "cable"
  const objectDisplay = selectedObject.color
    ? `${selectedObject.color} ${objectName}`
    : objectName;

  // Build location string ONLY for verbs that need a destination
  // Camera position analysis gives spatial hints ("left side of frame"),
  // but for Pick Up/Grab/Remove we don't infer a source surface.
  let location = "";
  if (VERBS_NEED_DESTINATION.has(verbLower) && selectedObject.position) {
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

  // Build a single action (most AI captions use 1 action for simplicity)
  const actions = [
    {
      id: 1,
      verb,
      object: objectDisplay,
      hand,
      reference: "object",
      location,
    },
  ];

  // Generate the caption using the existing engine
  const rawCaption = generateCaption(actions);

  // Format per EGO rules (first letter uppercase, rest lowercase, no period, etc.)
  const caption = formatCaption(rawCaption);

  // Validate against existing EGO rules
  const validation = checkCaption(caption);

  return {
    caption,
    score: validation.score,
    status: validation.status,
    issues: validation.issues,
  };
}

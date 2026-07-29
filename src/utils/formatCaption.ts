/**
 * EGO Caption Formatting Engine
 * Source of truth: egoCanon (connectors, allowed/forbidden verbs, hands, destinations).
 */

import {
  allowedVerbs,
  connectors,
  forbiddenVerbs,
  handPhrases,
  maxActions,
  objectRules,
  placementVerbs,
  preferredDestinationPreposition,
} from "@/rule-library/egoCanon";

/** Multi-word allowed verbs derived from egoCanon (e.g. "pick up", "take off"). */
const MULTI_WORD_VERBS = new Set(
  allowedVerbs.filter((v) => v.includes(" "))
);

const FORBIDDEN_SORTED = [...forbiddenVerbs]
  .map((v) => v.toLowerCase())
  .filter((v) => !allowedVerbs.some((a) => a.toLowerCase() === v))
  .sort((a, b) => b.length - a.length);

export interface CaptionQuality {
  total: number;
  passed: number;
  checks: {
    label: string;
    passed: boolean;
  }[];
}

/**
 * Format an EGO caption according to EGO formatting rules.
 *
 * Examples:
 *   "PICK UP THE BLACK WATCH WITH THE RIGHT HAND." → "Pick up the black watch with the right hand"
 *   "Rotate The Object With The Left Hand" → "Rotate the object with the left hand"
 */
export function formatCaption(raw: string): string {
  if (!raw) return "";

  let text = raw.trim();

  // Remove trailing / mid periods for subgoals
  if (!connectors.allowPeriod) {
    text = text.replace(/\./g, " ").replace(/\s+/g, " ").trim();
  } else if (text.endsWith(".")) {
    text = text.slice(0, -1).trim();
  }

  // Never keep "then"
  if (connectors.forbidThen) {
    text = text.replace(/\bthen\b/gi, "and");
  }

  // Collapse spaces
  text = text.replace(/\s+/g, " ").trim();

  // Normalize "; " joins (legacy transfer style) → connectors
  text = text.replace(/\s*;\s*/g, ", ");

  const words = text.split(" ").filter(Boolean);
  if (words.length === 0) return "";

  const formatted: string[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const lower = word.toLowerCase();

    if (i === 0) {
      formatted.push(word.charAt(0).toUpperCase() + lower.slice(1));
      continue;
    }

    // Continuation of multi-word verb (e.g. "up" after "Pick")
    if (i >= 1) {
      const prev = words[i - 1].toLowerCase();
      const combined = `${prev} ${lower}`;
      if (MULTI_WORD_VERBS.has(combined)) {
        formatted.push(lower);
        continue;
      }
    }

    // Start of a multi-word verb mid-caption (subsequent actions stay lowercase)
    let isMultiWordStart = false;
    for (const mwv of MULTI_WORD_VERBS) {
      const parts = mwv.split(" ");
      if (parts[0] === lower && i + parts.length <= words.length) {
        let match = true;
        for (let j = 0; j < parts.length; j++) {
          if (words[i + j]?.toLowerCase() !== parts[j]) {
            match = false;
            break;
          }
        }
        if (match) {
          formatted.push(lower);
          for (let j = 1; j < parts.length; j++) {
            formatted.push(parts[j]);
          }
          i += parts.length - 1;
          isMultiWordStart = true;
          break;
        }
      }
    }

    if (!isMultiWordStart) {
      formatted.push(lower);
    }
  }

  let result = formatted.join(" ");

  // Enforce connector style for 3-action captions when joined only with "and"
  result = normalizeThreeActionJoin(result);

  return result;
}

/** Convert "A and B and C" into "A, B and C" (max 3 actions). */
function normalizeThreeActionJoin(caption: string): string {
  const parts = caption
    .split(/\s+and\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length <= 2) return caption;
  if (parts.length > maxActions) {
    const limited = parts.slice(0, maxActions);
    return `${limited.slice(0, -1).join(", ")} and ${limited[limited.length - 1]}`;
  }
  if (connectors.threeActions === "comma-and") {
    return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  }
  return caption;
}

function countActionsRoughly(caption: string): number {
  const andParts = caption.split(/\s+and\s+/i).filter(Boolean);
  if (andParts.length <= 1) return andParts.length || (caption ? 1 : 0);
  // "A, B and C" → first segment may contain a comma-separated clause
  const firstCommas = (andParts[0].match(/,/g) || []).length;
  return andParts.length + firstCommas;
}

/**
 * Check caption quality and return detailed results.
 * Validates: max actions, connectors, no "then", no forbidden verbs,
 * hand phrases, and placement destinations when present.
 */
export function checkCaptionQuality(
  caption: string,
  verb: string,
  object: string,
  hand: string,
  color: string
): CaptionQuality {
  const checks: { label: string; passed: boolean }[] = [];
  const lower = caption.toLowerCase();

  const verbValid = !!verb && lower.startsWith(verb.toLowerCase());
  checks.push({ label: "Verb valid", passed: verbValid });

  const objValid =
    !object || lower.includes(object.toLowerCase()) || lower.includes(" it");
  checks.push({ label: "Object valid", passed: objValid });

  const hasCanonHand = handPhrases.some((p) => lower.includes(p));
  const handValid = !hand || hasCanonHand;
  checks.push({ label: "Hand valid", passed: handValid });

  // Color/size/material are optional differentiators — omit when not needed
  const colorValid =
    !color ||
    lower.includes(color.toLowerCase()) ||
    objectRules.differentiatorsOnlyWhenNeeded === true;
  checks.push({ label: "Color valid", passed: colorValid });

  const noPeriod = connectors.allowPeriod || !caption.trim().endsWith(".");
  checks.push({ label: "No period", passed: noPeriod });

  const noThen = !connectors.forbidThen || !/\bthen\b/i.test(caption);
  checks.push({ label: "No then", passed: noThen });

  const actionCount = countActionsRoughly(caption);
  const withinMax = actionCount <= maxActions;
  checks.push({ label: "Max 3 actions", passed: withinMax });

  // Connector shape
  let connectorsOk = true;
  if (actionCount === 2) {
    connectorsOk = /\sand\s/i.test(caption);
  } else if (actionCount === 3 && connectors.threeActions === "comma-and") {
    connectorsOk = /,\s/.test(caption) && /\sand\s/i.test(caption);
  }
  checks.push({ label: "Correct connectors", passed: connectorsOk });

  // Forbidden verbs (excluding ones that are also allowed)
  let noForbidden = true;
  for (const f of FORBIDDEN_SORTED) {
    const re = new RegExp(
      `\\b${f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
      "i"
    );
    if (re.test(lower)) {
      noForbidden = false;
      break;
    }
  }
  checks.push({ label: "No forbidden verbs", passed: noForbidden });

  // Destination: if a placement verb appears, a destination preposition should follow
  let destinationOk = true;
  for (const pv of placementVerbs) {
    const re = new RegExp(
      `\\b${pv.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
      "i"
    );
    if (!re.test(lower)) continue;
    // Expect on/into somewhere after the verb mention
    const idx = lower.search(re);
    const after = lower.slice(idx);
    if (!/\b(on|into)\s+the\b/i.test(after)) {
      destinationOk = false;
      break;
    }
    // Prefer egoCanon surface/container prep when destination noun present
    const destMatch = after.match(/\b(on|into)\s+the\s+([a-z0-9][\w\s-]*)/i);
    if (destMatch) {
      const preferred = preferredDestinationPreposition(destMatch[2]);
      if (destMatch[1].toLowerCase() !== preferred) {
        destinationOk = false;
        break;
      }
    }
  }
  checks.push({ label: "Correct destination", passed: destinationOk });

  const isFirstUpper = caption[0] === caption[0]?.toUpperCase();
  const restLower = caption.slice(1) === caption.slice(1)?.toLowerCase();
  const correctCap = !!caption && isFirstUpper && restLower;
  checks.push({ label: "Correct capitalization", passed: correctCap });

  const passed = checks.filter((c) => c.passed).length;

  return {
    total: checks.length,
    passed,
    checks,
  };
}

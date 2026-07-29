/**
 * Caption Builder helpers for Phase 3B — sequence templates, object/hand rules,
 * and post-generation validation. Source of truth: egoCanon.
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
  actionTemplates,
} from "@/rule-library/egoCanon";

export interface BuilderAction {
  id: number;
  verb: string;
  object: string;
  color?: string;
  /** Optional size differentiator when provided by Builder */
  size?: string;
  /** Optional material differentiator when provided separately from color */
  material?: string;
  hand: string;
  reference: string;
  location: string;
}

export function normalizeText(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

const ALLOWED_SORTED = [...allowedVerbs].sort((a, b) => b.length - a.length);

const SIZE_TOKENS = new Set([
  "small",
  "large",
  "tiny",
  "big",
  "medium",
  "mini",
  "long",
  "short",
]);

/**
 * Action Library sequences — re-export from egoCanon.actionTemplates.sequences.
 * Kept under this name so generateCaption / suggestCaption / smartAssistant
 * keep working without edits (Phase 4A: single source of truth in egoCanon).
 */
export const PHASE3B_SEQUENCE_TEMPLATES: ReadonlyArray<{
  verbs: readonly string[];
  pattern: string;
}> = actionTemplates.sequences;

export function verbsInText(text: string): string[] {
  const lower = normalizeText(text);
  const found: string[] = [];
  let cursor = 0;
  while (cursor < lower.length) {
    let matched = false;
    for (const verb of ALLOWED_SORTED) {
      const v = normalizeText(verb);
      const atBoundary = cursor === 0 || /\s/.test(lower[cursor - 1] ?? "");
      if (atBoundary && lower.startsWith(v, cursor)) {
        found.push(v);
        cursor += v.length;
        matched = true;
        break;
      }
    }
    if (!matched) cursor += 1;
  }
  return found;
}

export function isContainerFocusVerb(verb: string): boolean {
  const v = normalizeText(verb);
  return v === "open" || v === "close";
}

export function handToken(hand: string): "" | "left" | "right" | "both" {
  const value = normalizeText(hand);
  if (value === "left" || value === "right" || value === "both") return value;
  if (value.includes("left")) return "left";
  if (value.includes("right")) return "right";
  if (value.includes("both")) return "both";
  return "";
}

/** Full hand phrase from egoCanon — empty when hand not provided (never invent). */
export function formatHandPhrase(hand: string): string {
  const token = handToken(hand);
  if (!token) return "";
  if (token === "both") {
    return (
      handPhrases.find((p) => normalizeText(p).includes("both")) ||
      "with both hands"
    );
  }
  if (token === "left") {
    return (
      handPhrases.find((p) => normalizeText(p).includes("left")) ||
      "with the left hand"
    );
  }
  return (
    handPhrases.find((p) => normalizeText(p).includes("right")) ||
    "with the right hand"
  );
}

/** Slot value for "with the [hand]" templates. */
export function handSlot(hand: string): string {
  const token = handToken(hand);
  if (token === "both") return "both hands";
  if (token === "left") return "left hand";
  if (token === "right") return "right hand";
  return "";
}

function parseDifferentiatorFields(action: BuilderAction): {
  color: string;
  size: string;
  material: string;
} {
  const color = normalizeText(action.color || "");
  const size = normalizeText(action.size || "");
  const material = normalizeText(action.material || "");

  if (!size && SIZE_TOKENS.has(color)) {
    return { color: "", size: color, material };
  }

  return { color, size, material };
}

/**
 * Include color/size/material only when needed to distinguish objects
 * (egoCanon.objectRules.differentiatorsOnlyWhenNeeded).
 */
export function shouldUseDifferentiator(actions: BuilderAction[]): boolean {
  if (!objectRules.differentiatorsOnlyWhenNeeded) {
    return actions.some((a) => {
      const d = parseDifferentiatorFields(a);
      return !!(d.color || d.size || d.material);
    });
  }

  const manipulated = actions.filter(
    (a) => !isContainerFocusVerb(normalizeText(a.verb))
  );
  const bases = manipulated.map((a) => normalizeText(a.object)).filter(Boolean);
  const uniqueBases = new Set(bases);

  if (uniqueBases.size > 1) {
    return manipulated.some((a) => {
      const d = parseDifferentiatorFields(a);
      return !!(d.color || d.size || d.material);
    });
  }

  const diffs = manipulated.map((a) => {
    const d = parseDifferentiatorFields(a);
    return [d.color, d.size, d.material].filter(Boolean).join("|");
  });
  const uniqueDiffs = new Set(diffs.filter(Boolean));
  return uniqueDiffs.size > 1;
}

export function resolveObjectDisplayName(
  action: BuilderAction,
  actions: BuilderAction[],
  role: "object" | "container" = "object"
): string {
  if (role === "container") {
    return (
      normalizeText(action.object) ||
      normalizeText(action.location) ||
      ""
    );
  }

  const primary =
    actions.find(
      (a) => a.object && !isContainerFocusVerb(normalizeText(a.verb))
    ) || actions.find((a) => a.object);

  const base =
    objectRules.requireNameConsistency && primary?.object
      ? primary.object
      : action.object;

  if (!base) return "";

  if (!shouldUseDifferentiator(actions)) return base;

  const source = primary || action;
  const d = parseDifferentiatorFields(source);
  return [d.size, d.color, d.material, base].filter(Boolean).join(" ");
}

export function resolvePrep(verb: string, location: string): string {
  if (!location) return "";
  const v = normalizeText(verb);
  if (placementVerbs.includes(v) || v === "set down") {
    return preferredDestinationPreposition(location);
  }
  if (v === "pick up" || v === "remove") return "from";
  if (["pour", "scoop", "insert", "dump", "empty", "throw", "plug"].includes(v)) {
    return "into";
  }
  if (["move", "pass", "pull", "push"].includes(v)) return "to";
  if (v === "spread" || v === "hang" || v === "stack") return "on";
  return "on";
}

/**
 * Fill a Phase 3B / Action Library pattern.
 * Omits hand phrases when hand missing — never invents object, hand, or destination.
 */
export function fillSequencePattern(
  pattern: string,
  actions: BuilderAction[],
  resolvedVerbs: string[]
): string | null {
  const primaryObjectAction =
    actions.find(
      (a, i) =>
        a.object && !isContainerFocusVerb(resolvedVerbs[i] || normalizeText(a.verb))
    ) || actions.find((a) => a.object);

  const sharedObject = primaryObjectAction
    ? resolveObjectDisplayName(primaryObjectAction, actions, "object")
    : "";

  const containerAction =
    actions.find((a, i) =>
      isContainerFocusVerb(resolvedVerbs[i] || normalizeText(a.verb))
    ) || null;

  const containerName = containerAction
    ? resolveObjectDisplayName(containerAction, actions, "container")
    : "";

  let out = pattern;

  out = out.replace(/\[object(?::(\d+))?\]/gi, (_m, idx) => {
    if (idx !== undefined) {
      const action = actions[Number(idx)];
      if (!action) return "";
      if (action.reference === "it" || action.reference === "them") {
        return action.reference;
      }
      return resolveObjectDisplayName(action, actions, "object") || sharedObject;
    }
    return sharedObject;
  });

  out = out.replace(/\[container\]/gi, () => containerName);

  out = out.replace(/\[hand(?::(\d+))?\]/gi, (_m, idx) => {
    const i = idx !== undefined ? Number(idx) : 0;
    const action = actions[i];
    return action ? handSlot(action.hand) : "";
  });

  out = out.replace(/\[location:(\d+)\]/gi, (_m, idx) => {
    const action = actions[Number(idx)];
    return action?.location?.trim() || "";
  });

  out = out.replace(/\[prep:(\d+)\]/gi, (_m, idx) => {
    const i = Number(idx);
    const action = actions[i];
    if (!action?.location) return "";
    const verb = resolvedVerbs[i] || normalizeText(action.verb);
    return resolvePrep(verb, action.location);
  });

  out = out
    .replace(/\bwith the both hands\b/gi, "with both hands")
    .replace(/\bthe\s+(it|them)\b/gi, "$1")
    .replace(/\s+with the(?=\s+(and|,|$))/gi, "")
    .replace(/\s+with the$/gi, "")
    .replace(/\s+(on|into|from|to)\s+the(?=\s+(with|and|,|$))/gi, "")
    .replace(/\s+(on|into|from|to)\s+the$/gi, "")
    .replace(/\bthe(?=\s+(with|and|,|$))/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (
    /the\s+(with|and|,|$)/i.test(out) ||
    /\b(on|into|from|to)\s+the\s+(with|and|,|$)/i.test(out) ||
    /with the\s+(and|,|$)/i.test(out)
  ) {
    return null;
  }

  const needsManipulatedObject = resolvedVerbs.some(
    (v) => !isContainerFocusVerb(v)
  );
  if (needsManipulatedObject && !sharedObject) {
    return null;
  }

  // Container sequences need a container name
  if (
    resolvedVerbs.some((v) => isContainerFocusVerb(v)) &&
    /\[container\]/i.test(pattern) === false &&
    !containerName &&
    /\bopen\b|\bclose\b/i.test(pattern)
  ) {
    // pattern uses [container] which was already replaced — if open/close left "Open the with"
    if (/\b(open|close)\s+(with|and|,)/i.test(out)) {
      return null;
    }
  }

  if (resolvedVerbs.some((v) => isContainerFocusVerb(v)) && !containerName) {
    if (/\b(open|close)\s+the\s+(with|and|,|$)/i.test(out) || /\b(open|close)\s+(with|and|,)/i.test(out)) {
      return null;
    }
  }

  return out.charAt(0).toUpperCase() + out.slice(1);
}

export interface CaptionValidationResult {
  ok: boolean;
  issues: string[];
}

/**
 * Validate a generated Builder caption against egoCanon rules.
 */
export function validateGeneratedCaption(
  caption: string,
  actions: BuilderAction[],
  resolvedVerbs: string[]
): CaptionValidationResult {
  const issues: string[] = [];
  const text = caption.trim();
  if (!text) {
    return { ok: false, issues: ["Empty caption"] };
  }

  if (connectors.forbidThen && /\bthen\b/i.test(text)) {
    issues.push('Contains forbidden connector "then"');
  }

  if (!connectors.allowPeriod && /\.\s*$/.test(text)) {
    issues.push("Subgoal caption must not end with a period");
  }

  if (actions.length > maxActions) {
    issues.push(`Exceeds maxActions (${maxActions})`);
  }

  const actionCount = Math.min(actions.length, maxActions);

  if (actionCount === 2 && !/\sand\s/i.test(text)) {
    issues.push('Two actions must use connector "and"');
  }

  if (actionCount === 3 && connectors.threeActions === "comma-and") {
    if (!/,\s/.test(text) || !/\sand\s/i.test(text)) {
      issues.push('Three actions must use comma + "and"');
    }
  }

  // Forbidden verbs still present (e.g. grab / transfer not corrected)
  const lower = normalizeText(text);
  for (const f of forbiddenVerbs) {
    const fn = normalizeText(f);
    if (!fn) continue;
    if (allowedVerbs.some((a) => normalizeText(a) === fn)) continue;
    const re = new RegExp(
      `\\b${fn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
      "i"
    );
    if (re.test(lower)) {
      issues.push(`Forbidden verb in caption: ${f}`);
    }
  }

  // Destination for placement verbs
  resolvedVerbs.forEach((verb, i) => {
    if (!placementVerbs.includes(verb)) return;
    const loc = actions[i]?.location?.trim();
    if (!loc) {
      issues.push(`Placement verb "${verb}" missing destination`);
      return;
    }
    if (!lower.includes(normalizeText(loc))) {
      issues.push(`Destination "${loc}" missing for ${verb}`);
    }
  });

  // Hands: any hand phrase in caption must match a provided action hand
  const usedHands = handPhrases.filter((p) =>
    lower.includes(normalizeText(p))
  );
  if (usedHands.length > 0) {
    const provided = new Set(
      actions.map((a) => normalizeText(formatHandPhrase(a.hand))).filter(Boolean)
    );
    for (const used of usedHands) {
      if (!provided.has(normalizeText(used))) {
        issues.push(`Hand phrase invented or mismatched: ${used}`);
      }
    }
  }

  return { ok: issues.length === 0, issues };
}

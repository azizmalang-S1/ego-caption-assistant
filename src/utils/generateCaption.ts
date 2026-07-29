/**
 * EGO Caption generation for Caption Builder.
 * Phase 3B: egoCanon actionTemplates first, then Phase 3B sequence patterns,
 * with objectRules + handRules. Source of truth: egoCanon.
 */

import {
  allowedVerbs,
  forbiddenVerbs,
  actionTemplates,
  maxActions,
  connectors,
  handRules,
  placementVerbs,
  preferredDestinationPreposition,
  verbCorrections,
} from "@/rule-library/egoCanon";

import {
  type BuilderAction,
  PHASE3B_SEQUENCE_TEMPLATES,
  fillSequencePattern,
  formatHandPhrase,
  handSlot,
  handToken,
  isContainerFocusVerb,
  normalizeText,
  resolveObjectDisplayName,
  resolvePrep,
  validateGeneratedCaption,
  verbsInText,
} from "@/utils/builderCaptionHelpers";

type Action = BuilderAction;

/** Map Grab → Pick up; Transfer → Move / Pass. */
function resolveVerb(verb: string, location: string): string {
  const v = normalizeText(verb);
  if (!v) return "";

  const corrections = verbCorrections[v];
  if (corrections?.length) {
    if (v === "grab") return "pick up";
    if (v === "transfer") {
      const loc = normalizeText(location);
      const preferPass =
        /\b(left|right|other)\s+hand\b/.test(loc) ||
        /\bto the (left|right) hand\b/.test(loc);
      return preferPass ? "pass" : "move";
    }
    return corrections[0];
  }

  const allowed = allowedVerbs.find((a) => normalizeText(a) === v);
  if (allowed) return allowed;

  if (forbiddenVerbs.some((f) => normalizeText(f) === v)) {
    return v;
  }

  return v;
}

function formatVerbDisplay(verb: string, first: boolean): string {
  if (!verb) return "";
  if (first) {
    return verb.charAt(0).toUpperCase() + verb.slice(1);
  }
  return verb.toLowerCase();
}

function formatHand(hand: string): string {
  if (!hand) return "";
  if (handToken(hand) === "both" && handRules.allowBothHands === false) {
    return "";
  }
  return formatHandPhrase(hand);
}

function formatLocation(verb: string, location: string): string {
  if (!location) return "";
  const prep = resolvePrep(verb, location);
  if (!prep) return "";
  return `${prep} the ${location.trim()}`;
}

function formatObjectPhrase(
  action: Action,
  index: number,
  actions: Action[]
): string {
  if (index > 0 && (action.reference === "it" || action.reference === "them")) {
    return action.reference === "it" ? "it" : action.reference;
  }

  const role = isContainerFocusVerb(resolveVerb(action.verb, action.location || ""))
    ? "container"
    : "object";
  const name = resolveObjectDisplayName(action, actions, role);
  return name ? `the ${name}` : "";
}

function buildActionPhrase(
  action: Action,
  index: number,
  actions: Action[]
): string {
  const resolvedVerb = resolveVerb(action.verb, action.location || "");
  const verb = formatVerbDisplay(resolvedVerb, index === 0);
  const target = formatObjectPhrase(action, index, actions);
  const location = formatLocation(resolvedVerb, action.location || "");
  const hand = formatHand(action.hand);

  return [verb, target, location, hand].filter(Boolean).join(" ");
}

function joinActionPhrases(phrases: string[]): string {
  const parts = phrases.filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) {
    return connectors.twoActions === "and"
      ? `${parts[0]} and ${parts[1]}`
      : parts.join(" and ");
  }
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

function fillEgoCanonTemplate(
  template: string,
  actions: Action[],
  resolvedVerbs: string[]
): string | null {
  // Normalize egoCanon templates (hardcoded hands / [hand]) into fillSequencePattern style
  let pattern = template;

  // Replace hardcoded hand phrases with indexed slots matching actions when possible
  let handOccurrence = 0;
  pattern = pattern.replace(
    /with the right hand|with the left hand|with both hands|with the \[hand\]/gi,
    (match) => {
      const idx = Math.min(handOccurrence, actions.length - 1);
      handOccurrence += 1;
      const lower = match.toLowerCase();
      if (lower.includes("[hand]")) {
        return `with the [hand:${idx}]`;
      }
      // Keep hardcoded only if action hand matches; else swap to slot
      const actionHand = handToken(actions[idx]?.hand || "");
      if (lower.includes("right") && actionHand && actionHand !== "right") {
        return `with the [hand:${idx}]`;
      }
      if (lower.includes("left") && actionHand && actionHand !== "left") {
        return `with the [hand:${idx}]`;
      }
      if (lower.includes("both") && actionHand && actionHand !== "both") {
        return `with the [hand:${idx}]`;
      }
      if (!actionHand) {
        return `with the [hand:${idx}]`;
      }
      return match;
    }
  );

  // Map on/into the [destination] → [prep:N] the [location:N] for placement actions
  let destOccurrence = 0;
  pattern = pattern.replace(
    /\b(on|into)\s+the\s+\[destination\]/gi,
    () => {
      const placeIdx =
        resolvedVerbs.findIndex((v) => placementVerbs.includes(v)) >= 0
          ? resolvedVerbs.findIndex((v) => placementVerbs.includes(v))
          : Math.min(destOccurrence, actions.length - 1);
      destOccurrence += 1;
      return `[prep:${placeIdx}] the [location:${placeIdx}]`;
    }
  );

  return fillSequencePattern(pattern, actions, resolvedVerbs);
}

/**
 * 1) egoCanon.actionTemplates first
 * 2) Phase 3B sequence templates (Pick up+Put, Open+Pick up+Close, …)
 */
function tryTemplateCaption(
  actions: Action[],
  resolvedVerbs: string[]
): string | null {
  if (resolvedVerbs.some((v) => !v)) return null;

  const needsDestination = resolvedVerbs.some((v) => placementVerbs.includes(v));
  if (needsDestination && !actions.some((a) => a.location)) {
    // Still try templates that will fail empty-slot cleanup → compositional fallback
  }

  const pool =
    actions.length === 1
      ? [...actionTemplates.oneAction]
      : actions.length === 2
        ? [...actionTemplates.twoActions]
        : [...actionTemplates.threeActions];

  // --- egoCanon templates first ---
  for (const template of pool) {
    const tmplVerbs = verbsInText(template);
    if (
      tmplVerbs.length !== resolvedVerbs.length ||
      !tmplVerbs.every((tv, i) => tv === resolvedVerbs[i])
    ) {
      continue;
    }

    const filled = fillEgoCanonTemplate(template, actions, resolvedVerbs);
    if (!filled) continue;

    const validation = validateGeneratedCaption(
      filled,
      actions,
      resolvedVerbs
    );
    if (validation.ok) return filled;
  }

  // --- Phase 3B sequence library ---
  for (const spec of PHASE3B_SEQUENCE_TEMPLATES) {
    if (
      spec.verbs.length !== resolvedVerbs.length ||
      !spec.verbs.every((tv, i) => tv === resolvedVerbs[i])
    ) {
      continue;
    }

    // Skip when a required location slot has no destination
    let missingRequiredLocation = false;
    for (let i = 0; i < resolvedVerbs.length; i++) {
      const v = resolvedVerbs[i];
      if (
        spec.pattern.includes(`[location:${i}]`) &&
        (placementVerbs.includes(v) || v === "pour" || v === "insert") &&
        !actions[i]?.location
      ) {
        missingRequiredLocation = true;
        break;
      }
    }
    if (missingRequiredLocation) continue;

    const filled = fillSequencePattern(spec.pattern, actions, resolvedVerbs);
    if (!filled) continue;

    const validation = validateGeneratedCaption(
      filled,
      actions,
      resolvedVerbs
    );

    // Reject hard failures; accept soft destination warnings when location was omitted
    const hardFail = validation.issues.some(
      (issue) =>
        issue.includes("Forbidden") ||
        issue.includes("then") ||
        issue.includes("invented") ||
        issue.includes("comma +") ||
        issue.includes('connector "and"')
    );
    if (hardFail) continue;

    return filled;
  }

  return null;
}

function finalizeCaption(
  caption: string,
  actions: Action[],
  resolvedVerbs: string[]
): string {
  let text = caption;

  if (connectors.forbidThen) {
    text = text.replace(/\bthen\b/gi, "and").replace(/\s+/g, " ").trim();
  }

  if (!connectors.allowPeriod) {
    text = text.replace(/\.+$/, "").trim();
  }

  // Align placement prepositions with egoCanon when destination present
  actions.forEach((action, i) => {
    const verb = resolvedVerbs[i];
    if (!placementVerbs.includes(verb) || !action.location) return;
    const prep = preferredDestinationPreposition(action.location);
    const loc = action.location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text.replace(
      new RegExp(`\\b(on|into)\\s+the\\s+${loc}\\b`, "gi"),
      `${prep} the ${action.location.trim()}`
    );
  });

  return text;
}

/**
 * Generate an EGO subgoal caption from Builder actions.
 * Templates first (egoCanon → Phase 3B sequences), then compositional fallback.
 */
export function generateCaption(actions: Action[]): string {
  if (!actions || actions.length === 0) return "";

  const limited = actions.slice(0, maxActions);
  const resolvedVerbs = limited.map((a) =>
    resolveVerb(a.verb, a.location || "")
  );

  const fromTemplate = tryTemplateCaption(limited, resolvedVerbs);
  let caption =
    fromTemplate ??
    joinActionPhrases(
      limited.map((action, index) =>
        buildActionPhrase(action, index, limited)
      )
    );

  caption = finalizeCaption(caption, limited, resolvedVerbs);

  // Final validation pass — strip invented hands if somehow present
  const validation = validateGeneratedCaption(
    caption,
    limited,
    resolvedVerbs
  );
  if (!validation.ok) {
    for (const issue of validation.issues) {
      if (issue.startsWith("Hand phrase invented")) {
        const phrase = issue.split(": ")[1];
        if (phrase) {
          caption = caption
            .replace(new RegExp(`\\s*${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "gi"), "")
            .replace(/\s+/g, " ")
            .trim();
        }
      }
    }
  }

  return caption;
}

// Re-export helpers used by formatCaption quality checks
export { handSlot, validateGeneratedCaption };
export type { Action };

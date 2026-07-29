/**
 * Caption Checker Suggested Caption assistant (EGO SUBGOAL only).
 * Multi-action completion (max 3) · full EGO verb whitelist · hand variants + optional "it".
 * Does not replace the validation engine. Never suggests periods for subgoals.
 */

import { verbs, type VerbRule } from "@/data/verbs";
import { objects } from "@/data/objects";
import {
  allowedVerbs,
  forbiddenVerbs,
  verbCorrections,
  maxActions,
  connectors,
  handPhrases,
  handRules,
  destinationRules,
  destinationKeywords,
  placementVerbs,
  preferredDestinationPreposition,
  subgoalRules,
  captionStructureRules,
  genericObjectRules,
  objectRules,
  pronounRules,
  actionTemplates,
} from "@/rule-library/egoCanon";
import { needsLocation } from "@/utils/needsLocation";
import {
  PHASE3B_SEQUENCE_TEMPLATES,
  fillSequencePattern,
  type BuilderAction,
} from "@/utils/builderCaptionHelpers";

export interface SuggestedIssue {
  id: string;
  error: string;
  rule: string;
  explanation: string;
  example: string;
  priority: number;
}

export interface ValidatorIssueInput {
  problem: string;
  reason: string;
  suggestion: string;
}

export interface CaptionSuggestionResult {
  /** Primary suggestion (same as suggestions[0]) */
  suggestion: string;
  /** Hand variants (1–3) plus optional same-object "it" variant (4) */
  suggestions: string[];
  issues: SuggestedIssue[];
  objectCandidates: string[];
}

interface ParsedAction {
  verb: VerbRule;
  object: string;
  hand: string;
  location: string;
  objectCandidates: string[];
  usedPronoun: boolean;
  missingObject: boolean;
  missingHand: boolean;
  missingDestination: boolean;
  incomplete: boolean;
  actionIndex: number;
}

const PRIORITY = {
  missingVerb: 1,
  missingObject: 2,
  missingDestination: 3,
  missingHand: 4,
  formatting: 5,
  forbiddenWords: 6,
} as const;

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

const UNIQUE_OBJECTS = Array.from(new Set(objects));
const MAX_ACTIONS = Math.min(
  maxActions || 3,
  captionStructureRules.allowMultipleActions ? 3 : 1
);
const HAND_VARIANTS = ["right", "both", "left"] as const;

/** Pronouns allowed for same-object continuity (egoCanon.pronounRules). */
const ALLOWED_PRONOUNS = new Set(
  (pronounRules.allowedPronouns || ["it"]).map((p) => normalize(p))
);
const INVALID_STANDALONE = new Set(
  (pronounRules.invalidStandaloneObjects || []).map((p) => normalize(String(p)))
);
const PRONOUNS = new Set([
  ...ALLOWED_PRONOUNS,
  ...INVALID_STANDALONE,
  "this",
  "that",
]);

/** Forbidden lexicon from egoCanon only (Master + library) */
const FORBIDDEN_LEXICON = Array.from(
  new Set(forbiddenVerbs.map((w) => normalize(w)))
).filter(Boolean);

const ALLOWED_VERB_SET = new Set(allowedVerbs.map((w) => normalize(w)));

const GENERIC_OBJECTS = new Set(
  (genericObjectRules.genericObjects || objectRules.genericObjects || []).map(
    (w) => normalize(w)
  )
);

/** Destination prepositions (longest first for matching) — egoCanon. */
const DESTINATION_PREPS = [
  ...(destinationKeywords || destinationRules.destinationKeywords || []),
  "from",
  "to",
  "across",
  "at",
]
  .map((k) => normalize(k))
  .filter(Boolean)
  .sort((a, b) => b.length - a.length);

const DESTINATION_PREP_ALT = DESTINATION_PREPS.map((k) =>
  k.replace(/\s+/g, "\\s+")
).join("|");

/** Verbs that need a destination beyond core placementVerbs (Action Library). */
const EXTRA_LOCATION_VERBS = new Set([
  "pour",
  "scoop",
  "dump",
  "empty",
  "throw",
  "plug",
  "move",
  "pass",
  "connect",
  "attach",
  "sprinkle",
  "nest",
  "carry",
  "set down",
]);

function toTitleCaseVerb(name: string): string {
  return name.replace(/\b\w/g, (c) => c.toUpperCase());
}

function defaultPreposition(verbName: string): string {
  const v = normalize(verbName);
  if (
    ["pour", "scoop", "insert", "dump", "empty", "throw", "plug"].includes(v)
  ) {
    return "into";
  }
  if (["move", "pass", "pull", "push", "connect", "attach", "carry"].includes(v)) {
    return "to";
  }
  if (v === "pick up" || v === "remove") return "from";
  if (
    placementVerbs.includes(v) ||
    v === "set" ||
    v === "set down" ||
    v === "spread" ||
    v === "hang" ||
    v === "stack" ||
    v === "sprinkle" ||
    v === "nest"
  ) {
    return "on";
  }
  return "";
}

function verbRequiresLocation(verbName: string): boolean {
  const v = normalize(verbName);
  if (needsLocation(v)) return true;
  if (
    destinationRules.requireDestinationForPlacement &&
    (placementVerbs.includes(v) ||
      (destinationRules.corePlacementVerbs as readonly string[]).includes(v))
  ) {
    return true;
  }
  return EXTRA_LOCATION_VERBS.has(v);
}

/**
 * Verb catalog for suggestions — derived from egoCanon.allowedVerbs only.
 * Metadata (preposition / needsLocation) from egoCanon + verbs.ts when present.
 */
function toAssistantVerbRule(canonName: string): VerbRule {
  const fromLib = verbs.find((v) => normalize(v.name) === normalize(canonName));
  const needsLoc = verbRequiresLocation(canonName) || !!fromLib?.needsLocation;
  if (fromLib) {
    return {
      ...fromLib,
      needsLocation: needsLoc,
      preposition:
        fromLib.preposition || defaultPreposition(canonName) || "on",
      needsHand: fromLib.needsHand !== false,
    };
  }
  return {
    name: toTitleCaseVerb(canonName),
    needsHand: true,
    needsLocation: needsLoc,
    preposition: defaultPreposition(canonName),
    category: "EGO Canon",
    example: "",
  };
}

const ASSISTANT_VERBS: VerbRule[] = allowedVerbs
  .filter((name) => ALLOWED_VERB_SET.has(normalize(name)))
  .map(toAssistantVerbRule);

const VERBS_BY_LENGTH = [...ASSISTANT_VERBS].sort(
  (a, b) => b.name.length - a.name.length
);

const PLACEMENT_VERBS = new Set(
  [
    ...placementVerbs,
    ...(destinationRules.placementVerbs || []),
    ...ASSISTANT_VERBS.filter((d) => d.needsLocation).map((d) => d.name),
  ].map((w) => normalize(w))
);

function isClipExportOrPeriodIssue(problem: string, reason = ""): boolean {
  const p = `${problem} ${reason}`.toLowerCase();
  return (
    p.includes("period") ||
    p.includes("punctuation") ||
    p.includes("clip export")
  );
}

function hasPlaceholder(text: string, kind: "object" | "destination"): boolean {
  const lower = normalize(text);
  return kind === "object"
    ? lower.includes("[object]")
    : lower.includes("[destination]");
}

function isSubsequence(query: string, target: string): boolean {
  let qi = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) qi += 1;
  }
  return qi === query.length;
}

function rankLibraryMatch(name: string, query: string): number | null {
  const n = normalize(name);
  const q = normalize(query);
  if (!q) return null;
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.includes(q)) return 2;
  if (q.length >= 3 && isSubsequence(q, n)) return 3;
  return null;
}

function findLibraryMatches(query: string, limit = 8): string[] {
  const q = normalize(query);
  if (!q || q.startsWith("[")) return [];

  const ranked: { name: string; rank: number }[] = [];
  const seen = new Set<string>();
  for (const name of UNIQUE_OBJECTS) {
    if (seen.has(name)) continue;
    const rank = rankLibraryMatch(name, q);
    if (rank === null) continue;
    seen.add(name);
    ranked.push({ name, rank });
  }
  ranked.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    if (a.name.length !== b.name.length) return a.name.length - b.name.length;
    return a.name.localeCompare(b.name);
  });
  return ranked.slice(0, limit).map((r) => r.name);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Apply Master verb corrections before matching.
 * Grab → Pick up; Transfer → Pass (hand destination) or Move.
 */
function applyVerbCorrections(segment: string): {
  text: string;
  originalVerbLength: number | null;
} {
  const lower = normalize(segment);
  const keys = Object.keys(verbCorrections).sort((a, b) => b.length - a.length);
  for (const from of keys) {
    if (!lower.startsWith(from)) continue;
    const end = from.length;
    const boundary = end >= lower.length || /[\s.]/.test(lower[end]);
    if (!boundary) continue;

    let replacement = verbCorrections[from][0];
    if (from === "transfer") {
      const rest = lower.slice(end);
      const preferPass =
        /\b(left|right|other)\s+hand\b/.test(rest) ||
        /\bto the (left|right) hand\b/.test(rest);
      replacement = preferPass ? "pass" : "move";
    }

    return {
      text: `${replacement}${segment.slice(from.length)}`,
      originalVerbLength: from.length,
    };
  }
  return { text: segment, originalVerbLength: null };
}

/** Match only Master-allowed EGO verbs — never invent verbs from unknown tokens. */
function matchVerbAtStart(segment: string): { verb: VerbRule; verbLength: number } | null {
  const { text: corrected, originalVerbLength } = applyVerbCorrections(segment);
  const lower = normalize(corrected);
  for (const verb of VERBS_BY_LENGTH) {
    const name = normalize(verb.name);
    if (!lower.startsWith(name)) continue;
    const end = name.length;
    const boundary = end >= lower.length || /[\s.]/.test(lower[end]);
    if (!boundary) continue;
    return {
      verb,
      verbLength:
        originalVerbLength !== null ? originalVerbLength : verb.name.length,
    };
  }
  return null;
}

/**
 * Split on " and " / "; " without dropping later verbs.
 */
function splitActionSegments(text: string): string[] {
  const parts = text
    .split(/\s+(?:and|;)\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.slice(0, MAX_ACTIONS);
}

function detectHand(segment: string): string {
  const lower = normalize(segment);
  const phrases = handRules.validHands || handPhrases || [];
  for (const phrase of phrases) {
    const p = normalize(phrase);
    if (p && lower.includes(p)) {
      if (p.includes("both")) return "both";
      if (p.includes("left")) return "left";
      if (p.includes("right")) return "right";
    }
  }
  if (/\bwith both hands\b/.test(lower)) return "both";
  if (/\bleft hand\b/.test(lower)) return "left";
  if (/\bright hand\b/.test(lower)) return "right";
  return "";
}

function stripKnownPhrases(segment: string): string {
  const destStrip = DESTINATION_PREP_ALT || "on|in|into|from|to|onto";
  return normalize(segment)
    .replace(/\bwith (the )?(right|left) hand\b/g, " ")
    .replace(/\bwith both hands\b/g, " ")
    .replace(
      new RegExp(
        `\\b(?:${destStrip})\\s+the\\s+(\\[destination\\]|[a-z0-9][\\w\\s-]*)`,
        "g"
      ),
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
}

function detectLocation(segment: string): string {
  const lower = normalize(segment);
  if (lower.includes("[destination]")) return "[destination]";
  const prep = DESTINATION_PREP_ALT || "on|in|into|from|to|onto";
  const match = lower.match(
    new RegExp(
      `\\b(?:${prep})\\s+the\\s+([a-z0-9][\\w\\s-]*?)(?=\\s+with\\b|$)`
    )
  );
  if (!match) return "";
  return match[1].trim();
}

function detectObject(segmentAfterVerb: string): {
  object: string;
  partial: string;
  candidates: string[];
  usedPronoun: boolean;
} {
  const lower = normalize(segmentAfterVerb);
  if (!lower || lower === "the") {
    return { object: "", partial: "", candidates: [], usedPronoun: false };
  }
  if (lower.includes("[object]")) {
    return {
      object: "[object]",
      partial: "",
      candidates: [],
      usedPronoun: false,
    };
  }

  // Pronoun — resolve later from previous action object
  const pronounHit = lower.match(/\b(it|them|this|that)\b/);
  if (pronounHit && stripKnownPhrases(segmentAfterVerb).replace(/\b(it|them|this|that)\b/g, "").trim() === "") {
    return {
      object: "",
      partial: "",
      candidates: [],
      usedPronoun: true,
    };
  }
  if (
    lower === "it" ||
    lower.startsWith("it ") ||
    lower === "them" ||
    lower.startsWith("them ") ||
    lower === "this" ||
    lower.startsWith("this ") ||
    lower === "that" ||
    lower.startsWith("that ")
  ) {
    const cleanedPronoun = stripKnownPhrases(segmentAfterVerb)
      .replace(/\b(it|them|this|that)\b/g, "")
      .trim();
    if (!cleanedPronoun) {
      return {
        object: "",
        partial: "",
        candidates: [],
        usedPronoun: true,
      };
    }
  }

  const cleaned = stripKnownPhrases(segmentAfterVerb)
    .replace(/\b(it|them|this|that)\b/g, " ")
    .replace(/^the\s+/, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    return {
      object: "",
      partial: "",
      candidates: [],
      usedPronoun: !!pronounHit,
    };
  }

  const byLength = [...UNIQUE_OBJECTS].sort((a, b) => b.length - a.length);
  for (const obj of byLength) {
    const n = normalize(obj);
    if (cleaned === n) {
      return { object: obj, partial: "", candidates: [], usedPronoun: false };
    }
    const re = new RegExp(`(?:^|\\s)${escapeRegExp(n)}(?:$|\\s)`);
    if (re.test(cleaned)) {
      return { object: obj, partial: "", candidates: [], usedPronoun: false };
    }
  }

  // "basket" without "the" — still library match
  const candidates = findLibraryMatches(cleaned, 8);
  if (candidates.length === 1 && normalize(candidates[0]) === cleaned) {
    return {
      object: candidates[0],
      partial: "",
      candidates: [],
      usedPronoun: false,
    };
  }
  // Strong starts-with / exact token
  const exact = candidates.find((c) => normalize(c) === cleaned);
  if (exact) {
    return { object: exact, partial: "", candidates: [], usedPronoun: false };
  }

  return {
    object: "",
    partial: cleaned,
    candidates,
    usedPronoun: false,
  };
}

function parseSegment(segment: string, actionIndex: number): ParsedAction | null {
  const matched = matchVerbAtStart(segment);
  if (!matched) return null;

  const afterVerb = segment
    .slice(matched.verbLength)
    .replace(/^[.\s]+/, "")
    .trim();
  const hand = detectHand(segment);
  const locationRaw = detectLocation(afterVerb);
  const objectInfo = detectObject(afterVerb);

  const missingObject =
    matched.verb.name !== "Idle" &&
    !objectInfo.object &&
    !hasPlaceholder(afterVerb, "object");

  const hasDestination =
    !!locationRaw || hasPlaceholder(afterVerb, "destination");
  const needsDestination = verbRequiresLocation(matched.verb.name);
  const missingHand = matched.verb.needsHand && !hand;
  const missingDestination = needsDestination && !hasDestination;
  const incomplete =
    (missingObject && !objectInfo.usedPronoun) ||
    objectInfo.usedPronoun ||
    missingHand ||
    missingDestination ||
    normalize(afterVerb) === "";

  return {
    verb: matched.verb,
    object: objectInfo.object,
    hand,
    location: locationRaw === "[destination]" ? "" : locationRaw,
    objectCandidates: objectInfo.candidates,
    usedPronoun: objectInfo.usedPronoun,
    missingObject: missingObject || objectInfo.usedPronoun,
    missingHand,
    missingDestination,
    incomplete,
    actionIndex,
  };
}

/**
 * When no allowed verb is present, match objects first (object-only / gibberish + object).
 */
function resolveObjectOnlyInput(text: string): {
  object: string;
  candidates: string[];
  hasObjectSignal: boolean;
} {
  if (hasPlaceholder(text, "object")) {
    return { object: "[object]", candidates: [], hasObjectSignal: true };
  }

  const cleanedFull = stripKnownPhrases(text)
    .replace(/\b(it|them|this|that)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Prefer object phrase after an unknown leading token ("Throw the ball" → "ball")
  const withoutLeadingToken = cleanedFull
    .replace(/^[a-z0-9][\w-]*\s+/i, "")
    .replace(/^the\s+/, "")
    .trim();

  const queries = Array.from(
    new Set(
      [
        cleanedFull.replace(/^the\s+/, "").trim(),
        withoutLeadingToken,
      ].filter(Boolean)
    )
  );

  let bestObject = "";
  let bestCandidates: string[] = [];

  for (const cleaned of queries) {
    const candidates = findLibraryMatches(cleaned, 8);
    if (candidates.length === 0) continue;
    if (candidates.length > bestCandidates.length) {
      bestCandidates = candidates;
    }

    const exact = candidates.find((c) => normalize(c) === cleaned);
    if (exact) {
      return { object: exact, candidates, hasObjectSignal: true };
    }

    // Complete typed noun with library hits ("board") — keep typed form
    if (cleaned.length >= 3 && !/\s/.test(cleaned) && candidates.length > 0) {
      const hasHit = candidates.some((c) => {
        const n = normalize(c);
        return n === cleaned || n.includes(cleaned) || n.startsWith(cleaned);
      });
      if (hasHit) {
        bestObject = cleaned;
        bestCandidates = candidates;
        // Keep scanning shorter/after-token queries for a stronger exact match
        continue;
      }
    }

    // Short prefix typing ("cu" → cup before cucumber)
    if (cleaned.length >= 2) {
      const startsWithHits = candidates
        .filter((c) => normalize(c).startsWith(cleaned))
        .sort((a, b) => normalize(a).length - normalize(b).length);
      if (startsWithHits.length > 0) {
        return {
          object: startsWithHits[0],
          candidates,
          hasObjectSignal: true,
        };
      }
    }

    if (!bestObject && candidates.length === 1) {
      bestObject = candidates[0];
      bestCandidates = candidates;
    }
  }

  if (bestObject) {
    return {
      object: bestObject,
      candidates: bestCandidates,
      hasObjectSignal: true,
    };
  }

  if (bestCandidates.length > 0) {
    return {
      object: "",
      candidates: bestCandidates,
      hasObjectSignal: true,
    };
  }

  return { object: "", candidates: [], hasObjectSignal: false };
}

function buildPickUpSuggestions(objectName: string): string[] {
  const noun = objectName || "[object]";
  const variants =
    handRules.allowBothHands === false
      ? (["right", "left"] as const)
      : HAND_VARIANTS;

  // Prefer egoCanon.actionTemplates.oneAction Pick up patterns
  const pickTemplates = actionTemplates.oneAction.filter((t) =>
    normalize(t).startsWith("pick up")
  );
  if (pickTemplates.length > 0) {
    const fromTemplates = pickTemplates
      .map((t) => t.replace(/\[object\]/gi, noun))
      .filter((t) => {
        if (handRules.allowBothHands === false) {
          return !normalize(t).includes("both");
        }
        return true;
      });
    if (fromTemplates.length > 0) return fromTemplates;
  }

  return variants.map((hand) => {
    const handPhrase = formatHandPhrase(hand);
    return `Pick up the ${noun} ${handPhrase}`;
  });
}

function leadingForbiddenWord(text: string): string | null {
  const lower = normalize(text);
  const ranked = [...FORBIDDEN_LEXICON].sort((a, b) => b.length - a.length);
  for (const word of ranked) {
    if (!word) continue;
    if (word.includes(" ")) {
      if (lower.startsWith(word)) return word;
      continue;
    }
    if (new RegExp(`^${escapeRegExp(word)}(?:\\s|$)`).test(lower)) {
      return word;
    }
  }
  return null;
}

function missingVerbFallback(
  text: string,
  validatorIssues: ValidatorIssueInput[]
): CaptionSuggestionResult {
  const resolved = resolveObjectOnlyInput(text);
  const objectName = resolved.object || "[object]";
  const suggestions = buildPickUpSuggestions(objectName);
  const primary = suggestions[0];
  const forbiddenLead = leadingForbiddenWord(text);

  const structural: SuggestedIssue[] = [];

  if (forbiddenLead && !subgoalRules.allowForbiddenWords) {
    structural.push(
      issue(
        "forbidden-verb",
        "Forbidden verb",
        "EGO Forbidden Words",
        `"${forbiddenLead}" is not an allowed EGO action. Use an observable verb (Pick up, Put, Move, Hold, …).`,
        primary,
        PRIORITY.forbiddenWords
      )
    );
  } else {
    structural.push(
      issue(
        "missing-verb",
        "Missing verb",
        "EGO Verb First",
        "Every subgoal caption must start with an allowed EGO verb (Pick up, Put, Move, …).",
        primary,
        PRIORITY.missingVerb
      )
    );
  }

  if (!resolved.hasObjectSignal) {
    structural.push(
      issue(
        "missing-object",
        "Missing object",
        "EGO Object Required",
        "Specify a concrete object from the object library.",
        primary,
        PRIORITY.missingObject
      )
    );
  }

  if (handRules.includeVisibleHand !== false) {
    structural.push(
      issue(
        "missing-hand",
        "Missing hand",
        "EGO Hand Required",
        `Add ${(handRules.validHands || []).join(", ") || "a valid hand phrase"}.`,
        primary,
        PRIORITY.missingHand
      )
    );
  }

  return {
    suggestion: primary,
    suggestions,
    issues: mergeValidatorSubgoalIssues(
      structural,
      validatorIssues,
      primary
    ),
    objectCandidates: resolved.candidates.slice(0, 8),
  };
}

/**
 * Resolve it/them/this/that from the nearest previous known object.
 * Same-object preference: omitted objects inherit the prior action object.
 */
function resolveObjects(actions: ParsedAction[]): ParsedAction[] {
  let lastKnown = "";
  return actions.map((action) => {
    if (action.object && action.object !== "[object]") {
      lastKnown = action.object;
      return { ...action, missingObject: false, usedPronoun: false };
    }

    if (action.object === "[object]") {
      lastKnown = lastKnown || "[object]";
      return { ...action, missingObject: false };
    }

    if ((action.usedPronoun || action.missingObject) && lastKnown) {
      return {
        ...action,
        object: lastKnown,
        missingObject: false,
      };
    }

    // Verb-only later actions with no prior concrete noun → shared placeholder
    if (action.missingObject || action.usedPronoun) {
      lastKnown = lastKnown || "[object]";
      return {
        ...action,
        object: lastKnown,
        missingObject: false,
      };
    }

    return action;
  });
}

function formatVerbDisplay(name: string, first: boolean): string {
  const lower = name.toLowerCase();
  if (first) return lower.charAt(0).toUpperCase() + lower.slice(1);
  return lower;
}

function formatHandPhrase(hand: string): string {
  const valid = handRules.validHands || handPhrases || [];
  if (hand === "both") {
    return (
      valid.find((p) => normalize(p).includes("both")) || "with both hands"
    );
  }
  if (hand === "left") {
    return (
      valid.find((p) => normalize(p).includes("left")) ||
      "with the left hand"
    );
  }
  return (
    valid.find((p) => normalize(p).includes("right")) ||
    "with the right hand"
  );
}

function formatDestinationPhrase(verb: VerbRule, location: string): string {
  const v = normalize(verb.name);
  if (!location) {
    const rawPrep = verb.preposition || defaultPreposition(verb.name) || "on";
    const prep =
      (rawPrep.includes("/") ? rawPrep.split("/")[0] : rawPrep) || "on";
    return `${prep} the [destination]`;
  }
  // Placement verbs: on vs into from egoCanon
  if (
    placementVerbs.includes(v) ||
    v === "set" ||
    v === "set down" ||
    v === "put" ||
    v === "place"
  ) {
    const prep = preferredDestinationPreposition(location);
    return `${prep} the ${location}`;
  }
  const rawPrep = verb.preposition || defaultPreposition(verb.name) || "on";
  const prep =
    (rawPrep.includes("/") ? rawPrep.split("/")[0] : rawPrep) || "on";
  return `${prep} the ${location}`;
}

function resolvedActionObject(
  action: ParsedAction,
  sharedObject: string
): string {
  if (action.object && action.object !== "[object]") return action.object;
  if (action.object === "[object]") return "[object]";
  return sharedObject;
}

function actionsShareSameObject(
  actions: ParsedAction[],
  sharedObject: string
): boolean {
  if (actions.length < 2) return false;
  const names = actions.map((a) =>
    normalize(resolvedActionObject(a, sharedObject))
  );
  if (names.some((n) => !n)) return false;
  // Different concrete objects → no "it"
  const unique = new Set(names);
  if (unique.size !== 1) return false;
  return true;
}

/**
 * Object phrase for one action.
 * - full: always write "the <object>" (suggestions 1–3 for concrete nouns)
 * - pronoun: use "it" when the same object continues (suggestion 4 / incomplete chains)
 * Never use "it" for different objects.
 * Placeholder chains: write "the [object]" until the last continuing action, then "it"
 * (matches EGO multi-action completion examples).
 */
function formatObjectPhrase(
  action: ParsedAction,
  index: number,
  previousObject: string,
  sharedObject: string,
  mode: "full" | "pronoun",
  totalActions: number
): string {
  const objectName = resolvedActionObject(action, sharedObject);

  if (index === 0 || mode === "full") {
    return `the ${objectName}`;
  }

  // pronoun mode — only when same object continues (egoCanon.pronounRules)
  if (!pronounRules.allowSameObjectIt) {
    return `the ${objectName}`;
  }

  if (
    !previousObject ||
    !objectName ||
    normalize(previousObject) !== normalize(objectName)
  ) {
    return `the ${objectName}`;
  }

  // Shared placeholder: keep full "[object]" until the final action
  if (
    normalize(objectName) === "[object]" &&
    index < totalActions - 1
  ) {
    return `the ${objectName}`;
  }

  return [...ALLOWED_PRONOUNS][0] || "it";
}

function buildActionPhrase(
  action: ParsedAction,
  index: number,
  previousObject: string,
  sharedObject: string,
  handFill: string,
  objectMode: "full" | "pronoun",
  totalActions: number
): string {
  const verb = formatVerbDisplay(action.verb.name, index === 0);
  const objectPhrase = formatObjectPhrase(
    action,
    index,
    previousObject,
    sharedObject,
    objectMode,
    totalActions
  );
  const hand = action.hand || handFill;
  const parts: string[] = [verb, objectPhrase];

  const needsDest =
    action.verb.needsLocation ||
    (destinationRules.requireDestinationForPlacement &&
      PLACEMENT_VERBS.has(normalize(action.verb.name)));
  if (needsDest) {
    parts.push(formatDestinationPhrase(action.verb, action.location));
  }
  if (action.verb.needsHand) {
    parts.push(formatHandPhrase(hand));
  }
  return parts.join(" ");
}

/** Join 1–3 actions per egoCanon.connectors. Never use "then". */
function joinActionPhrases(phrases: string[]): string {
  if (phrases.length === 0) return "";
  if (phrases.length === 1) return phrases[0];
  if (phrases.length === 2) {
    return connectors.twoActions === "and"
      ? `${phrases[0]} and ${phrases[1]}`
      : phrases.join(" and ");
  }
  if (connectors.threeActions === "comma-and") {
    return `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}`;
  }
  return `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}`;
}

/**
 * Prefer Action Library / Phase 3B templates when the verb sequence matches.
 */
function tryTemplateSuggestion(
  actions: ParsedAction[],
  sharedObject: string,
  handFill: string,
  objectMode: "full" | "pronoun"
): string | null {
  if (actions.length === 0 || actions.length > MAX_ACTIONS) return null;

  const resolvedVerbs = actions.map((a) => normalize(a.verb.name));
  const builderActions: BuilderAction[] = actions.map((a, i) => {
    const objectName =
      a.object && a.object !== "[object]"
        ? a.object
        : sharedObject || "[object]";
    const usePronoun =
      objectMode === "pronoun" &&
      i > 0 &&
      pronounRules.allowSameObjectIt &&
      !!objectName &&
      objectName !== "[object]";
    return {
      id: i + 1,
      verb: a.verb.name,
      object: objectName,
      hand: a.hand || handFill,
      reference: usePronoun ? "it" : "",
      location: a.location || "",
    };
  });

  for (const spec of PHASE3B_SEQUENCE_TEMPLATES) {
    if (
      spec.verbs.length !== resolvedVerbs.length ||
      !spec.verbs.every((v, i) => v === resolvedVerbs[i])
    ) {
      continue;
    }
    // Skip template when a required location slot is empty — compositional
    // path will emit [destination] placeholders instead.
    let missingLoc = false;
    for (let i = 0; i < resolvedVerbs.length; i++) {
      if (
        spec.pattern.includes(`[location:${i}]`) &&
        !builderActions[i]?.location
      ) {
        missingLoc = true;
        break;
      }
    }
    if (missingLoc) continue;

    const filled = fillSequencePattern(
      spec.pattern,
      builderActions,
      resolvedVerbs
    );
    if (filled) return filled;
  }

  // Single-action: prefer egoCanon.actionTemplates.oneAction hand variants
  if (actions.length === 1 && resolvedVerbs[0] === "pick up") {
    const obj = builderActions[0].object || "[object]";
    const hand = builderActions[0].hand || handFill;
    const phrase = formatHandPhrase(hand);
    const match = actionTemplates.oneAction.find((t) => {
      const lower = normalize(t);
      return (
        lower.startsWith("pick up") &&
        ((hand === "right" && lower.includes("right")) ||
          (hand === "left" && lower.includes("left")) ||
          (hand === "both" && lower.includes("both")))
      );
    });
    if (match) {
      return match.replace(/\[object\]/gi, obj);
    }
    return `Pick up the ${obj} ${phrase}`.replace(/\s+/g, " ").trim();
  }

  return null;
}

function buildCaption(
  actions: ParsedAction[],
  sharedObject: string,
  handFill: string,
  objectMode: "full" | "pronoun" = "full"
): string {
  const fromTemplate = tryTemplateSuggestion(
    actions,
    sharedObject,
    handFill,
    objectMode
  );
  if (fromTemplate) return fromTemplate;

  let previousObject = "";
  const totalActions = actions.length;
  const phrases = actions.map((action, index) => {
    const phrase = buildActionPhrase(
      action,
      index,
      previousObject,
      sharedObject,
      handFill,
      objectMode,
      totalActions
    );
    const objectName = resolvedActionObject(action, sharedObject);
    if (objectName) {
      previousObject = objectName;
    }
    return phrase;
  });
  return joinActionPhrases(phrases);
}

function issue(
  id: string,
  error: string,
  rule: string,
  explanation: string,
  example: string,
  priority: number
): SuggestedIssue {
  return { id, error, rule, explanation, example, priority };
}

function collectSubgoalIssues(
  actionsBeforeResolve: ParsedAction[],
  actionsAfterResolve: ParsedAction[],
  suggestion: string,
  caption: string
): SuggestedIssue[] {
  const issues: SuggestedIssue[] = [];
  const example = suggestion;

  const anyMissingObject = actionsBeforeResolve.some(
    (a) => a.missingObject && !a.usedPronoun
  );
  const secondMissingObject =
    actionsBeforeResolve.length >= 2 &&
    actionsBeforeResolve[1].missingObject &&
    !actionsBeforeResolve[1].usedPronoun;

  if (anyMissingObject && !hasPlaceholder(caption, "object")) {
    issues.push(
      issue(
        "missing-object",
        "Missing object",
        "EGO Object Required",
        "Specify a concrete object from the object library after the verb.",
        example,
        PRIORITY.missingObject
      )
    );
  }

  if (secondMissingObject) {
    issues.push(
      issue(
        "missing-second-object",
        "Missing second action object",
        "EGO Multi-Action Object",
        "The second action needs an object (or a pronoun resolved from the first action).",
        example,
        PRIORITY.missingObject
      )
    );
  }

  if (
    actionsBeforeResolve.length >= 3 &&
    actionsBeforeResolve[2].missingObject &&
    !actionsBeforeResolve[2].usedPronoun
  ) {
    issues.push(
      issue(
        "missing-third-object",
        "Missing third action object",
        "EGO Multi-Action Object",
        "The third action needs an object (or pronoun from a prior action).",
        example,
        PRIORITY.missingObject
      )
    );
  }

  if (actionsAfterResolve.some((a) => a.missingDestination)) {
    issues.push(
      issue(
        "missing-destination",
        "Missing destination",
        "EGO Destination Required",
        "Put/Place-style verbs need a destination (on/in/into the …).",
        example,
        PRIORITY.missingDestination
      )
    );
  }

  if (actionsAfterResolve.some((a) => a.missingHand)) {
    issues.push(
      issue(
        "missing-hand",
        "Missing hand",
        "EGO Hand Required",
        'Add "with the right hand", "with the left hand", or "with both hands".',
        example,
        PRIORITY.missingHand
      )
    );
  }

  if (actionsAfterResolve.length > 1) {
    issues.push(
      issue(
        "multiple-actions",
        "Multiple actions detected",
        "EGO Multi-Action Join",
        'Join actions with "and". Keep every verb. Max 3 actions.',
        example,
        PRIORITY.formatting
      )
    );
  }

  if (actionsBeforeResolve.length >= 2 && actionsBeforeResolve[1].incomplete) {
    issues.push(
      issue(
        "incomplete-second",
        "Incomplete second action",
        "EGO Multi-Action Completeness",
        "Keep the second verb and complete its object, destination (if needed), and hand.",
        example,
        PRIORITY.formatting
      )
    );
  }

  if (actionsBeforeResolve.length >= 3 && actionsBeforeResolve[2].incomplete) {
    issues.push(
      issue(
        "incomplete-third",
        "Incomplete third action",
        "EGO Multi-Action Completeness",
        "Keep the third verb and complete its required fields.",
        example,
        PRIORITY.formatting
      )
    );
  }

  const lower = normalize(caption);
  if (/\bwith the both hands\b/.test(lower)) {
    issues.push(
      issue(
        "hand-format",
        "Wrong hand specification",
        "EGO Hand Format",
        'Use "with both hands", never "with the both hands".',
        example,
        PRIORITY.formatting
      )
    );
  }

  if (/\b(picking|holding|putting|moving|grabbing|placing)\b/.test(lower)) {
    issues.push(
      issue(
        "participle",
        "Present participle verb",
        "EGO Imperative Verb",
        "Use imperative forms (Pick up, Hold, Put, Move), not -ing forms.",
        example,
        PRIORITY.formatting
      )
    );
  }

  // Forbidden words (official lexicon) — never suggest them as verbs/actions
  const foundForbidden = FORBIDDEN_LEXICON.filter((word) => {
    if (!word) return false;
    if (word.includes(" ")) return lower.includes(word);
    return new RegExp(`\\b${escapeRegExp(word)}\\b`).test(lower);
  });
  if (foundForbidden.length > 0 && !subgoalRules.allowForbiddenWords) {
    issues.push(
      issue(
        "forbidden-words",
        "Forbidden word detected",
        "EGO Forbidden Words",
        `Replace non-observable / forbidden wording (${foundForbidden
          .slice(0, 4)
          .join(", ")}).`,
        example,
        PRIORITY.forbiddenWords
      )
    );
  }

  // Generic objects are not allowed when requireSpecificObject is on
  if (
    genericObjectRules.requireSpecificObject &&
    !genericObjectRules.allowGenericObjects
  ) {
    const tokens = lower
      .replace(/\bwith (the )?(right|left) hand\b/g, " ")
      .replace(/\bwith both hands\b/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    const genericHit = tokens.find((t) => GENERIC_OBJECTS.has(t));
    if (genericHit) {
      issues.push(
        issue(
          "generic-object",
          "Generic object",
          "EGO Specific Object",
          `Replace "${genericHit}" with a specific object from the object library.`,
          example,
          PRIORITY.missingObject
        )
      );
    }
  }

  return issues.sort((a, b) => a.priority - b.priority);
}

function mergeValidatorSubgoalIssues(
  structural: SuggestedIssue[],
  validatorIssues: ValidatorIssueInput[],
  suggestion: string
): SuggestedIssue[] {
  const subgoalValidator = validatorIssues.filter(
    (i) => !isClipExportOrPeriodIssue(i.problem, i.reason)
  );
  if (subgoalValidator.length === 0) return structural;

  const fromValidator: SuggestedIssue[] = subgoalValidator.map((v, idx) => {
    const p = normalize(v.problem);
    let priority: number = PRIORITY.formatting;
    if (p.includes("missing verb") || p.includes("empty")) {
      priority = PRIORITY.missingVerb;
    } else if (p.includes("object")) {
      priority = PRIORITY.missingObject;
    } else if (p.includes("destination")) {
      priority = PRIORITY.missingDestination;
    } else if (p.includes("hand")) {
      priority = PRIORITY.missingHand;
    } else if (p.includes("forbidden")) {
      priority = PRIORITY.forbiddenWords;
    }

    return {
      id: `validator-${idx}-${v.problem}`,
      error: v.problem,
      rule: "EGO Subgoal Rule",
      explanation: v.reason,
      example: suggestion,
      priority,
    };
  });

  const covered = fromValidator.map((i) => normalize(i.error));
  const extras = structural.filter((s) => {
    const key = normalize(s.error);
    return !covered.some(
      (c) =>
        key.includes(c) ||
        c.includes(key) ||
        ["object", "hand", "destination", "action"].some(
          (t) => key.includes(t) && c.includes(t)
        )
    );
  });

  return [...fromValidator, ...extras].sort(
    (a, b) => a.priority - b.priority || a.error.localeCompare(b.error)
  );
}

/** EGO subgoal captions: no periods, no "then" (egoCanon.connectors). */
function sanitizeSubgoalCaption(text: string): string {
  let out = text.replace(/\s+/g, " ").trim();
  if (!connectors.allowPeriod || !subgoalRules.allowPeriod) {
    out = out.replace(/\.\s+/g, " and ").replace(/\./g, "");
  }
  if (connectors.forbidThen) {
    out = out.replace(/\bthen\b/gi, "and");
  }
  return out.replace(/\s+/g, " ").trim();
}

/**
 * Build EGO subgoal suggestion(s) — keeps all action verbs, resolves pronouns.
 */
export function suggestCaption(
  caption: string,
  validatorIssues: ValidatorIssueInput[] = []
): CaptionSuggestionResult | null {
  const text = sanitizeSubgoalCaption(caption);
  if (!text) return null;

  const segments = splitActionSegments(text);
  const parsed: ParsedAction[] = [];

  for (let i = 0; i < segments.length; i++) {
    const action = parseSegment(segments[i], i);
    if (action) parsed.push(action);
  }

  if (parsed.length === 0) {
    return missingVerbFallback(text, validatorIssues);
  }

  const beforeResolve = parsed.map((a) => ({ ...a }));
  const resolved = resolveObjects(parsed);

  const knownObject =
    resolved.find((a) => a.object && a.object !== "[object]")?.object || "";
  const sharedObject = knownObject || "[object]";

  const userHands = resolved
    .map((a) => a.hand)
    .filter(Boolean) as string[];
  const uniqueUserHands = Array.from(new Set(userHands));

  const handVariants = (
    handRules.allowBothHands === false
      ? (["right", "left"] as const)
      : HAND_VARIANTS
  ) as readonly string[];

  // Suggestions 1–3: hand variants
  // Incomplete shared [object] chains use "it" on later actions (EGO multi-action example).
  // Concrete same-object captions keep full names here; "it" is Suggestion 4.
  const sameObject = actionsShareSameObject(resolved, sharedObject);
  const sharedIsPlaceholder = normalize(sharedObject) === "[object]";
  const handObjectMode: "full" | "pronoun" =
    sameObject && sharedIsPlaceholder ? "pronoun" : "full";

  let suggestions = handVariants.map((hand) =>
    sanitizeSubgoalCaption(
      buildCaption(resolved, sharedObject, hand, handObjectMode)
    )
  );

  // Suggestion 4: "it" version only for continuing concrete same object
  if (
    sameObject &&
    !sharedIsPlaceholder &&
    pronounRules.allowSameObjectIt
  ) {
    const itHand =
      uniqueUserHands.length === 1 ? uniqueUserHands[0] : "right";
    const itVersion = sanitizeSubgoalCaption(
      buildCaption(resolved, sharedObject, itHand, "pronoun")
    );
    const alreadyListed = suggestions.some(
      (s) => normalize(s) === normalize(itVersion)
    );
    if (itVersion && !alreadyListed) {
      suggestions.push(itVersion);
    }
  }

  suggestions = Array.from(
    new Set(suggestions.map((s) => s.trim()).filter(Boolean))
  ).slice(0, 4);

  if (suggestions.length === 0) {
    suggestions = [
      sanitizeSubgoalCaption(
        buildCaption(resolved, sharedObject, "right", "full")
      ),
    ];
  }

  // Prefer the first hand variant as primary (Suggestion 1)
  const primary =
    suggestions[0] || "Pick up the [object] with the right hand";

  const objectCandidates = Array.from(
    new Set(beforeResolve.flatMap((a) => a.objectCandidates))
  ).slice(0, 8);

  const structuralIssues = collectSubgoalIssues(
    beforeResolve,
    resolved,
    primary,
    text
  ).filter((i) => !isClipExportOrPeriodIssue(i.error, i.explanation));

  const issues = mergeValidatorSubgoalIssues(
    structuralIssues,
    validatorIssues,
    primary
  ).filter((i) => !isClipExportOrPeriodIssue(i.error, i.explanation));

  // Skip assistant only when caption already matches and no assistant signals exist.
  if (
    issues.length === 0 &&
    objectCandidates.length === 0 &&
    normalize(primary) === normalize(text)
  ) {
    return null;
  }

  return {
    suggestion: primary,
    suggestions,
    issues,
    objectCandidates,
  };
}

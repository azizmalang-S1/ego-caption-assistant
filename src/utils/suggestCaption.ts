/**
 * Caption Checker Suggested Caption assistant (EGO SUBGOAL only).
 * Multi-action completion · pronoun resolution · up to 3 hand variants.
 * Never adds periods (Clip Export concern).
 */

import { verbs, type VerbRule } from "@/data/verbs";
import { objects } from "@/data/objects";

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
  /** Up to 3 hand-variant suggestions */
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
const MAX_ACTIONS = 3;
const HAND_VARIANTS = ["right", "both", "left"] as const;
const PRONOUNS = new Set(["it", "them", "this", "that"]);

/** Suggestion assistant uses this EGO verb whitelist only (no invented verbs). */
const ASSISTANT_VERB_NAMES = new Set(
  [
    "Pick Up",
    "Put",
    "Move",
    "Hold",
    "Fold",
    "Open",
    "Close",
    "Remove",
    "Pour",
    "Stack",
    "Hang",
    "Rotate",
    "Flip",
    "Zip",
    "Unzip",
    "Wipe",
  ].map((n) => normalize(n))
);

const ASSISTANT_VERBS = verbs.filter((v) =>
  ASSISTANT_VERB_NAMES.has(normalize(v.name))
);

const VERBS_BY_LENGTH = [...ASSISTANT_VERBS].sort(
  (a, b) => b.name.length - a.name.length
);

function isClipExportOrPeriodIssue(problem: string): boolean {
  const p = problem.toLowerCase();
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

/** Match only whitelisted EGO verbs — never invent verbs from unknown tokens. */
function matchVerbAtStart(segment: string): { verb: VerbRule; verbLength: number } | null {
  const lower = normalize(segment);
  for (const verb of VERBS_BY_LENGTH) {
    const name = normalize(verb.name);
    if (!lower.startsWith(name)) continue;
    const end = name.length;
    const boundary = end >= lower.length || /[\s.]/.test(lower[end]);
    if (!boundary) continue;
    return { verb, verbLength: verb.name.length };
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
  if (/\bwith both hands\b/.test(lower)) return "both";
  if (/\bleft hand\b/.test(lower)) return "left";
  if (/\bright hand\b/.test(lower)) return "right";
  return "";
}

function stripKnownPhrases(segment: string): string {
  return normalize(segment)
    .replace(/\bwith (the )?(right|left) hand\b/g, " ")
    .replace(/\bwith both hands\b/g, " ")
    .replace(
      /\b(on|in|into|from|to|onto|across|at)\s+the\s+(\[destination\]|[a-z0-9][\w\s-]*)/g,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
}

function detectLocation(segment: string): string {
  const lower = normalize(segment);
  if (lower.includes("[destination]")) return "[destination]";
  const match = lower.match(
    /\b(?:on|in|into|from|to|onto|across|at)\s+the\s+([a-z0-9][\w\s-]*?)(?=\s+with\b|$)/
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
  const missingHand = matched.verb.needsHand && !hand;
  const missingDestination = matched.verb.needsLocation && !hasDestination;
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
  return HAND_VARIANTS.map((hand) => {
    const handPhrase = formatHandPhrase(hand);
    return `Pick up the ${noun} ${handPhrase}`;
  });
}

function missingVerbFallback(
  text: string,
  validatorIssues: ValidatorIssueInput[]
): CaptionSuggestionResult {
  const resolved = resolveObjectOnlyInput(text);
  const objectName = resolved.object || "[object]";
  const suggestions = buildPickUpSuggestions(objectName);
  const primary = suggestions[0];

  const structural: SuggestedIssue[] = [
    issue(
      "missing-verb",
      "Missing verb",
      "EGO Verb First",
      "Every subgoal caption must start with an allowed EGO verb (Pick up, Put, Move, …).",
      primary,
      PRIORITY.missingVerb
    ),
  ];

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

  structural.push(
    issue(
      "missing-hand",
      "Missing hand",
      "EGO Hand Required",
      "Add which hand performs the action.",
      primary,
      PRIORITY.missingHand
    )
  );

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
 * Also copy known object into later actions that omit the noun.
 */
function resolveObjects(actions: ParsedAction[]): ParsedAction[] {
  let lastKnown = "";
  return actions.map((action) => {
    if (action.object && action.object !== "[object]") {
      lastKnown = action.object;
      return { ...action, missingObject: false };
    }

    if ((action.usedPronoun || action.missingObject) && lastKnown) {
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
  if (hand === "both") return "with both hands";
  if (hand === "left") return "with the left hand";
  return "with the right hand";
}

function formatDestinationPhrase(verb: VerbRule, location: string): string {
  const rawPrep = verb.preposition || "on";
  const prep =
    (rawPrep.includes("/") ? rawPrep.split("/")[0] : rawPrep) || "on";
  if (!location) return `${prep} the [destination]`;
  return `${prep} the ${location}`;
}

function buildActionPhrase(
  action: ParsedAction,
  index: number,
  sharedObject: string,
  handFill: string
): string {
  const verb = formatVerbDisplay(action.verb.name, index === 0);
  const objectName =
    action.object && action.object !== "[object]"
      ? action.object
      : sharedObject;
  const hand = action.hand || handFill;
  const parts: string[] = [verb, `the ${objectName}`];

  if (action.verb.needsLocation) {
    parts.push(formatDestinationPhrase(action.verb, action.location));
  }
  if (action.verb.needsHand) {
    parts.push(formatHandPhrase(hand));
  }
  return parts.join(" ");
}

function buildCaption(
  actions: ParsedAction[],
  sharedObject: string,
  handFill: string
): string {
  return actions
    .map((action, index) =>
      buildActionPhrase(action, index, sharedObject, handFill)
    )
    .join(" and ");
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
    actionsBeforeResolve[1].missingObject;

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
    actionsBeforeResolve[2].missingObject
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

  return issues.sort((a, b) => a.priority - b.priority);
}

function mergeValidatorSubgoalIssues(
  structural: SuggestedIssue[],
  validatorIssues: ValidatorIssueInput[],
  suggestion: string
): SuggestedIssue[] {
  const subgoalValidator = validatorIssues.filter(
    (i) => !isClipExportOrPeriodIssue(i.problem)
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

function stripTrailingPeriod(text: string): string {
  return text.replace(/\.+$/, "").trim();
}

/**
 * Build EGO subgoal suggestion(s) — keeps all action verbs, resolves pronouns.
 */
export function suggestCaption(
  caption: string,
  validatorIssues: ValidatorIssueInput[] = []
): CaptionSuggestionResult | null {
  const text = stripTrailingPeriod(caption.replace(/\s+/g, " ").trim());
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

  // If user already set a consistent hand, prefer a single suggestion;
  // otherwise offer right / both / left variants.
  const userHands = resolved
    .map((a) => a.hand)
    .filter(Boolean) as string[];
  const uniqueUserHands = Array.from(new Set(userHands));
  const needsHandFill = resolved.some((a) => a.verb.needsHand && !a.hand);

  let suggestions: string[];
  if (!needsHandFill && uniqueUserHands.length === 1) {
    suggestions = [
      buildCaption(resolved, sharedObject, uniqueUserHands[0]),
    ];
  } else if (!needsHandFill && uniqueUserHands.length > 1) {
    suggestions = [buildCaption(resolved, sharedObject, "right")];
  } else {
    suggestions = HAND_VARIANTS.map((hand) =>
      buildCaption(resolved, sharedObject, hand)
    );
  }

  suggestions = Array.from(
    new Set(
      suggestions.map((s) =>
        stripTrailingPeriod(s).replace(/\.\s+/g, " and ")
      )
    )
  ).slice(0, 3);

  const primary = suggestions[0];
  const objectCandidates = Array.from(
    new Set(beforeResolve.flatMap((a) => a.objectCandidates))
  ).slice(0, 8);

  const structuralIssues = collectSubgoalIssues(
    beforeResolve,
    resolved,
    primary,
    text
  );

  const issues = mergeValidatorSubgoalIssues(
    structuralIssues,
    validatorIssues,
    primary
  );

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

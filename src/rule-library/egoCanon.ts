/**
 * EGO Canon — Phase 1 structured source of truth.
 *
 * Editorial sources:
 *   1. EGO_MASTER_RULES.md
 *   2. EGO_ACTION_LIBRARY.md
 *
 * Runtime consumers should prefer these exports.
 * Existing rule-library modules re-export from here for compatibility.
 *
 * `allowedVerbs` is the canonical verb list.
 * `observableVerbs` is a compatibility alias of `allowedVerbs` only.
 */

// ---------------------------------------------------------------------------
// Allowed verbs (EGO_MASTER_RULES — approved physical actions)
// ---------------------------------------------------------------------------

export const allowedVerbs: string[] = [
  // Pick / Hold
  "pick up",
  "hold",
  "grip",
  // Put / Place
  "put",
  "place",
  "set",
  "return",
  // Move
  "move",
  "pass",
  "push",
  "pull",
  "slide",
  "lift",
  "lower",
  "carry",
  // Open / Close
  "open",
  "close",
  "unlock",
  "lock",
  // Rotation
  "rotate",
  "turn",
  "twist",
  "flip",
  // Remove / Separate
  "remove",
  "take off",
  "peel",
  "unwrap",
  "detach",
  "separate",
  // Insert / Connect
  "insert",
  "plug",
  "connect",
  "attach",
  // Fold / Cloth
  "fold",
  "unfold",
  "straighten",
  "smooth",
  "flatten",
  "spread",
  "stretch",
  "roll",
  // Cleaning
  "wipe",
  "clean",
  "brush",
  "scrub",
  "dust",
  "polish",
  "dry",
  "wash",
  "rinse",
  "squeeze",
  // Pour / Transfer
  "pour",
  "empty",
  "dump",
  "throw",
  // Kitchen
  "cut",
  "slice",
  "chop",
  "dice",
  "crack",
  "stir",
  "mix",
  "scoop",
  "sprinkle",
  "season",
  // Fasteners
  "zip",
  "unzip",
  "button",
  "unbutton",
  "fasten",
  "unfasten",
  "tie",
  "untie",
  "buckle",
  "unbuckle",
  "snap",
  "unsnap",
  // Writing / Drawing
  "write",
  "draw",
  "erase",
  "mark",
  // Electronics
  "press",
  "tap",
  "swipe",
  "type",
  "unplug",
  "charge",
  // Laundry
  "iron",
  "hang",
  // Containers
  "stack",
  "nest",
];

/**
 * Compatibility alias for legacy imports (`observableVerbs.ts`).
 * Canonical list is `allowedVerbs` — do not maintain a separate verb inventory here.
 * checkObservableVerb already reads `allowedVerbs` directly.
 */
export const observableVerbs: string[] = allowedVerbs;

// ---------------------------------------------------------------------------
// Forbidden verbs / words (Master + existing library lexicon)
// ---------------------------------------------------------------------------

/** Master forbidden / intention verbs */
export const masterForbiddenVerbs: string[] = [
  "adjust",
  "arrange",
  "prepare",
  "organize",
  "start",
  "begin",
  "continue",
  "finish",
  "complete",
  "handle",
  "manipulate",
  "check",
  "inspect",
  "examine",
  "review",
  "verify",
  "confirm",
  "monitor",
  "analyze",
  "assess",
  "search",
  "select",
  "choose",
  "reach for",
  "retrieve",
];

/**
 * Full forbidden lexicon used by existing Checker paths.
 * Union of Master forbidden verbs + previous rule-library forbiddenWords.
 */
export const forbiddenVerbs: string[] = Array.from(
  new Set([
    ...masterForbiddenVerbs,
    "additional",
    "again",
    "another",
    "assemble",
    "browse",
    "compare",
    "count",
    "current",
    "detail",
    "ensure",
    "extra",
    "final",
    "finalize",
    "first",
    "form",
    "further",
    "group",
    "initiate",
    "look",
    "maintain",
    "match",
    "measure",
    "more",
    "new",
    "observe",
    "old",
    "pace",
    "perform",
    "portion",
    "rearrange",
    "refine",
    "remaining",
    "rummage",
    "section",
    "specific",
    "survey",
    "test",
    "tune",
    "unhang",
    "view",
    "weigh",
    "work",
  ])
).sort();

/** Alias matching existing import name `forbiddenWords` */
export const forbiddenWords = forbiddenVerbs;

// ---------------------------------------------------------------------------
// Destination / placement
// ---------------------------------------------------------------------------

export const placementVerbs: string[] = [
  "put",
  "place",
  "set",
  "hang",
  "insert",
  "stack",
];

export const destinationKeywords: string[] = [
  "on",
  "onto",
  "in",
  "into",
  "inside",
  "over",
  "under",
  "against",
  "beside",
  "next to",
];

/** Surface vs container preposition guidance (Master) */
export const destinationPrepositions = {
  surface: "on",
  container: "into",
} as const;

export const destinationRules = {
  requireDestinationForPlacement: true,
  placementVerbs,
  destinationKeywords,
  /** Master: Put / Place / Set always need a destination */
  corePlacementVerbs: ["put", "place", "set"] as const,
  prepositions: destinationPrepositions,
};

/** Common surface nouns (for on vs into guidance — not invented destinations) */
export const surfaceDestinationHints: string[] = [
  "table",
  "counter",
  "countertop",
  "desk",
  "shelf",
  "floor",
  "bed",
  "chair",
  "plate",
  "mat",
  "board",
];

/** Common container nouns (for on vs into guidance) */
export const containerDestinationHints: string[] = [
  "drawer",
  "basket",
  "box",
  "bag",
  "bin",
  "trash",
  "washing machine",
  "cup",
  "bowl",
  "jar",
  "cabinet",
  "laptop",
  "outlet",
  "socket",
  "container",
];

/**
 * Prefer "into" for container-like destinations, otherwise "on".
 * Does not invent a destination — only classifies a known one.
 */
export function preferredDestinationPreposition(
  destination: string
): "on" | "into" {
  const d = destination.toLowerCase().trim();
  if (!d) return destinationPrepositions.surface;
  if (containerDestinationHints.some((c) => d.includes(c))) {
    return destinationPrepositions.container;
  }
  if (surfaceDestinationHints.some((s) => d.includes(s))) {
    return destinationPrepositions.surface;
  }
  return destinationPrepositions.surface;
}


// ---------------------------------------------------------------------------
// Hand phrases
// ---------------------------------------------------------------------------

export const handPhrases: string[] = [
  "with the left hand",
  "with the right hand",
  "with both hands",
];

export const handRules = {
  includeVisibleHand: true,
  allowBothHands: true,
  validHands: handPhrases,
  ignoreInactiveHand: true,
};

// ---------------------------------------------------------------------------
// Max actions + connectors
// ---------------------------------------------------------------------------

export const maxActions = 3;

export const connectors = {
  /** Join exactly 2 actions */
  twoActions: "and",
  /** Join 3 actions: "A, B and C" */
  threeActions: "comma-and",
  /** Never use "then" */
  forbidThen: true,
  /** Subgoal captions stay one sentence */
  oneSentence: true,
  /** No periods in subgoal captions */
  allowPeriod: false,
} as const;

// ---------------------------------------------------------------------------
// Object rules
// ---------------------------------------------------------------------------

export const genericObjects: string[] = [
  "item",
  "object",
  "thing",
  "stuff",
  "material",
  "equipment",
  "tool",
  "container",
  "food",
  "clothes",
  "clothing",
];

export const objectRules = {
  requireObject: true,
  requireSpecificObject: true,
  allowGenericObjects: false,
  genericObjects,
  requireVisibleObject: true,
  allowImpliedObject: false,
  /** Prefer one primary object per subgoal (Master) */
  preferOneMainObject: true,
  /** Keep the same object name throughout a subgoal */
  requireNameConsistency: true,
  /** Color / pattern / material / size only when needed to distinguish */
  differentiatorsOnlyWhenNeeded: true,
};

export const genericObjectRules = {
  allowGenericObjects: false,
  genericObjects,
  requireSpecificObject: true,
};

/**
 * Legacy observable-object config (pre-Phase-1).
 * CONFLICT: Master allows "it" for same-object continuity; this flag is false.
 * New code should use `pronounRules` instead.
 */
export const observableObjectRules = {
  requireObject: true,
  allowPronouns: false,
  invalidObjects: ["it", "them", "something", "anything", "everything"],
  requireVisibleObject: true,
  allowImpliedObject: false,
};

// ---------------------------------------------------------------------------
// Pronoun rules (Master §15 / §19–20)
// ---------------------------------------------------------------------------

export const pronounRules = {
  /** Master: "it" allowed when the same concrete object continues */
  allowSameObjectIt: true,
  /** Never use "it" when the object changes or reference is unclear */
  forbidAmbiguousIt: true,
  /** Repeat the object name when objects differ */
  requireFullNameOnObjectChange: true,
  allowedPronouns: ["it"] as const,
  invalidStandaloneObjects: [
    "them",
    "something",
    "anything",
    "everything",
  ] as const,
};

// ---------------------------------------------------------------------------
// Subgoal / structure (existing shapes + Master alignment)
// ---------------------------------------------------------------------------

export const subgoalRules = {
  startsWithObservableVerb: true,
  requiresObservableAction: true,
  requiresObject: true,
  allowPeriod: false,
  allowGenericActions: false,
  allowForbiddenWords: false,
  requireSpecificObject: true,
  requireVisibleAction: true,
  requireHumanReadableCaption: true,
};

export const captionStructureRules = {
  requireVerb: true,
  requireObject: true,
  allowMultipleActions: true,
  requireChronologicalOrder: true,
  allowAmbiguousReference: false,
  requireReadableSentence: true,
  allowFutureTense: false,
  allowPastTense: false,
  preferPresentTense: true,
};

// ---------------------------------------------------------------------------
// Action templates (EGO_ACTION_LIBRARY — single source of truth)
// ---------------------------------------------------------------------------

/**
 * Hand-flexible Action Library sequences (Pick up + Put, Open + Pick up + Close, …).
 * Used by Builder helpers / suggestions. Prefer this over any local duplicate list.
 */
export const actionSequenceTemplates: ReadonlyArray<{
  verbs: readonly string[];
  pattern: string;
}> = [
  {
    verbs: ["pick up", "put"],
    pattern:
      "Pick up the [object] with the [hand:0] and put the [object] [prep:1] the [location:1] with the [hand:1]",
  },
  {
    verbs: ["pick up", "fold"],
    pattern:
      "Pick up the [object] with the [hand:0] and fold the [object] with the [hand:1]",
  },
  {
    verbs: ["pick up", "fold", "put"],
    pattern:
      "Pick up the [object] with the [hand:0], fold the [object] with the [hand:1] and put the [object] [prep:2] the [location:2] with the [hand:2]",
  },
  {
    verbs: ["open", "pick up", "close"],
    pattern:
      "Open the [container] with the [hand:0], pick up the [object] with the [hand:1] and close the [container] with the [hand:2]",
  },
  {
    verbs: ["remove", "move", "put"],
    pattern:
      "Remove the [object] with the [hand:0], move the [object] with the [hand:1] and put the [object] [prep:2] the [location:2] with the [hand:2]",
  },
  {
    verbs: ["insert", "connect", "close"],
    pattern:
      "Insert the [object] [prep:0] the [location:0] with the [hand:0], connect the [object] with the [hand:1] and close the [container] with the [hand:2]",
  },
  {
    verbs: ["pick up", "pour", "put"],
    pattern:
      "Pick up the [object] with the [hand:0], pour the [object] [prep:1] the [location:1] with the [hand:1] and put the [object] [prep:2] the [location:2] with the [hand:2]",
  },
];

export const actionTemplates = {
  oneAction: [
    "Pick up the [object] with the right hand",
    "Pick up the [object] with the left hand",
    "Pick up the [object] with both hands",
    "Put the [object] on the [destination] with the right hand",
    "Put the [object] on the [destination] with the left hand",
    "Put the [object] on the [destination] with both hands",
    "Put the [object] into the [destination] with the right hand",
    "Put the [object] into the [destination] with the left hand",
    "Put the [object] into the [destination] with both hands",
  ],
  twoActions: [
    "Pick up the [object] with the right hand and put the [object] on the [destination] with the right hand",
    "Pick up the [object] with the left hand and put the [object] into the [destination] with the left hand",
    "Pick up the [object] with both hands and put the [object] into the [destination] with both hands",
    "Pick up the [object] with the [hand] and fold the [object] with both hands",
    "Pick up the [object] with the [hand] and put the [object] on the [destination] with the [hand]",
    "Pick up the [object] with the [hand] and put the [object] into the [destination] with the [hand]",
  ],
  threeActions: [
    "Pick up the [object] with the right hand, fold the [object] with both hands and put the [object] into the [destination] with both hands",
    "Pick up the [object] with the [hand], move the [object] with the [hand] and put the [object] into the [destination] with the [hand]",
    "Pick up the [object] with the [hand], pass the [object] to the other hand and put the [object] on the [destination] with the [hand]",
    "Open the [container] with the [hand], remove the [object] with the [hand] and put the [object] on the [destination] with the [hand]",
    "Pick up the [object] with the [hand], fold the [object] with the [hand] and put the [object] into the [destination] with the [hand]",
    "Open the [container] with the [hand], pick up the [object] with the [hand] and close the [container] with the [hand]",
    "Remove the [object] with the [hand], move the [object] with the [hand] and put the [object] on the [destination] with the [hand]",
    "Insert the [object] into the [destination] with the [hand], connect the [object] with the [hand] and close the [container] with the [hand]",
    "Pick up the [object] with the [hand], pour the [object] into the [destination] with the [hand] and put the [object] on the [destination] with the [hand]",
  ],
  /** Structured sequences — canonical source for PHASE3B / Builder helpers */
  sequences: actionSequenceTemplates,
} as const;

/** Verb corrections from Master (generic → specific) */
export const verbCorrections: Record<string, string[]> = {
  grab: ["pick up"],
  transfer: ["move", "pass"],
  click: ["press"],
  adjust: ["straighten", "smooth", "flatten"],
};

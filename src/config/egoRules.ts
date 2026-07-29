/**
 * @deprecated Legacy config — unused by runtime paths.
 * Prefer `@/rule-library/egoCanon` (allowedVerbs, forbiddenVerbs, maxActions, placementVerbs).
 * Kept on disk for reference; do not import in new code.
 */

export const forbiddenWords = [
  "prepare",
  "check",
  "inspect",
  "analyze",
  "review",
  "ensure",
  "verify",
  "start",
  "finish",
  "continue",
];

export const maxActions = 3;

export const requiredDestinationVerbs = [
  "put",
  "place",
  "hang",
  "stack",
];

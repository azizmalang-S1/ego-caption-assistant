import { verbs } from "@/data/verbs";
import {
  destinationRules,
  placementVerbs,
} from "@/rule-library/egoCanon";

/**
 * Whether a verb requires a destination.
 * Source: egoCanon placement verbs (Put/Place/Set/…) plus verbs.ts metadata.
 * Does not invent destinations.
 */
export function needsLocation(verb: string): boolean {
  const value = verb.toLowerCase().trim();
  if (!value) return false;

  if (
    destinationRules.requireDestinationForPlacement &&
    placementVerbs.some((p) => p === value)
  ) {
    return true;
  }

  const action = verbs.find(
    (item) => item.name.toLowerCase() === value
  );

  return action?.needsLocation ?? false;
}

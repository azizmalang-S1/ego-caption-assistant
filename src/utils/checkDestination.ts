import {
  destinationRules,
  destinationKeywords,
  preferredDestinationPreposition,
} from "@/rule-library/egoCanon";
import type { Issue } from "@/types/rule";

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

function splitActions(caption: string): string[] {
  return caption
    .split(/\s*(?:,|\band\b|;)\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);
}

function startsWithPlacementVerb(segment: string): string | null {
  const lower = normalize(segment);
  const verbs = [...destinationRules.placementVerbs].sort(
    (a, b) => b.length - a.length
  );
  for (const verb of verbs) {
    if (!lower.startsWith(verb)) continue;
    const end = verb.length;
    if (end >= lower.length || /[\s.]/.test(lower[end])) return verb;
  }
  return null;
}

function findDestinationMatch(
  segment: string
): { keyword: string; destination: string } | null {
  const lower = normalize(segment);
  const keywords = [...destinationKeywords].sort((a, b) => b.length - a.length);
  for (const keyword of keywords) {
    const re = new RegExp(
      `\\b${keyword.replace(/\s+/g, "\\s+")}\\s+the\\s+([a-z0-9][\\w\\s-]*)`,
      "i"
    );
    const match = lower.match(re);
    if (match) {
      return {
        keyword,
        destination: match[1].replace(/\s+with\b.*$/, "").trim(),
      };
    }
  }
  // Keyword present without a clear "the …" noun still counts as attempted destination
  for (const keyword of keywords) {
    if (new RegExp(`\\b${keyword.replace(/\s+/g, "\\s+")}\\b`).test(lower)) {
      return { keyword, destination: "" };
    }
  }
  return null;
}

export function checkDestination(caption: string): Issue[] {
  const issues: Issue[] = [];
  if (!destinationRules.requireDestinationForPlacement) return issues;

  const segments = splitActions(caption);
  const toCheck = segments.length > 0 ? segments : [caption];

  for (const segment of toCheck) {
    const placementVerb = startsWithPlacementVerb(segment);
    if (!placementVerb) continue;

    const dest = findDestinationMatch(segment);
    if (!dest) {
      issues.push({
        id: 5,
        title: "Missing Destination",
        severity: "error",
        message: `"${placementVerb}" requires a destination.`,
        suggestion:
          'Add a destination using "on the …" (surface) or "into the …" (container). Do not invent one.',
      });
      continue;
    }

    // on vs into guidance when destination noun is known
    if (dest.destination) {
      const preferred = preferredDestinationPreposition(dest.destination);
      const keyword = dest.keyword;
      if (preferred === "into" && (keyword === "on" || keyword === "onto")) {
        issues.push({
          id: 5,
          title: "Destination Preposition",
          severity: "warning",
          message: `Use "into" for container destinations (found "${dest.destination}").`,
          suggestion: `Prefer "into the ${dest.destination}".`,
        });
      }
      if (preferred === "on" && (keyword === "in" || keyword === "into" || keyword === "inside")) {
        // "in" can be valid for some surfaces/containers — only warn for clear surfaces with into
        if (keyword === "into") {
          issues.push({
            id: 5,
            title: "Destination Preposition",
            severity: "warning",
            message: `Use "on" for surface destinations (found "${dest.destination}").`,
            suggestion: `Prefer "on the ${dest.destination}".`,
          });
        }
      }
    }
  }

  return issues;
}

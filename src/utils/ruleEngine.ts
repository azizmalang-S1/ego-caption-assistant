import {
  forbiddenVerbs,
  allowedVerbs,
  subgoalRules,
  destinationRules,
  destinationKeywords,
  handPhrases,
  handRules,
  pronounRules,
  genericObjectRules,
  verbCorrections,
} from "@/rule-library/egoCanon";
import type { Issue } from "@/types/rule";

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

function startsWithVerb(text: string, verb: string): boolean {
  if (!text.startsWith(verb)) return false;
  const end = verb.length;
  return end >= text.length || /[\s.]/.test(text[end]);
}

function splitActions(caption: string): string[] {
  return caption
    .split(/\s*(?:,|\band\b|;)\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Objects named as "the X", excluding destinations after on/into/… */
function extractPrimaryObjects(caption: string): string[] {
  const objs: string[] = [];
  for (const part of splitActions(caption)) {
    if (/\bit\b/i.test(part)) continue;
    let cleaned = normalize(part);
    for (const kw of destinationKeywords) {
      cleaned = cleaned.replace(
        new RegExp(
          `\\b${kw.replace(/\s+/g, "\\s+")}\\s+the\\s+[a-z0-9][\\w\\s-]*`,
          "gi"
        ),
        " "
      );
    }
    cleaned = cleaned
      .replace(/\bwith (the )?(right|left) hand\b/g, " ")
      .replace(/\bwith both hands\b/g, " ");
    const match = cleaned.match(/\bthe\s+([a-z][\w-]*)/);
    if (match) objs.push(match[1]);
  }
  return objs;
}

function checkCaptionPronouns(text: string): Issue | null {
  const lower = normalize(text);
  const itCount = (lower.match(/\bit\b/g) || []).length;

  if (itCount === 0) {
    for (const bad of pronounRules.invalidStandaloneObjects) {
      if (new RegExp(`\\b${bad}\\b`).test(lower)) {
        return {
          id: 8,
          title: "Ambiguous Pronoun",
          severity: "error",
          message: `Pronoun "${bad}" is not allowed — use a specific object name.`,
          suggestion: "Replace the pronoun with the concrete object name.",
        };
      }
    }
    return null;
  }

  if (!pronounRules.allowSameObjectIt) {
    return {
      id: 8,
      title: "Pronoun Detected",
      severity: "warning",
      message: "Caption contains a pronoun.",
      suggestion: "Replace the pronoun with the specific object name.",
    };
  }

  // FAIL patterns: beside it / next to it / nested it
  if (
    /\b(beside|near|by|next to)\s+it\b/.test(lower) ||
    itCount >= 2
  ) {
    return {
      id: 8,
      title: "Ambiguous Pronoun",
      severity: "error",
      message: "Pronoun reference is ambiguous (e.g. \"beside it\" or multiple \"it\").",
      suggestion: "Name the object and destination clearly.",
    };
  }

  const primaryObjects = extractPrimaryObjects(lower);
  const unique = Array.from(new Set(primaryObjects));

  if (unique.length === 0) {
    return {
      id: 8,
      title: "Ambiguous Pronoun",
      severity: "error",
      message: "Pronoun \"it\" has no clear prior object.",
      suggestion: "Name the object before using \"it\".",
    };
  }

  if (pronounRules.forbidAmbiguousIt && unique.length > 1) {
    return {
      id: 8,
      title: "Ambiguous Pronoun",
      severity: "error",
      message: "Pronoun \"it\" is ambiguous because multiple objects are active.",
      suggestion: "Repeat the object name instead of \"it\".",
    };
  }

  // Valid same-object continuation — no issue
  return null;
}

export function ruleEngine(caption: string): Issue[] {
  const issues: Issue[] = [];
  const text = normalize(caption);

  if (!text) {
    issues.push({
      id: 1,
      title: "Empty Caption",
      severity: "error",
      message: "Caption cannot be empty.",
      suggestion: "Enter a valid subgoal caption.",
    });
    return issues;
  }

  // Forbidden words (egoCanon)
  if (subgoalRules.allowForbiddenWords === false) {
    const sorted = [...forbiddenVerbs].sort((a, b) => b.length - a.length);
    for (const word of sorted) {
      if (!word) continue;
      const hit = word.includes(" ")
        ? text.includes(word)
        : new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(text);
      if (hit) {
        issues.push({
          id: 2,
          title: "Forbidden Word",
          severity: "error",
          message: `Caption contains a forbidden word ("${word}").`,
          suggestion: "Replace the forbidden word with an observable action.",
        });
        break;
      }
    }
  }

  // Starts with allowed verb (Master) + corrections
  if (subgoalRules.startsWithObservableVerb) {
    const allowedSorted = [...allowedVerbs].sort((a, b) => b.length - a.length);
    const hasAllowed = allowedSorted.some((verb) => startsWithVerb(text, verb));
    const correctionKey = Object.keys(verbCorrections)
      .sort((a, b) => b.length - a.length)
      .find((from) => startsWithVerb(text, from));

    if (correctionKey) {
      const hint =
        correctionKey === "grab"
          ? 'Use "Pick up" instead of "Grab".'
          : correctionKey === "transfer"
            ? 'Use "Move" or "Pass" instead of "Transfer".'
            : `Use an approved verb instead of "${correctionKey}".`;
      issues.push({
        id: 3,
        title: "Invalid Starting Verb",
        severity: "error",
        message: `"${correctionKey}" is not an allowed EGO verb.`,
        suggestion: hint,
      });
    } else if (!hasAllowed) {
      issues.push({
        id: 3,
        title: "Invalid Starting Verb",
        severity: "error",
        message: "Caption should start with an allowed EGO verb.",
        suggestion: "Start the caption with an approved physical action.",
      });
    }
  }

  // Period check
  if (!subgoalRules.allowPeriod && text.endsWith(".")) {
    issues.push({
      id: 4,
      title: "Period Not Allowed",
      severity: "warning",
      message: "Subgoal captions should not end with a period.",
      suggestion: "Remove the period at the end.",
    });
  }

  // Missing destination (egoCanon destinationRules)
  if (destinationRules.requireDestinationForPlacement) {
    const segments = splitActions(text);
    for (const segment of segments) {
      const placement = [...destinationRules.placementVerbs]
        .sort((a, b) => b.length - a.length)
        .find((verb) => startsWithVerb(segment, verb));
      if (!placement) continue;

      const hasDestination = destinationKeywords.some((keyword) =>
        new RegExp(`\\b${keyword.replace(/\s+/g, "\\s+")}\\b`).test(segment)
      );
      if (!hasDestination) {
        issues.push({
          id: 5,
          title: "Missing Destination",
          severity: "error",
          message: `"${placement}" requires a destination.`,
          suggestion:
            'Add "on the …" (surface) or "into the …" (container). Do not invent a destination.',
        });
      }
    }
  }

  // Missing / invalid hand (egoCanon handPhrases) — never invent
  if (handRules.includeVisibleHand) {
    const hasHand = handPhrases.some((phrase) => text.includes(phrase));
    const hasInvalidBoth = /\bwith the both hands\b/.test(text);
    if (hasInvalidBoth) {
      issues.push({
        id: 6,
        title: "Invalid Hand Phrase",
        severity: "error",
        message: 'Use "with both hands", never "with the both hands".',
        suggestion: "Correct the hand phrase.",
      });
    }

    const startsWithHandVerb = allowedVerbs.some((verb) =>
      startsWithVerb(text, verb)
    );
    if (startsWithHandVerb && !hasHand) {
      issues.push({
        id: 6,
        title: "Missing Hand",
        severity: "warning",
        message: "The acting hand is not specified.",
        suggestion: `Specify ${handPhrases.join(", ")} when visible — do not guess.`,
      });
    }
  }

  // Generic objects
  if (!genericObjectRules.allowGenericObjects) {
    const generics = genericObjectRules.genericObjects || [];
    const hasGenericObject = generics.some((object) =>
      new RegExp(`\\b${object}\\b`).test(text)
    );
    if (hasGenericObject) {
      issues.push({
        id: 7,
        title: "Generic Object",
        severity: "warning",
        message: "Caption uses a generic object name.",
        suggestion: "Use the specific object instead.",
      });
    }
  }

  // Pronouns (Master: allow same-object "it")
  const pronounIssue = checkCaptionPronouns(text);
  if (pronounIssue) issues.push(pronounIssue);

  return issues;
}

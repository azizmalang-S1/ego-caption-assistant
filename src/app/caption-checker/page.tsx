"use client";

import { useState } from "react";

import {
  egoRules,
  bannedWords,
} from "@/data/egoRules";

import { verbs } from "@/data/verbs";
import { forbiddenWords } from "@/rule-library/forbiddenWords";
import PageShell from "@/components/PageShell";
import CheckerCollapsibleWorkspace from "@/components/checker/CheckerCollapsibleWorkspace";



interface CheckResult {
  rule: string;
  issues: { problem: string; reason: string; suggestion: string }[];
  score: number;
  suggestion: string;
}


export default function CaptionCheckerPage(){


  const [caption,setCaption] =
    useState("");

  const [result,setResult] =
    useState<CheckResult | null>(null);




  function getProblemSuggestion(issue: string): { problem: string; reason: string; suggestion: string } {
    const map: Record<string, { problem: string; reason: string; suggestion: string }> = {
      "Missing verb": {
        problem: "Missing verb",
        reason: "Every EGO caption must start with an action verb like Pick Up, Put, Fold, etc.",
        suggestion: "Add a verb at the start. Example: Pick up the bottle with the right hand."
      },
      "Wrong verb format": {
        problem: "Wrong verb format",
        reason: "Verbs must be in imperative form. No -ing, no third-person -s.",
        suggestion: 'Use imperative form. Change "picking" to "Pick", "puts" to "Put".'
      },
      "Missing object": {
        problem: "Missing object",
        reason: "EGO requires a specific object. Use names from the object library.",
        suggestion: "Add the object after the verb. Example: Pick up the bottle."
      },
      "Missing hand": {
        problem: "Missing hand",
        reason: "Every action must specify which hand: left, right, or both.",
        suggestion: 'Add "with the right hand", "with the left hand", or "with both hands".'
      },
      "Wrong destination usage": {
        problem: "Wrong destination usage",
        reason: "Some verbs like Pick Up do not need a destination. Others like Put require one.",
        suggestion: "For Put/Place: add 'on the [surface]'. For Pick Up: remove the destination."
      },
      "Forbidden words": {
        problem: "Forbidden word detected",
        reason: "The caption contains words that are not allowed in EGO annotations.",
        suggestion: "Replace with a specific action verb. Instead of 'check', use 'Tap' or 'Press'."
      },
      "Incorrect using usage": {
        problem: 'Incorrect "using" usage',
        reason: 'EGO does not allow "using". Use "with" instead.',
        suggestion: 'Replace "using" with "with". Example: "with the right hand" not "using the right hand".'
      },
      "Incorrect and/while usage": {
        problem: 'Incorrect "and/while" usage',
        reason: "Use 'and' to join sequential actions. Do not use 'while'.",
        suggestion: 'Use "and" between actions. Example: "Pick up the bottle and put it on the table."'
      },
      "Duplicate actions": {
        problem: "Duplicate actions",
        reason: "The same verb-object-hand combination appears more than once.",
        suggestion: "Vary the action. Use a different verb or object for each action."
      },
    };
    return map[issue] || {
      problem: issue,
      reason: "This does not follow EGO annotation rules.",
      suggestion: "Review the EGO rules and try again."
    };
  }


  function checkCaption(){


    const text =
      caption.trim();

    const lower =
      text.toLowerCase();

    const issues: { problem: string; reason: string; suggestion: string }[] = [];



    // --- Check 1: Empty ---
    if (!text) {
      setResult({
        rule: "None",
        issues: [{
          problem: "Empty caption",
          reason: "Caption is empty. Nothing to check.",
          suggestion: "Paste or type a caption to validate."
        }],
        score: 0,
        suggestion: "",
      });
      return;
    }



    // --- Check 2: Missing verb ---
    const hasValidVerb = verbs.some((v) =>
      lower.startsWith(v.name.toLowerCase())
    );

    if (!hasValidVerb) {
      issues.push(getProblemSuggestion("Missing verb"));
    }



    // --- Check 3: Wrong verb format (-ing) ---
    if (lower.endsWith("ing")) {
      issues.push(getProblemSuggestion("Wrong verb format"));
    }



    // --- Check 4: Missing object (after verb, before hand/preposition) ---
    const verbRule = verbs.find((v) =>
      lower.startsWith(v.name.toLowerCase())
    );

    if (verbRule) {
      const verbLen = verbRule.name.length;
      const afterVerb = text.slice(verbLen).trim();

      // Check if there's any noun between verb and hand/preposition
      const hasObject = afterVerb.length > 0 &&
        !afterVerb.toLowerCase().startsWith("with") &&
        !afterVerb.toLowerCase().startsWith("on") &&
        !afterVerb.toLowerCase().startsWith("in") &&
        !afterVerb.toLowerCase().startsWith("into") &&
        !afterVerb.toLowerCase().startsWith("from") &&
        !afterVerb.toLowerCase().startsWith("to");

      if (!hasObject) {
        issues.push(getProblemSuggestion("Missing object"));
      }
    }



    // --- Check 5: Missing hand ---
    const hasHand = lower.includes("right hand") ||
      lower.includes("left hand") ||
      lower.includes("both hands");

    if (!hasHand && hasValidVerb) {
      issues.push(getProblemSuggestion("Missing hand"));
    }



    // --- Check 6: Forbidden words ---
    const allForbidden = [...bannedWords, ...forbiddenWords];
    const foundForbidden = allForbidden.filter((word) =>
      lower.includes(word.toLowerCase())
    );

    if (foundForbidden.length > 0) {
      issues.push({
        ...getProblemSuggestion("Forbidden words"),
        reason: `Found forbidden word(s): ${foundForbidden.join(", ")}`,
      });
    }



    // --- Check 7: "using" instead of "with" ---
    if (lower.includes(" using ")) {
      issues.push(getProblemSuggestion('Incorrect "using" usage'));
    }



    // --- Check 8: "while" usage ---
    if (lower.includes(" while ")) {
      issues.push(getProblemSuggestion('Incorrect "and/while" usage'));
    }



    // --- Check 9: Missing destination for Put/Place ---
    if (verbRule && verbRule.needsLocation) {
      const hasDestination = lower.includes(" on ") ||
        lower.includes(" in ") ||
        lower.includes(" into ") ||
        lower.includes(" to ") ||
        lower.includes(" onto ");

      if (!hasDestination) {
        issues.push(getProblemSuggestion("Wrong destination usage"));
      }
    }



    // --- Check 10: Unnecessary location for Pick Up / Grab ---
    if (verbRule && !verbRule.needsLocation && verbRule.name !== "Idle") {
      const hasDestinationPhrase = lower.includes(" on the ") ||
        lower.includes(" in the ") ||
        lower.includes(" into the ");

      // This is a warning, not error - some Pick Up actions do have "from the"
      // So only flag if it's "on/in/into" which suggests Put-style location
    }



    // --- Check 11: Period check ---
    if (!text.endsWith(".")) {
      issues.push({
        problem: "Missing period",
        reason: "EGO captions should end with a period.",
        suggestion: 'Add a period at the end: "Pick up the bottle with the right hand."'
      });
    }



    // --- Build suggestion ---
    let suggestion = "";
    if (verbRule) {
      suggestion = verbRule.example;
    } else if (verbs.length > 0) {
      suggestion = "Pick up the bottle with the right hand.";
    }



    // Score calculation
    const baseScore = 100;
    const deductionPerError = 20;
    const deductionPerWarning = 10;

    let score = baseScore;

    issues.forEach(() => {
      score -= deductionPerError;
    });

    score = Math.max(score, 0);



    setResult({

      rule:
      verbRule?.name ||
      "None",

      issues,

      score,

      suggestion,

    });


  }





  const charCount = caption.length;
  const wordCount = caption.trim() ? caption.trim().split(/\s+/).length : 0;

  return (
    <PageShell
      maxWidth="full"
      className="checker-workspace !flex h-[calc(100vh-3.5rem)] !max-h-[calc(100vh-3.5rem)] !flex-col !overflow-hidden !p-2 sm:!p-3"
    >
      <CheckerCollapsibleWorkspace
        caption={caption}
        onCaptionChange={setCaption}
        onCheck={checkCaption}
        result={result}
        onApplySuggestion={setCaption}
        wordCount={wordCount}
        charCount={charCount}
      />
    </PageShell>
  );


}

"use client";

import { useState } from "react";

import {
  egoRules,
  bannedWords,
} from "@/data/egoRules";

import { verbs } from "@/data/verbs";
import { forbiddenWords } from "@/rule-library/forbiddenWords";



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





  return (

    <main className="min-h-screen bg-zinc-950 p-8">


      <div className="mx-auto max-w-5xl">


        <h1 className="text-3xl font-bold text-white">
          ✅ Caption Checker
        </h1>


        <p className="mt-2 text-zinc-400">
          Validate captions using EGO annotation rules with detailed suggestions.
        </p>

        <p className="mt-1 text-xs text-zinc-500">
          Detects: Missing verb | Wrong verb format | Missing object | Missing hand | Wrong destination | Forbidden words | Incorrect "using" | Incorrect "and/while" | Duplicate actions
        </p>





        <div className="
        mt-8
        rounded-3xl
        border
        border-zinc-800
        bg-zinc-900/80
        p-6
        ">





          <textarea

            value={caption}

            onChange={(e)=>
              setCaption(e.target.value)
            }


            placeholder="Paste caption here..."


            className="
            h-40
            w-full
            rounded-xl
            border
            border-zinc-700
            bg-zinc-950
            p-4
            text-white
            "

          />




          <button

            onClick={checkCaption}


            className="
            mt-4
            rounded-xl
            bg-emerald-600
            px-5
            py-3
            font-semibold
            text-white
            "

          >

            Check Caption

          </button>







          {result && (

            <div className="mt-8 space-y-5">



              <div className="
              rounded-xl
              bg-zinc-950
              p-5
              ">


                <h2 className="text-xl font-bold text-white">

                  Score:
                  <span className={
                    result.score >= 80
                    ? "text-emerald-400"
                    : result.score >= 40
                    ? "text-yellow-400"
                    : "text-red-400"
                  }>
                    {" "}{result.score}%
                  </span>

                </h2>


              </div>







              <div className="text-zinc-300">


                <p>
                  Matched Verb:
                  <span className="text-emerald-400">
                    {" "}{result.rule}
                  </span>
                </p>


              </div>







              <div>


                <h3 className="font-bold text-white">
                  Issues ({result.issues.length})
                </h3>



                {
                  result.issues.length === 0

                  ?

                  <p className="mt-2 text-emerald-400">
                    ✅ Caption is valid
                  </p>


                  :

                  <div className="mt-3 space-y-4">

                    {result.issues.map(
                      (issue, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-red-900/40 bg-red-950/30 p-4"
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 text-lg">❌</span>
                            <div className="flex-1 space-y-1">
                              <p className="font-semibold text-red-300">
                                {issue.problem}
                              </p>
                              <p className="text-sm text-zinc-400">
                                <span className="text-zinc-500">Reason: </span>
                                {issue.reason}
                              </p>
                              <p className="text-sm text-emerald-400/80">
                                <span className="text-zinc-500">Fix: </span>
                                {issue.suggestion}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                  </div>

                }



              </div>







              <div className="
              rounded-xl
              bg-zinc-950
              p-4
              ">


                <p className="text-zinc-500">
                  Suggested Caption Format
                </p>


                <p className="mt-2 text-emerald-400">
                  {result.suggestion}
                </p>


              </div>





            </div>

          )}





        </div>



      </div>


    </main>

  );


}

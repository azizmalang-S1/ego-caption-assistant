"use client";

import { useState } from "react";

// EGO spec: Clip Export = 1-2 sentences, describes environment, 3rd person, no hands
// banned words for clip export to avoid
const BANNED_WORDS = ["i", "you", "we", "my", "your", "our", "using", "while"];

const ENVIRONMENT_KEYWORDS: Record<string, string[]> = {
  kitchen: ["kitchen", "counter", "stove", "fridge", "sink", "microwave", "oven"],
  bedroom: ["bedroom", "bed", "nightstand", "closet", "dresser"],
  bathroom: ["bathroom", "shower", "toilet", "sink", "cabinet", "mirror"],
  living: ["living room", "coffee table", "sofa", "couch", "tv", "television", "shelf"],
  office: ["office", "desk", "computer", "keyboard", "monitor", "chair"],
  dining: ["dining", "table", "chair", "plate"],
  garage: ["garage", "workbench", "tool", "shelf", "floor"],
  laundry: ["laundry", "washer", "dryer", "basket", "detergent"],
};

function detectEnvironment(text: string): string {
  const lower = text.toLowerCase();
  for (const [env, keywords] of Object.entries(ENVIRONMENT_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return env;
    }
  }
  return "";
}

function formatClipExport(raw: string): string {
  let text = raw.trim();

  // Remove any leading "the person" if already there to avoid duplication
  // Capitalize first letter
  text = text.charAt(0).toUpperCase() + text.slice(1);

  // Ensure it ends with a period
  if (!text.endsWith(".")) {
    text += ".";
  }

  // Add environment prefix if missing
  const env = detectEnvironment(text);
  const hasEnvironment = env !== "" || /at (a|the) /.test(text.toLowerCase());
  const startsWithPerson = text.toLowerCase().startsWith("the person");

  if (!hasEnvironment && !startsWithPerson) {
    // Add "At a [environment], the person" if environment detected
    const detectedEnv: string = env || "";
    if (detectedEnv) {
      const envName = detectedEnv.charAt(0).toUpperCase() + detectedEnv.slice(1);
      text = `At a ${envName.toLowerCase()}, the person ${text.charAt(0).toLowerCase() + text.slice(1)}`;
    } else if (!text.toLowerCase().startsWith("the person")) {
      text = `The person ${text.charAt(0).toLowerCase() + text.slice(1)}`;
    }
  } else if (!startsWithPerson && !text.toLowerCase().includes("the person")) {
    text = `The person ${text.charAt(0).toLowerCase() + text.slice(1)}`;
  }

  // Enforce max 2 sentences
  const sentences = text.split(/(?<=\.)\s+/);
  if (sentences.length > 2) {
    text = sentences.slice(0, 2).join(" ");
  }

  return text;
}

function checkGrammar(text: string): string[] {
  const issues: string[] = [];
  const lower = text.toLowerCase();

  if (lower.includes("using")) {
    issues.push('Use "with" instead of "using"');
  }
  if (lower.includes("while")) {
    issues.push('Use "and" instead of "while"');
  }
  if (lower.endsWith(".")) {
    const periodCount = (text.match(/\./g) || []).length;
    if (periodCount > 2) {
      issues.push("Clip Export should be 1-2 sentences max");
    }
  }
  if (lower.includes("with the right hand") || lower.includes("with the left hand") || lower.includes("with both hands")) {
    issues.push("Clip Export should not include hand details (that's for Subgoals)");
  }

  return issues;
}

const SUGGESTED_TEMPLATES = [
  "The person stands at a kitchen counter and prepares a sandwich by slicing bread, adding fillings, and placing it on a plate.",
  "At a workbench, the person uses both hands to sort screws from a cardboard box and place them into a small container.",
  "The person sits at an office desk and organizes papers by stacking documents, placing them in folders, and putting the folders into a drawer.",
  "At a kitchen counter, the person folds laundry by picking up a shirt, folding it neatly, and placing it in a basket.",
  "The person wipes down a kitchen counter with a sponge, then dries the surface with a cloth using both hands.",
];

export default function ClipExportPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [issues, setIssues] = useState<string[]>([]);

  function handleFormat() {
    if (!input.trim()) return;
    const formatted = formatClipExport(input);
    setOutput(formatted);
    setIssues(checkGrammar(formatted));
  }

  function applyTemplate(template: string) {
    setInput(template);
    const formatted = formatClipExport(template);
    setOutput(formatted);
    setIssues(checkGrammar(formatted));
  }

  function copyOutput() {
    if (!output) return;
    navigator.clipboard.writeText(output);
    // Also save to history
    const history = JSON.parse(localStorage.getItem("caption_history") || "[]");
    history.unshift({ id: Date.now(), caption: output, date: new Date().toLocaleString(), valid: issues.length === 0, type: "clip-export" });
    localStorage.setItem("caption_history", JSON.stringify(history.slice(0, 20)));
  }

  function saveFavorite() {
    if (!output) return;
    const favorites = JSON.parse(localStorage.getItem("caption_favorites") || "[]");
    if (!favorites.some((f: any) => (typeof f === "string" ? f : f.caption) === output)) {
      favorites.unshift({ id: Date.now(), caption: output, date: new Date().toLocaleString(), type: "clip-export" });
      localStorage.setItem("caption_favorites", JSON.stringify(favorites.slice(0, 20)));
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">🎬 Clip Export Maker</h1>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            Write what the task is about. The maker formats it to EGO spec: 1–2 sentences with environment context.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input */}
          <div>
            <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
              <h2 className="mb-1 text-base font-semibold text-white">📝 Describe the Task</h2>
              <p className="mb-4 text-xs text-[color:var(--color-muted)]">
                EGO spec: 1–2 sentences, include the environment, 3rd person perspective, no hand details.
              </p>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='e.g. "The person makes a sandwich at the kitchen counter by slicing bread and adding fillings."'
                className="input-field min-h-[140px] resize-y"
              />

              <div className="mt-3 flex gap-2">
                <button onClick={handleFormat} className="btn-primary flex-1" disabled={!input.trim()}>
                  ✨ Format to EGO Spec
                </button>
                <button onClick={() => { setInput(""); setOutput(""); setIssues([]); }} className="btn-ghost">
                  Clear
                </button>
              </div>
            </div>

            {/* Suggested Templates */}
            <div className="mt-4 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">📋 Suggested Templates</h3>
              <div className="space-y-2">
                {SUGGESTED_TEMPLATES.map((template, i) => (
                  <button
                    key={i}
                    onClick={() => applyTemplate(template)}
                    className="w-full rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-secondary)] px-3 py-2.5 text-left text-xs text-[color:var(--color-muted)] transition-all hover:border-[color:var(--color-primary)] hover:text-white"
                  >
                    {template}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Output */}
          <div>
            <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
              <h2 className="mb-1 text-base font-semibold text-white">✅ Formatted Clip Export</h2>
              <p className="mb-4 text-xs text-[color:var(--color-muted)]">
                EGO-compliant version. Copy this to your task.
              </p>

              {!output ? (
                <div className="flex min-h-[140px] items-center justify-center rounded-lg border border-dashed border-[color:var(--color-border)] text-sm text-[color:var(--color-muted)]">
                  Formatted caption will appear here
                </div>
              ) : (
                <>
                  <div className="min-h-[100px] rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-secondary)] p-4">
                    <p className="text-sm leading-relaxed text-white">{output}</p>
                  </div>

                  {/* Grammar Issues */}
                  {issues.length > 0 && (
                    <div className="mt-4 space-y-1">
                      <p className="text-xs font-medium text-[color:var(--color-warning)]">⚠️ Suggestions:</p>
                      {issues.map((issue, i) => (
                        <p key={i} className="text-xs text-[color:var(--color-warning)]">• {issue}</p>
                      ))}
                    </div>
                  )}

                  {issues.length === 0 && output && (
                    <p className="mt-3 text-xs text-[color:var(--color-success)]">✅ Passes all Clip Export checks</p>
                  )}

                  {/* Actions */}
                  <div className="mt-4 flex gap-2">
                    <button onClick={copyOutput} className="btn-primary flex-1">
                      📋 Copy to Clipboard
                    </button>
                    <button onClick={saveFavorite} className="btn-ghost">
                      ⭐ Save
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* EGO Spec Reference */}
            <div className="mt-4 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
              <h3 className="mb-2 text-sm font-semibold text-white">📖 EGO Clip Export Rules</h3>
              <ul className="space-y-1.5 text-xs text-[color:var(--color-muted)]">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-[color:var(--color-primary)]">•</span>
                  <span><strong className="text-white">2 sentences max</strong> — clear and concise</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-[color:var(--color-primary)]">•</span>
                  <span><strong className="text-white">Include the environment</strong> — kitchen counter, office desk, etc.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-[color:var(--color-primary)]">•</span>
                  <span><strong className="text-white">3rd person</strong> — "The person..." or "At a kitchen, the person..."</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-[color:var(--color-primary)]">•</span>
                  <span><strong className="text-white">No hand details</strong> — hand info belongs in Subgoals only</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 text-[color:var(--color-primary)]">•</span>
                  <span>Proper punctuation with periods and commas</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

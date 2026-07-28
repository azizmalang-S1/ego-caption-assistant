"use client";

import { useState, useEffect } from "react";
import { verbs, type VerbRule } from "@/data/verbs";
import { objects } from "@/data/objects";
import { generateCaption } from "@/utils/generateCaption";
import { validateActions } from "@/utils/validateActions";
import { calculateScore } from "@/utils/calculateScore";
import { smartAssistant } from "@/utils/smartAssistant";
import { loadData, saveData } from "@/utils/storage";

interface Action {
  id: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}

const HANDS = ["Left", "Right", "Both"];
const EGO_LOCATIONS = [
  "table", "counter", "desk", "shelf", "floor", "bed", "chair",
  "drawer", "cabinet", "box", "bag", "container", "sink", "stove",
];

/**
 * Parse an EGO caption string into its components.
 * E.g. "Pick up the black cable from the table with the right hand"
 *   → { verb: "Pick Up", object: "black cable", hand: "Right", location: "table" }
 */
function parseCaption(caption: string): { verb: string; object: string; hand: string; location: string } | null {
  const trimmed = caption.trim().replace(/\.$/, "");
  const lower = trimmed.toLowerCase();

  // Detect hand
  let hand = "Right";
  if (lower.includes("with both hands")) hand = "Both";
  else if (lower.includes("with the left hand")) hand = "Left";
  else if (lower.includes("with the right hand")) hand = "Right";

  // Detect verb (must be known from verbs.ts)
  const verbsList = ["pick up", "put", "place", "hold", "lift", "remove", "insert", "pour", "fold", "unfold", "wipe", "clean", "move", "grab", "drop", "open", "close", "push", "pull", "slide", "stack", "hang", "cut", "spread", "scoop", "stir", "press", "twist", "squeeze", "zip", "unzip", "tie", "untie", "roll", "flip", "rotate", "turn", "transfer", "set down", "sweep", "spray", "write", "draw", "erase", "paint", "glue", "tap", "coil", "uncoil", "wrap", "tape", "string", "secure", "seal", "break down", "grasp", "grip", "pinch", "shake", "dump", "button", "unbutton", "fasten", "unfasten", "deal", "hammer", "measure", "tear", "comb", "apply", "light", "turn on", "turn off", "idle"];

  const verbMatch = verbsList.find((v) => lower.startsWith(v));
  if (!verbMatch) return null;

  // Reconstruct the proper case verb
  const verb = verbMatch
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  // Remove verb and hand from the caption to extract object + location
  let remaining = trimmed.slice(verbMatch.length).trim();
  // Remove "the" prefix
  if (remaining.startsWith("the ")) remaining = remaining.slice(4).trim();

  // Remove hand phrase
  const handPhrases = ["with both hands", "with the left hand", "with the right hand"];
  for (const phrase of handPhrases) {
    const idx = remaining.toLowerCase().indexOf(phrase);
    if (idx !== -1) remaining = remaining.slice(0, idx).trim();
  }

  // Extract location: look for preposition + "the " + location
  const locationPrepositions = ["from the ", "to the ", "on the ", "into the ", "in the ", "onto the ", "across the ", "with the "];
  let location = "";
  for (const prep of locationPrepositions) {
    const idx = remaining.toLowerCase().indexOf(prep);
    if (idx !== -1) {
      const after = remaining.slice(idx + prep.length);
      // Location is the word(s) until the next preposition or end
      const spaceIdx = after.indexOf(" ");
      location = spaceIdx === -1 ? after : after.slice(0, spaceIdx);
      remaining = remaining.slice(0, idx).trim();
      break;
    }
  }

  // Whatever is left is the object
  const object = remaining.trim();

  if (!object) return null;

  return { verb, object, hand, location };
}

export default function CaptionBuilderPage() {
  const [actions, setActions] = useState<Action[]>([
    { id: 1, verb: "Pick Up", object: "", hand: "Right", reference: "object", location: "" },
  ]);
  const [copied, setCopied] = useState(false);
  const [savedCaption, setSavedCaption] = useState("");
  const [showAiBanner, setShowAiBanner] = useState(false);

  // Load saved state + check for AI import from sessionStorage
  useEffect(() => {
    const saved = loadData("caption_builder_actions");

    // First priority: AI-generated caption import
    const aiCaption = sessionStorage.getItem("ai_caption_import");
    if (aiCaption) {
      // Clear the session storage so it only imports once
      sessionStorage.removeItem("ai_caption_import");
      const parsed = parseCaption(aiCaption);
      if (parsed) {
        setActions([
          {
            id: 1,
            verb: parsed.verb,
            object: parsed.object,
            hand: parsed.hand,
            reference: "object",
            location: parsed.location,
          },
        ]);
        setShowAiBanner(true);
        // Auto-dismiss the banner after 5 seconds
        setTimeout(() => setShowAiBanner(false), 5000);
        return;
      }
    }

    // Fallback: saved state
    if (saved) setActions(saved);
  }, []);

  useEffect(() => {
    saveData("caption_builder_actions", actions);
  }, [actions]);

  // Derive computed values
  const caption = generateCaption(actions);
  const validation = validateActions(actions);
  const score = calculateScore(validation);
  const assistant = smartAssistant(actions);
  const assistantSuggestions = assistant.suggestions;
  const aiObjectSuggestions = assistant.objectSuggestions;

  function updateAction(id: number, field: keyof Action, value: string) {
    setActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [field]: value } : a))
    );
  }

  function addAction() {
    if (actions.length >= 3) return;
    const maxId = Math.max(...actions.map((a) => a.id));
    setActions([
      ...actions,
      {
        id: maxId + 1,
        verb: "Put",
        object: "",
        hand: "Right",
        reference: "it",
        location: "",
      },
    ]);
  }

  function removeAction(id: number) {
    if (actions.length <= 1) return;
    setActions((prev) => prev.filter((a) => a.id !== id));
  }

  async function handleCopy() {
    if (!caption) return;
    await navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);

    // Save to history
    const history = loadData("caption_history") || [];
    history.unshift({ id: Date.now(), caption, date: new Date().toLocaleString(), valid: validation.length === 0, score });
    saveData("caption_history", history.slice(0, 20));
  }

  function saveFavorite() {
    if (!caption) return;
    const favorites = loadData("caption_favorites") || [];
    if (!favorites.some((f: any) => (typeof f === "string" ? f : f.caption) === caption)) {
      favorites.unshift({ id: Date.now(), caption, date: new Date().toLocaleString() });
      saveData("caption_favorites", favorites.slice(0, 20));
    }
  }

  // Suggested words per field
  const suggestedVerbs = verbs.filter((v) =>
    !actions.some((a) => a.verb === v.name) || actions.length === 1
  ).slice(0, 12);

  const suggestedObjects = objects.filter(
    (o) => !actions.some((a) => a.object?.toLowerCase() === o)
  ).slice(0, 10);


  return (
    <div className="p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* AI Import Banner */}
        {showAiBanner && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-[color:var(--color-primary)]/30 bg-[color:var(--color-primary)]/10 px-4 py-3">
            <span className="text-lg">🤖</span>
            <p className="flex-1 text-sm text-[color:var(--color-primary)]">
              AI-generated caption imported from the AI Caption Generator. You can edit it here.
            </p>
            <button
              onClick={() => setShowAiBanner(false)}
              className="text-xs text-[color:var(--color-muted)] hover:text-white"
            >
              ✕ Dismiss
            </button>
          </div>
        )}

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">✍️ Caption Builder</h1>
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">
              Build 1 subgoal with up to 3 actions. EGO format: Verb + the + Object + Destination + with the hand(s)
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-[color:var(--color-muted)]">Quality Score</p>
            <p className={`text-2xl font-bold ${score >= 80 ? "text-[color:var(--color-success)]" : score >= 50 ? "text-[color:var(--color-warning)]" : "text-[color:var(--color-error)]"}`}>
              {score}%
            </p>
          </div>
        </div>

        {/* Suggested Words Bar */}
        <div className="mb-6 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-4">
          <p className="mb-2 text-xs font-medium text-[color:var(--color-muted)]">💡 Suggested Verbs</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestedVerbs.map((v: VerbRule) => (
              <button
                key={v.name}
                onClick={() => {
                  const firstAction = actions[0];
                  if (firstAction) updateAction(firstAction.id, "verb", v.name);
                }}
                className="rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-secondary)] px-2.5 py-1 text-xs text-[color:var(--color-muted)] transition-all hover:border-[color:var(--color-primary)] hover:text-white"
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Actions Builder */}
          <div className="lg:col-span-2 space-y-4">
            {actions.map((action, index) => (
              <div
                key={action.id}
                className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5 transition-all hover:border-[color:var(--color-primary)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    Action {index + 1}
                    {index === 0 && <span className="ml-2 text-xs text-[color:var(--color-primary)]">(Subgoal verb)</span>}
                  </h3>
                  {actions.length > 1 && (
                    <button onClick={() => removeAction(action.id)} className="text-xs text-[color:var(--color-error)] hover:underline">
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Verb */}
                  <div>
                    <label className="mb-1 block text-xs text-[color:var(--color-muted)]">Verb *</label>
                    <select
                      value={action.verb}
                      onChange={(e) => updateAction(action.id, "verb", e.target.value)}
                      className="input-field text-sm"
                    >
                      {verbs.map((v: VerbRule) => (
                        <option key={v.name} value={v.name}>{v.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Hand */}
                  <div>
                    <label className="mb-1 block text-xs text-[color:var(--color-muted)]">Hand *</label>
                    <div className="flex gap-1.5">
                      {HANDS.map((h) => (
                        <button
                          key={h}
                          onClick={() => updateAction(action.id, "hand", h)}
                          className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
                            action.hand === h
                              ? "bg-[color:var(--color-primary)] text-white"
                              : "border border-[color:var(--color-border)] text-[color:var(--color-muted)] hover:border-[color:var(--color-primary)]"
                          }`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Object */}
                  <div>
                    <label className="mb-1 block text-xs text-[color:var(--color-muted)]">Object *</label>
                    <input
                      value={action.object}
                      onChange={(e) => updateAction(action.id, "object", e.target.value)}
                      placeholder='e.g. "bottle", "shirt"'
                      className="input-field text-sm"
                      list={`objects-${action.id}`}
                    />
                    <datalist id={`objects-${action.id}`}>
                      {objects.map((o) => (
                        <option key={o} value={o} />
                      ))}
                    </datalist>
                    {/* Object suggestions */}
                    {action.object && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {suggestedObjects.slice(0, 5).map((o) => (
                          <button
                            key={o}
                            onClick={() => updateAction(action.id, "object", o)}
                            className="rounded border border-[color:var(--color-border)] px-1.5 py-0.5 text-[10px] text-[color:var(--color-muted)] hover:text-white"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Reference (for actions 2+) */}
                  {index > 0 && (
                    <div>
                      <label className="mb-1 block text-xs text-[color:var(--color-muted)]">Reference</label>
                      <select
                        value={action.reference}
                        onChange={(e) => updateAction(action.id, "reference", e.target.value)}
                        className="input-field text-sm"
                      >
                        <option value="it">it</option>
                        <option value="them">them</option>
                        <option value="object">Object Name</option>
                      </select>
                    </div>
                  )}
                  {index === 0 && <div />}

                  {/* Location (conditional) */}
                  <div className="col-span-2">
                    <label className="mb-1 block text-xs text-[color:var(--color-muted)]">
                      Destination {verbs.find((v: VerbRule) => v.name === action.verb)?.needsLocation ? "*" : "(optional)"}
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={action.location}
                        onChange={(e) => updateAction(action.id, "location", e.target.value)}
                        placeholder={verbs.find((v: VerbRule) => v.name === action.verb)?.preposition
                          ? `e.g. "${verbs.find((v: VerbRule) => v.name === action.verb)?.preposition} the ..."`
                          : "Destination not needed for this verb"}
                        className="input-field flex-1 text-sm"
                        list={`locations-${action.id}`}
                      />
                      <datalist id={`locations-${action.id}`}>
                        {EGO_LOCATIONS.map((l) => (
                          <option key={l} value={l} />
                        ))}
                      </datalist>
                    </div>
                    {/* Location suggestions */}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {EGO_LOCATIONS.slice(0, 8).map((loc) => (
                        <button
                          key={loc}
                          onClick={() => updateAction(action.id, "location", loc)}
                          className="rounded border border-[color:var(--color-border)] px-1.5 py-0.5 text-[10px] text-[color:var(--color-muted)] hover:text-white"
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Add Action Button */}
            {actions.length < 3 && (
              <button onClick={addAction} className="btn-ghost w-full py-3">
                + Add Action ({actions.length}/3) — Merge up to 3 on transfer sequences
              </button>
            )}
          </div>

          {/* Right: Preview & Validation */}
          <div className="space-y-4">
            {/* Caption Preview */}
            <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
              <h2 className="mb-1 text-sm font-semibold text-white">📄 Subgoal Caption</h2>
              <p className="mb-3 text-xs text-[color:var(--color-muted)]">EGO: Verb + the + Object + Destination + hand</p>

              <div className="min-h-[80px] rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-secondary)] p-4">
                {caption ? (
                  <p className="text-sm leading-relaxed text-white">{caption}</p>
                ) : (
                  <p className="text-sm text-[color:var(--color-muted)]">Select a verb and object to build your caption...</p>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <button onClick={handleCopy} disabled={!caption} className="btn-primary flex-1">
                  {copied ? "✅ Copied!" : "📋 Copy"}
                </button>
                <button onClick={saveFavorite} disabled={!caption} className="btn-ghost">
                  ⭐ Save
                </button>
              </div>
            </div>

            {/* Validation */}
            <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
              <h2 className="mb-1 text-sm font-semibold text-white">✅ Validation</h2>
              <p className="mb-3 text-xs text-[color:var(--color-muted)]">EGO spec checks</p>

              <div className="space-y-2">
                {validation.length === 0 && caption && (
                  <div className="rounded-md bg-[color:var(--color-success)]/10 px-3 py-2 text-xs text-[color:var(--color-success)]">
                    🟢 All EGO rules passed
                  </div>
                )}
                {validation.map((issue, i) => (
                  <div
                    key={i}
                    className={`rounded-md px-3 py-2 text-xs ${
                      issue.type === "error"
                        ? "bg-[color:var(--color-error)]/10 text-[color:var(--color-error)]"
                        : "bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)]"
                    }`}
                  >
                    {issue.type === "error" ? "🔴" : "🟡"} {issue.message}
                  </div>
                ))}
              </div>
            </div>

            {/* Smart Assistant */}
            {assistantSuggestions.length > 0 && (
              <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
                <h2 className="mb-1 text-sm font-semibold text-white">🤖 Smart Assistant</h2>
                <p className="mb-3 text-xs text-[color:var(--color-muted)]">Suggestions to improve</p>
                <div className="space-y-2">
                  {assistantSuggestions.map((s: string, i: number) => (
                    <div key={i} className="rounded-md bg-[color:var(--color-warning)]/10 px-3 py-2 text-xs text-[color:var(--color-warning)]">
                      ⚠️ {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* EGO Spec Quick Reference */}
            <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
              <h3 className="mb-2 text-xs font-semibold text-white">📖 Subgoal Rules</h3>
              <ul className="space-y-1 text-xs text-[color:var(--color-muted)]">
                <li className="flex items-start gap-1.5">
                  <span className="text-[color:var(--color-primary)]">•</span>
                  <span>Imperative verb — "Pick up", not "picking up"</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[color:var(--color-primary)]">•</span>
                  <span>Name a hand — left, right, or both</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[color:var(--color-primary)]">•</span>
                  <span>"with", not "using"; "and", not "while"</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[color:var(--color-primary)]">•</span>
                  <span>Every hand–object interaction described</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[color:var(--color-primary)]">•</span>
                  <span>Generic object name — no brands</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[color:var(--color-primary)]">•</span>
                  <span>Max 3 actions per subgoal (transfer sequences)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

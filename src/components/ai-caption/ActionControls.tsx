"use client";

import { verbs } from "@/data/verbs";
import { Sparkles, Zap } from "@/utils/icons";

const HANDS = ["Right", "Left", "Both"];

interface ActionControlsProps {
  verb: string;
  hand: string;
  disabled?: boolean;
  onVerbChange: (verb: string) => void;
  onHandChange: (hand: string) => void;
  onGenerate: () => void;
}

/**
 * Verb / hand controls for AI caption generation — presentation only.
 */
export default function ActionControls({
  verb,
  hand,
  disabled,
  onVerbChange,
  onHandChange,
  onGenerate,
}: ActionControlsProps) {
  const example = verbs.find((v) => v.name === verb)?.example;

  return (
    <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-semibold text-white">
        <Zap className="h-4 w-4 text-[color:var(--color-primary-light)]" /> Action
        controls
      </h2>
      <p className="mt-1 text-xs text-[color:var(--color-muted)]">
        Choose verb and hand, then generate EGO caption suggestions.
      </p>

      <div className="mt-4">
        <label className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
          Verb
        </label>
        <select
          value={verb}
          onChange={(e) => onVerbChange(e.target.value)}
          className="glass-input mt-1.5 w-full"
        >
          {verbs.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name}
            </option>
          ))}
        </select>
        {example && (
          <p className="mt-2 text-xs text-[color:var(--color-muted)]">
            Example: {example}
          </p>
        )}
      </div>

      <div className="mt-4">
        <label className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
          Hand
        </label>
        <div className="mt-1.5 flex gap-2">
          {HANDS.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => onHandChange(h)}
              className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition ${
                hand === h
                  ? "bg-[color:var(--color-primary)]/25 text-white shadow-[inset_0_0_0_1px_var(--glow-primary)]"
                  : "border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] text-[color:var(--color-muted)] hover:text-white"
              }`}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onGenerate}
        disabled={disabled}
        className="btn-primary mt-5 flex w-full items-center justify-center gap-2 py-3.5 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Sparkles className="h-4 w-4" /> Generate captions
      </button>
    </div>
  );
}

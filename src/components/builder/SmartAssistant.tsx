"use client";

import { AlertTriangle, Bot, CheckCircle, Sparkles } from "@/utils/icons";

interface SmartAssistantProps {
  suggestions: string[];
  caption?: string;
  onApply?: (suggestion: string) => void;
}

export default function SmartAssistant({
  suggestions,
  caption,
  onApply,
}: SmartAssistantProps) {
  function generateSuggestion() {
    if (!caption) {
      return "";
    }

    let improved = caption;

    if (
      caption.toLowerCase().includes("put") &&
      !caption.toLowerCase().includes("on")
    ) {
      improved = `${caption} on the table`;
    }

    return improved;
  }

  const suggestion = generateSuggestion();

  return (
    <div className="rounded-xl p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold text-white">
        <Bot className="h-4 w-4 text-[color:var(--color-primary-light)]" />{" "}
        Smart Assistant
      </h2>

      <div className="mt-4 space-y-3">
        {suggestions.length === 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 p-4 text-[color:var(--color-success)]">
            <CheckCircle className="h-4 w-4" /> Caption looks good
          </div>
        )}

        {suggestions.map((item, index) => (
          <div
            key={index}
            className="flex items-start gap-2 rounded-xl border border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 p-4 text-[color:var(--color-warning)]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span className="text-sm">{item}</span>
          </div>
        ))}

        {suggestion && (
          <div className="glass-panel-inset relative overflow-hidden rounded-xl p-4">
            <div className="absolute bottom-0 left-0 top-0 w-1 bg-[color:var(--color-accent)]" />
            <p className="flex items-center gap-1 pl-2 text-sm text-[color:var(--color-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[color:var(--color-accent)]" />{" "}
              Suggested Caption
            </p>

            <p className="mt-2 pl-2 font-data text-sm text-white">{suggestion}</p>

            <button
              type="button"
              onClick={() => onApply?.(suggestion)}
              className="btn-primary mt-4 flex w-full items-center justify-center gap-1 py-3"
            >
              <Sparkles className="h-4 w-4" /> Apply Suggestion
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

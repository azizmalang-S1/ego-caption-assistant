"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { needsLocation } from "@/utils/needsLocation";
import { objects } from "@/data/objects";
import { verbs } from "@/data/verbs";
import {
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  Rocket,
  Sparkles,
} from "@/utils/icons";

interface Action {
  id: number;
  verb: string;
  object: string;
  color: string;
  hand: string;
  reference: string;
  location: string;
}

interface CaptionIntelligenceProps {
  actions: Action[];
  caption: string;
  onApplyLocation?: (actionId: number, location: string) => void;
  onSuggestNextVerb?: (verb: string) => void;
}

/** Destinations drawn only from the existing object library */
const DESTINATION_CANDIDATES = [
  "counter",
  "desk",
  "drawer",
  "shelf",
  "cabinet",
  "sink",
  "tray",
  "bowl",
  "cup",
  "plate",
  "box",
  "bag",
  "fridge",
  "basket",
];

/** Logical next verbs for multi-action guidance (existing verbs only) */
const NEXT_ACTION_MAP: Record<string, string[]> = {
  "Pick Up": ["Put", "Place", "Transfer", "Hold"],
  Grab: ["Put", "Place", "Transfer", "Hold"],
  Put: ["Fold", "Wipe", "Open", "Close"],
  Place: ["Fold", "Open", "Wipe"],
  Fold: ["Put", "Place", "Stack"],
  Open: ["Remove", "Pour", "Pick Up", "Close"],
  Pour: ["Put", "Close", "Wipe"],
  Transfer: ["Put", "Place", "Hold"],
  Hold: ["Put", "Place", "Transfer"],
  Remove: ["Put", "Place", "Close"],
  Wipe: ["Put", "Pick Up"],
  Cut: ["Put", "Place", "Pick Up"],
  Slice: ["Put", "Place", "Pick Up"],
};

interface Hint {
  id: string;
  tone: "warning" | "info" | "success";
  title: string;
  detail: string;
  destinations?: string[];
  actionId?: number;
}

function buildHints(actions: Action[]): Hint[] {
  const hints: Hint[] = [];

  actions.forEach((action) => {
    if (!action.verb) {
      hints.push({
        id: `verb-${action.id}`,
        tone: "warning",
        title: `Action ${action.id}: choose a verb`,
        detail: "Start with an EGO action verb like Pick Up, Put, or Fold.",
      });
      return;
    }

    if (!action.object && action.id === 1) {
      hints.push({
        id: `obj-${action.id}`,
        tone: "warning",
        title: `Action ${action.id}: object missing`,
        detail: "Add a specific object from the library before finishing.",
      });
    }

    if (needsLocation(action.verb) && !action.location) {
      const destinations = DESTINATION_CANDIDATES.filter((d) =>
        objects.includes(d)
      ).slice(0, 8);
      const prep =
        verbs.find((v) => v.name === action.verb)?.preposition || "on/in";
      hints.push({
        id: `dest-${action.id}`,
        tone: "warning",
        title: `${action.verb} requires a destination`,
        detail: `Add where it goes (e.g. ${prep} the counter). Tap a suggestion:`,
        destinations,
        actionId: action.id,
      });
    }

    if (!action.hand) {
      hints.push({
        id: `hand-${action.id}`,
        tone: "warning",
        title: `Action ${action.id}: hand not set`,
        detail: "Specify Left, Right, or Both hands.",
      });
    }
  });

  if (hints.length === 0 && actions.some((a) => a.verb && a.object)) {
    hints.push({
      id: "ok",
      tone: "success",
      title: "Looking solid",
      detail: "Core fields are set. Review Live Preview, then copy when ready.",
    });
  }

  return hints;
}

function nextVerbSuggestions(actions: Action[]): string[] {
  if (actions.length === 0 || actions.length >= 3) return [];
  const last = actions[actions.length - 1];
  if (!last?.verb || !last.object) return [];

  const candidates = NEXT_ACTION_MAP[last.verb] || ["Put", "Place", "Transfer"];
  const existing = new Set(verbs.map((v) => v.name));
  return candidates.filter((v) => existing.has(v)).slice(0, 4);
}

/**
 * Caption Intelligence Layer — presentation / guidance only.
 * Uses existing generateCaption output via `caption` prop; does not alter EGO rules.
 */
export default function CaptionIntelligence({
  actions,
  caption,
  onApplyLocation,
  onSuggestNextVerb,
}: CaptionIntelligenceProps) {
  const hints = useMemo(() => buildHints(actions), [actions]);
  const nextVerbs = useMemo(() => nextVerbSuggestions(actions), [actions]);

  return (
    <div className="mt-4 space-y-3">
      {/* Real-time suggested caption */}
      <div className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] p-3">
        <p className="flex items-center gap-1.5 font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
          <Sparkles className="h-3 w-3 text-[color:var(--color-accent)]" />{" "}
          Suggested caption
        </p>
        <motion.p
          key={caption || "empty-cap"}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          className={`mt-1.5 font-data text-sm leading-relaxed ${
            caption
              ? "text-[color:var(--color-data)]"
              : "text-[color:var(--color-muted)]"
          }`}
        >
          {caption || "Build verb + object + hand to preview the caption…"}
        </motion.p>
      </div>

      {/* Smart validation hints */}
      <AnimatePresence mode="popLayout">
        {hints.map((hint) => (
          <motion.div
            key={hint.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`rounded-xl border p-3 ${
              hint.tone === "warning"
                ? "border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10"
                : hint.tone === "success"
                  ? "border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10"
                  : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)]"
            }`}
          >
            <div className="flex items-start gap-2">
              {hint.tone === "warning" ? (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--color-warning)]" />
              ) : hint.tone === "success" ? (
                <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--color-success)]" />
              ) : (
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--color-accent)]" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`text-xs font-semibold ${
                    hint.tone === "warning"
                      ? "text-[color:var(--color-warning)]"
                      : hint.tone === "success"
                        ? "text-[color:var(--color-success)]"
                        : "text-white"
                  }`}
                >
                  {hint.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[color:var(--color-muted)]">
                  {hint.detail}
                </p>
                {hint.destinations && hint.destinations.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {hint.destinations.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          hint.actionId != null &&
                          onApplyLocation?.(hint.actionId, d)
                        }
                        className="rounded-full border border-[color:var(--color-warning)]/40 bg-[color:var(--color-warning)]/10 px-2.5 py-0.5 text-[11px] text-[color:var(--color-warning)] hover:bg-[color:var(--color-warning)]/20"
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Action sequence guidance */}
      {nextVerbs.length > 0 && (
        <div className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] p-3">
          <p className="flex items-center gap-1.5 font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
            <Rocket className="h-3 w-3 text-[color:var(--color-primary-light)]" />{" "}
            Next action ideas
          </p>
          <p className="mt-1 text-[11px] text-[color:var(--color-muted)]">
            After{" "}
            <span className="text-white">
              {actions[actions.length - 1]?.verb}
            </span>
            , consider adding:
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {nextVerbs.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => onSuggestNextVerb?.(v)}
                className="rounded-full border border-[color:var(--color-primary)]/40 bg-[color:var(--color-primary)]/10 px-2.5 py-0.5 text-[11px] text-[color:var(--color-primary-light)] hover:bg-[color:var(--color-primary)]/20"
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

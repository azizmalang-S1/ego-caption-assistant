"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import ModeSelector from "./ModeSelector";
import ActionCard from "./ActionCard";
import CaptionHistory from "./CaptionHistory";
import FavoriteCaptions from "./FavoriteCaptions";
import RuleLibrary from "./RuleLibrary";
import SmartAssistant from "./SmartAssistant";
import LivePreviewPanel from "./LivePreviewPanel";
import ScoreRing from "@/components/checker/ScoreRing";
import WorkspaceSectionCard from "@/components/ui/WorkspaceSectionCard";

import { generateCaption } from "@/utils/generateCaption";
import { formatCaption, checkCaptionQuality } from "@/utils/formatCaption";
import { validateActions } from "@/utils/validateActions";
import { calculateScore } from "@/utils/calculateScore";
import { saveData, loadData } from "@/utils/storage";
import { smartAssistant } from "@/utils/smartAssistant";
import {
  Sparkles,
  CheckCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  PlusCircle,
  Bot,
  Clock,
  BookOpen,
  Star,
} from "@/utils/icons";

type WorkspaceTab = "assistant" | "history" | "favorites" | "rules";

export default function BuilderWorkspace() {
  const [mode, setMode] = useState<"quick" | "guided">("quick");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("assistant");
  const [toolsOpen, setToolsOpen] = useState(false);

  const [actions, setActions] = useState([
    {
      id: 1,
      verb: "Pick Up",
      object: "",
      color: "",
      hand: "Right",
      reference: "object",
      location: "",
    },
  ]);

  useEffect(() => {
    const savedHistory = loadData("caption_history");
    const savedFavorites = loadData("caption_favorites");
    const savedMode = loadData("caption_mode");

    if (savedHistory) {
      setHistory(savedHistory);
    }

    if (savedFavorites) {
      setFavorites(savedFavorites);
    }

    if (savedMode === "quick" || savedMode === "guided") {
      setMode(savedMode);
    }
  }, []);

  useEffect(() => {
    saveData("caption_history", history);
  }, [history]);

  useEffect(() => {
    saveData("caption_favorites", favorites);
  }, [favorites]);

  useEffect(() => {
    saveData("caption_mode", mode);
  }, [mode]);

  const validation = validateActions(actions);
  const score = calculateScore(validation);
  const caption = formatCaption(generateCaption(actions));

  const quality = actions[0]
    ? checkCaptionQuality(
        caption,
        actions[0].verb,
        actions[0].color
          ? `${actions[0].color} ${actions[0].object}`
          : actions[0].object,
        actions[0].hand,
        actions[0].color
      )
    : { total: 0, passed: 0, checks: [] };

  const qualityPercent =
    quality.total > 0
      ? Math.round((quality.passed / quality.total) * 100)
      : 0;

  const assistantData = smartAssistant(actions);
  const suggestions = assistantData.suggestions;

  function applySuggestion(suggestion: string) {
    if (!suggestion) return;

    const lower = suggestion.toLowerCase();

    setActions((prev) =>
      prev.map((action) => {
        if (action.id !== 1) {
          return action;
        }

        const updated = {
          ...action,
        };

        if (lower.includes("put")) {
          updated.verb = "Put";
        }

        if (lower.includes("pick up")) {
          updated.verb = "Pick Up";
        }

        if (lower.includes("table")) {
          updated.location = "table";
        }

        return updated;
      })
    );
  }

  async function copyCaption() {
    if (!caption) return;

    await navigator.clipboard.writeText(caption);

    setHistory((prev) =>
      [caption, ...prev.filter((item) => item !== caption)].slice(0, 10)
    );

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  async function copyHistoryCaption(text: string) {
    await navigator.clipboard.writeText(text);
  }

  function deleteHistory(index: number) {
    setHistory((prev) => prev.filter((_, i) => i !== index));
  }

  function addFavorite() {
    if (!caption) return;

    setFavorites((prev) => {
      if (prev.includes(caption)) {
        return prev;
      }

      return [caption, ...prev].slice(0, 10);
    });
  }

  async function copyFavorite(text: string) {
    await navigator.clipboard.writeText(text);
  }

  function removeFavorite(index: number) {
    setFavorites((prev) => prev.filter((_, i) => i !== index));
  }

  function updateAction(
    id: number,
    field: "verb" | "object" | "color" | "hand" | "reference" | "location",
    value: string
  ) {
    setActions((prev) =>
      prev.map((action) =>
        action.id === id
          ? {
              ...action,
              [field]: value,
            }
          : action
      )
    );
  }

  function addAction() {
    if (actions.length < 3) {
      setActions([
        ...actions,
        {
          id: actions.length + 1,
          verb: "Fold",
          object: "",
          color: "",
          hand: "Both",
          reference: "it",
          location: "",
        },
      ]);
    }
  }

  function applyLocation(actionId: number, location: string) {
    updateAction(actionId, "location", location);
  }

  function suggestNextVerb(verb: string) {
    if (actions.length >= 3) return;

    setActions([
      ...actions,
      {
        id: actions.length + 1,
        verb,
        object: "",
        color: "",
        hand: actions[0]?.hand || "Right",
        reference: "it",
        location: "",
      },
    ]);
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col gap-2">
      <ModeSelector mode={mode} setMode={setMode} />

      {/* Build 35% · Live Preview 40% · Validation 25% — fills remaining viewport */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[minmax(0,35fr)_minmax(0,40fr)_minmax(0,25fr)] lg:gap-3">
        <WorkspaceSectionCard
          title="Build"
          icon={Sparkles}
          className="min-h-0 overflow-hidden !p-3 sm:!p-4"
          badge={
            <span className="rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2 py-0.5 font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
              {mode}
            </span>
          }
        >
          <div className="min-h-0 space-y-3 overflow-y-auto pr-0.5">
            {actions.map((action) => (
              <ActionCard
                key={action.id}
                number={action.id}
                verb={action.verb}
                object={action.object}
                color={action.color}
                hand={action.hand}
                reference={action.reference}
                location={action.location}
                onChange={(field, value) =>
                  updateAction(action.id, field, value)
                }
              />
            ))}

            <motion.button
              type="button"
              onClick={addAction}
              disabled={actions.length === 3}
              whileTap={{ scale: 0.98 }}
              className="btn-ghost flex w-full items-center justify-center gap-1 py-2 text-sm disabled:opacity-40"
            >
              <PlusCircle className="h-4 w-4" /> Add Action
            </motion.button>
          </div>
        </WorkspaceSectionCard>

        <LivePreviewPanel
          actions={actions}
          caption={caption}
          copied={copied}
          onCopy={copyCaption}
          onFavorite={addFavorite}
          onApplyLocation={applyLocation}
          onSuggestNextVerb={suggestNextVerb}
        />

        <WorkspaceSectionCard
          title="Validation"
          icon={CheckCheck}
          className="min-h-0 overflow-hidden !p-3 sm:!p-4"
        >
          <div className="flex min-h-0 flex-col overflow-y-auto pr-0.5">
            <div className="flex justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] p-2">
              <ScoreRing score={score} size={88} strokeWidth={8} />
            </div>

            <p className="mt-1.5 text-center font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
              Score · {score}%
            </p>

            {quality.checks.length > 0 && (
              <div className="mt-2 space-y-1">
                <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                  Rules · {qualityPercent}%
                </p>
                {quality.checks.map((check, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2 py-1 text-[11px]"
                  >
                    {check.passed ? (
                      <CheckCircle className="h-3 w-3 text-[color:var(--color-success)]" />
                    ) : (
                      <XCircle className="h-3 w-3 text-[color:var(--color-error)]" />
                    )}
                    <span
                      className={
                        check.passed
                          ? "text-[color:var(--color-success)]"
                          : "text-[color:var(--color-error)]"
                      }
                    >
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-2 space-y-1.5">
              <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                Issues
              </p>
              {validation.length === 0 && (
                <div className="flex items-center gap-2 rounded-xl border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 p-2 text-xs text-[color:var(--color-success)]">
                  <CheckCircle className="h-3.5 w-3.5" /> All EGO rules passed
                </div>
              )}

              {validation.map((issue, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-2 rounded-xl border p-2 text-xs ${
                    issue.type === "error"
                      ? "border-[color:var(--color-error)]/30 bg-[color:var(--color-error)]/10 text-[color:var(--color-error)]"
                      : "border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 text-[color:var(--color-warning)]"
                  }`}
                >
                  {issue.type === "error" ? (
                    <XCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
                  )}
                  <span>{issue.message}</span>
                </div>
              ))}
            </div>
          </div>
        </WorkspaceSectionCard>
      </div>

      {/* Thin tools bar — content opens upward so it never pushes the 3 panels */}
      <div className="relative shrink-0">
        <AnimatePresence>
          {toolsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="glass-panel-elevated absolute bottom-full left-0 right-0 z-20 mb-1 max-h-[42vh] overflow-y-auto rounded-xl p-2 shadow-[0_-8px_32px_rgba(0,0,0,0.45)]"
            >
              {workspaceTab === "assistant" && (
                <SmartAssistant
                  suggestions={suggestions}
                  caption={caption}
                  onApply={applySuggestion}
                />
              )}
              {workspaceTab === "history" && (
                <CaptionHistory
                  captions={history}
                  onCopy={copyHistoryCaption}
                  onDelete={deleteHistory}
                />
              )}
              {workspaceTab === "favorites" && (
                <FavoriteCaptions
                  captions={favorites}
                  onCopy={copyFavorite}
                  onRemove={removeFavorite}
                />
              )}
              {workspaceTab === "rules" && <RuleLibrary />}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="glass-panel flex flex-wrap gap-1 rounded-xl p-1">
          {(
            [
              { id: "assistant" as const, label: "Assistant", icon: Bot },
              { id: "history" as const, label: "History", icon: Clock },
              { id: "favorites" as const, label: "Favorites", icon: Star },
              { id: "rules" as const, label: "Rules", icon: BookOpen },
            ] as const
          ).map((tab) => {
            const active = toolsOpen && workspaceTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (toolsOpen && workspaceTab === tab.id) {
                    setToolsOpen(false);
                  } else {
                    setWorkspaceTab(tab.id);
                    setToolsOpen(true);
                  }
                }}
                className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? "text-white"
                    : "text-[color:var(--color-muted)] hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="builder-tab"
                    className="absolute inset-0 rounded-lg bg-[color:var(--color-primary)]/20 shadow-[inset_0_0_0_1px_var(--glow-primary)]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <tab.icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

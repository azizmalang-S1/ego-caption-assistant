"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  FileText,
  Sparkles,
} from "@/utils/icons";
import ClipInfoPanel from "./ClipInfoPanel";
import SubgoalTimeline from "./SubgoalTimeline";
import type { SubgoalDraft, SubgoalWarning } from "./SubgoalCard";
import ValidationSummary, {
  CaptionPreviewPanel,
  type WorkspaceWarning,
} from "./ValidationSummary";
import {
  ENVIRONMENT_OPTIONS,
  SUGGESTED_TEMPLATES,
  checkGrammar,
  detectEnvironment,
  formatClipExport,
} from "./clipExportLogic";

const MAX_SUBGOALS = 8;

/** UI-only: rough check that a subgoal caption looks like Verb-first format */
function looksLikeVerbFirst(caption: string): boolean {
  const trimmed = caption.trim();
  if (!trimmed) return true;
  if (!/^[A-Z]/.test(trimmed)) return false;
  const first = (trimmed.split(/\s+/)[0] || "").toLowerCase();
  if (["the", "a", "an", "i", "you", "we", "he", "she", "at"].includes(first)) {
    return false;
  }
  return true;
}

function buildSubgoalWarnings(sg: SubgoalDraft): SubgoalWarning[] {
  const warnings: SubgoalWarning[] = [];
  const caption = sg.caption.trim();

  if (!caption) {
    warnings.push({
      kind: "missing_caption",
      message: "Missing caption — add an EGO subgoal caption.",
    });
    warnings.push({
      kind: "empty",
      message: "Empty clip slot — fill or remove this subgoal.",
    });
  } else if (!looksLikeVerbFirst(caption)) {
    warnings.push({
      kind: "invalid_verb",
      message:
        "Invalid verb format — start with an observable verb (e.g. Pick Up, Fold).",
    });
  }

  if (sg.durationSec <= 0 && caption) {
    warnings.push({
      kind: "duration",
      message: "Duration issue — set a positive duration for this subgoal.",
    });
  }

  return warnings;
}

/**
 * Clip Export Pro Workspace — timeline UI around existing format/check/export flow.
 * Does not alter EGO engines, rule libraries, data files, or localStorage keys.
 */
export default function ClipExportWorkspace() {
  const [title, setTitle] = useState("");
  const [environment, setEnvironment] = useState("");
  const [durationSec, setDurationSec] = useState(0);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [issues, setIssues] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [subgoals, setSubgoals] = useState<SubgoalDraft[]>([
    { id: 1, caption: "", durationSec: 0 },
  ]);
  const [nextId, setNextId] = useState(2);

  const detectedEnv = detectEnvironment(input || output);
  const effectiveEnv = environment || detectedEnv;

  const warningsById = useMemo(() => {
    const map: Record<number, SubgoalWarning[]> = {};
    subgoals.forEach((sg) => {
      map[sg.id] = buildSubgoalWarnings(sg);
    });
    return map;
  }, [subgoals]);

  const workspaceWarnings = useMemo((): WorkspaceWarning[] => {
    const list: WorkspaceWarning[] = [];

    if (!output.trim() && !input.trim()) {
      list.push({
        id: "missing-clip-caption",
        tone: "warning",
        title: "Missing caption",
        detail: "Describe the task and format to EGO spec before export.",
      });
    }

    if (subgoals.length === 0) {
      list.push({
        id: "empty-clips",
        tone: "warning",
        title: "Empty clips",
        detail: "No subgoal cards on the timeline — add at least one for action visibility.",
      });
    } else if (subgoals.every((s) => !s.caption.trim())) {
      list.push({
        id: "empty-subgoals",
        tone: "warning",
        title: "Empty clips",
        detail: "Subgoal cards exist but captions are empty.",
      });
    }

    const invalidVerb = subgoals.some(
      (s) => s.caption.trim() && !looksLikeVerbFirst(s.caption)
    );
    if (invalidVerb) {
      list.push({
        id: "invalid-verb",
        tone: "warning",
        title: "Invalid verb format",
        detail: "One or more subgoals do not start with an observable verb.",
      });
    }

    const subgoalSum = subgoals.reduce((sum, s) => sum + (s.durationSec || 0), 0);
    if (output && durationSec <= 0) {
      list.push({
        id: "clip-duration",
        tone: "warning",
        title: "Duration issue",
        detail: "Set clip duration so timing can be reviewed against subgoals.",
      });
    } else if (durationSec > 0 && subgoalSum > durationSec) {
      list.push({
        id: "duration-overflow",
        tone: "error",
        title: "Duration issue",
        detail: `Subgoal durations (${subgoalSum}s) exceed clip duration (${durationSec}s).`,
      });
    }

    if (
      output &&
      issues.length === 0 &&
      list.filter((w) => w.tone !== "success").length === 0
    ) {
      list.push({
        id: "ready",
        tone: "success",
        title: "Ready to export",
        detail: "Clip export looks clean. Copy when you are ready.",
      });
    }

    return list;
  }, [output, input, subgoals, durationSec, issues]);

  function handleFormat() {
    if (!input.trim()) return;
    const formatted = formatClipExport(input);
    setOutput(formatted);
    setIssues(checkGrammar(formatted));
    setCopied(false);

    if (!environment) {
      const env = detectEnvironment(formatted);
      if (env) setEnvironment(env);
    }
  }

  function applyTemplate(template: string) {
    setInput(template);
    const formatted = formatClipExport(template);
    setOutput(formatted);
    setIssues(checkGrammar(formatted));
    setCopied(false);
    const env = detectEnvironment(formatted);
    if (env) setEnvironment(env);
  }

  function copyOutput() {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    // Also save to history — same localStorage behavior as before
    const history = JSON.parse(localStorage.getItem("caption_history") || "[]");
    history.unshift({
      id: Date.now(),
      caption: output,
      date: new Date().toLocaleString(),
      valid: issues.length === 0,
      type: "clip-export",
    });
    localStorage.setItem("caption_history", JSON.stringify(history.slice(0, 20)));
    window.setTimeout(() => setCopied(false), 1800);
  }

  function saveFavorite() {
    if (!output) return;
    const favorites = JSON.parse(localStorage.getItem("caption_favorites") || "[]");
    if (
      !favorites.some((f: { caption?: string } | string) =>
        (typeof f === "string" ? f : f.caption) === output
      )
    ) {
      favorites.unshift({
        id: Date.now(),
        caption: output,
        date: new Date().toLocaleString(),
        type: "clip-export",
      });
      localStorage.setItem(
        "caption_favorites",
        JSON.stringify(favorites.slice(0, 20))
      );
    }
  }

  function clearAll() {
    setInput("");
    setOutput("");
    setIssues([]);
    setCopied(false);
  }

  function addSubgoal() {
    if (subgoals.length >= MAX_SUBGOALS) return;
    setSubgoals([
      ...subgoals,
      { id: nextId, caption: "", durationSec: 0 },
    ]);
    setNextId(nextId + 1);
  }

  function updateSubgoal(
    id: number,
    patch: Partial<Pick<SubgoalDraft, "caption" | "durationSec">>
  ) {
    setSubgoals(subgoals.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function removeSubgoal(id: number) {
    setSubgoals(subgoals.filter((s) => s.id !== id));
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <ClipInfoPanel
        title={title}
        environment={environment}
        durationSec={durationSec}
        environmentOptions={ENVIRONMENT_OPTIONS}
        onTitleChange={setTitle}
        onEnvironmentChange={setEnvironment}
        onDurationChange={setDurationSec}
      />

      {/* Timeline 35% · Preview 40% · Validation 25% */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[minmax(0,35fr)_minmax(0,40fr)_minmax(0,25fr)] lg:gap-3">
        <div className="flex min-h-0 flex-col gap-2 overflow-hidden">
          <div className="glass-panel-elevated workspace-zone shrink-0 rounded-2xl p-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <FileText className="h-3.5 w-3.5 text-[color:var(--color-workspace)]" />{" "}
              Describe task
            </h2>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='e.g. "The person makes a sandwich at the kitchen counter…"'
              className="glass-input mt-1.5 min-h-[56px] w-full resize-y text-sm"
            />
            <div className="mt-1.5 flex gap-2">
              <motion.button
                type="button"
                onClick={handleFormat}
                disabled={!input.trim()}
                whileTap={{ scale: 0.98 }}
                className="btn-primary flex flex-1 items-center justify-center gap-1 py-1.5 text-sm disabled:opacity-40"
              >
                <Sparkles className="h-3.5 w-3.5" /> Format
              </motion.button>
              <button
                type="button"
                onClick={clearAll}
                className="btn-ghost px-3 py-1.5 text-sm"
              >
                Clear
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {SUGGESTED_TEMPLATES.slice(0, 3).map((template, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => applyTemplate(template)}
                  className="truncate rounded-lg border border-[color:var(--glass-border)] px-2 py-0.5 text-[10px] text-[color:var(--color-muted)] hover:text-white"
                  title={template}
                >
                  Template {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <SubgoalTimeline
              subgoals={subgoals}
              warningsById={warningsById}
              onChange={updateSubgoal}
              onRemove={removeSubgoal}
              onAdd={addSubgoal}
              canAdd={subgoals.length < MAX_SUBGOALS}
            />
          </div>
        </div>

        <div className="min-h-0 overflow-hidden">
          <CaptionPreviewPanel
            output={output}
            copied={copied}
            onCopy={copyOutput}
            onFavorite={saveFavorite}
          />
        </div>

        <div className="flex min-h-0 flex-col gap-2 overflow-hidden">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ValidationSummary
              grammarIssues={issues}
              warnings={workspaceWarnings.filter(
                (w) => w.tone !== "success" || issues.length === 0
              )}
              hasOutput={!!output}
            />
          </div>

          <div className="glass-panel shrink-0 rounded-xl p-3">
            <h3 className="mb-1 flex items-center gap-2 text-xs font-semibold text-white">
              <BookOpen className="h-3.5 w-3.5 text-[color:var(--color-primary-light)]" />{" "}
              Rules
            </h3>
            <ul className="space-y-0.5 text-[10px] text-[color:var(--color-muted)]">
              <li>2 sentences max · Include environment</li>
              <li>3rd person only · No hand details</li>
            </ul>
            <p className="mt-1 font-data text-[10px] text-[color:var(--color-muted)]">
              {effectiveEnv || "—"} · {subgoals.length} subgoals
              {durationSec > 0 ? ` · ${durationSec}s` : ""}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

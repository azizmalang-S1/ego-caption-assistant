"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Database,
  Settings,
  Trash2,
} from "@/utils/icons";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";

export default function SettingsPage() {
  const [cleared, setCleared] = useState(false);

  function clearData() {
    localStorage.removeItem("caption_history");
    localStorage.removeItem("caption_favorites");
    localStorage.removeItem("caption_mode");
    setCleared(true);
    window.setTimeout(() => setCleared(false), 2500);
  }

  return (
    <PageShell maxWidth="5xl">
      <PageHeader
        icon={Settings}
        title="Settings"
        description="Manage workspace preferences and local data."
      />

      <div className="mt-2 grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div className="space-y-6">
          {/* About */}
          <section className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <CheckCircle className="h-4 w-4 text-[color:var(--color-success)]" />{" "}
              PORMAN AI EGO Vision Workspace
            </h2>


            <p className="mt-2 text-sm text-[color:var(--color-muted)]">
              AI training data annotation and quality workspace for EGO captions,
              clip exports, and vision-assisted labeling.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2.5">
                <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                  Version
                </p>
                <p className="mt-0.5 text-sm text-white">1.0</p>
              </div>
              <div className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2.5">
                <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                  Theme
                </p>
                <p className="mt-0.5 text-sm text-white">Obsidian Terminal</p>
              </div>
            </div>
          </section>

          {/* Data management */}
          <section className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Database className="h-4 w-4 text-[color:var(--color-accent)]" /> Data
              management
            </h2>
            <p className="mt-2 text-sm text-[color:var(--color-muted)]">
              Remove locally saved captions and preferences from this browser.
              This does not change EGO rules or project files on disk.
            </p>

            <div className="mt-4 rounded-xl border border-[color:var(--color-warning)]/25 bg-[color:var(--color-warning)]/10 px-3 py-2.5 text-xs text-[color:var(--color-warning)]">
              <p className="flex items-start gap-1.5">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Clears <span className="font-data">caption_history</span>,{" "}
                <span className="font-data">caption_favorites</span>, and{" "}
                <span className="font-data">caption_mode</span>.
              </p>
            </div>

            <button
              type="button"
              onClick={clearData}
              className="btn-danger mt-4 flex items-center gap-1.5 px-5 py-3"
            >
              <Trash2 className="h-4 w-4" /> Clear saved data
            </button>

            {cleared && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-[color:var(--color-success)]">
                <CheckCircle className="h-3.5 w-3.5" /> Saved data cleared
              </p>
            )}
          </section>
        </div>

        {/* Side notes */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white">Workspace tips</h3>
            <ul className="mt-3 space-y-2 text-xs text-[color:var(--color-muted)]">
              <li className="flex gap-2">
                <span className="text-[color:var(--color-primary)]">•</span>
                Favorites and history stay in this browser only.
              </li>
              <li className="flex gap-2">
                <span className="text-[color:var(--color-primary)]">•</span>
                Use Caption Library search to reuse past EGO captions quickly.
              </li>
              <li className="flex gap-2">
                <span className="text-[color:var(--color-primary)]">•</span>
                Clearing data does not reset rule libraries or object/verb lists.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}

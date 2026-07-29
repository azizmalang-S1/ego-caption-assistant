"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { needsLocation } from "@/utils/needsLocation";
import { objects } from "@/data/objects";
import { verbs, getDisplayCategory } from "@/data/verbs";
import {
  ColorCategory,
  COLOR_CATEGORY_LABELS,
  COLOR_CATEGORY_ORDER,
  getColorHex,
  getColorsByCategory,
} from "@/data/colors";
import {
  getObjectCategory,
  OBJECT_DISPLAY_CATEGORIES_LIST,
} from "@/data/objectCategories";
import { loadData, saveData } from "@/utils/storage";
import { Zap } from "@/utils/icons";
import SmartLibraryCombobox, {
  type LibraryItem,
} from "./SmartLibraryCombobox";

interface ActionCardProps {
  number: number;
  verb: string;
  object: string;
  color: string;
  hand: string;
  reference: string;
  location: string;
  onChange: (
    field: "verb" | "object" | "hand" | "reference" | "location" | "color",
    value: string
  ) => void;
}

const FAVORITE_VERBS_KEY = "favorite_verbs";
const FAVORITE_OBJECTS_KEY = "favorite_objects";
const RECENT_VERBS_KEY = "recent_verbs";
const RECENT_OBJECTS_KEY = "recent_objects";

const MAX_FAVORITES = 5;
const MAX_RECENT = 8;

const VERB_DISPLAY_CATEGORIES_LIST = [
  "Hand Actions",
  "Movement",
  "Object Interaction",
  "Kitchen Actions",
  "Cleaning Actions",
  "Clothing Actions",
  "Tool Actions",
  "Office Actions",
] as const;

/** Verb → object suggestions (filtered to existing objects.ts entries only) */
const VERB_OBJECT_SUGGESTIONS: Record<string, string[]> = {
  "Pick Up": ["bottle", "cup", "pen", "key", "spoon", "towel", "shirt", "book", "phone", "box"],
  Fold: ["shirt", "towel", "blanket", "pants", "cloth", "paper", "napkin", "jacket"],
  Pour: ["water", "milk", "oil", "juice", "soup", "rice", "granola"],
  Slice: ["apple", "bread", "tomato", "potato", "cheese", "onion"],
  Cut: ["apple", "bread", "tomato", "paper", "cloth", "rope"],
  Open: ["jar", "box", "door", "bag", "bottle", "container", "drawer"],
  Close: ["jar", "box", "door", "bag", "bottle", "container", "drawer", "lid"],
  Wipe: ["table", "counter", "desk", "surface", "mirror", "window", "board"],
  Clean: ["table", "counter", "desk", "surface", "mirror", "window", "board", "sink"],
  Grab: ["bottle", "cup", "spoon", "key", "pen", "towel"],
  Put: ["bottle", "cup", "box", "plate", "bowl", "book"],
  Place: ["cup", "plate", "bowl", "lid", "pen", "book"],
};

function pushRecent(list: string[], value: string): string[] {
  return [value, ...list.filter((x) => x !== value)].slice(0, MAX_RECENT);
}

function chipClass(active: boolean) {
  return `px-2.5 py-1 text-xs rounded-full border transition ${
    active
      ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/20 text-[color:var(--color-primary-light)]"
      : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] text-[color:var(--color-muted)] hover:text-white"
  }`;
}

function ColorSwatch({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const hex = getColorHex(name);
  const upper = hex.toUpperCase();
  const isLight = [
    "#FFFFFF",
    "#FFFFF0",
    "#FFFDD0",
    "#F5F5DC",
    "#FFDAB9",
    "#E6E6FA",
    "#ADD8E6",
    "#87CEEB",
    "#E8E8E8",
    "#C0C0C0",
    "#FFFF00",
  ].includes(upper);
  const dim = size === "md" ? "h-5 w-5" : "h-4 w-4";

  return (
    <div
      className={`${dim} rounded-sm ${isLight ? "border border-zinc-500" : "border border-white/10"}`}
      style={{ backgroundColor: hex }}
      title={name}
    />
  );
}

function QuickChip({
  id,
  selected,
  onSelect,
  tone = "default",
}: {
  id: string;
  selected: boolean;
  onSelect: (id: string) => void;
  tone?: "default" | "accent" | "favorite";
}) {
  const toneClass =
    tone === "favorite"
      ? selected
        ? "border-yellow-400/50 bg-yellow-400/10 text-yellow-300"
        : "border-[color:var(--glass-border)] text-[color:var(--color-muted)] hover:text-yellow-300"
      : tone === "accent"
        ? selected
          ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)]/15 text-[color:var(--color-accent)]"
          : "border-[color:var(--glass-border)] text-[color:var(--color-muted)] hover:text-[color:var(--color-accent)]"
        : selected
          ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/15 text-[color:var(--color-primary-light)]"
          : "border-[color:var(--glass-border)] text-[color:var(--color-muted)] hover:text-white";

  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      className={`rounded-full border px-2.5 py-0.5 text-xs transition ${toneClass}`}
    >
      {id}
    </button>
  );
}

export default function ActionCard({
  number,
  verb,
  object,
  color,
  hand,
  reference,
  location,
  onChange,
}: ActionCardProps) {
  const [colorGroup, setColorGroup] = useState<ColorCategory>("basic");
  const [favoriteVerbs, setFavoriteVerbs] = useState<string[]>([]);
  const [favoriteObjects, setFavoriteObjects] = useState<string[]>([]);
  const [recentVerbs, setRecentVerbs] = useState<string[]>([]);
  const [recentObjects, setRecentObjects] = useState<string[]>([]);

  useEffect(() => {
    const fv = loadData(FAVORITE_VERBS_KEY) as string[] | null;
    if (fv) setFavoriteVerbs(fv);
    const fo = loadData(FAVORITE_OBJECTS_KEY) as string[] | null;
    if (fo) setFavoriteObjects(fo);
    const rv = loadData(RECENT_VERBS_KEY) as string[] | null;
    if (rv) setRecentVerbs(rv);
    const ro = loadData(RECENT_OBJECTS_KEY) as string[] | null;
    if (ro) setRecentObjects(ro);
  }, []);

  useEffect(() => {
    saveData(FAVORITE_VERBS_KEY, favoriteVerbs);
  }, [favoriteVerbs]);
  useEffect(() => {
    saveData(FAVORITE_OBJECTS_KEY, favoriteObjects);
  }, [favoriteObjects]);
  useEffect(() => {
    saveData(RECENT_VERBS_KEY, recentVerbs);
  }, [recentVerbs]);
  useEffect(() => {
    saveData(RECENT_OBJECTS_KEY, recentObjects);
  }, [recentObjects]);

  const verbRule = verbs.find((v) => v.name === verb);

  const verbItems: LibraryItem[] = useMemo(
    () =>
      verbs.map((v) => ({
        id: v.name,
        label: v.name,
        category: getDisplayCategory(v.category),
      })),
    []
  );

  const objectItems: LibraryItem[] = useMemo(
    () =>
      objects.map((o) => ({
        id: o,
        label: o,
        category: getObjectCategory(o),
      })),
    []
  );

  const smartObjectSuggestions = useMemo(() => {
    const suggestions = VERB_OBJECT_SUGGESTIONS[verb] || [];
    return suggestions.filter((s) => objects.includes(s)).slice(0, 8);
  }, [verb]);

  const colorOptions = getColorsByCategory(colorGroup);

  const objectDisplayPreview = object
    ? color
      ? `${color} ${object}`
      : object
    : color
      ? `${color} …`
      : "";

  const hasCardQuickAccess = smartObjectSuggestions.length > 0;

  function selectVerb(name: string) {
    onChange("verb", name);
    setRecentVerbs((prev) => pushRecent(prev, name));
  }

  function selectObject(name: string) {
    onChange("object", name);
    setRecentObjects((prev) => pushRecent(prev, name));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: (number - 1) * 0.05 }}
      className="glass-panel rounded-2xl p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color:var(--color-primary)]/15 font-data text-xs font-bold text-[color:var(--color-primary-light)]">
            {number}
          </span>
          <h3 className="text-sm font-semibold text-white">Action {number}</h3>
        </div>
        <span className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
          Fast annotate
        </span>
      </div>

      {/* Quick Access — verb→object smart suggestions only (favorites/recent live in combobox) */}
      {hasCardQuickAccess && (
        <div className="mb-3 flex flex-wrap items-center gap-1 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2.5 py-2">
          <Zap className="h-3 w-3 shrink-0 text-[color:var(--color-accent)]" />
          <span className="mr-0.5 font-data text-[10px] uppercase tracking-[0.12em] text-[color:var(--color-accent)]">
            For {verb}
          </span>
          {smartObjectSuggestions.map((o) => (
            <QuickChip
              key={`sm-${o}`}
              id={o}
              selected={object === o}
              onSelect={selectObject}
              tone="accent"
            />
          ))}
        </div>
      )}

      <div className="space-y-5">
        <SmartLibraryCombobox
          label="Verb"
          value={verb}
          placeholder="Type a verb… e.g. pic"
          items={verbItems}
          categories={VERB_DISPLAY_CATEGORIES_LIST}
          favorites={favoriteVerbs}
          recent={recentVerbs}
          onSelect={selectVerb}
          onToggleFavorite={(id) =>
            setFavoriteVerbs((prev) =>
              prev.includes(id)
                ? prev.filter((x) => x !== id)
                : [id, ...prev].slice(0, MAX_FAVORITES)
            )
          }
          emptyMessage="No verbs match. Try another search or category."
        />

        <SmartLibraryCombobox
          label="Object"
          value={object}
          placeholder="Type an object… e.g. cup"
          items={objectItems}
          categories={OBJECT_DISPLAY_CATEGORIES_LIST}
          favorites={favoriteObjects}
          recent={recentObjects}
          onSelect={selectObject}
          onToggleFavorite={(id) =>
            setFavoriteObjects((prev) =>
              prev.includes(id)
                ? prev.filter((x) => x !== id)
                : [id, ...prev].slice(0, MAX_FAVORITES)
            )
          }
          emptyMessage="No objects match. Try another search or category."
        />

        {/* Color + live object display preview */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
              Color{" "}
              <span className="normal-case tracking-normal opacity-70">
                (optional)
              </span>
            </label>
            {color && (
              <button
                type="button"
                onClick={() => onChange("color", "")}
                className="text-xs text-[color:var(--color-muted)] hover:text-[color:var(--color-error)]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Selected color → object preview */}
          {(color || object) && (
            <motion.div
              key={objectDisplayPreview}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className="mb-2 flex items-center gap-2 rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2"
            >
              {color ? (
                <ColorSwatch name={color} size="md" />
              ) : (
                <div className="h-5 w-5 rounded-sm border border-dashed border-[color:var(--glass-border)]" />
              )}
              <div className="min-w-0">
                <p className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                  Object display
                </p>
                <p className="truncate font-data text-sm capitalize text-[color:var(--color-data)]">
                  {objectDisplayPreview || "Select color and/or object"}
                </p>
              </div>
            </motion.div>
          )}

          <div className="mb-2 flex flex-wrap gap-1">
            {COLOR_CATEGORY_ORDER.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setColorGroup(group)}
                className={chipClass(colorGroup === group)}
              >
                {COLOR_CATEGORY_LABELS[group]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-1 sm:grid-cols-6">
            {colorGroup === "basic" && (
              <button
                type="button"
                onClick={() => onChange("color", "")}
                className={`flex flex-col items-center gap-0.5 rounded-md border p-1 text-[9px] transition ${
                  !color
                    ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary-light)]"
                    : "border-[color:var(--glass-border)] text-[color:var(--color-muted)]"
                }`}
              >
                <div className="flex h-4 w-4 items-center justify-center rounded-sm border border-[color:var(--glass-border)] text-[8px]">
                  ✕
                </div>
                None
              </button>
            )}
            {colorOptions.map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => onChange("color", color === c.name ? "" : c.name)}
                className={`flex flex-col items-center gap-0.5 rounded-md border p-1 text-[9px] capitalize transition ${
                  color === c.name
                    ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary-light)]"
                    : "border-[color:var(--glass-border)] text-[color:var(--color-muted)] hover:border-[color:var(--glass-border-hover)]"
                }`}
              >
                <ColorSwatch name={c.name} />
                <span className="w-full truncate text-center">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {number > 1 && (
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
              Reference
            </label>
            <select
              value={reference}
              onChange={(e) => onChange("reference", e.target.value)}
              className="glass-input mt-1.5 w-full"
            >
              <option value="object">Object Name</option>
              <option value="it">it</option>
              <option value="them">them</option>
            </select>
          </div>
        )}

        {verbRule && needsLocation(verb) && (
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
              Destination
            </label>
            <input
              value={location}
              onChange={(e) => onChange("location", e.target.value)}
              placeholder={`${verbRule.preposition || "on"} the ...`}
              className="glass-input mt-1.5 w-full"
            />
            {!location && (
              <div className="mt-2">
                <p className="mb-1.5 flex items-center gap-1 text-[11px] text-[color:var(--color-warning)]">
                  <Zap className="h-3 w-3" />
                  {verb} needs a destination — try:
                </p>
                <div className="flex flex-wrap gap-1">
                  {[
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
                  ]
                    .filter((d) => objects.includes(d))
                    .slice(0, 8)
                    .map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => onChange("location", d)}
                        className="rounded-full border border-[color:var(--color-warning)]/40 bg-[color:var(--color-warning)]/10 px-2.5 py-0.5 text-[11px] text-[color:var(--color-warning)] transition hover:bg-[color:var(--color-warning)]/20"
                      >
                        {d}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
            Hand
          </label>
          <div className="mt-1.5 flex gap-2">
            {["Left", "Right", "Both"].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => onChange("hand", h)}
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
      </div>
    </motion.div>
  );
}

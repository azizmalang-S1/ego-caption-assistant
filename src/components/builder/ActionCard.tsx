"use client";

import { useState, useEffect, useMemo } from "react";
import { needsLocation } from "@/utils/needsLocation";
import { objects } from "@/data/objects";
import { verbs, getDisplayCategory } from "@/data/verbs";
import { colors, basicColorNames, allColorNames } from "@/data/colors";
import { getObjectCategory, OBJECT_DISPLAY_CATEGORIES_LIST } from "@/data/objectCategories";
import { loadData, saveData } from "@/utils/storage";

interface ActionCardProps {
  number: number;
  verb: string;
  object: string;
  color: string;
  hand: string;
  reference: string;
  location: string;
  onChange: (field: "verb" | "object" | "hand" | "reference" | "location" | "color", value: string) => void;
}

const FAVORITE_VERBS_KEY = "favorite_verbs";
const FAVORITE_OBJECTS_KEY = "favorite_objects";
const RECENT_VERBS_KEY = "recent_verbs";
const RECENT_OBJECTS_KEY = "recent_objects";

const MAX_FAVORITES = 5;
const MAX_RECENT = 8;

const VERB_DISPLAY_CATEGORIES_LIST = [
  "Hand Actions", "Movement", "Object Interaction",
  "Kitchen Actions", "Cleaning Actions", "Clothing Actions",
  "Tool Actions", "Office Actions",
];

const VERB_OBJECT_SUGGESTIONS: Record<string, string[]> = {
  "Pick Up": ["bottle", "cup", "pen", "key", "spoon", "towel", "shirt", "book", "phone", "box"],
  "Fold": ["shirt", "towel", "pants", "blanket", "cloth", "paper", "napkin", "jacket"],
  "Pour": ["water", "oil", "milk", "juice", "soup", "rice", "granola"],
  "Cut": ["bread", "tomato", "paper", "cloth", "vegetable", "rope"],
  "Open": ["jar", "box", "door", "bag", "bottle", "container", "drawer"],
  "Close": ["jar", "box", "door", "bag", "bottle", "container", "drawer", "lid"],
  "Wipe": ["table", "counter", "desk", "surface", "mirror", "window", "board"],
  "Clean": ["table", "counter", "desk", "surface", "mirror", "window", "board", "sink"],
};

const COLOR_SQUARES: Record<string, string> = {
  "black": "bg-black", "white": "bg-white border border-zinc-500", "gray": "bg-gray-500",
  "red": "bg-red-600", "orange": "bg-orange-500", "yellow": "bg-yellow-400",
  "green": "bg-green-600", "blue": "bg-blue-600", "purple": "bg-purple-600",
  "pink": "bg-pink-400", "brown": "bg-amber-800",
  "dark red": "bg-red-900", "maroon": "bg-red-950", "burgundy": "bg-rose-950",
  "rose": "bg-pink-600", "coral": "bg-orange-400", "peach": "bg-orange-200",
  "light pink": "bg-pink-200", "magenta": "bg-fuchsia-600", "light red": "bg-red-300",
  "gold": "bg-yellow-600", "beige": "bg-yellow-100", "cream": "bg-yellow-50",
  "tan": "bg-amber-200", "dark green": "bg-green-900", "lime green": "bg-lime-400",
  "olive": "bg-lime-800", "forest green": "bg-emerald-800",
  "navy blue": "bg-blue-950", "dark blue": "bg-blue-900", "sky blue": "bg-sky-300",
  "light blue": "bg-blue-200", "cyan": "bg-cyan-400", "teal": "bg-teal-600",
  "turquoise": "bg-teal-300", "indigo": "bg-indigo-800", "violet": "bg-violet-600",
  "lavender": "bg-purple-200", "plum": "bg-fuchsia-300",
  "silver": "bg-gray-300", "charcoal": "bg-gray-800", "ivory": "bg-stone-100",
  "mint": "bg-emerald-200", "khaki": "bg-yellow-200", "wine": "bg-red-950",
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function ActionCard({ number, verb, object, color, hand, reference, location, onChange }: ActionCardProps) {
  const [showVerbLib, setShowVerbLib] = useState(false);
  const [showObjLib, setShowObjLib] = useState(false);
  const [showExtended, setShowExtended] = useState(false);

  const [verbSearch, setVerbSearch] = useState("");
  const [objSearch, setObjSearch] = useState("");
  const [verbCategory, setVerbCategory] = useState("all");
  const [objCategory, setObjCategory] = useState("all");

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

  useEffect(() => { saveData(FAVORITE_VERBS_KEY, favoriteVerbs); }, [favoriteVerbs]);
  useEffect(() => { saveData(FAVORITE_OBJECTS_KEY, favoriteObjects); }, [favoriteObjects]);
  useEffect(() => { saveData(RECENT_VERBS_KEY, recentVerbs); }, [recentVerbs]);
  useEffect(() => { saveData(RECENT_OBJECTS_KEY, recentObjects); }, [recentObjects]);

  const verbRule = verbs.find(v => v.name === verb);

  // Group items by first letter
  function groupByLetter(items: { name: string }[], letter: string) {
    return items.filter(v => v.name[0]?.toUpperCase() === letter);
  }
  function groupObjectsByLetter(items: string[], letter: string) {
    return items.filter(o => o[0]?.toUpperCase() === letter);
  }

  // Smart object suggestions
  const smartObjects = useMemo(() => {
    const suggestions = VERB_OBJECT_SUGGESTIONS[verb] || [];
    return suggestions.filter(s => objects.includes(s)).slice(0, 6);
  }, [verb]);

  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-950 p-5">
      <h3 className="font-semibold text-white mb-4">Action {number}</h3>

      <div className="space-y-5">

        {/* ════ VERB ════ */}
        <div>
          <label className="text-sm text-zinc-400">Verb</label>
          <button onClick={() => setShowVerbLib(!showVerbLib)}
            className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-left text-white hover:border-blue-500 transition flex items-center justify-between">
            <span>{verb || "Select verb..."}</span>
            <span className="text-blue-400 text-xs">▼ Browse</span>
          </button>

          {showVerbLib && (
            <div className="mt-2 rounded-xl border border-zinc-700 bg-zinc-900 p-3 max-h-96 overflow-y-auto">
              {/* Search */}
              <input value={verbSearch} onChange={e => setVerbSearch(e.target.value)}
                placeholder="Search verbs..."
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white mb-3"
                autoFocus />
              {/* Categories */}
              <div className="flex flex-wrap gap-1 mb-3">
                <button onClick={() => setVerbCategory("all")}
                  className={`px-2.5 py-1 text-xs rounded-full ${verbCategory === "all" ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}>All</button>
                {VERB_DISPLAY_CATEGORIES_LIST.map(cat => (
                  <button key={cat} onClick={() => setVerbCategory(cat)}
                    className={`px-2.5 py-1 text-xs rounded-full ${verbCategory === cat ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}>{cat}</button>
                ))}
              </div>
              {/* A-Z bar */}
              <div className="flex flex-wrap gap-0.5 mb-3">
                {ALPHABET.map(l => {
                  const hasItems = verbs.some(v => v.name[0]?.toUpperCase() === l);
                  const active = verbSearch.toLowerCase().startsWith(l.toLowerCase());
                  return (
                    <button key={l} onClick={() => setVerbSearch(l)}
                      className={`w-6 h-6 text-[10px] rounded ${active ? "bg-blue-600 text-white" : hasItems ? "text-zinc-300 bg-zinc-800" : "text-zinc-600"}`}>{l}</button>
                  );
                })}
              </div>
              {/* Items */}
              <div className="space-y-0.5">
                {verbs.filter(v => {
                  if (verbSearch && !v.name.toLowerCase().includes(verbSearch.toLowerCase())) return false;
                  if (verbCategory !== "all" && getDisplayCategory(v.category) !== verbCategory) return false;
                  return true;
                }).slice(0, 40).map(v => (
                  <div key={v.name} className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-800 rounded">
                    <button onClick={() => { onChange("verb", v.name); setShowVerbLib(false); setVerbSearch(""); }}
                      className="text-sm text-white">{v.name} <span className="text-zinc-500 text-xs ml-1">({getDisplayCategory(v.category)})</span></button>
                    <button onClick={() => setFavoriteVerbs(prev => prev.includes(v.name) ? prev.filter(x => x !== v.name) : [v.name, ...prev].slice(0, MAX_FAVORITES))}
                      className={`text-xs ${favoriteVerbs.includes(v.name) ? "text-yellow-400" : "text-zinc-600"}`}>
                      {favoriteVerbs.includes(v.name) ? "★" : "☆"}</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ════ OBJECT ════ */}
        <div>
          <label className="text-sm text-zinc-400">Object</label>
          <button onClick={() => setShowObjLib(!showObjLib)}
            className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-left text-white hover:border-blue-500 transition flex items-center justify-between">
            <span>{object || "Select object..."}</span>
            <span className="text-blue-400 text-xs">▼ Browse</span>
          </button>

          {/* Smart suggestions chips */}
          {smartObjects.length > 0 && !showObjLib && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {smartObjects.map(o => (
                <button key={o} onClick={() => onChange("object", o)}
                  className={`text-xs px-2 py-0.5 rounded border ${object === o ? "bg-blue-600 border-blue-500 text-white" : "border-zinc-600 text-zinc-400 hover:text-white"}`}>{o}</button>
              ))}
            </div>
          )}

          {showObjLib && (
            <div className="mt-2 rounded-xl border border-zinc-700 bg-zinc-900 p-3 max-h-96 overflow-y-auto">
              <input value={objSearch} onChange={e => setObjSearch(e.target.value)}
                placeholder="Search objects..."
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white mb-3"
                autoFocus />
              <div className="flex flex-wrap gap-1 mb-3">
                <button onClick={() => setObjCategory("all")}
                  className={`px-2.5 py-1 text-xs rounded-full ${objCategory === "all" ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}>All</button>
                {OBJECT_DISPLAY_CATEGORIES_LIST.map(cat => (
                  <button key={cat} onClick={() => setObjCategory(cat)}
                    className={`px-2.5 py-1 text-xs rounded-full ${objCategory === cat ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}>{cat}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-0.5 mb-3">
                {ALPHABET.map(l => {
                  const hasItems = objects.some(o => o[0]?.toUpperCase() === l);
                  const active = objSearch.toLowerCase().startsWith(l.toLowerCase());
                  return (
                    <button key={l} onClick={() => setObjSearch(l)}
                      className={`w-6 h-6 text-[10px] rounded ${active ? "bg-blue-600 text-white" : hasItems ? "text-zinc-300 bg-zinc-800" : "text-zinc-600"}`}>{l}</button>
                  );
                })}
              </div>
              <div className="space-y-0.5">
                {objects.filter(o => {
                  if (objSearch && !o.toLowerCase().includes(objSearch.toLowerCase())) return false;
                  if (objCategory !== "all" && getObjectCategory(o) !== objCategory) return false;
                  return true;
                }).slice(0, 40).map(o => (
                  <div key={o} className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-800 rounded">
                    <button onClick={() => { onChange("object", o); setShowObjLib(false); setObjSearch(""); }}
                      className="text-sm text-white">{o}</button>
                    <button onClick={() => setFavoriteObjects(prev => prev.includes(o) ? prev.filter(x => x !== o) : [o, ...prev].slice(0, MAX_FAVORITES))}
                      className={`text-xs ${favoriteObjects.includes(o) ? "text-yellow-400" : "text-zinc-600"}`}>
                      {favoriteObjects.includes(o) ? "★" : "☆"}</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ════ COLOR (compact with all 11 basic visible) ════ */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm text-zinc-400">Color <span className="text-zinc-600">(optional)</span></label>
            {color && <button onClick={() => onChange("color", "")} className="text-xs text-zinc-500 hover:text-red-400">✕ Clear</button>}
          </div>

          {/* All 11 basic colors visible in a grid */}
          <div className="grid grid-cols-6 gap-1.5">
            {/* None button */}
            <button onClick={() => onChange("color", "")}
              className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg border text-[10px] transition ${!color ? "border-blue-500 bg-blue-500/10 text-blue-400" : "border-zinc-700 text-zinc-500 hover:border-zinc-500"}`}>
              <div className="w-5 h-5 rounded border border-zinc-600 flex items-center justify-center text-[10px] text-zinc-500">✕</div>
              None
            </button>
            {basicColorNames.map(c => (
              <button key={c} onClick={() => onChange("color", color === c ? "" : c)}
                className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg border text-[10px] capitalize transition ${color === c ? "border-blue-500 bg-blue-500/10 text-blue-400" : "border-zinc-700 text-zinc-400 hover:border-zinc-500"}`}>
                <div className={`w-5 h-5 rounded ${COLOR_SQUARES[c] || "bg-zinc-600"}`} />
                {c}
              </button>
            ))}
          </div>

          {/* Extended colors toggle */}
          <button onClick={() => setShowExtended(!showExtended)}
            className="mt-2 w-full text-xs text-zinc-500 hover:text-zinc-300 py-1 border border-zinc-800 rounded-lg">
            {showExtended ? "▲ Less Colors" : `▼ More Colors (${allColorNames.length - basicColorNames.length})`}
          </button>

          {showExtended && (
            <div className="mt-2 grid grid-cols-4 gap-1.5 max-h-40 overflow-y-auto p-2 rounded-lg bg-zinc-900/50">
              {allColorNames.filter(c => !basicColorNames.includes(c)).map(c => (
                <button key={c} onClick={() => onChange("color", color === c ? "" : c)}
                  className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-[10px] capitalize transition ${color === c ? "border-blue-500 bg-blue-500/10 text-blue-400" : "border-zinc-700 text-zinc-400 hover:border-zinc-500"}`}>
                  <div className={`w-4 h-4 rounded flex-shrink-0 ${COLOR_SQUARES[c] || "bg-zinc-600"}`} />
                  <span className="truncate">{c}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ════ REFERENCE (action 2+) ════ */}
        {number > 1 && (
          <div>
            <label className="text-sm text-zinc-400">Reference</label>
            <select value={reference} onChange={e => onChange("reference", e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white">
              <option value="object">Object Name</option>
              <option value="it">it</option>
              <option value="them">them</option>
            </select>
          </div>
        )}

        {/* ════ LOCATION ════ */}
        {verbRule && needsLocation(verb) && (
          <div>
            <label className="text-sm text-zinc-400">Destination</label>
            <input value={location} onChange={e => onChange("location", e.target.value)}
              placeholder={`${verbRule.preposition || "on"} the ...`}
              className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white" />
          </div>
        )}

        {/* ════ HAND ════ */}
        <div>
          <label className="text-sm text-zinc-400">Hand</label>
          <div className="mt-1.5 flex gap-2">
            {["Left", "Right", "Both"].map(h => (
              <button key={h} onClick={() => onChange("hand", h)}
                className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition ${hand === h ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"}`}>{h}</button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

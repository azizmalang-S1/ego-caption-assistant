"use client";

import { useState, useCallback } from "react";
import { verbs } from "@/data/verbs";
import AIImageUploader from "@/components/builder/AIImageUploader";
import { generateFromAI } from "@/utils/aiCaptionGenerator";
import type { DetectedObject, AICaptionResult } from "@/types/ai";

const HANDS = ["Right", "Left", "Both"];

export default function AICaptionPage() {
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<DetectedObject | null>(null);
  const [verb, setVerb] = useState("Pick Up");
  const [hand, setHand] = useState("Right");
  const [result, setResult] = useState<AICaptionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleObjectsDetected = useCallback((objects: DetectedObject[]) => {
    setDetectedObjects(objects);
    // Auto-select the highest-confidence object
    if (objects.length > 0) {
      setSelectedObject(objects[0]);
    }
  }, []);

  const handleImageLoaded = useCallback((_imageUrl: string) => {
    // Reset state on new image
    setResult(null);
    setSelectedObject(null);
  }, []);

  const generateCaption = useCallback(() => {
    if (!selectedObject) return;

    const r = generateFromAI({
      verb,
      hand,
      selectedObject,
    });

    setResult(r);
  }, [verb, hand, selectedObject]);

  const copyToClipboard = useCallback(async () => {
    if (!result?.caption) return;
    await navigator.clipboard.writeText(result.caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [result]);

  const sendToBuilder = useCallback(() => {
    if (!result?.caption) return;
    sessionStorage.setItem("ai_caption_import", result.caption);
    window.open("/caption-builder", "_blank");
  }, [result]);

  return (
    <div className="p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">🤖 AI Caption Generator</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Upload an image, detect objects with AI, and generate EGO-compliant captions
          </p>
        </div>

        {/* Three-column grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* ── Column 1: Upload + Detected Objects ── */}
          <div className="space-y-4">
            <AIImageUploader
              onObjectsDetected={handleObjectsDetected}
              onImageLoaded={handleImageLoaded}
            />

            {/* Object selector (only when multiple objects) */}
            {detectedObjects.length > 1 && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
                <h3 className="mb-2 text-sm font-semibold text-white">Select Object</h3>
                <div className="space-y-1.5">
                  {detectedObjects.map((obj, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedObject(obj)}
                      className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-all ${
                        selectedObject === obj
                          ? "bg-[color:var(--color-primary)]/20 text-white ring-1 ring-[color:var(--color-primary)]"
                          : "bg-zinc-950 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span className="font-medium">
                        {obj.matchedObject || obj.label}
                      </span>
                      <span className="ml-2 text-xs text-zinc-500">
                        {(obj.confidence * 100).toFixed(0)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Column 2: Verb + Hand Selectors ── */}
          <div className="space-y-6">
            {/* Selected object info */}
            {selectedObject && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
                <h3 className="mb-1 text-sm font-semibold text-white">Selected Object</h3>
                <div className="flex items-center gap-3 mt-3">
                  {selectedObject.color && (
                    <span
                      className="inline-block h-6 w-6 rounded-full border border-zinc-600"
                      style={{ backgroundColor: selectedObject.color }}
                    />
                  )}
                  <div>
                    <p className="text-lg font-bold text-white">
                      {selectedObject.matchedObject || selectedObject.label}
                    </p>
                    <div className="flex gap-3 text-xs text-zinc-500">
                      <span>Color: {selectedObject.color || "unknown"}</span>
                      <span>Position: {selectedObject.position || "unknown"}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Verb picker */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">Action</h3>
              <label className="mb-1 block text-xs text-zinc-400">Verb</label>
              <select
                value={verb}
                onChange={(e) => setVerb(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-white"
              >
                {verbs.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>

              {/* Example for selected verb */}
              {verbs.find((v) => v.name === verb)?.example && (
                <p className="mt-2 text-xs text-zinc-500">
                  Example: {verbs.find((v) => v.name === verb)?.example}
                </p>
              )}
            </div>

            {/* Hand picker */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">Hand</h3>
              <div className="flex gap-2">
                {HANDS.map((h) => (
                  <button
                    key={h}
                    onClick={() => setHand(h)}
                    className={`flex-1 rounded-xl py-3 text-sm font-medium transition-all ${
                      hand === h
                        ? "bg-[color:var(--color-primary)] text-white"
                        : "border border-zinc-700 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate button */}
            <button
              onClick={generateCaption}
              disabled={!selectedObject}
              className="w-full rounded-xl bg-emerald-600 py-4 text-lg font-bold text-white shadow-lg transition-all hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ✨ Generate Caption
            </button>
          </div>

          {/* ── Column 3: Result Preview ── */}
          <div className="space-y-4">
            {/* Caption preview */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
              <h3 className="mb-1 text-sm font-semibold text-white">📄 Generated Caption</h3>
              <p className="mb-3 text-xs text-zinc-500">
                EGO format: Verb + the + Object + Destination + hand
              </p>

              <div className="min-h-[80px] rounded-xl border border-zinc-700 bg-zinc-950 p-4">
                {result ? (
                  <p className="text-sm leading-relaxed text-white">{result.caption}</p>
                ) : (
                  <p className="text-sm text-zinc-500">
                    {selectedObject
                      ? "Click ✨ Generate Caption"
                      : "Upload an image and select an object first"}
                  </p>
                )}
              </div>

              {result && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="btn-primary flex-1"
                  >
                    {copied ? "✅ Copied!" : "📋 Copy"}
                  </button>
                  <button
                    onClick={sendToBuilder}
                    className="btn-ghost flex-1"
                  >
                    🚀 Send to Builder
                  </button>
                </div>
              )}
            </div>

            {/* Score */}
            {result && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
                <p className="mb-1 text-sm text-zinc-400">Validation Score</p>
                <p
                  className={`text-3xl font-bold ${
                    result.score >= 80
                      ? "text-emerald-400"
                      : result.score >= 50
                      ? "text-yellow-400"
                      : "text-red-400"
                  }`}
                >
                  {result.score}%
                </p>
                <p className="mt-1 text-xs text-zinc-500">{result.status}</p>
              </div>
            )}

            {/* Issues */}
            {result && result.issues.length > 0 && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
                <h3 className="mb-3 text-sm font-semibold text-white">⚠️ Issues</h3>
                <div className="space-y-2">
                  {result.issues.map((issue, i) => (
                    <div
                      key={i}
                      className={`rounded-xl px-3 py-2 text-xs ${
                        issue.severity === "error"
                          ? "bg-red-900/20 text-red-400"
                          : issue.severity === "warning"
                          ? "bg-yellow-900/20 text-yellow-400"
                          : "bg-blue-900/20 text-blue-400"
                      }`}
                    >
                      <span className="font-medium">{issue.title}</span>
                      <p className="mt-0.5 opacity-80">{issue.message}</p>
                      <p className="mt-0.5 opacity-60">💡 {issue.suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No issues */}
            {result && result.issues.length === 0 && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 text-center">
                <p className="text-2xl">✅</p>
                <p className="mt-2 text-sm font-medium text-emerald-400">
                  All EGO validation rules passed!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

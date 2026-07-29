"use client";

import { useState, useCallback, useMemo } from "react";
import AIImageUploader from "@/components/builder/AIImageUploader";
import { generateFromAI } from "@/utils/aiCaptionGenerator";
import type { DetectedObject } from "@/types/ai";
import AIAnalysisPanel from "./AIAnalysisPanel";
import DetectedObjectCards from "./DetectedObjectCards";
import ActionControls from "./ActionControls";
import CaptionSuggestions, {
  type CaptionSuggestion,
} from "./CaptionSuggestions";

/** Alternate verbs for extra suggestions — uses existing generateFromAI only */
const ALT_VERBS = ["Pick Up", "Grab", "Hold", "Put"];

/**
 * Premium AI vision workspace.
 * Orchestrates UI flow; does not alter detection or generateFromAI rules.
 */
export default function AICaptionWorkspace() {
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<DetectedObject | null>(
    null
  );
  const [verb, setVerb] = useState("Pick Up");
  const [hand, setHand] = useState("Right");
  const [suggestions, setSuggestions] = useState<CaptionSuggestion[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [hasImage, setHasImage] = useState(false);

  const analysisPhase = useMemo(() => {
    if (analyzing) return "analyzing" as const;
    if (!hasImage) return "idle" as const;
    if (detectedObjects.length === 0) return "empty" as const;
    return "ready" as const;
  }, [analyzing, hasImage, detectedObjects.length]);

  const handleObjectsDetected = useCallback((objects: DetectedObject[]) => {
    setDetectedObjects(objects);
    setSuggestions([]);
    setActiveId(null);
    if (objects.length > 0) {
      setSelectedObject(objects[0]);
    } else {
      setSelectedObject(null);
    }
  }, []);

  const handleImageLoaded = useCallback((_imageUrl: string) => {
    setHasImage(true);
    setSuggestions([]);
    setActiveId(null);
    setSelectedObject(null);
    setDetectedObjects([]);
    setCopied(false);
  }, []);

  const generateCaptions = useCallback(() => {
    if (!selectedObject) return;

    const verbList = [verb, ...ALT_VERBS.filter((v) => v !== verb)].slice(0, 4);
    const next: CaptionSuggestion[] = verbList.map((v, i) => {
      const result = generateFromAI({
        verb: v,
        hand,
        selectedObject,
      });
      return {
        id: `${v}-${hand}-${i}`,
        label: i === 0 ? "Primary" : `Alternative ${i}`,
        verb: v,
        hand,
        result,
      };
    });

    setSuggestions(next);
    setActiveId(next[0]?.id ?? null);
    setCopied(false);
  }, [verb, hand, selectedObject]);

  const activeSuggestion =
    suggestions.find((s) => s.id === activeId) || suggestions[0];

  const copyToClipboard = useCallback(async () => {
    if (!activeSuggestion?.result.caption) return;
    await navigator.clipboard.writeText(activeSuggestion.result.caption);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [activeSuggestion]);

  const sendToBuilder = useCallback(() => {
    if (!activeSuggestion?.result.caption) return;
    sessionStorage.setItem(
      "ai_caption_import",
      activeSuggestion.result.caption
    );
    window.open("/caption-builder", "_blank");
  }, [activeSuggestion]);

  return (
    <div className="space-y-6">
      {/* Flow: Image → Analysis → Objects | Controls → Suggestions */}
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <AIImageUploader
            onObjectsDetected={handleObjectsDetected}
            onImageLoaded={handleImageLoaded}
            onAnalyzingChange={setAnalyzing}
          />

          <AIAnalysisPanel
            phase={analysisPhase}
            objectCount={detectedObjects.length}
            modelHint={
              analysisPhase === "ready"
                ? "COCO-SSD · color sampling · position estimate"
                : undefined
            }
          />

          <DetectedObjectCards
            objects={detectedObjects}
            selected={selectedObject}
            onSelect={(obj) => {
              setSelectedObject(obj);
              setSuggestions([]);
              setActiveId(null);
            }}
          />
        </div>

        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <ActionControls
            verb={verb}
            hand={hand}
            disabled={!selectedObject}
            onVerbChange={setVerb}
            onHandChange={setHand}
            onGenerate={generateCaptions}
          />

          <CaptionSuggestions
            suggestions={suggestions}
            activeId={activeId}
            copied={copied}
            onSelect={setActiveId}
            onCopy={copyToClipboard}
            onSendToBuilder={sendToBuilder}
          />
        </div>
      </div>
    </div>
  );
}

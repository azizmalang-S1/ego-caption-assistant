"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { DetectedObject, ModelLoadState } from "@/types/ai";
import {
  analyzeImage,
  onModelLoadStateChange,
  getModelLoadState,
} from "@/utils/objectDetection";
import { AlertTriangle, Bot, Film, Sparkles, Upload } from "@/utils/icons";

interface AIImageUploaderProps {
  onObjectsDetected: (objects: DetectedObject[]) => void;
  onImageLoaded: (imageUrl: string) => void;
  /** Optional UI hook — does not alter detection behavior */
  onAnalyzingChange?: (analyzing: boolean) => void;
}

/**
 * Image input + COCO-SSD detection. Detection pipeline unchanged;
 * presentation updated for PORMAN AI glass theme.
 */
export default function AIImageUploader({
  onObjectsDetected,
  onImageLoaded,
  onAnalyzingChange,
}: AIImageUploaderProps) {
  const [dragOver, setDragOver] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [detected, setDetected] = useState<DetectedObject[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [modelState, setModelState] = useState<ModelLoadState>(getModelLoadState());
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = onModelLoadStateChange(setModelState);
    return unsub;
  }, []);

  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;
    drawBoundingBoxes(canvasRef.current, imageUrl, detected);
  }, [imageUrl, detected]);

  const setAnalyzingState = useCallback(
    (value: boolean) => {
      setAnalyzing(value);
      onAnalyzingChange?.(value);
    },
    [onAnalyzingChange]
  );

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setError("Please upload an image file (PNG, JPG, WEBP).");
        return;
      }

      setError(null);
      setAnalyzingState(true);
      setDetected([]);

      const url = URL.createObjectURL(file);
      setImageUrl(url);
      onImageLoaded(url);

      try {
        const results = await analyzeImage(file);
        setDetected(results);
        onObjectsDetected(results);
      } catch (err) {
        console.error("Detection error:", err);
        setError("Object detection failed. Try a different image.");
      } finally {
        setAnalyzingState(false);
      }
    },
    [onObjectsDetected, onImageLoaded, setAnalyzingState]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => setDragOver(false), []);

  const onClickUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const retry = useCallback(() => {
    setImageUrl(null);
    setDetected([]);
    setError(null);
    setAnalyzingState(false);
  }, [setAnalyzingState]);

  return (
    <div className="glass-panel-elevated space-y-4 rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Film className="h-4 w-4 text-[color:var(--color-accent)]" />
        <h2 className="text-base font-semibold text-white">Image input</h2>
      </div>
      <p className="text-xs text-[color:var(--color-muted)]">
        Upload a frame — AI detects objects, colors, and positions.
      </p>

      <AnimatePresence mode="wait">
        {!imageUrl && (
          <motion.div
            key="drop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={onClickUpload}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
              dragOver
                ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/10"
                : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] hover:border-[color:var(--glass-border-hover)]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFileChange}
            />

            <div className="flex flex-col items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] text-[color:var(--color-primary-light)]">
                <Upload className="h-6 w-6" />
              </div>
              <p className="text-lg font-semibold text-white">Upload an image</p>
              <p className="text-sm text-[color:var(--color-muted)]">
                Drag & drop, or click to browse
              </p>
              <p className="flex items-center gap-1.5 text-xs text-[color:var(--color-muted)]">
                <Bot className="h-3 w-3 text-[color:var(--color-accent)]" /> COCO-SSD
                vision · color · position
              </p>

              {modelState === "loading" && (
                <div className="mt-2 flex items-center gap-2 text-sm text-[color:var(--color-warning)]">
                  <span className="inline-block h-3 w-3 animate-pulse rounded-full bg-[color:var(--color-warning)]" />
                  Loading AI model… (first time only)
                </div>
              )}
              {modelState === "error" && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-[color:var(--color-error)]">
                  <AlertTriangle className="h-4 w-4" /> Model failed to load.
                  Refresh and try again.
                </p>
              )}
              {modelState === "ready" && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[color:var(--color-success)]">
                  <Sparkles className="h-3 w-3" /> Model ready
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {imageUrl && (
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full rounded-2xl border border-[color:var(--glass-border)]"
            style={{ maxHeight: "400px", objectFit: "contain" }}
          />

          {analyzing && (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/60 backdrop-blur-[2px]">
              <div className="text-center">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <p className="text-sm font-medium text-white">Analyzing objects…</p>
                <p className="mt-1 text-xs text-[color:var(--color-muted)]">
                  Running COCO-SSD model
                </p>
              </div>
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <button type="button" onClick={retry} className="btn-ghost flex-1 py-2 text-sm">
              Change image
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-[color:var(--color-error)]/30 bg-[color:var(--color-error)]/10 p-4 text-sm text-[color:var(--color-error)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {modelState === "loading" && !imageUrl && (
        <div className="rounded-xl border border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 p-3 text-xs text-[color:var(--color-warning)]">
          Loading TensorFlow.js model (first visit only)… This takes a few seconds.
        </div>
      )}
    </div>
  );
}

function drawBoundingBoxes(
  canvas: HTMLCanvasElement,
  imageUrl: string,
  objects: DetectedObject[]
) {
  const img = new Image();
  img.onload = () => {
    const ctx = canvas.getContext("2d")!;

    const maxWidth = canvas.clientWidth;
    const maxHeight = 400;
    const scale = Math.min(
      maxWidth / img.naturalWidth,
      maxHeight / img.naturalHeight,
      1
    );
    const displayWidth = img.naturalWidth * scale;
    const displayHeight = img.naturalHeight * scale;

    canvas.width = displayWidth;
    canvas.height = displayHeight;

    ctx.drawImage(img, 0, 0, displayWidth, displayHeight);

    for (const obj of objects) {
      const x = obj.bbox.x * displayWidth;
      const y = obj.bbox.y * displayHeight;
      const w = obj.bbox.width * displayWidth;
      const h = obj.bbox.height * displayHeight;

      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      const label = obj.matchedObject || obj.label;
      const labelText = `${label} ${(obj.confidence * 100).toFixed(0)}%`;
      ctx.fillStyle = "rgba(34, 211, 238, 0.85)";
      const textWidth = ctx.measureText(labelText).width;
      ctx.fillRect(x, y - 22, textWidth + 12, 22);

      ctx.fillStyle = "#ffffff";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText(labelText, x + 6, y - 6);
    }
  };
  img.src = imageUrl;
}

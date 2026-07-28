"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { DetectedObject, ModelLoadState } from "@/types/ai";
import { loadModel, analyzeImage, onModelLoadStateChange, getModelLoadState } from "@/utils/objectDetection";

interface AIImageUploaderProps {
  onObjectsDetected: (objects: DetectedObject[]) => void;
  onImageLoaded: (imageUrl: string) => void;
}

export default function AIImageUploader({
  onObjectsDetected,
  onImageLoaded,
}: AIImageUploaderProps) {
  const [dragOver, setDragOver] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [detected, setDetected] = useState<DetectedObject[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [modelState, setModelState] = useState<ModelLoadState>(getModelLoadState());
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Subscribe to model load state changes
  useEffect(() => {
    const unsub = onModelLoadStateChange(setModelState);
    return unsub;
  }, []);

  // Draw bounding boxes on canvas whenever detected objects change
  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;
    drawBoundingBoxes(canvasRef.current, imageUrl, detected);
  }, [imageUrl, detected]);

  const handleFile = useCallback(async (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (PNG, JPG, WEBP).");
      return;
    }

    setError(null);
    setAnalyzing(true);
    setDetected([]);

    // Create local preview URL
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    onImageLoaded(url);

    try {
      // Run object detection
      const results = await analyzeImage(file);
      setDetected(results);
      onObjectsDetected(results);
    } catch (err) {
      console.error("Detection error:", err);
      setError("Object detection failed. Try a different image.");
    } finally {
      setAnalyzing(false);
    }
  }, [onObjectsDetected, onImageLoaded]);

  // ── Drop handler ──
  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => setDragOver(false), []);

  // ── Click to upload ──
  const onClickUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  // ── Retry ──
  const retry = useCallback(() => {
    setImageUrl(null);
    setDetected([]);
    setError(null);
  }, []);

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      {!imageUrl && (
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={onClickUpload}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
            dragOver
              ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/5"
              : "border-zinc-700 bg-zinc-900/50 hover:border-zinc-500"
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
            <span className="text-4xl">📸</span>
            <p className="text-lg font-semibold text-white">Upload an Image</p>
            <p className="text-sm text-zinc-400">
              Drag & drop an image here, or click to browse
            </p>
            <p className="text-xs text-zinc-500">
              AI will detect objects, colors, and positions
            </p>

            {/* Model load state */}
            {modelState === "loading" && (
              <div className="mt-2 flex items-center gap-2 text-sm text-yellow-400">
                <span className="inline-block h-3 w-3 animate-pulse rounded-full bg-yellow-400" />
                Loading AI model... (first time only)
              </div>
            )}
            {modelState === "error" && (
              <p className="mt-2 text-sm text-red-400">
                ❌ Model failed to load. Refresh and try again.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Image preview + bounding boxes */}
      {imageUrl && (
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full rounded-2xl border border-zinc-700"
            style={{ maxHeight: "400px", objectFit: "contain" }}
          />

          {/* Analyzing overlay */}
          {analyzing && (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/60">
              <div className="text-center">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <p className="text-sm font-medium text-white">Analyzing objects...</p>
                <p className="mt-1 text-xs text-zinc-400">Running COCO-SSD model</p>
              </div>
            </div>
          )}

          {/* Change / retry button */}
          <div className="mt-3 flex gap-2">
            <button onClick={retry} className="btn-ghost flex-1 py-2 text-sm">
              🔄 Change Image
            </button>
          </div>
        </div>
      )}

      {/* Error display */}
      {error && (
        <div className="rounded-xl bg-red-900/20 p-4 text-sm text-red-400">
          ❌ {error}
        </div>
      )}

      {/* Detected objects list */}
      {detected.length > 0 && !analyzing && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <h3 className="mb-3 text-sm font-semibold text-white">
            🎯 Detected Objects
          </h3>
          <div className="space-y-2">
            {detected.map((obj, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl bg-zinc-950 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  {/* Color swatch */}
                  {obj.color && (
                    <span
                      className="inline-block h-4 w-4 rounded-full border border-zinc-600"
                      style={{ backgroundColor: obj.color }}
                      title={obj.color}
                    />
                  )}
                  <div>
                    <p className="text-sm font-medium text-white">
                      {obj.matchedObject || obj.label}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Raw: {obj.label}
                      {obj.position ? ` · ${obj.position}` : ""}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-emerald-400">
                    {(obj.confidence * 100).toFixed(0)}%
                  </p>
                  {obj.matchedObject ? (
                    <p className="text-[10px] text-zinc-500">in objects.ts ✓</p>
                  ) : (
                    <p className="text-[10px] text-yellow-500">not in library</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Model loading notice */}
      {modelState === "loading" && !imageUrl && (
        <div className="rounded-xl bg-yellow-900/20 p-4 text-sm text-yellow-400">
          ⏳ Loading TensorFlow.js model (first visit only)... This takes a few seconds.
        </div>
      )}
    </div>
  );
}

// ── Canvas drawing helper ──

function drawBoundingBoxes(canvas: HTMLCanvasElement, imageUrl: string, objects: DetectedObject[]) {

  const img = new Image();
  img.onload = () => {
    const ctx = canvas.getContext("2d")!;

    // Set canvas size to match display size, but maintain aspect ratio
    const maxWidth = canvas.clientWidth;
    const maxHeight = 400;
    const scale = Math.min(maxWidth / img.naturalWidth, maxHeight / img.naturalHeight, 1);
    const displayWidth = img.naturalWidth * scale;
    const displayHeight = img.naturalHeight * scale;

    canvas.width = displayWidth;
    canvas.height = displayHeight;

    // Draw image
    ctx.drawImage(img, 0, 0, displayWidth, displayHeight);

    // Draw bounding boxes
    for (const obj of objects) {
      const x = obj.bbox.x * displayWidth;
      const y = obj.bbox.y * displayHeight;
      const w = obj.bbox.width * displayWidth;
      const h = obj.bbox.height * displayHeight;

      // Box
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      // Label background
      const label = obj.matchedObject || obj.label;
      const labelText = `${label} ${(obj.confidence * 100).toFixed(0)}%`;
      ctx.fillStyle = "rgba(34, 197, 94, 0.8)";
      const textWidth = ctx.measureText(labelText).width;
      ctx.fillRect(x, y - 22, textWidth + 12, 22);

      // Label text
      ctx.fillStyle = "#ffffff";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText(labelText, x + 6, y - 6);
    }
  };
  img.src = imageUrl;
}

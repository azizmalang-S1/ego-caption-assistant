import type { DetectedObject, ModelLoadState } from "@/types/ai";
import { objects } from "@/data/objects";
import { egoItems } from "@/data/egoItems";

// ── Module-level singleton to hold the loaded model ──
let modelLoadState: ModelLoadState = "idle";
let model: any = null;

/** Subscribe to model load state changes */
type Listener = (state: ModelLoadState) => void;
const listeners = new Set<Listener>();
function notifyListeners() {
  listeners.forEach((fn) => fn(modelLoadState));
}

export function onModelLoadStateChange(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getModelLoadState(): ModelLoadState {
  return modelLoadState;
}

/**
 * Dynamically load the COCO-SSD model.
 * Must be called from the browser (e.g. inside a useEffect or event handler).
 */
export async function loadModel(): Promise<void> {
  if (model) return; // already loaded
  if (modelLoadState === "loading") return; // already loading

  modelLoadState = "loading";
  notifyListeners();

  try {
    // Dynamic imports — avoids SSR bundle issues
    const tf = await import("@tensorflow/tfjs");
    const cocoSsd = await import("@tensorflow-models/coco-ssd");

    await tf.ready();
    model = await cocoSsd.load();
    modelLoadState = "ready";
    notifyListeners();
  } catch (err) {
    console.error("Failed to load COCO-SSD model:", err);
    modelLoadState = "error";
    notifyListeners();
    throw err;
  }
}

// ── Fuzzy matching ──

/** Normalise a string for comparison: lowercase, trim, remove hyphens */
function norm(s: string): string {
  return s.toLowerCase().replace(/[-_]/g, " ").trim();
}

/**
 * Match a COCO-SSD label against a given object list using exact match only.
 *
 * Per the accuracy-over-guessing principle:
 * - Only exact string matches (after normalisation) are accepted.
 * - No contains/substring matching — that can silently produce wrong names
 *   (e.g. COCO "cell phone" containing "phone" when the object is a watch).
 * - No Levenshtein fuzzy matching — those guesses may not reflect reality.
 *
 * If no exact match is found, null is returned and the caller falls back
 * to the raw COCO-SSD label, which is shown in the UI with a warning.
 * The user can then manually pick the correct object.
 */
function matchObjectInList(cocoLabel: string, list: string[]): string | null {
  const n = norm(cocoLabel);

  // Exact match only — no guessing
  const exact = list.find((o) => norm(o) === n);
  if (exact) return exact;

  return null;
}

/**
 * Match a COCO-SSD label to the closest entry in objects.ts.
 * Falls back to egoItems.ts if no match found in objects.ts.
 * This ensures the primary library (objects.ts) is preferred and unchanged,
 * while egoItems.ts provides broader coverage for edge cases.
 */
function matchObject(cocoLabel: string): string | null {
  // Primary: search objects.ts (the canonical EGO object library)
  const primary = matchObjectInList(cocoLabel, objects);
  if (primary) return primary;

  // Fallback: search egoItems.ts (broader list, includes variants)
  const fallback = matchObjectInList(cocoLabel, egoItems);
  if (fallback) return fallback;

  return null;
}

// ── Spatial position ──

/**
 * Derive the spatial position from a normalised bounding box.
 * bbox values are 0-1 relative to image dimensions.
 */
function derivePosition(bbox: { x: number; y: number; width: number; height: number }): DetectedObject["position"] {
  const cx = bbox.x + bbox.width / 2;
  const cy = bbox.y + bbox.height / 2;

  const horiz = cx < 1 / 3 ? "left" : cx > 2 / 3 ? "right" : "center";
  const vert = cy < 1 / 3 ? "top" : cy > 2 / 3 ? "bottom" : "center";

  if (vert === "center" && horiz === "center") return "center";
  if (vert === "center") return horiz;
  if (horiz === "center") return vert;
  return `${vert}-${horiz}` as DetectedObject["position"];
}

// ── Dominant colour extraction ──

/**
 * Simple colour name from RGB values.
 * Samples pixels inside the bounding box and picks the most common named colour.
 */
const COLOR_MAP: Array<{ name: string; test: (r: number, g: number, b: number) => boolean }> = [
  { name: "black",   test: (r, g, b) => r < 60  && g < 60  && b < 60 },
  { name: "white",   test: (r, g, b) => r > 200 && g > 200 && b > 200 },
  { name: "grey",    test: (r, g, b) => Math.abs(r - g) < 30 && Math.abs(g - b) < 30 && r > 60 && r < 200 },
  { name: "red",     test: (r, g, b) => r > 150 && g < 100 && b < 100 },
  { name: "green",   test: (r, g, b) => g > 150 && r < 100 && b < 100 },
  { name: "blue",    test: (r, g, b) => b > 150 && r < 100 && g < 100 },
  { name: "yellow",  test: (r, g, b) => r > 180 && g > 180 && b < 100 },
  { name: "orange",  test: (r, g, b) => r > 180 && g > 100 && g < 180 && b < 80 },
  { name: "pink",    test: (r, g, b) => r > 180 && g < 120 && b > 120 },
  { name: "purple",  test: (r, g, b) => r > 100 && g < 80  && b > 150 },
  { name: "brown",   test: (r, g, b) => r > 100 && r < 180 && g > 60 && g < 130 && b < 80 },
];

function rgbToColorName(r: number, g: number, b: number): string {
  for (const entry of COLOR_MAP) {
    if (entry.test(r, g, b)) return entry.name;
  }
  return "unknown";
}

function extractDominantColor(
  imageData: ImageData,
  bbox: { x: number; y: number; width: number; height: number },
  imgWidth: number,
  imgHeight: number,
): string | null {
  const x = Math.round(bbox.x * imgWidth);
  const y = Math.round(bbox.y * imgHeight);
  const w = Math.max(1, Math.round(bbox.width * imgWidth));
  const h = Math.max(1, Math.round(bbox.height * imgHeight));

  const data = imageData.data;
  const colorCounts: Record<string, number> = {};

  // Sample a grid of pixels inside the bounding box
  const stepX = Math.max(1, Math.floor(w / 8));
  const stepY = Math.max(1, Math.floor(h / 8));

  for (let py = y; py < y + h && py < imgHeight; py += stepY) {
    for (let px = x; px < x + w && px < imgWidth; px += stepX) {
      const idx = (py * imgWidth + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const name = rgbToColorName(r, g, b);
      colorCounts[name] = (colorCounts[name] || 0) + 1;
    }
  }

  let bestColor: string | null = null;
  let bestCount = 0;
  for (const [name, count] of Object.entries(colorCounts)) {
    if (count > bestCount) {
      bestCount = count;
      bestColor = name;
    }
  }

  return bestColor && bestColor !== "unknown" ? bestColor : null;
}

// ── Main detection function ──

/**
 * Analyse an uploaded image and return detected objects.
 * @param file - The image file uploaded by the user.
 * @param onProgress - Optional callback, receives intermediate results as they come in.
 */
export async function analyzeImage(
  file: File,
  onProgress?: (detected: DetectedObject[]) => void,
): Promise<DetectedObject[]> {
  // 1. Load model if not already loaded
  await loadModel();

  // 2. Decode image into an HTMLImageElement
  const img = await fileToImage(file);

  // 3. Also get raw pixel data for colour analysis
  const { imageData } = getImageData(img);

  // 4. Run COCO-SSD detection
  const predictions = await model.detect(img);

  // 5. Map predictions to DetectedObject[]
  const results: DetectedObject[] = predictions
    .filter((pred: any) => pred.score >= 0.4) // confidence threshold
    .map((pred: any) => {
      const [x, y, w, h] = pred.bbox; // COCO returns [x, y, width, height] in pixels
      const normalisedBbox = {
        x: x / img.naturalWidth,
        y: y / img.naturalHeight,
        width: w / img.naturalWidth,
        height: h / img.naturalHeight,
      };

      const matched = matchObject(pred.class);

      const color = extractDominantColor(
        imageData,
        normalisedBbox,
        img.naturalWidth,
        img.naturalHeight,
      );

      const position = derivePosition(normalisedBbox);

      return {
        label: pred.class,
        matchedObject: matched,
        confidence: pred.score,
        bbox: normalisedBbox,
        color,
        position,
      };
    })
    .sort((a: DetectedObject, b: DetectedObject) => b.confidence - a.confidence);

  // Report intermediate progress
  if (onProgress) onProgress(results);

  return results;
}

// ── Helpers ──

function fileToImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(img);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to decode image"));
    };
    img.src = url;
  });
}

function getImageData(img: HTMLImageElement): { imageData: ImageData; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight);
  return { imageData, canvas, ctx };
}

/** Bounding box coordinates from object detection */
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A single object detected in an image */
export interface DetectedObject {
  /** Raw COCO-SSD label (e.g. "bottle", "cup") */
  label: string;
  /** The matched entry from objects.ts (null if no match found) */
  matchedObject: string | null;
  /** Detection confidence (0-1) */
  confidence: number;
  /** Normalised bounding box (0-1 relative to image dimensions) */
  bbox: BoundingBox;
  /** Dominant colour name extracted from the bounding box area (e.g. "black", "red", "white") */
  color: string | null;
  /** Estimated spatial position relative to the image frame */
  position: "left" | "right" | "center" | "top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | null;
}

/** Input for AI caption generation */
export interface AICaptionInput {
  verb: string;
  hand: string;
  selectedObject: DetectedObject;
}

/** Result of AI caption generation */
export interface AICaptionResult {
  caption: string;
  score: number;
  status: string;
  issues: Array<{
    id: number;
    title: string;
    severity: "error" | "warning" | "info";
    message: string;
    suggestion: string;
  }>;
}

/** Status of the TensorFlow.js model loading */
export type ModelLoadState = "idle" | "loading" | "ready" | "error";

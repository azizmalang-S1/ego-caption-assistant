import type { AnnotationType } from "@/types/project";

export interface InstructionAnalysis {
  wordCount: number;
  detectedType: AnnotationType;
  detectedClasses: string[];
  checklist: string[];
}

const TYPE_KEYWORDS: { type: AnnotationType; keywords: string[] }[] = [
  {
    type: "3D LiDAR Annotation",
    keywords: ["lidar", "point cloud", "pointcloud", "3d box", "voxel"],
  },
  {
    type: "Video Annotation",
    keywords: ["video", "frame", "timestamp", "clip", "fps"],
  },
  {
    type: "Image Annotation",
    keywords: ["image", "bounding box", "bbox", "segmentation", "pixel"],
  },
  {
    type: "Text Annotation",
    keywords: ["caption", "transcript", "sentence", "utterance", "text label"],
  },
];

function detectType(text: string): AnnotationType {
  const lower = text.toLowerCase();

  for (const entry of TYPE_KEYWORDS) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.type;
    }
  }

  return "Image Annotation";
}

function detectClasses(text: string): string[] {
  const classes = new Set<string>();

  // Look for lines like "Classes: Car, Person, Truck" or "Labels: ..."
  const labelLineMatch = text.match(
    /(classes|labels|categories)\s*[:\-]\s*(.+)/gi
  );

  if (labelLineMatch) {
    for (const line of labelLineMatch) {
      const afterColon = line.split(/[:\-]/).slice(1).join(":");
      afterColon
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
        .forEach((c) => classes.add(c));
    }
  }

  return Array.from(classes).slice(0, 20);
}

function buildChecklist(type: AnnotationType, hasClasses: boolean): string[] {
  const checklist: string[] = [];

  if (!hasClasses) {
    checklist.push("No class/label list detected — confirm labeling taxonomy with the client.");
  }

  if (type === "3D LiDAR Annotation") {
    checklist.push("Confirm point cloud format (PCD, LAS, BIN) and sensor coordinate frame.");
    checklist.push("Clarify expected bounding box orientation (3D cuboid vs axis-aligned).");
  } else if (type === "Video Annotation") {
    checklist.push("Confirm frame rate / sampling interval for annotation.");
    checklist.push("Clarify object tracking requirements across frames.");
  } else if (type === "Image Annotation") {
    checklist.push("Confirm annotation shape type (bounding box, polygon, segmentation mask).");
    checklist.push("Check minimum object size / occlusion handling rules.");
  } else {
    checklist.push("Confirm caption style guide and forbidden word list.");
  }

  checklist.push("Set up a Quality Control pass before final delivery.");

  return checklist;
}

export function analyzeInstructions(text: string): InstructionAnalysis {
  const trimmed = text.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const detectedType = detectType(trimmed);
  const detectedClasses = detectClasses(trimmed);
  const checklist = buildChecklist(detectedType, detectedClasses.length > 0);

  return { wordCount, detectedType, detectedClasses, checklist };
}

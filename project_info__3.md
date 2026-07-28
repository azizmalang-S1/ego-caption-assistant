# Object Detection Accuracy Improvement Plan

## Problem
COCO-SSD can misclassify objects (e.g., a wristwatch detected as "phone" at 96% confidence). The current system has a single `matchObject()` that returns only one best guess, with no ability to offer alternatives or use EGO domain knowledge.

## Root Cause Analysis
The single `matchObject()` function in `src/utils/objectDetection.ts` does three things that limit accuracy:

1. **No COCO-to-EGO synonym map** — It performs only string matching (exact → contains → Levenshtein). It doesn't know that COCO's "cell phone" could also mean "watch" or "smart watch" in EGO context.

2. **No size/position heuristics** — It doesn't use the bounding box dimensions to make smarter guesses. A small wrist-sized "phone" is likely a watch, but the code never checks this.

3. **No candidate list** — It returns a single `matchedObject: string | null`. There's no way to offer alternatives to the user.

## Approach

**Strategy:** Create a dedicated EGO object matching layer that wraps COCO-SSD's raw output with EGO domain knowledge. The matching pipeline becomes:

```
COCO-SSD raw label
    → COCO-to-EGO synonym map (what objects could this be in EGO?)
    → Size/position heuristics (which guess is most likely?)
    → EGO object library lookup (confirm the object is in objects.ts)
    → Ranked candidates returned
```

## Files to Create (1)

### `src/utils/egoObjectMatcher.ts`
Standalone module containing:

| Export | Purpose |
|---|---|
| `COCO_TO_EGO_MAP` | A `Record<string, EgoCandidate[]>` mapping each COCO class to possible EGO matches with weights |
| `EGO_SYNONYMS` | A `Record<string, string[]>` mapping EGO objects to siblings (e.g. "watch" → ["wristwatch", "smart watch", "watch"]) |
| `matchEgoObjects(cocoLabel, bbox)` | The main function — returns `EgoMatchResult { primary: string, candidates: string[], confidence: number }` |
| `SizeCategory` | Enum: "tiny", "small", "medium", "large", "huge" — derived from bbox area relative to image |
| `applyHeuristics(label, sizeCategory, aspectRatio)` | Adjusts candidate ranking based on object size and shape |

The synonym map (partial):

```typescript
"cell phone": [
  { egoObject: "phone", weight: 1.0, sizeHint: "medium" },
  { egoObject: "smart watch", weight: 0.6, sizeHint: "tiny" },
  { egoObject: "watch", weight: 0.5, sizeHint: "tiny" },
  { egoObject: "remote control", weight: 0.3, sizeHint: "small" },
  { egoObject: "electronic device", weight: 0.2 },
],
"tv": [
  { egoObject: "television", weight: 1.0 },
  { egoObject: "monitor", weight: 0.8 },
  { egoObject: "screen", weight: 0.6 },
],
"remote": [
  { egoObject: "remote control", weight: 1.0 },
  { egoObject: "remote", weight: 0.9 },
],
"bottle": [
  { egoObject: "bottle", weight: 1.0 },
  { egoObject: "water bottle", weight: 0.7 },
  { egoObject: "plastic bottle", weight: 0.5 },
  { egoObject: "glass bottle", weight: 0.4 },
]
```

Size heuristics example: if COCO says "cell phone" but bounding box size is "tiny" (< 1.5% of image), the system boosts "watch" and "smart watch" candidates above "phone".

## Files to Modify (2)

### `src/types/ai.ts`
Add to `DetectedObject`:
```typescript
/** All ranked EGO candidates for this detection (not just the primary match) */
possibleMatches: EgoMatchCandidate[];
/** Size category of the bounding box relative to image */
sizeCategory: "tiny" | "small" | "medium" | "large" | "huge" | null;
/** Aspect ratio of the bounding box (width/height) */
aspectRatio: number | null;
```

Add new types:
```typescript
export interface EgoMatchCandidate {
  objectName: string;
  confidence: number;
  reason: string; // e.g. "direct synonym", "size heuristic", "color match"
}

export interface EgoMatchResult {
  primary: string;
  candidates: EgoMatchCandidate[];
  secondary: string[];
}
```

### `src/utils/objectDetection.ts`
Replace the current `matchObject()` function with a call to the new `matchEgoObjects()` from `egoObjectMatcher.ts`. The key change in the mapping loop:

```typescript
// Before:
const matched = matchObject(pred.class);

// After:
const matchResult = matchEgoObjects(pred.class, normalisedBbox);
```

The `DetectedObject` constructed in the mapping loop gets enriched with:
- `matchedObject: matchResult.primary`
- `possibleMatches: matchResult.candidates`
- `sizeCategory` and `aspectRatio` from the bbox analysis

The `matchObject()`, `levenshtein()`, and `derivePosition()` functions remain in the file — they're still used for the fallback fuzzy matching tier.

## Files NOT Modified

| File | Reason |
|---|---|
| `src/app/ai-caption/page.tsx` | UI stays identical — the improvement is invisible to the page layout |
| `src/utils/aiCaptionGenerator.ts` | Still uses `selectedObject.matchedObject` — the field name is unchanged |
| `src/utils/generateCaption.ts` | Unchanged — called downstream |
| `src/utils/checkCaption.ts` | Unchanged — called downstream |
| `src/utils/ruleEngine.ts` | Unchanged |
| `src/rule-library/*` | Unchanged |
| `src/data/objects.ts` | Not modified — we match *against* it |
| `src/data/egoItems.ts` | Not modified |
| `src/components/builder/AIImageUploader.tsx` | Could optionally show `possibleMatches` but not required for the fix |
| `src/components/Sidebar.tsx` | Unchanged |
| `src/app/caption-builder/page.tsx` | Unchanged |

## How the Wristwatch-as-Phone Case Is Handled

1. COCO-SSD detects the wristwatch in the image and outputs: `{ class: "cell phone", score: 0.96, bbox: [x, y, 40, 50] }`
2. `matchEgoObjects("cell phone", normalisedBbox)` runs:
   - Looks up `COCO_TO_EGO_MAP["cell phone"]` → gets candidates: phone, smart watch, watch, remote control, electronic device
   - Measures bbox size relative to image → `sizeCategory = "tiny"` (40×50 in a large image)
   - **Heuristic applies**: "tiny" size boosts "watch" and "smart watch" above "phone"
   - Results: `{ primary: "watch", candidates: [{ "watch", 0.8 }, { "smart watch", 0.7 }, { "phone", 0.4 }] }`
3. `matchedObject` is set to `"watch"` and `possibleMatches` contains all candidates
4. Caption generates: "Pick up the black watch with the right hand."
5. The raw label "phone" and confidence "96%" are still shown in the detected objects list (so the user sees the model's raw output)

## Limitations

1. **COCO-SSD still runs inference** — the model itself hasn't changed. If the model's bbox is wildly inaccurate or the object is completely unrecognized, the heuristics can't help.

2. **Size heuristics are approximate** — a small "phone" detected at a distance will be correctly promoted to "watch" only if the actual object is wrist-sized. If someone holds a phone far away, it could be mis-promoted.

3. **Maintenance** — The `COCO_TO_EGO_MAP` needs to be kept in sync if new objects are added to `objects.ts`. This is a one-time build effort.

4. **20 COCO classes remain unmapped** — Classes like "airplane", "train", "giraffe" have no EGO equivalents and will fall through to the fuzzy string matcher (unchanged behaviour).

---

**Do you approve this plan?** If so, toggle to ACT MODE and I'll implement the three file changes: create `src/utils/egoObjectMatcher.ts`, modify `src/types/ai.ts`, and modify `src/utils/objectDetection.ts`.
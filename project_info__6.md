# PORMAN AI Caption Builder → AI-Assisted EGO Caption Generator — Development Plan

## Current State Assessment

After deep analysis of every relevant file, the project **already has a working AI Caption Generator** with all four priority features partially implemented:

| Feature | Current Status | Details |
|---------|---------------|---------|
| **1. Image Upload** | ✅ Working | `AIImageUploader.tsx` — drag-and-drop, preview canvas, bounding boxes |
| **2. Smart Object Detection** | ✅ Working | `objectDetection.ts` — COCO-SSD, fuzzy match to `objects.ts`, color extraction, position detection |
| **3. AI Caption Generation** | ⚠️ Working with issues | `aiCaptionGenerator.ts` — always hardcodes "on the table", no scene context |
| **4. Caption Checker Integration** | ✅ Working | Already calls `checkCaption()` → `ruleEngine()` → returns score + issues |

The core pipeline: **Upload → Detect → Match objects → Build Action[] → generateCaption() → checkCaption()**

## What Actually Needs to Change (Post-Review)

After careful analysis, the scope is narrower than initially thought. Many proposed changes from earlier plans are unnecessary or would break backward compatibility.

### Files to CREATE — 0 files

**No new files are required.** The existing architecture is complete. Creating new files would only add complexity without solving any real problem.

- ❌ `src/utils/aiCaptionIntegration.ts` — **Not needed.** The existing `aiCaptionGenerator.ts` already produces valid captions with score + issues. The builder can import via clipboard or sessionStorage without a new integration layer.
- ❌ `src/utils/sceneAnalyzer.ts` — **Not needed.** The AI doesn't need to infer "table" vs "counter" — the location should come from the user or from `generateCaption.ts`'s location logic, not from scene heuristics derived from COCO-SSD object detections.
- ❌ `src/components/builder/AICaptionToolbar.tsx` — **Not needed.** Users can use the existing `/ai-caption` page. Adding inline detection to the builder would increase bundle size with TensorFlow.js without proportional UX benefit.

### Files to MODIFY — 2 files

### 1. `src/utils/aiCaptionGenerator.ts` — MODIFY (critical fix)

**Why:** The current code has three problems that directly violate the requirement ("Pick up the black cable with the left hand"):

```typescript
// CURRENT (broken):
// Always adds "on the X side of the table" for every verb including "Pick Up"
// Location is mandatory even for verbs that don't need it
// The word "table" is hardcoded with no fallback

// DESIRED:
// "Pick up the black cable with the left hand"
// Location only for verbs that need it (Put, Place, Pour, etc.)
// Color included when available
```

**Changes needed:**

1. **Remove the unconditional location phrase** for verbs like "Pick Up", "Grab", "Hold" that don't require a destination source from camera position data alone.
2. **Make location conditional** — only add location when:
   - The verb requires a destination (Put, Place, Pour, Insert, Stack, Hang)
   - AND we have a position value
3. **Replace hardcoded "table"** with the object surface inference — but as a simplification, just use `position` without a surface name when no surface is known.
4. **Always include the color** when `selectedObject.color` is non-null (this already works but ensure it's consistent).
5. **Fix the location preposition** — the current code sets `location` as a noun phrase ("left side of the table"), but `generateCaption.ts`'s `formatLocation()` expects a location name and adds its own preposition. This creates double prepositions.

**The critical insight:** The current `aiCaptionGenerator.ts` builds a `location` field and passes it to `actions[0].location`, which is then processed by `generateCaption.ts`'s `formatLocation()` which adds "from the", "on the", etc. The current code stores the FULL phrase ("left side of the table") which causes `formatLocation()` to produce "from the left side of the table" — which is actually correct for "Pick Up". But the example in the requirements shows no location at all: "Pick up the black cable with the left hand."

**Decision:** The example "Pick up the black cable with the left hand" is the target format. For "Pick Up" with only positional data from a camera, we should NOT include a source location because we don't know the actual surface. The camera's positional analysis ("left side of frame") does not translate to "from the left side of the table" with certainty.

**New logic flow:**
```
if (verb is "Pick Up" or "Grab" or "Remove") {
  // Don't infer source from camera position — just verb + the + color + object + hand
  // Location is omitted unless the user explicitly provides it
  actions[0].location = ""  // empty → no location phrase
} else if (verb requires destination AND position exists) {
  // For Put, Place, Pour, Insert, Stack, Hang
  // Use position as a spatial hint
  actions[0].location = positionDescription
}
```

### 2. `src/utils/objectDetection.ts` — MODIFY (minor improvement)

**Why:** The fuzzy matching currently only searches `objects.ts`. The project also has `egoItems.ts` with a much larger and more relevant list. For better matching:

**Changes needed:**

1. **Add `egoItems` as a secondary match source** — After searching `objects.ts`, if no match found, search `egoItems.ts`.
2. **Add `matchedSource` to the return** — Track whether the match came from `objects.ts` (primary) or `egoItems.ts` (fallback). This is for debugging visibility only — the `DetectedObject` interface doesn't need a new field because backward compatibility requires not breaking the existing fields.
3. **No confidence threshold change** — Keep at 0.4 (it's already reasonably filtering).
4. **No image size validation** — Let COCO-SSD handle it; the browser's memory will naturally limit very large images.

### Files NOT Modified

| File | Reason |
|------|--------|
| `src/types/ai.ts` | `DetectedObject` interface is already correct. Adding fields would break backward compatibility. |
| `src/components/builder/AIImageUploader.tsx` | Already works correctly. No changes needed. |
| `src/app/ai-caption/page.tsx` | Already works. The "Import to Builder" feature is a nice-to-have but not part of the 4 priority features. |
| `src/components/builder/BuilderWorkspace.tsx` | No changes needed for the core upgrade. |
| `src/components/builder/ModeSelector.tsx` | No changes needed. |
| `src/utils/generateCaption.ts` | Already correct — the location preposition logic is properly implemented. |
| `src/utils/checkCaption.ts` | Already correct — integration exists. |
| `src/utils/ruleEngine.ts` | Already correct — all EGO rules preserved. |
| `src/data/objects.ts` | Not replaced, only matched against (requirement #2). |
| `src/data/verbs.ts` | Already correct. |
| `src/data/egoItems.ts` | Used as secondary match source (new behavior). |
| `src/rule-library/*` | All rules preserved (requirement #4). |
| `package.json` | Dependencies already installed. |

## Edge Cases & Validation Examples

### Test Case 1: Wristwatch detected as "phone" (COCO-SSD misclassification)

**Scenario:** User uploads a photo of a wristwatch. COCO-SSD returns `{ class: "cell phone", score: 0.96 }`.

**Current behavior:** `matchObject("cell phone")` runs fuzzy matching against `objects.ts`:
- Exact match: "cell phone" not in `objects.ts` (has "phone")
- Contains match: `"cell phone".includes("phone")` → match found → `matchedObject = "phone"`
- Result: Detected as "phone" → caption becomes "Pick up the phone with the right hand"

**Problem:** The caption says "phone" when the image is actually a watch. This is bad — the object name doesn't match the image.

**Proposed fix in `objectDetection.ts`:** Add a **second pass against `egoItems.ts`** which contains "watch", "smart watch", "wristwatch". Since "cell phone" is not in `egoItems` either, the fuzzy match still returns "phone" from the contains check on `objects.ts`.

**Real fix:** The COCO-SSD model is the limitation. Without a custom-trained model for watches, we cannot distinguish a watch from a phone with COCO-SSD alone. The `matchedObject` will say "phone" because the model returned "cell phone" at 96% confidence.

**What we can do:** Since this is a known COCO-SSD limitation, and adding a custom model is out of scope, the correct approach is:
1. Always show the raw `label` ("cell phone") in the UI so the user can see what the model actually detected
2. Let the user manually select/override the object (the UI already supports this — `selectedObject` can be changed in the object selector)
3. Document this as a known limitation

**Validation:** The caption "Pick up the phone with the right hand" will pass EGO validation because "phone" is a valid EGO object in `objects.ts`. The validation score will be 100% (no issues). The raw label "cell phone" is shown to the user for transparency.

### Test Case 2: Bottle detection

**Scenario:** User uploads a photo of a water bottle. COCO-SSD returns `{ class: "bottle", score: 0.92 }`.

**Current behavior:** `matchObject("bottle")` — exact match → `matchedObject = "bottle"` (from `objects.ts`).

**Expected behavior:** Caption = "Pick up the bottle with the right hand" (if no color detected) or "Pick up the blue bottle with the right hand" (if color detected).

**Validation:** This passes all EGO rules. Score = 100%. "bottle" is in `objects.ts` and `egoItems.ts`.

### Test Case 3: Remote detection

**Scenario:** User uploads a photo of a TV remote. COCO-SSD returns `{ class: "remote", score: 0.88 }`.

**Current behavior:** `matchObject("remote")` — exact match → `matchedObject = "remote"` (from `objects.ts` — "remote" is the 11th entry in the Office section).

**Expected behavior:** Caption = "Pick up the black remote with the right hand" (with color detection and position).

**Validation:** "remote" is in `objects.ts` → passes EGO object checks. Score = 100%.

### Test Case 4: Unknown object fallback

**Scenario:** User uploads a photo of a giraffe (not in `objects.ts` or `egoItems.ts`). COCO-SSD returns `{ class: "giraffe", score: 0.95 }`.

**Current behavior:** `matchObject("giraffe")`:
- Exact match: "giraffe" not in `objects.ts`
- Contains match: no object in `objects.ts` contains "giraffe" and "giraffe" doesn't contain any object name
- Levenshtein: "giraffe" vs closest objects — distance is > 2
- Result: `matchedObject = null`

**Expected behavior:** `matchedObject = null`, raw `label = "giraffe"`.

**Caption generation:** `objectName = matchedObject || label` → "giraffe" is used. The caption becomes "Pick up the giraffe with the right hand."

**Validation:** The `ruleEngine.ts` checks for generic objects via:
```typescript
const hasGenericObject = genericObjects.some((object) => text.includes(` ${object}`));
```
"giraffe" is NOT in the generic objects list (["item", "object", "thing", "stuff", "material", "equipment", "tool", "container"]), so it will NOT trigger the generic object warning.

**Issue:** The caption passes all EGO rules with 100% score, but "giraffe" is not a valid EGO object. The system should flag objects not in `objects.ts`.

**Fix needed:** The `ruleEngine.ts` should also check that the object name (extracted from the caption) exists in the domain object libraries. But this is NOT part of this upgrade — it's a pre-existing gap.

**Mitigation:** The AI caption page already shows "(not in library)" with a yellow label for objects without a `matchedObject`, so the user is visually warned.

## Summary of Changes

| # | File | Action | Impact |
|---|------|--------|--------|
| 1 | `src/utils/aiCaptionGenerator.ts` | **Modify** — remove hardcoded "table" location, make location conditional on verb type | Fixes the broken location logic. The example "Pick up the black cable with the left hand" becomes the default format for Pick Up/Grab/Remove. |
| 2 | `src/utils/objectDetection.ts` | **Modify** — add `egoItems` as secondary match source | Improves object matching coverage without replacing `objects.ts`. Keeps backward compatibility — all existing `DetectedObject` fields unchanged. |

No new files created. No UI components changed. No data files modified. No rule files changed.

## Implementation Order

1. **`src/utils/aiCaptionGenerator.ts`** — Fix the location logic (most important change, affects all AI-generated captions)
2. **`src/utils/objectDetection.ts`** — Add `egoItems` secondary matching (improves detection coverage)

## After Implementation

1. Run `npm run build` and confirm success
2. Test the four validation scenarios:
   - Wristwatch/phone: caption uses "phone" with raw label "cell phone" shown
   - Bottle: caption uses "bottle" with color + position
   - Remote: caption uses "remote" with color + position
   - Unknown (giraffe): caption uses "giraffe" with no matched source shown
3. Verify backward compatibility:
   - Existing `/ai-caption` page still works
   - Existing `/caption-builder` page still works
   - Existing caption checker validation still works
   - `DetectedObject` interface unchanged (no new fields to break old code)

---

This plan is ready for Act Mode implementation. The scope is deliberately narrow — two file modifications, no new files, no UI changes, no data changes. The core issue is the location logic in `aiCaptionGenerator.ts`, and the minor improvement is the `egoItems` fallback in `objectDetection.ts`.

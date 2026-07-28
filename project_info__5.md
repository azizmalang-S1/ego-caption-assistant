# PORMAN AI Caption Builder → AI-Assisted EGO Caption Generator — Upgrade Plan

## Current State Assessment

After reading every key file, I can confirm the project **already has a working AI Caption Generator** at `/ai-caption` with all four priority features partially implemented:

| Feature | Current Status | What's Missing |
|---------|---------------|----------------|
| **1. Image Upload** | ✅ Drag-and-drop upload via `AIImageUploader.tsx` | Needs compression, better error handling for large files |
| **2. Smart Object Detection** | ✅ COCO-SSD model, fuzzy matching to `objects.ts`, color extraction, position detection | Works well; minor matching gaps for some COCO labels |
| **3. AI Caption Generation** | ⚠️ `aiCaptionGenerator.ts` works but has hardcoded location phrases | Always says "on the table" — needs flexible scene-relative location |
| **4. Caption Checker Integration** | ✅ Already calls `checkCaption()` → `ruleEngine()` | Works correctly |

The core pipeline works: **Upload → Detect → Match objects → Build Action[] → generateCaption() → checkCaption()**

---

## Files to CREATE

### 1. `src/utils/aiCaptionIntegration.ts` — NEW
**Purpose:** Bridges the AI object detection output with the main caption builder's `Action[]` format. Currently the AI caption page and the builder workspace are separate — this creates a shared integration layer that any component can use.

**Why new file:** The current `aiCaptionGenerator.ts` generates a caption string but doesn't produce an `Action[]` array that the builder can consume. This file converts `DetectedObject` + verb/hand into an `Action[]` with proper location and object descriptions, ready to be passed to `BuilderWorkspace`.

**Key function:**
```typescript
export function detectedObjectToActions(
  verb: string,
  hand: string,
  object: DetectedObject,
  detectedObjects: DetectedObject[]  // for scene context
): Action[]
```
- Maps position to descriptive location strings (e.g., "left side of the table" → "on the left side")
- Uses detected objects array to infer the scene (table? counter? floor?) from the highest-confidence object
- Pre-fills the `Action` object for the builder

### 2. `src/components/builder/AICaptionToolbar.tsx` — NEW
**Purpose:** An inline toolbar/panel that lives inside the caption builder page. Allows the user to import AI-detected data without navigating to a separate `/ai-caption` page.

**Why new file:** Currently the AI caption generator is a separate page. Users must go there, generate a caption, copy it, then go to the builder. This component enables drag-and-drop object detection + caption generation directly within the builder workspace.

**Props:**
```typescript
interface AICaptionToolbarProps {
  onImportActions: (actions: Action[]) => void;
  onImportCaption: (caption: string) => void;
}
```
- Contains a compact image upload zone
- Runs AI detection
- Shows detected objects in a small list
- "Import to Builder" button fills the builder's actions

### 3. `src/utils/sceneAnalyzer.ts` — NEW (small utility)
**Purpose:** Infers the scene/context from detected objects (e.g., "table" if a plate/cup is detected, "counter" if pan/knife). Used to generate better location phrases than the hardcoded "on the table."

**Why new file:** The current `aiCaptionGenerator.ts` always says "on the table" for positions. This utility analyzes the detected objects to determine the most likely surface/container.

**Logic:**
```typescript
export function inferSceneContext(objects: DetectedObject[]): string | null
```
- Kitchen objects (plate, cup, pan, knife) → "counter" or "table"
- Office objects (paper, laptop, pen) → "desk"
- Food objects (apple, bread) → "plate" or "counter"
- Default → null (don't specify a location)

---

## Files to MODIFY

### 4. `src/utils/aiCaptionGenerator.ts` — MODIFY
**Why:** Current implementation has three problems that need fixing:
1. **Hardcoded location phrases** — always says "left side of the table", "right side of the table"
2. **No scene context** — doesn't use surrounding detected objects to determine what surface the object is on
3. **Always includes location** — even for verbs that don't need it (e.g., "Pick Up" only needs a source, which we don't have from image position)

**Changes needed:**
- Replace hardcoded "table" with `inferSceneContext()` result
- Use position + scene context to build natural location phrases
- Add the color descriptor before the object name only when color is detected
- Handle edge cases: no color, no position, low-confidence matches
- The output should match: "Pick up the black cable with the left hand" (object + color + hand, no redundant location)

**Key improvement — location logic rewrite:**

Current (bad):
```
position → "left side of the table"
position → "bottom of the table"
```

New (good):
```
position "left" + scene "table" → "from the left side of the table"
position "left" + no scene → "from the left side"
position "center" + scene "desk" → "from the center of the desk"
```

But for "Pick Up" verb, the location should only be included if we have a source. From image analysis alone, we don't know the source surface with certainty — so for "Pick Up" with only position data, we should omit the source location and just say "Pick up the black cable with the left hand."

### 5. `src/app/ai-caption/page.tsx` — MODIFY
**Why:** The AI caption page is the primary entry point. It needs UX improvements for the upgrade.

**Changes needed:**
- Add an "Import to Builder" button that fills the builder workspace (uses sessionStorage to pass Action[] data)
- Add a "Send to Checker" button that opens `/caption-checker` with the caption pre-filled
- Improve the object selector UI: show color swatches correctly, show position labels
- Add a step indicator: "1. Upload → 2. Select Object → 3. Choose Verb/Hand → 4. Generate → 5. Validate"
- Show a live diff: highlight which EGO rules the current caption passes/fails

### 6. `src/components/builder/BuilderWorkspace.tsx` — MODIFY
**Why:** This is the main caption builder. It needs to accept imported AI data from both the AI caption page and the inline toolbar.

**Changes needed:**
- Add `useEffect` to check `sessionStorage` for imported AI data on mount
- Add an "Import from AI" button that opens a modal/section with `AICaptionToolbar`
- Add a mode "ai" alongside existing "quick" and "guided" modes in `ModeSelector`
- When in "ai" mode, show the `AIImageUploader` component

### 7. `src/components/builder/ModeSelector.tsx` — MODIFY
**Why:** The mode selector currently has two modes ("quick" | "guided"). Adding AI-assisted caption generation as a third mode makes the builder more cohesive.

**Changes needed:**
- Add "ai" to the mode union type
- Display an "AI Assist" tab with the 🤖 icon
- When active, show the compact upload zone

### 8. `src/types/ai.ts` — MODIFY (minor)
**Why:** The `DetectedObject` interface currently has `matchedObject` which only stores the matched name. We also need to store whether the matched object is from `objects.ts` or `egoItems.ts`.

**Changes needed:**
- Add optional `matchedSource?: "objects" | "egoItems"` field to track which library the match came from
- Add optional `sceneContext?: string` field for the inferred scene

### 9. `src/utils/objectDetection.ts` — MODIFY (improvement)
**Why:** The fuzzy matching currently only searches `objects.ts`. The project also has `egoItems.ts` with a much larger list. The AI should search both.

**Changes needed:**
- Add a second matching pass against `egoItems` as a fallback
- Label matches: "from objects.ts ✓" vs "from egoItems (fallback)" 
- Increase COCO-SSD confidence threshold from 0.4 to 0.5 to reduce false positives
- Add image size validation (reject images > 10MB)

---

## Detailed Rationale Per Change

### Why create `aiCaptionIntegration.ts`?
The current architecture has two separate paths:
- **AI path**: Upload → detect → `aiCaptionGenerator.ts` → string
- **Builder path**: User fills form → `generateCaption.ts` → string

These paths don't share a data format. If a user wants to use AI detection and then tweak the result in the builder, they can't. This utility creates the bridge.

### Why create `AICaptionToolbar.tsx`?
Users shouldn't have to leave the builder to use AI. A compact toolbar inside the builder allows:
- Drag-and-drop image onto the builder page
- Instant object detection
- One-click import into the action form

This is the "AI-assisted" part of the upgrade — the AI works with the user, not separately.

### Why create `sceneAnalyzer.ts`?
The hardcoded "table" location is the weakest part of the current AI generator. COCO-SSD can detect a plate on a table, but the code ignores the "table" detection and always says "on the table" anyway. By analyzing ALL detected objects, we can determine the actual surface.

Example: If COCO-SSD detects {bottle, cup, table}, the scene should be "table" and the location phrase should match the verb:
- Pick Up: "Pick up the bottle from the table with the right hand"
- Put: (not applicable for Pick Up — would need a different verb)

### Why modify `aiCaptionGenerator.ts`?
The current code generates captions like:
```
"Pick up the black cable on the left side of the table with the right hand"
```
But the specification example is:
```
"Pick up the black cable with the left hand."
```

For "Pick Up", the source surface isn't always known or necessary. The user might not want a location. The new logic should:
- Include color when detected
- Include location only when the verb requires it AND we have a known source
- Default to clean "Verb + the + color + object + hand" format

### Why modify `BuilderWorkspace.tsx`?
Currently the builder has no AI integration at all. Adding import functionality makes the AI caption feature accessible from both the dedicated page and inline within the builder. This is the "AI-assisted" part of the "AI-assisted EGO caption generator."

---

## No Changes Needed

These files are already correct and don't need modifications:
- `src/utils/checkCaption.ts` — Already works, correctly called by AI generator
- `src/utils/ruleEngine.ts` — All EGO rules intact
- `src/utils/generateCaption.ts` — Correct format, used by AI generator
- `src/data/objects.ts` — Not replaced, only matched against (requirement #2)
- `src/data/verbs.ts` — Correct verb list
- `src/config/egoRules.ts` — Already correct
- `src/data/egoRules.ts` — Already correct
- `src/rule-library/*` — All rules preserved (requirement #4)
- `src/components/Sidebar.tsx` — Already has "AI Caption Generator" link
- `package.json` — Already has TensorFlow.js + COCO-SSD dependencies

---

## Implementation Order

| Step | File | Effort | Risk | Dependency |
|------|------|--------|------|------------|
| 1 | `src/utils/sceneAnalyzer.ts` (NEW) | Small | Low | None |
| 2 | `src/utils/aiCaptionIntegration.ts` (NEW) | Small | Low | Step 1 |
| 3 | `src/types/ai.ts` (MODIFY) | Tiny | Low | None |
| 4 | `src/utils/objectDetection.ts` (MODIFY) | Medium | Medium | Step 3 |
| 5 | `src/utils/aiCaptionGenerator.ts` (MODIFY) | Medium | Medium | Steps 1-4 |
| 6 | `src/components/builder/AICaptionToolbar.tsx` (NEW) | Medium | Low | Steps 1-5 |
| 7 | `src/components/builder/ModeSelector.tsx` (MODIFY) | Small | Low | Step 6 |
| 8 | `src/components/builder/BuilderWorkspace.tsx` (MODIFY) | Medium | Medium | Step 6 |
| 9 | `src/app/ai-caption/page.tsx` (MODIFY) | Medium | Low | Steps 1-5 |

---

## Summary

The upgrade for **PORMAN AI Caption Builder → AI-Assisted EGO Caption Generator** requires:

- **3 new files**: `sceneAnalyzer.ts`, `aiCaptionIntegration.ts`, `AICaptionToolbar.tsx`
- **5 modified files**: `ai.ts`, `objectDetection.ts`, `aiCaptionGenerator.ts`, `BuilderWorkspace.tsx`, `ModeSelector.tsx`, `ai-caption/page.tsx`
- **7 unchanged data/rule files**: All EGO rules, verb/object data, and validation logic preserved
- **Key architectural change**: Bridging the separate AI detection path with the builder workspace so AI assistance works inline

The most important fix is removing the hardcoded "on the table" location in `aiCaptionGenerator.ts` and replacing it with scene context and verb-appropriate location formatting.

This is saved as `project_info__4.md`. Please review and approve before I begin implementation.
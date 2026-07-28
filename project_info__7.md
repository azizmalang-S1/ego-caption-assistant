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

---

## What Actually Needs to Change

After careful analysis, the scope is **narrower than initially thought**. Many proposed changes from earlier plans are unnecessary or would break backward compatibility.

### Files to CREATE — **0 files**

No new files are required. The existing architecture is complete.

### Files to MODIFY — **2 files only**

### 1. `src/utils/aiCaptionGenerator.ts` — Critical fix

**Why:** The current code has three problems:

1. **Always adds "on the table"** for every position phrase, regardless of verb
2. **Hardcodes the word "table"** with no fallback
3. **Includes location for all verbs** — even "Pick Up", which doesn't need it

**Current behavior:** `"Pick up the black cable on the left side of the table with the right hand"`

**Desired behavior:** `"Pick up the black cable with the left hand"` (no location for Pick Up)

**Changes:**
- Remove unconditional location for verbs like "Pick Up", "Grab", "Remove"
- Only include location when verb requires destination (Put, Place, Pour, Insert, Stack, Hang) **AND** we have a position value
- Remove the hardcoded "table" — use the position alone when no surface is known
- Keep color inclusion (already works, ensure consistency)

**New logic flow:**
```
if (verb is "Pick Up" or "Grab" or "Remove") {
  // Don't infer source from camera position
  // Just: Verb + the + color + object + hand
  actions[0].location = ""  // empty → no location phrase
} else if (verb requires destination AND position exists) {
  // For Put, Place, Pour, Insert, Stack, Hang
  // Use position as a spatial hint
  actions[0].location = positionDescription
}
```

### 2. `src/utils/objectDetection.ts` — Minor improvement

**Why:** The fuzzy matching currently only searches `objects.ts`. The project also has `egoItems.ts` with a much larger and more relevant list.

**Changes:**
- Import `egoItems` from `@/data/egoItems`
- After searching `objects.ts` with no match, search `egoItems.ts` as a fallback
- **No confidence threshold change** — keep at 0.4
- **No image size validation** — browser memory handles this
- **No new types added** — backward compatibility preserved

---

## Edge Cases & Validation Examples

### Test 1: Wristwatch detected as "phone"
- COCO-SSD returns `{ class: "cell phone", score: 0.96 }`
- `matchObject("cell phone")` → exact match not found → contains match: "phone" from `objects.ts`
- **Result:** caption = "Pick up the phone with the right hand"
- **EGO validation:** Passes (100%) — "phone" is a valid EGO object
- **UI shows:** Raw label "cell phone" visible, matched to "phone" from library
- **Limitation:** COCO-SSD can't distinguish watch from phone without custom training — documented as known limitation

### Test 2: Bottle detection
- COCO-SSD returns `{ class: "bottle", score: 0.92 }`
- Exact match → `matchedObject = "bottle"`
- **Result:** "Pick up the bottle with the right hand" (or "Pick up the blue bottle..." if color detected)
- **EGO validation:** Passes (100%)

### Test 3: Remote detection
- COCO-SSD returns `{ class: "remote", score: 0.88 }`
- Exact match → `matchedObject = "remote"` (exists in `objects.ts`)
- **Result:** "Pick up the black remote with the right hand"
- **EGO validation:** Passes (100%)

### Test 4: Unknown object (giraffe)
- COCO-SSD returns `{ class: "giraffe", score: 0.95 }`
- Not in `objects.ts` or `egoItems.ts` → `matchedObject = null`
- **Caption:** "Pick up the giraffe with the right hand" (uses raw label as fallback)
- **EGO validation:** Passes with 100% — "giraffe" is not in the generic objects list
- **UI shows:** "(not in library)" yellow warning label
- **Pre-existing gap:** The `ruleEngine.ts` doesn't validate against the object library — this is not part of this upgrade

---

## Files NOT Modified

| File | Reason |
|------|--------|
| `src/types/ai.ts` | `DetectedObject` interface is already correct — adding fields would break backward compatibility |
| `src/components/builder/AIImageUploader.tsx` | Already works correctly |
| `src/app/ai-caption/page.tsx` | Already works — "Import to Builder" is nice-to-have, not priority |
| `src/components/builder/BuilderWorkspace.tsx` | No changes needed for core upgrade |
| `src/components/builder/ModeSelector.tsx` | No changes needed |
| `src/utils/generateCaption.ts` | Already correct — preposition logic properly implemented |
| `src/utils/checkCaption.ts` | Already correct — integration exists |
| `src/utils/ruleEngine.ts` | Already correct — all EGO rules preserved |
| `src/data/objects.ts` | Not replaced, only matched against (requirement #2) |
| `src/data/verbs.ts` | Already correct |
| `src/data/egoItems.ts` | Used as secondary match source (imported by `objectDetection.ts`) |
| `src/rule-library/*` | All rules preserved (requirement #4) |
| `package.json` | Dependencies already installed |

---

## Implementation Order

1. **`src/utils/aiCaptionGenerator.ts`** — Fix the location logic (core fix)
2. **`src/utils/objectDetection.ts`** — Add `egoItems` secondary matching

## After Implementation

- Run `npm run build` and confirm success
- Test all 4 validation scenarios
- Verify backward compatibility:
  - `/ai-caption` page still works
  - `/caption-builder` page still works
  - Caption checker validation still works
  - `DetectedObject` interface unchanged

---

**This plan is saved as `project_info__6.md`.** 

To implement this upgrade, switch to **Act Mode** using the mode selector at the bottom of the chat. I've done the analysis work — two files to modify, zero new files, zero UI changes.
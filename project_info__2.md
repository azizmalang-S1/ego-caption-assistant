# PORMAN AI Data Lab — EGO Caption Assistant

## Summary

This is a **Next.js 15** (App Router) web application called **EGO Caption Assistant**, built by **PORMAN AI Data Lab**. It helps creators generate and validate captions for video clips using a structured system of rules based on **EGO theory** — a framework that defines how verbs and objects should be combined to describe observable actions. The app provides a **Caption Builder** for constructing captions step-by-step, a **Caption Checker** for validating existing captions against EGO rules, and supporting tools like an Instruction Analyzer, Clip Export form, and quality control dashboard. It stores data entirely in the browser using `localStorage` (no backend).

## Architecture

The application follows a **Feature-Folder + Modular Utility** architecture on top of Next.js App Router:

- **Pages (Routes)**: Each main tool lives under `src/app/<feature>/page.tsx`. The homepage (`src/app/page.tsx`) is a dashboard with navigation cards.
- **Components**: Reusable UI components live in `src/components/`; the `builder/` subfolder houses all Caption Builder-specific components.
- **Data Layer**: Static configuration and data (EGO rules, verbs, objects, scoring) live in `src/data/` and `src/config/`. These are plain TypeScript objects — no database.
- **Rule Library**: The validation logic is split into modular rule files under `src/rule-library/`, each responsible for a specific validation category (structure, destination, observable objects, repeated captions, etc.). They are assembled in `src/rule-library/index.ts`.
- **Utilities**: Pure functions for caption checking, generation, auto-fix, scoring, object extraction, pronoun checking, etc. live in `src/utils/`.
- **Types**: Shared TypeScript interfaces are stored in `src/types/`.
- **Storage**: `src/utils/storage.ts` and `src/utils/projectStorage.ts` wrap `localStorage` for persisting favorites, history, projects, and settings.

### Technology Stack

- **Framework**: Next.js 15.2.4 (App Router, React 19)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4 (PostCSS)
- **Linting**: ESLint (flat config, `eslint.config.mjs`)
- **No Backend**: All logic runs client-side; data stored in `localStorage`.

### How Execution Starts

1. `src/app/layout.tsx` is the root layout — imports global CSS (`globals.css`), sets metadata, wraps children with `<html>`/`<body>`.
2. `src/app/page.tsx` is the homepage — renders the `Dashboard` component (`src/app/dashboard/Dashboard.tsx`), which shows a grid of tool cards linking to each feature.
3. The `Sidebar` component (`src/components/Sidebar.tsx`) appears in the layout and provides persistent navigation.

## Directory Structure

```
ego-caption-checker/
├── public/                    — Static assets (logos, icons)
├── src/
│   ├── app/
│   │   ├── layout.tsx         — Root layout (HTML, body, sidebar)
│   │   ├── page.tsx           — Homepage (dashboard)
│   │   ├── globals.css        — Tailwind imports + custom styles
│   │   ├── caption-builder/   — Caption Builder page
│   │   ├── caption-checker/   — Caption Checker page
│   │   ├── clip-export/       — Clip Export form
│   │   ├── dashboard/         — Dashboard container & component
│   │   ├── favorites/         — Saved favorites page
│   │   ├── instruction-analyzer/ — Instruction analysis tool
│   │   ├── projects/          — Project list & detail pages
│   │   ├── quality-control/   — Quality control panel
│   │   ├── rules/             — Documentation of EGO rules
│   │   ├── settings/          — User preferences
│   │   └── favicon.ico
│   ├── components/
│   │   ├── ActionBuilder.tsx/ — ActionBuilder component (capture step)
│   │   ├── BackgroundEffects.tsx — Animated background
│   │   ├── ComingSoonPanel.tsx — Placeholder for future features
│   │   ├── Header.tsx         — Top header bar
│   │   ├── IssueCard.tsx      — Displays a single validation issue
│   │   ├── ResultPanel.tsx    — Shows validation results
│   │   ├── ScoreCard.tsx      — Shows a score with breakdown
│   │   ├── Sidebar.tsx        — Persistent navigation sidebar
│   │   └── builder/           — Caption Builder sub-components
│   │       ├── ActionCard.tsx
│   │       ├── BuilderWorkspace.tsx
│   │       ├── CaptionHistory.tsx
│   │       ├── FavoriteCaptions.tsx
│   │       ├── ModeSelector.tsx
│   │       ├── RuleLibrary.tsx
│   │       └── SmartAssistant.tsx
│   ├── config/
│   │   └── egoRules.ts        — Configuration (themes, labels)
│   ├── data/
│   │   ├── captionData.ts     — Sample captions for testing
│   │   ├── egoItems.ts        — Observable objects data
│   │   ├── egoRules.ts        — EGO rule definitions (for UI display)
│   │   ├── egoVerbs.ts        — Observable verbs with types
│   │   ├── objects.ts         — All object library entries
│   │   ├── rules.ts           — Validation rules (deprecated? kept for compatibility)
│   │   └── verbs.ts           — All verb library entries
│   ├── rule-library/
│   │   ├── index.ts           — Central aggregation of all rules
│   │   ├── autoFixRules.ts    — Rules for automatically fixing captions
│   │   ├── captionStructureRules.ts — Rules about caption structure/format
│   │   ├── clipExportRules.ts — Rules for clip export validation
│   │   ├── destinationRules.ts — Rules for destination compliance
│   │   ├── forbiddenWords.ts  — List of forbidden words/phrases
│   │   ├── genericObjectRules.ts — Rules for generic objects
│   │   ├── handRules.ts       — Rules about hand-related actions
│   │   ├── issueMessages.ts   — Human-readable messages for each issue type
│   │   ├── observableObjectRules.ts — Rules for observable object usage
│   │   ├── observableVerbs.ts — Observable verbs list
│   │   ├── parserRules.ts     — Rules for parsing caption text
│   │   ├── repeatedCaptionRules.ts — Rules for detecting repeated captions
│   │   ├── scoreRules.ts      — Scoring/weight rules for issues
│   │   └── subgoalRules.ts    — Rules for subgoal extraction
│   ├── types/
│   │   ├── annotation.ts      — Annotation types (e.g., for instruction analysis)
│   │   ├── location.ts        — Location types (building, landmark, etc.)
│   │   ├── project.ts         — Project data model
│   │   └── rule.ts            — Core rule/issue types (Rule, ValidationIssue, CaptionResult, etc.)
│   ├── utils/
│   │   ├── analyzeInstructions.ts — Instruction analysis logic
│   │   ├── autoFixCaption.ts  — Auto-fixing algorithm
│   │   ├── calculateScore.ts  — Score calculation from validation issues
│   │   ├── checkCaption.ts    — Main caption checking orchestrator
│   │   ├── checkDestination.ts — Destination compliance check
│   │   ├── checkForbiddenWords.ts — Forbidden word detection
│   │   ├── checkObservableVerb.ts — Observable verb validation
│   │   ├── checkPeriod.ts     — Check for proper punctuation
│   │   ├── checkPronoun.ts    — Pronoun checking
│   │   ├── extractObject.ts   — Extract object from caption text
│   │   ├── generateCaption.ts — Caption generation from actions
│   │   ├── needsLocation.ts   — Determine if location is needed
│   │   ├── projectStorage.ts  — localStorage wrappers for projects
│   │   ├── ruleEngine.ts      — Rule execution engine
│   │   ├── smartAssistant.ts  — Smart assistant suggestions
│   │   ├── storage.ts         — Generic localStorage utility (favorites, history)
│   │   └── validateActions.ts — Action validation
│   └── ...
├── next.config.ts
├── package.json
├── tsconfig.json
├── postcss.config.mjs
├── eslint.config.mjs
└── README.md
```

## Key Abstractions

### `CaptionResult` (type)
- **File**: `src/types/rule.ts`
- **Responsibility**: The result object returned by `checkCaption()`. Contains overall `status` (pass/fail), `score`, `issues` array, and `details` (broken down by category).
- **Key properties**: `status`, `score`, `issues: ValidationIssue[]`, `details: { structure, destination, observableVerb, ... }`

### `ValidationIssue`
- **File**: `src/types/rule.ts`
- **Responsibility**: Represents a single problem found in a caption. Includes `type` (severity: error/warning/info), `field` (which rule category), `message`, `ruleId`, `fix?` (optional auto-fix suggestion).
- **Used by**: Every checker utility creates these; `IssueCard` renders them.

### `Rule`
- **File**: `src/types/rule.ts`
- **Responsibility**: Base rule definition with `id`, `category`, `description`, `severity`, `condition`, and optional `action`/`fix`.
- **Used by**: `ruleEngine.ts` and `rule-library/index.ts`.

### `checkCaption()`
- **File**: `src/utils/checkCaption.ts`
- **Responsibility**: Central caption validation orchestrator. Takes a `caption: string` (or `{ verb, object, destination, ... }` structured input) and runs it through multiple checkers:
  1. Structure check (period, length)
  2. Destination compliance
  3. Observable verb validation
  4. Forbidden words
  5. Pronoun validation
  6. Observable object rules
  7. Generic object rules
  8. Repeated caption rules
  9. Caption structure rules (from rule-library)
  Returns a `CaptionResult` with aggregated score and issues.

### `ruleEngine.ts`
- **File**: `src/utils/ruleEngine.ts`
- **Responsibility**: A generic rule execution engine. Loads rules from the rule-library, evaluates each rule's `condition` against the caption/state, and collects matching issues. Used by `checkCaption()` for rule-library-based checks.

### `BuilderWorkspace.tsx`
- **File**: `src/components/builder/BuilderWorkspace.tsx`
- **Responsibility**: Main UI component for the Caption Builder. Coordinates the step-by-step caption construction: selecting verb → selecting object → adding destination → previewing → validating. Manages state (selected verb, object, captions list) and communicates with `ActionCard`, `SmartAssistant`, etc.

### `AutoFixRules`
- **File**: `src/rule-library/autoFixRules.ts`
- **Responsibility**: Contains auto-fix suggestions for common issues, used by `autoFixCaption.ts`. Each rule maps an issue pattern to a corrective action.

### `SRules` / `ScoreRules`
- **File**: `src/rule-library/scoreRules.ts`
- **Responsibility**: Defines scoring weights and thresholds for each issue type. Used by `calculateScore.ts` to produce a 0–100 score and determine pass/fail.

### `SmartAssistant` (component)
- **File**: `src/components/builder/SmartAssistant.tsx`
- **Responsibility**: Provides real-time suggestions to the user as they build captions. Recommends verbs based on object, objects for verbs, flags potential issues proactively.

### `ModeSelector`
- **File**: `src/components/builder/ModeSelector.tsx`
- **Responsibility**: Toggle between Check mode (validate existing caption) and Build mode (construct caption stepwise).

## Data Flow

### Caption Checking Flow
1. User types/selects a caption in the Caption Checker or Builder → calls `checkCaption(text, structuredData?)` from `src/utils/checkCaption.ts`
2. `checkCaption` internally:
   - Calls `checkPeriod()` → checks for proper period at end
   - Calls `checkDestination()` (from `src/utils/checkDestination.ts`) → validates destination compliance
   - Calls `checkObservableVerb()` → verb must be from observable verb list
   - Calls `checkForbiddenWords()` → scans against `forbiddenWords.ts` list
   - Calls `checkPronoun()` → validates pronoun usage
   - Runs `ruleEngine` on all rules from `rule-library/index.ts` → produces `ValidationIssue[]`
3. Issues are aggregated into `CaptionResult` which is passed to `ResultPanel` → `ScoreCard` and `IssueCard` components render the results.

### Caption Building Flow
1. User enters Builder mode → `BuilderWorkspace` presents verb selection from `verbs.ts`
2. User picks verb → `generatorCaption.ts` and `SmartAssistant` suggest compatible objects from `objects.ts`
3. User selects object → optionally adds destination (location) → `generateCaption.ts` (in `src/utils/generateCaption.ts`) assembles the caption string in EGO format: `[Verb] [Object] [at Location]`
4. The generated caption is validated in real-time (or on "Check") using the same `checkCaption` pipeline.
5. Caption can be saved to favorites (`storage.ts`) or added to project history.

### Data Persistence
- **Favorites**: Stored in `localStorage` key `'favoriteCaptions'` using `src/utils/storage.ts`.
- **History**: Stored in `localStorage` key `'captionHistory'` using the same utility.
- **Projects**: Stored in `localStorage` key `'projects'` via `src/utils/projectStorage.ts`.
- **Settings**: Unknown exact key prefix, but likely `'settings'` via `storage.ts`.

## Non-Obvious Behaviors & Design Decisions

### Hidden Invariants
- **Every caption must end with a period.** The `checkPeriod()` utility enforces this strictly. Period missing → error-level issue.
- **Destination must be present if the verb is a movement verb** (e.g., "walks to", "runs to"). `checkDestination()` enforces this. If verb implies movement but no destination is given, it’s an error.
- **Verb must be from the observable verb list** (`observableVerbs.ts`) for the caption to be valid. Non-observable verbs trigger an error.
- **Objects must be from the object library** (`objects.ts`). Unknown objects generate warnings.
- **Pronoun usage**: First-person pronouns (I, we) are forbidden; second-person (you) is allowed only in specific contexts; third-person singular must match gender of character.
- **Repeated captions in the same project/session are flagged** as warnings (not errors) to avoid duplication.
- **The caption score is calculated from the sum of weighted issues** — each issue type (structure, destination, observable verb, etc.) has a weight defined in `scoreRules.ts`. The maximum score is 100; each issue deducts points based on severity.

### Why Things Are the Way They Are
- **No backend**: The entire app runs client-side to simplify deployment and data privacy. All validation logic is pure functions — no API calls needed. This means no user account system, no real-time collaboration. The trade-off is data is lost if user clears browser storage.
- **Verb/Object libraries are static TypeScript arrays**: This was done for simplicity and fast iteration. In production, these could be loaded from a CMS or JSON endpoint. Currently, they are hard-coded in `src/data/verbs.ts` and `src/data/objects.ts`.
- **Rule library split into many files**: Each rule category (structure, destination, etc.) has its own file to keep concerns separated and testable. The `index.ts` just re-exports them all in one array. This makes it easy to add new rule modules without touching the existing ones.
- **`checkCaption.ts` calls both direct utilities AND the `ruleEngine`**: This is because some checks are simple enough to be standalone functions (period, forbidden words) while others are encoded as rule objects with conditions and fixes. There is some duplication risk — the rule engine could theoretically handle all checks, but the current design is a hybrid for migration convenience.

### State Management
- **Builder state**: `BuilderWorkspace` uses React `useState` for selected verb, object, destination, current captions list. No global state management (no Redux/Zustand) — props drilled down to children.
- **Storage**: `localStorage` is accessed only through the `storage.ts` and `projectStorage.ts` utilities, which provide typed get/set/remove functions.
- **Settings**: Unclear persistence model, but likely also `localStorage` via `storage.ts`.

### Error Propagation
- All checker functions return arrays of `ValidationIssue` objects. No exceptions are thrown for validation failures — the caller (usually `checkCaption`) aggregates them and returns a `CaptionResult` with `status: 'fail'` if any error-level issue exists.
- The `autoFixCaption.ts` utility attempts to fix the caption by applying suggestions from `autoFixRules.ts`. If no fix applies, it returns the original caption unchanged.

### Performance-Sensitive Paths
- The rule engine (`ruleEngine.ts`) iterates over all rules (currently ~20-30) for each caption check. This is acceptable for client-side use, but if rule count grows, could be optimized by indexing rules by category.
- The `smartAssistant.ts` utility recomputes suggestions on every state change in the Builder. Currently this is fine, but if verb/object libraries grow large, memoization would be needed.

### External Dependencies and Their Quirks
- **Next.js 15 App Router**: The full `use client` directive is used in all pages (they are client components because they use browser APIs like `localStorage` and React hooks). No Server Components are used.
- **Tailwind CSS 4**: The `globals.css` file imports `tailwind` via `@import "tailwindcss"`. The config is implicit in `postcss.config.mjs`.

### What the Code Doesn't Explain About Itself
- **How the verb–object compatibility works**: `objects.ts` does not explicitly link verbs to objects. The `SmartAssistant` suggests objects based on a simple substring match (`verb.token[0]` maybe) or by checking object categories. The `generateCaption.ts` doesn't validate compatibility — it just concatenates verb + object + destination.
- **The difference between `data/` and `rule-library/`**: `src/data/` contains static datasets (verbs, objects, sample captions, EGO rules for display). `src/rule-library/` contains validation rules executable by the rule engine. Both are plain TS, but the `rule-library/` files export arrays of `Rule` objects.
- **The `egoRules.ts` in `src/data/` vs `src/config/`**: The `data/` version seems to be the "big" EGO rule definitions (for display in the Rules page), while the `config/` version is a smaller subset of configuration (theme labels, etc.). This naming is confusing.

## Module Reference

| File | Purpose |
|------|---------|
| `src/app/caption-checker/page.tsx` | Caption Checker page — input + validation trigger |
| `src/app/caption-builder/page.tsx` | Caption Builder page — step-by-step caption construction |
| `src/app/page.tsx` | Homepage dashboard |
| `src/app/layout.tsx` | Root layout with Sidebar + Header |
| `src/components/Sidebar.tsx` | Persistent navigation sidebar |
| `src/components/Header.tsx` | Top header bar with app name |
| `src/components/ResultPanel.tsx` | Displays validation results (score + issues) |
| `src/components/ScoreCard.tsx` | Score visualization (circular progress) |
| `src/components/IssueCard.tsx` | Single issue display (icon, message, fix suggestion) |
| `src/components/builder/BuilderWorkspace.tsx` | Main builder orchestrator |
| `src/components/builder/ActionCard.tsx` | Displays a single action (verb+object) in builder |
| `src/components/builder/ModeSelector.tsx` | Toggle build vs check mode |
| `src/components/builder/SmartAssistant.tsx` | Real-time suggestions |
| `src/components/builder/RuleLibrary.tsx` | Reference to EGO rules within builder |
| `src/components/builder/CaptionHistory.tsx` | Shows past built captions |
| `src/components/builder/FavoriteCaptions.tsx` | Shows saved favorites |
| `src/components/ActionBuilder.tsx/ActionBuilder.tsx` | Another builder component (possibly legacy/deprecated) |
| `src/types/rule.ts` | Core types: Rule, ValidationIssue, CaptionResult, etc. |
| `src/types/location.ts` | Location types for destinations |
| `src/types/project.ts` | Project data model |
| `src/types/annotation.ts` | Annotation types for instruction analysis |
| `src/utils/checkCaption.ts` | Central validation orchestrator |
| `src/utils/ruleEngine.ts` | Generic rule evaluation engine |
| `src/utils/autoFixCaption.ts` | Automatic caption fixing |
| `src/utils/calculateScore.ts` | Score computation from issues |
| `src/utils/checkForbiddenWords.ts` | Forbidden word detection |
| `src/utils/checkObservableVerb.ts` | Verb observability check |
| `src/utils/checkPeriod.ts` | Period punctuation check |
| `src/utils/checkPronoun.ts` | Pronoun validation |
| `src/utils/checkDestination.ts` | Destination compliance check |
| `src/utils/extractObject.ts` | Object extraction from caption text |
| `src/utils/generateCaption.ts` | Caption string generation from components |
| `src/utils/needsLocation.ts` | Determines if location is required for verb |
| `src/utils/validateActions.ts` | Validates action structure |
| `src/utils/analyzeInstructions.ts` | Instruction analysis logic |
| `src/utils/smartAssistant.ts` | Suggestion logic for SmartAssistant component |
| `src/utils/storage.ts` | Generic localStorage utility |
| `src/utils/projectStorage.ts` | Project-specific localStorage wrapper |
| `src/data/verbs.ts` | All known verbs with metadata |
| `src/data/objects.ts` | All known objects with categories |
| `src/data/egoVerbs.ts` | Observable verbs subset (EGO-specific) |
| `src/data/egoItems.ts` | Observable objects subset |
| `src/data/egoRules.ts` | EGO rules for display/dashboard |
| `src/data/rules.ts` | Deprecated/legacy rules |
| `src/data/captionData.ts` | Sample captions |
| `src/rule-library/index.ts` | Aggregated rule array exporter |
| `src/rule-library/parserRules.ts` | Parsing rules |
| `src/rule-library/scoreRules.ts` | Scoring weights and thresholds |
| `src/rule-library/captionStructureRules.ts` | Structural integrity rules |
| `src/rule-library/destinationRules.ts` | Destination validation rules |
| `src/rule-library/handRules.ts` | Hand action rules |
| `src/rule-library/observableObjectRules.ts` | Observable object usage rules |
| `src/rule-library/genericObjectRules.ts` | Generic object detection rules |
| `src/rule-library/repeatedCaptionRules.ts` | Duplicate detection rules |
| `src/rule-library/clipExportRules.ts` | Clip export validation rules |
| `src/rule-library/subgoalRules.ts` | Subgoal extraction rules |
| `src/rule-library/forbiddenWords.ts` | Forbidden word list |
| `src/rule-library/observableVerbs.ts` | Observable verb list used by rules |
| `src/rule-library/autoFixRules.ts` | Auto-fix suggestion mapping |
| `src/rule-library/issueMessages.ts` | Human-readable issue messages |
| `src/config/egoRules.ts` | Configuration constants (theme, labels) |
| `src/components/BackgroundEffects.tsx` | Visual background animation |

## Suggested Reading Order

1. **`src/types/rule.ts`** — Start here to understand the core data types (`Rule`, `ValidationIssue`, `CaptionResult`) that everything else uses.
2. **`src/utils/checkCaption.ts`** — This is the central orchestrator. Read it to see how all checks are combined and what the flow is.
3. **`src/rule-library/index.ts`** — See how rules from all modules are aggregated into one array, giving you a catalogue of all rule categories.
4. **`src/data/verbs.ts`** and **`src/data/objects.ts`** — Understand the verb and object libraries that power the builder and validator.
5. **`src/components/builder/BuilderWorkspace.tsx`** — Read the main builder component to see how the UI interacts with the data and utils.
6. **`src/utils/ruleEngine.ts`** — Understand how the rule engine evaluates conditions and generates issues. This is the core of the extensible validation system.

---

*Generated by Sixth Explore — codebase analysis for PORMAN AI Data Lab / EGO Caption Assistant*

The report has been saved to `project_info__1.md` in the project root. If you'd like me to dive deeper into any specific area (e.g., the exact verb-object matching logic, the scoring algorithm details, the auto-fix pipeline, or the rule engine implementation), just ask and I'll investigate further.
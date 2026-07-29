/**
 * Rule-library public API.
 * Phase 1: egoCanon is the structured source; thin modules re-export for paths.
 */

export * from "./autoFixRules";
export * from "./clipExportRules";
export * from "./issueMessages";
export * from "./parserRules";
export * from "./repeatedCaptionRules";
export * from "./scoreRules";

// Canonical EGO exports (Master + Action Library structured form)
export * from "./egoCanon";

// Thin compatibility modules still exist for direct `@/rule-library/<name>` imports.
// They re-export from egoCanon — do not also `export *` them here to avoid duplicates.

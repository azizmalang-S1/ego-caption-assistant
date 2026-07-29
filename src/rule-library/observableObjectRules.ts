/**
 * Official EGO Observable Object Rules
 * Canonical source: egoCanon.ts
 *
 * CONFLICT (documented in egoCanon): Master allows same-object "it";
 * this legacy shape still has allowPronouns: false. Prefer pronounRules.
 */

export { observableObjectRules, pronounRules } from "./egoCanon";

/**
 * EGO Golden Tests (Phase 5A)
 *
 * Exercises egoCanon-powered production APIs only.
 * Does not redefine EGO rules — imports them from egoCanon / utils.
 *
 * Run: npm test
 */

import assert from "node:assert/strict";
import {
  allowedVerbs,
  forbiddenVerbs,
  maxActions,
  connectors,
  handPhrases,
  actionTemplates,
} from "../src/rule-library/egoCanon";
import { generateCaption } from "../src/utils/generateCaption";
import { formatCaption } from "../src/utils/formatCaption";
import { checkCaption } from "../src/utils/checkCaption";
import { checkForbiddenWords } from "../src/utils/checkForbiddenWords";
import { checkObservableVerb } from "../src/utils/checkObservableVerb";
import { checkPronoun } from "../src/utils/checkPronoun";
import { validateActions } from "../src/utils/validateActions";
import {
  validateGeneratedCaption,
  PHASE3B_SEQUENCE_TEMPLATES,
} from "../src/utils/builderCaptionHelpers";

// ---------------------------------------------------------------------------
// Minimal runner
// ---------------------------------------------------------------------------

type TestFn = () => void;

const suites: { name: string; fn: TestFn }[] = [];
let passed = 0;
let failed = 0;
const failures: string[] = [];

function test(name: string, fn: TestFn): void {
  suites.push({ name, fn });
}

function action(
  partial: Partial<{
    id: number;
    verb: string;
    object: string;
    color: string;
    hand: string;
    reference: string;
    location: string;
  }> & { verb: string }
) {
  return {
    id: partial.id ?? 1,
    verb: partial.verb,
    object: partial.object ?? "",
    color: partial.color ?? "",
    hand: partial.hand ?? "",
    reference: partial.reference ?? "",
    location: partial.location ?? "",
  };
}

function captionOf(
  ...actions: ReturnType<typeof action>[]
): string {
  return formatCaption(generateCaption(actions));
}

function hasIssueMatching(
  issues: { title?: string; message?: string; problem?: string; reason?: string }[],
  pattern: RegExp
): boolean {
  return issues.some((i) => {
    const blob = `${i.title ?? ""} ${i.message ?? ""} ${i.problem ?? ""} ${i.reason ?? ""}`;
    return pattern.test(blob);
  });
}

// ---------------------------------------------------------------------------
// 1. Forbidden verbs (must be flagged by egoCanon-backed checkers)
// ---------------------------------------------------------------------------

const FORBIDDEN_SAMPLES = [
  "Prepare",
  "Organize",
  "Adjust",
  "Handle",
  "Reach for",
  "Measure",
] as const;

test("forbidden verbs are listed in egoCanon.forbiddenVerbs", () => {
  for (const verb of FORBIDDEN_SAMPLES) {
    const hit = forbiddenVerbs.some(
      (f) => f.toLowerCase() === verb.toLowerCase()
    );
    assert.equal(
      hit,
      true,
      `"${verb}" missing from egoCanon.forbiddenVerbs`
    );
  }
});

test("forbidden verbs rejected by checkForbiddenWords", () => {
  for (const verb of FORBIDDEN_SAMPLES) {
    const caption = `${verb} the bottle with the right hand`;
    const issues = checkForbiddenWords(caption);
    assert.ok(
      issues.length > 0,
      `expected forbidden hit for "${verb}"`
    );
  }
});

test("forbidden verbs rejected by checkObservableVerb / checkCaption", () => {
  for (const verb of FORBIDDEN_SAMPLES) {
    const caption = `${verb} the bottle with the right hand`;
    const verbIssues = checkObservableVerb(caption);
    const full = checkCaption(caption);
    assert.ok(
      verbIssues.length > 0 || full.issues.length > 0,
      `expected validation failure for "${verb}"`
    );
  }
});

// ---------------------------------------------------------------------------
// 2. Valid Action Library sequences
// ---------------------------------------------------------------------------

test("Pick up + Put generates valid caption", () => {
  const caption = captionOf(
    action({ id: 1, verb: "Pick Up", object: "towel", hand: "right" }),
    action({
      id: 2,
      verb: "Put",
      object: "towel",
      hand: "right",
      location: "basket",
    })
  );
  assert.match(caption, /^Pick up the towel/i);
  assert.match(caption, /\band\b/i);
  assert.match(caption, /\bput the towel\b/i);
  assert.match(caption, /\bbasket\b/i);
  assert.equal(/\bthen\b/i.test(caption), false);
  assert.equal(caption.endsWith("."), false);
});

test("Pick up + Fold generates valid caption", () => {
  const caption = captionOf(
    action({ id: 1, verb: "Pick Up", object: "towel", hand: "left" }),
    action({ id: 2, verb: "Fold", object: "towel", hand: "both" })
  );
  assert.match(caption, /^Pick up the towel/i);
  assert.match(caption, /\bfold the towel\b/i);
  assert.match(caption, /\bboth hands\b/i);
  assert.equal(/\bthen\b/i.test(caption), false);
});

test("Pick up + Fold + Put generates valid 3-action caption", () => {
  const caption = captionOf(
    action({ id: 1, verb: "Pick Up", object: "towel", hand: "left" }),
    action({ id: 2, verb: "Fold", object: "towel", hand: "both" }),
    action({
      id: 3,
      verb: "Put",
      object: "towel",
      hand: "right",
      location: "drawer",
    })
  );
  assert.match(caption, /^Pick up the towel/i);
  assert.match(caption, /,/);
  assert.match(caption, /\band\b/i);
  assert.match(caption, /\bfold the towel\b/i);
  assert.match(caption, /\bput the towel\b/i);
  assert.match(caption, /\bdrawer\b/i);
  if (connectors.threeActions === "comma-and") {
    assert.match(caption, /,.+\band\b/i);
  }
});

test("Open + Pick up + Close generates valid caption", () => {
  const caption = captionOf(
    action({ id: 1, verb: "Open", object: "drawer", hand: "right" }),
    action({ id: 2, verb: "Pick Up", object: "spoon", hand: "right" }),
    action({ id: 3, verb: "Close", object: "drawer", hand: "left" })
  );
  assert.match(caption, /^Open the drawer/i);
  assert.match(caption, /\bpick up the spoon\b/i);
  assert.match(caption, /\bclose the drawer\b/i);
  assert.equal(/\bthen\b/i.test(caption), false);
});

test("Pass + Insert generates valid caption", () => {
  const caption = captionOf(
    action({
      id: 1,
      verb: "Pass",
      object: "key",
      hand: "right",
      location: "left hand",
    }),
    action({
      id: 2,
      verb: "Insert",
      object: "key",
      hand: "left",
      location: "lock",
    })
  );
  assert.match(caption, /^Pass the key/i);
  assert.match(caption, /\band\b/i);
  assert.match(caption, /\binsert the key\b/i);
  assert.match(caption, /\block\b/i);
});

test("Action Library sequence templates live in egoCanon", () => {
  // Sequences are sourced from egoCanon (re-exported as PHASE3B_SEQUENCE_TEMPLATES)
  assert.ok(actionTemplates.sequences.length >= 1);
  assert.equal(
    PHASE3B_SEQUENCE_TEMPLATES.length,
    actionTemplates.sequences.length
  );
  const pickPut = actionTemplates.sequences.find(
    (s) =>
      s.verbs.length === 2 &&
      s.verbs[0] === "pick up" &&
      s.verbs[1] === "put"
  );
  assert.ok(pickPut, "Pick up + Put sequence missing from egoCanon");
});

// ---------------------------------------------------------------------------
// 3. Validation cases
// ---------------------------------------------------------------------------

test("missing destination for Put is flagged", () => {
  const actions = [
    action({ id: 1, verb: "Put", object: "bottle", hand: "right" }),
  ];
  const generated = generateCaption(actions);
  const validation = validateGeneratedCaption(
    generated,
    actions,
    ["put"]
  );
  const actionIssues = validateActions(actions);
  const captionIssues = checkCaption(
    "Put the bottle with the right hand"
  );
  assert.ok(
    !validation.ok ||
      actionIssues.length > 0 ||
      captionIssues.issues.length > 0,
    "expected missing-destination signal"
  );
  assert.ok(
    validation.issues.some((i) => /destination/i.test(i)) ||
      actionIssues.some((i) => /destination/i.test(i.message)) ||
      hasIssueMatching(captionIssues.issues, /destination/i),
    "expected a destination-related issue"
  );
});

test("wrong / invented hand is not emitted", () => {
  const caption = captionOf(
    action({
      id: 1,
      verb: "Pick Up",
      object: "cup",
      hand: "middle", // invalid token — must not invent a hand phrase
    })
  );
  for (const phrase of handPhrases) {
    assert.equal(
      caption.toLowerCase().includes(phrase.toLowerCase()),
      false,
      `must not invent hand phrase "${phrase}" for invalid hand token`
    );
  }
  assert.match(caption, /^Pick up the cup$/i);
});

test("max 3 actions enforced via egoCanon.maxActions", () => {
  assert.equal(maxActions, 3);
  const actions = [
    action({ id: 1, verb: "Pick Up", object: "a", hand: "right" }),
    action({ id: 2, verb: "Fold", object: "a", hand: "both" }),
    action({
      id: 3,
      verb: "Put",
      object: "a",
      hand: "right",
      location: "table",
    }),
    action({ id: 4, verb: "Wipe", object: "a", hand: "left" }),
  ];
  const caption = formatCaption(generateCaption(actions));
  // Fourth verb must not appear
  assert.equal(/\bwipe\b/i.test(caption), false);
  // At most 3 action clauses (comma-and join)
  const andParts = caption.split(/\s+and\s+/i);
  assert.ok(andParts.length <= maxActions);
});

test("object change requires split — pronoun across different objects invalid", () => {
  const issues = checkPronoun([
    action({
      id: 1,
      verb: "Pick Up",
      object: "bottle",
      hand: "right",
    }),
    action({
      id: 2,
      verb: "Put",
      object: "cup",
      hand: "right",
      reference: "it",
      location: "table",
    }),
  ]);
  assert.ok(
    issues.some((i) => i.type === "error"),
    "expected error when 'it' refers across different objects"
  );
});

test("pronoun same-object continuation is valid", () => {
  const issues = checkPronoun([
    action({
      id: 1,
      verb: "Pick Up",
      object: "bottle",
      hand: "right",
    }),
    action({
      id: 2,
      verb: "Put",
      object: "bottle",
      hand: "right",
      reference: "it",
      location: "table",
    }),
  ]);
  assert.equal(
    issues.filter((i) => i.type === "error").length,
    0,
    `unexpected pronoun errors: ${issues.map((i) => i.message).join("; ")}`
  );
});

test("ambiguous pronoun is invalid", () => {
  const themIssues = checkPronoun([
    action({
      id: 1,
      verb: "Pick Up",
      object: "bottle",
      hand: "right",
    }),
    action({
      id: 2,
      verb: "Put",
      object: "",
      hand: "right",
      reference: "them",
      location: "table",
    }),
  ]);
  assert.ok(
    themIssues.some((i) => i.type === "error"),
    "expected error for pronoun 'them'"
  );

  const multiObjectIt = checkPronoun([
    action({ id: 1, verb: "Pick Up", object: "bottle", hand: "right" }),
    action({ id: 2, verb: "Hold", object: "cup", hand: "left" }),
    action({
      id: 3,
      verb: "Put",
      object: "",
      hand: "right",
      reference: "it",
      location: "table",
    }),
  ]);
  assert.ok(
    multiObjectIt.some((i) => i.type === "error"),
    "expected ambiguous 'it' with multiple active objects"
  );

  const captionIssues = checkCaption(
    "Pick up the bottle and put it beside it on the table with the right hand"
  );
  assert.ok(
    captionIssues.issues.length > 0 ||
      hasIssueMatching(captionIssues.issues, /pronoun|ambiguous/i),
    "expected caption-level pronoun/ambiguity signal for nested 'it'"
  );
});

test("unknown input is rejected", () => {
  const gibberish = "asdf qwerty zxcv";
  const observable = checkObservableVerb(gibberish);
  const full = checkCaption(gibberish);
  assert.ok(
    observable.length > 0 || full.issues.length > 0,
    "expected rejection of unknown non-verb input"
  );

  // Leading token must not be treated as an allowed verb
  const leading = gibberish.split(/\s+/)[0].toLowerCase();
  assert.equal(
    allowedVerbs.some((v) => v.toLowerCase() === leading),
    false
  );
});

// ---------------------------------------------------------------------------
// Execute
// ---------------------------------------------------------------------------

console.log("EGO Golden Tests (Phase 5A)\n");

for (const suite of suites) {
  try {
    suite.fn();
    passed += 1;
    console.log(`  PASS  ${suite.name}`);
  } catch (err) {
    failed += 1;
    const message = err instanceof Error ? err.message : String(err);
    failures.push(`${suite.name}\n    ${message}`);
    console.log(`  FAIL  ${suite.name}`);
    console.log(`        ${message}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed, ${suites.length} total`);

if (failed > 0) {
  console.log("\nFailures:");
  for (const f of failures) console.log(`- ${f}`);
  process.exit(1);
}

process.exit(0);

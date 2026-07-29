/**
 * Clip Export formatting + checks — moved from page for workspace layout.
 * Behavior intentionally unchanged (EGO clip-export rules as previously implemented).
 */

// EGO spec: Clip Export = 1-2 sentences, describes environment, 3rd person, no hands
// banned words for clip export to avoid
export const BANNED_WORDS = ["i", "you", "we", "my", "your", "our", "using", "while"];

export const ENVIRONMENT_KEYWORDS: Record<string, string[]> = {
  kitchen: ["kitchen", "counter", "stove", "fridge", "sink", "microwave", "oven"],
  bedroom: ["bedroom", "bed", "nightstand", "closet", "dresser"],
  bathroom: ["bathroom", "shower", "toilet", "sink", "cabinet", "mirror"],
  living: ["living room", "coffee table", "sofa", "couch", "tv", "television", "shelf"],
  office: ["office", "desk", "computer", "keyboard", "monitor", "chair"],
  dining: ["dining", "table", "chair", "plate"],
  garage: ["garage", "workbench", "tool", "shelf", "floor"],
  laundry: ["laundry", "washer", "dryer", "basket", "detergent"],
};

export function detectEnvironment(text: string): string {
  const lower = text.toLowerCase();
  for (const [env, keywords] of Object.entries(ENVIRONMENT_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return env;
    }
  }
  return "";
}

export function formatClipExport(raw: string): string {
  let text = raw.trim();

  // Remove any leading "the person" if already there to avoid duplication
  // Capitalize first letter
  text = text.charAt(0).toUpperCase() + text.slice(1);

  // Ensure it ends with a period
  if (!text.endsWith(".")) {
    text += ".";
  }

  // Add environment prefix if missing
  const env = detectEnvironment(text);
  const hasEnvironment = env !== "" || /at (a|the) /.test(text.toLowerCase());
  const startsWithPerson = text.toLowerCase().startsWith("the person");

  if (!hasEnvironment && !startsWithPerson) {
    // Add "At a [environment], the person" if environment detected
    const detectedEnv: string = env || "";
    if (detectedEnv) {
      const envName = detectedEnv.charAt(0).toUpperCase() + detectedEnv.slice(1);
      text = `At a ${envName.toLowerCase()}, the person ${text.charAt(0).toLowerCase() + text.slice(1)}`;
    } else if (!text.toLowerCase().startsWith("the person")) {
      text = `The person ${text.charAt(0).toLowerCase() + text.slice(1)}`;
    }
  } else if (!startsWithPerson && !text.toLowerCase().includes("the person")) {
    text = `The person ${text.charAt(0).toLowerCase() + text.slice(1)}`;
  }

  // Enforce max 2 sentences
  const sentences = text.split(/(?<=\.)\s+/);
  if (sentences.length > 2) {
    text = sentences.slice(0, 2).join(" ");
  }

  return text;
}

export function checkGrammar(text: string): string[] {
  const issues: string[] = [];
  const lower = text.toLowerCase();

  if (lower.includes("using")) {
    issues.push('Use "with" instead of "using"');
  }
  if (lower.includes("while")) {
    issues.push('Use "and" instead of "while"');
  }
  if (lower.endsWith(".")) {
    const periodCount = (text.match(/\./g) || []).length;
    if (periodCount > 2) {
      issues.push("Clip Export should be 1-2 sentences max");
    }
  }
  if (
    lower.includes("with the right hand") ||
    lower.includes("with the left hand") ||
    lower.includes("with both hands")
  ) {
    issues.push("Clip Export should not include hand details (that's for Subgoals)");
  }

  return issues;
}

export const SUGGESTED_TEMPLATES = [
  "The person stands at a kitchen counter and prepares a sandwich by slicing bread, adding fillings, and placing it on a plate.",
  "At a workbench, the person uses both hands to sort screws from a cardboard box and place them into a small container.",
  "The person sits at an office desk and organizes papers by stacking documents, placing them in folders, and putting the folders into a drawer.",
  "At a kitchen counter, the person folds laundry by picking up a shirt, folding it neatly, and placing it in a basket.",
  "The person wipes down a kitchen counter with a sponge, then dries the surface with a cloth using both hands.",
];

export const ENVIRONMENT_OPTIONS = Object.keys(ENVIRONMENT_KEYWORDS);

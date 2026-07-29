/**
 * EGO Caption Formatting Engine
 *
 * Rules:
 * - First letter uppercase
 * - All other words lowercase (except known multi-word verbs like "Pick up")
 * - Remove trailing period
 * - Remove extra spaces
 * - Keep approved multi-word verbs in proper case (e.g. "Pick up" not "Pick Up")
 */

// Verbs that should keep their multi-word format (e.g. "Pick up" not "Pick Up")
const MULTI_WORD_VERBS = new Set([
  "pick up", "set down", "turn on", "turn off", "break down",
  "zoom in", "zoom out", "long press", "double tap", "triple tap",
]);

export interface CaptionQuality {
  total: number;
  passed: number;
  checks: {
    label: string;
    passed: boolean;
  }[];
}

/**
 * Format an EGO caption according to EGO formatting rules.
 *
 * Examples:
 *   "PICK UP THE BLACK WATCH WITH THE RIGHT HAND." → "Pick up the black watch with the right hand"
 *   "Rotate The Object With The Left Hand" → "Rotate the object with the left hand"
 */
export function formatCaption(raw: string): string {
  if (!raw) return "";

  let text = raw.trim();

  // Remove trailing period
  if (text.endsWith(".")) {
    text = text.slice(0, -1).trim();
  }

  // Remove extra spaces (collapse multiple spaces)
  text = text.replace(/\s+/g, " ");

  // Split into words
  const words = text.split(" ");
  if (words.length === 0) return "";

  const formatted: string[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const lower = word.toLowerCase();

    // Check if this starts a multi-word verb (e.g. "Pick" followed by "up")
    if (i === 0) {
      // First word: always title case
      formatted.push(word.charAt(0).toUpperCase() + lower.slice(1));
    } else {
      // Check if previous + current forms a multi-word verb
      if (i >= 1) {
        const prev = words[i - 1].toLowerCase();
        const combined = `${prev} ${lower}`;
        if (MULTI_WORD_VERBS.has(combined)) {
          // Previous word was already pushed in title case, push current in lowercase
          formatted.push(lower);
          continue;
        }
      }

      // Check if current word starts a multi-word verb
      let isMultiWordStart = false;
      for (const mwv of MULTI_WORD_VERBS) {
        const parts = mwv.split(" ");
        if (parts[0] === lower && i + parts.length <= words.length) {
          // Check if subsequent words match
          let match = true;
          for (let j = 0; j < parts.length; j++) {
            if (words[i + j]?.toLowerCase() !== parts[j]) {
              match = false;
              break;
            }
          }
          if (match) {
            // Push the multi-word verb with first word capitalized
            formatted.push(word.charAt(0).toUpperCase() + lower.slice(1));
            for (let j = 1; j < parts.length; j++) {
              formatted.push(parts[j]);
            }
            i += parts.length - 1;
            isMultiWordStart = true;
            break;
          }
        }
      }

      if (!isMultiWordStart) {
        // Regular word: lowercase
        formatted.push(lower);
      }
    }
  }

  return formatted.join(" ");
}

/**
 * Check caption quality and return detailed results.
 */
export function checkCaptionQuality(
  caption: string,
  verb: string,
  object: string,
  hand: string,
  color: string
): CaptionQuality {
  const checks: { label: string; passed: boolean }[] = [];

  const lower = caption.toLowerCase();

  // Verb valid
  const verbValid = !!verb && lower.startsWith(verb.toLowerCase());
  checks.push({ label: "Verb valid", passed: verbValid });

  // Object valid
  const objValid = !!object && lower.includes(object.toLowerCase());
  checks.push({ label: "Object valid", passed: objValid });

  // Hand valid
  const handValid = !!hand && (
    lower.includes("right hand") ||
    lower.includes("left hand") ||
    lower.includes("both hands")
  );
  checks.push({ label: "Hand valid", passed: handValid });

  // Color valid (if provided)
  const colorValid = !color || lower.includes(color.toLowerCase());
  checks.push({ label: "Color valid", passed: colorValid });

  // No period
  const noPeriod = !caption.endsWith(".");
  checks.push({ label: "No period", passed: noPeriod });

  // Correct capitalization
  const lowerCount = [...caption].filter(c => c === c.toLowerCase() && c !== " ").length;
  const totalChars = [...caption].filter(c => c !== " ").length;
  // At most first char can be uppercase
  const isFirstUpper = caption[0] === caption[0]?.toUpperCase();
  const restLower = caption.slice(1) === caption.slice(1)?.toLowerCase();
  const correctCap = isFirstUpper && restLower;
  checks.push({ label: "Correct capitalization", passed: correctCap });

  const passed = checks.filter(c => c.passed).length;

  return {
    total: checks.length,
    passed,
    checks,
  };
}

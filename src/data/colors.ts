/**
 * EGO Color System — 50 supported colors
 * Colors are optional in captions. When included, they appear before the object name.
 * Example: "Pick up the black watch with the right hand"
 */

export interface ColorEntry {
  name: string;
  hex: string;
  category: "basic" | "extended";
}

export const colors: ColorEntry[] = [
  // ====== BASIC ======
  { name: "black", hex: "#000000", category: "basic" },
  { name: "white", hex: "#FFFFFF", category: "basic" },
  { name: "gray", hex: "#808080", category: "basic" },
  { name: "silver", hex: "#C0C0C0", category: "extended" },
  { name: "red", hex: "#FF0000", category: "basic" },
  { name: "dark red", hex: "#8B0000", category: "extended" },
  { name: "light red", hex: "#FF6666", category: "extended" },
  { name: "maroon", hex: "#800000", category: "extended" },
  { name: "burgundy", hex: "#800020", category: "extended" },
  { name: "coral", hex: "#FF7F50", category: "extended" },
  { name: "peach", hex: "#FFDAB9", category: "extended" },
  { name: "pink", hex: "#FFC0CB", category: "basic" },
  { name: "magenta", hex: "#FF00FF", category: "extended" },
  { name: "orange", hex: "#FFA500", category: "basic" },
  { name: "yellow", hex: "#FFFF00", category: "basic" },
  { name: "gold", hex: "#FFD700", category: "extended" },
  { name: "beige", hex: "#F5F5DC", category: "extended" },
  { name: "cream", hex: "#FFFDD0", category: "extended" },
  { name: "brown", hex: "#A52A2A", category: "basic" },
  { name: "green", hex: "#008000", category: "basic" },
  { name: "dark green", hex: "#006400", category: "extended" },
  { name: "lime green", hex: "#32CD32", category: "extended" },
  { name: "olive", hex: "#808000", category: "extended" },
  { name: "blue", hex: "#0000FF", category: "basic" },
  { name: "dark blue", hex: "#00008B", category: "extended" },
  { name: "navy blue", hex: "#000080", category: "extended" },
  { name: "sky blue", hex: "#87CEEB", category: "extended" },
  { name: "cyan", hex: "#00FFFF", category: "extended" },
  { name: "teal", hex: "#008080", category: "extended" },
  { name: "turquoise", hex: "#40E0D0", category: "extended" },
  { name: "purple", hex: "#800080", category: "basic" },
  { name: "violet", hex: "#EE82EE", category: "extended" },
  { name: "lavender", hex: "#E6E6FA", category: "extended" },
  { name: "indigo", hex: "#4B0082", category: "extended" },
];

/** Basic color names (used as fallback palette) */
export const basicColorNames: string[] = colors
  .filter((c) => c.category === "basic")
  .map((c) => c.name);

/** All color names */
export const allColorNames: string[] = colors.map((c) => c.name);

/**
 * Match a color name from a string (e.g. "black watch" → "black")
 * Returns null if no color is detected at the start of the string.
 */
export function extractColor(text: string): string | null {
  const lower = text.toLowerCase().trim();
  // Sort by length (longest first) to match "dark red" before "red"
  const sorted = [...allColorNames].sort((a, b) => b.length - a.length);
  for (const color of sorted) {
    if (lower.startsWith(color)) return color;
  }
  return null;
}

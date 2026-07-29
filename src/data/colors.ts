/**
 * EGO Color System — 56 supported colors
 * Colors are optional in captions. When included, they appear before the object name.
 * Example: "Pick up the black watch with the right hand"
 */

export type ColorCategory = "basic" | "extended" | "material" | "neutral";

export interface ColorEntry {
  name: string;
  hex: string;
  category: ColorCategory;
}

export const COLOR_CATEGORY_LABELS: Record<ColorCategory, string> = {
  basic: "Basic",
  extended: "Extended",
  material: "Material",
  neutral: "Neutral",
};

export const COLOR_CATEGORY_ORDER: ColorCategory[] = [
  "basic",
  "extended",
  "material",
  "neutral",
];

export const colors: ColorEntry[] = [
  // ====== BASIC (11) ======
  { name: "black", hex: "#000000", category: "basic" },
  { name: "white", hex: "#FFFFFF", category: "basic" },
  { name: "gray", hex: "#808080", category: "basic" },
  { name: "red", hex: "#FF0000", category: "basic" },
  { name: "orange", hex: "#FFA500", category: "basic" },
  { name: "yellow", hex: "#FFFF00", category: "basic" },
  { name: "green", hex: "#008000", category: "basic" },
  { name: "blue", hex: "#0000FF", category: "basic" },
  { name: "purple", hex: "#800080", category: "basic" },
  { name: "pink", hex: "#FFC0CB", category: "basic" },
  { name: "brown", hex: "#A52A2A", category: "basic" },

  // ====== EXTENDED (22) ======
  { name: "dark red", hex: "#8B0000", category: "extended" },
  { name: "maroon", hex: "#800000", category: "extended" },
  { name: "burgundy", hex: "#800020", category: "extended" },
  { name: "rose", hex: "#FF007F", category: "extended" },
  { name: "coral", hex: "#FF7F50", category: "extended" },
  { name: "peach", hex: "#FFDAB9", category: "extended" },
  { name: "light pink", hex: "#FFB6C1", category: "extended" },
  { name: "magenta", hex: "#FF00FF", category: "extended" },
  { name: "light red", hex: "#FF6666", category: "extended" },
  { name: "dark green", hex: "#006400", category: "extended" },
  { name: "lime green", hex: "#32CD32", category: "extended" },
  { name: "olive", hex: "#808000", category: "extended" },
  { name: "forest green", hex: "#228B22", category: "extended" },
  { name: "navy blue", hex: "#000080", category: "extended" },
  { name: "dark blue", hex: "#00008B", category: "extended" },
  { name: "sky blue", hex: "#87CEEB", category: "extended" },
  { name: "light blue", hex: "#ADD8E6", category: "extended" },
  { name: "cyan", hex: "#00FFFF", category: "extended" },
  { name: "teal", hex: "#008080", category: "extended" },
  { name: "turquoise", hex: "#40E0D0", category: "extended" },
  { name: "indigo", hex: "#4B0082", category: "extended" },
  { name: "violet", hex: "#EE82EE", category: "extended" },

  // ====== MATERIAL (12) ======
  { name: "gold", hex: "#FFD700", category: "material" },
  { name: "silver", hex: "#C0C0C0", category: "material" },
  { name: "bronze", hex: "#CD7F32", category: "material" },
  { name: "copper", hex: "#B87333", category: "material" },
  { name: "chrome", hex: "#E8E8E8", category: "material" },
  { name: "brass", hex: "#B5A642", category: "material" },
  { name: "metallic gray", hex: "#A8A9AD", category: "material" },
  { name: "rosewood", hex: "#65000B", category: "material" },
  { name: "oak", hex: "#806517", category: "material" },
  { name: "walnut", hex: "#5C4033", category: "material" },
  { name: "rust", hex: "#B7410E", category: "material" },
  { name: "steel", hex: "#71797E", category: "material" },

  // ====== NEUTRAL (11) ======
  { name: "beige", hex: "#F5F5DC", category: "neutral" },
  { name: "cream", hex: "#FFFDD0", category: "neutral" },
  { name: "tan", hex: "#D2B48C", category: "neutral" },
  { name: "khaki", hex: "#C3B091", category: "neutral" },
  { name: "charcoal", hex: "#36454F", category: "neutral" },
  { name: "ivory", hex: "#FFFFF0", category: "neutral" },
  { name: "mint", hex: "#98FF98", category: "neutral" },
  { name: "lavender", hex: "#E6E6FA", category: "neutral" },
  { name: "plum", hex: "#DDA0DD", category: "neutral" },
  { name: "wine", hex: "#722F37", category: "neutral" },
  { name: "slate", hex: "#708090", category: "neutral" },
];

/** Basic color names (used as fallback palette) */
export const basicColorNames: string[] = colors
  .filter((c) => c.category === "basic")
  .map((c) => c.name);

/** All color names */
export const allColorNames: string[] = colors.map((c) => c.name);

/** Colors by UI group */
export function getColorsByCategory(category: ColorCategory): ColorEntry[] {
  return colors.filter((c) => c.category === category);
}

/** Hex lookup for swatches */
export function getColorHex(name: string): string {
  return colors.find((c) => c.name === name)?.hex ?? "#71717a";
}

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

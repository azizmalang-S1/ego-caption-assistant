/** Display helpers for caption history/favorites entries (UI only). */

export function extractCaptionText(item: unknown): string {
  if (typeof item === "string") return item;
  if (
    item &&
    typeof item === "object" &&
    "caption" in item &&
    typeof (item as { caption: unknown }).caption === "string"
  ) {
    return (item as { caption: string }).caption;
  }
  return String(item ?? "");
}

export function extractCaptionDate(item: unknown): string | null {
  if (
    item &&
    typeof item === "object" &&
    "date" in item &&
    typeof (item as { date: unknown }).date === "string"
  ) {
    return (item as { date: string }).date;
  }
  return null;
}

export function extractCaptionType(item: unknown): string | null {
  if (
    item &&
    typeof item === "object" &&
    "type" in item &&
    typeof (item as { type: unknown }).type === "string"
  ) {
    return (item as { type: string }).type;
  }
  return null;
}

export function isCaptionValid(item: unknown): boolean | null {
  if (
    item &&
    typeof item === "object" &&
    "valid" in item &&
    typeof (item as { valid: unknown }).valid === "boolean"
  ) {
    return (item as { valid: boolean }).valid;
  }
  return null;
}

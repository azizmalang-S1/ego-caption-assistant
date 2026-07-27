export function extractObject(caption: string): string | null {
  const text = caption.toLowerCase();

  // Match: verb + the + object
  const match = text.match(
    /^(pick up|put|place|hold|lift|remove|insert|pour|spread|wipe|fold|clean|move)\s+the\s+(.+?)(?:\s+with|\s+on|\s+into|\s+in|\s+onto|\s+using|$)/
  );

  if (!match) return null;

  return match[2].trim();
}
export function autoFixCaption(caption: string): string {
  let fixed = caption.trim();

  // Capitalize first letter
  if (fixed.length > 0) {
    fixed =
      fixed.charAt(0).toUpperCase() +
      fixed.slice(1);
  }

  // Add period
  if (!fixed.endsWith(".")) {
    fixed += ".";
  }

  // Add hand specification
  if (
    fixed.toLowerCase().startsWith("Pick up") &&
    !fixed.toLowerCase().includes("with the")
  ) {
    fixed = fixed.replace(
      ".",
      " with the right hand."
    );
  }

  // Add destination
  if (
    fixed.toLowerCase().startsWith("Put") &&
    !(
      fixed.toLowerCase().includes(" on ") ||
      fixed.toLowerCase().includes(" into ") ||
      fixed.toLowerCase().includes(" inside ") ||
      fixed.toLowerCase().includes(" onto ")
    )
  ) {
    fixed = fixed.replace(
      ".",
      " on the table."
    );
  }

  return fixed;
}
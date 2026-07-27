import { Rule } from "@/types/rule";

export const rules: Rule[] = [
  {
    id: 1,
    title: "Forbidden Word",
    severity: "error",

    check: (caption) =>
      /\bprepare\b/i.test(caption),

    message: 'The word "prepare" is not allowed.',

    suggestion:
      "Use a specific observable action such as pick up, spread, pour, fold, or place.",
  },

  {
    id: 2,
    title: "Missing Hand Specification",
    severity: "warning",

    check: (caption) => {
      const text = caption.toLowerCase();

      if (!text.startsWith("pick up")) return false;

      return !(
        text.includes("with the right hand") ||
        text.includes("with the left hand") ||
        text.includes("with both hands")
      );
    },

    message: "The caption does not specify which hand is used.",

    suggestion: (caption) => {
      const text = caption.trim();

      if (text.endsWith(".")) {
        return text.slice(0, -1) + " with the right hand.";
      }

      return text + " with the right hand.";
    },
  },

  {
    id: 3,
    title: "Missing Destination",
    severity: "warning",

    check: (caption) => {
      const text = caption.toLowerCase();

      if (!text.startsWith("put")) return false;

      return !(
        text.includes(" on ") ||
        text.includes(" into ") ||
        text.includes(" inside ") ||
        text.includes(" onto ")
      );
    },

    message: "The destination is missing.",

    suggestion: (caption) => {
      const text = caption.trim();

      if (text.endsWith(".")) {
        return text.slice(0, -1) + " on the table.";
      }

      return text + " on the table.";
    },
  },

  {
    id: 4,
    title: "Sentence Should Start With Capital Letter",
    severity: "info",

    check: (caption) => {
      if (caption.trim().length === 0) return false;

      return caption[0] !== caption[0].toUpperCase();
    },

    message: "The caption should start with a capital letter.",

    suggestion: (caption) =>
      caption.charAt(0).toUpperCase() + caption.slice(1),
  },

  {
    id: 5,
    title: "Missing Period",
    severity: "info",

    check: (caption) =>
      caption.trim().length > 0 &&
      !caption.trim().endsWith("."),

    message: "The caption should end with a period.",

    suggestion: (caption) =>
      caption.trim() + ".",
  },
];
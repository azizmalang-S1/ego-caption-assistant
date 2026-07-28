export type EgoRule = {
  verb: string;
  category: string;
  required: string[];
  examples: {
    good: string;
    bad: string;
  };
  notes: string;
  suggestion: string;
};

export const egoRules: EgoRule[] = [
  {
    verb: "Pick up",
    category: "Action",
    required: ["Object", "Hand information"],
    examples: {
      good: "Pick up the bottle with the right hand",
      bad: "Pick the bottle",
    },
    notes: "Use Pick up when an object is lifted from a surface.",
    suggestion: "Keep captions precise: name the object and include the hand used.",
  },
  {
    verb: "Put",
    category: "Action",
    required: ["Object", "Destination", "Hand information"],
    examples: {
      good: "Put the cup on the table with the right hand",
      bad: "Put the cup",
    },
    notes: "Use Put when moving an object to a specific location.",
    suggestion: "Spell out the destination and hand detail for better annotation quality.",
  },
  {
    verb: "Move",
    category: "Action",
    required: ["Object", "Hand information"],
    examples: {
      good: "Move the box with both hands",
      bad: "Move it",
    },
    notes: "Use Move for changing object position.",
    suggestion: "Avoid vague pronouns; reference the object and the hand posture.",
  },
  {
    verb: "Pour",
    category: "Action",
    required: ["Source object", "Destination", "Hand information"],
    examples: {
      good: "Pour water into the cup with the right hand",
      bad: "Pour water",
    },
    notes: "Use Pour when transferring liquid or small materials.",
    suggestion: "Always include the target container and the hand used to pour.",
  },
  {
    verb: "Fold",
    category: "Action",
    required: ["Object", "Hand information"],
    examples: {
      good: "Fold the cloth with both hands",
      bad: "Fold the item",
    },
    notes: "Use Fold for bending or closing material.",
    suggestion: "Describe the item clearly and include how the hands interact with it.",
  },
  {
    verb: "Open",
    category: "Action",
    required: ["Object", "Hand information"],
    examples: {
      good: "Open the box with the right hand",
      bad: "Open it",
    },
    notes: "Use Open when making an object accessible.",
    suggestion: "Use the specific object name and hand detail for accurate captions.",
  },
  {
    verb: "Close",
    category: "Action",
    required: ["Object", "Hand information"],
    examples: {
      good: "Close the lid with the left hand",
      bad: "Close it",
    },
    notes: "Use Close when shutting an object.",
    suggestion: "Capture both the object and the hand used to complete the action.",
  },
];

export const bannedWords = [
  "start",
  "begin",
  "finish",
  "complete",
  "prepare",
  "check",
  "look",
  "observe",
  "select",
  "choose",
  "search",
  "review",
  "analyze",
  "adjust",
  "organize",
];

export const captionChecks = {
  noPeriod: "Caption should not end with a period.",
  bothHands: 'Use "with both hands" instead of "with the both hands".',
  requireVerb: "Caption must start with a valid action verb.",
  requireObject: "Caption must include the object being acted on.",
  avoidForbidden: "Caption contains forbidden words.",
};

export function validateCaption(caption: string) {
  const errors: string[] = [];
  const trimmed = caption.trim();
  const lower = trimmed.toLowerCase();

  if (!trimmed) {
    errors.push("Caption is empty.");
    return { valid: false, errors };
  }

  if (trimmed.endsWith(".")) {
    errors.push(captionChecks.noPeriod);
  }

  if (lower.includes("the both hands")) {
    errors.push(captionChecks.bothHands);
  }

  if (bannedWords.some((word) => lower.includes(word.toLowerCase()))) {
    errors.push(captionChecks.avoidForbidden);
  }

  const matchedRule = egoRules.find((rule) => lower.startsWith(rule.verb.toLowerCase()));

  if (!matchedRule) {
    errors.push(captionChecks.requireVerb);
  } else if (matchedRule.required.includes("Object") && lower.split(" ").length < 3) {
    errors.push(captionChecks.requireObject);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function fixCaption(caption: string) {
  let fixed = caption.trim();

  fixed = fixed.replace(/\.$/, "");
  fixed = fixed.replace(/with the both hands/gi, "with both hands");
  fixed = fixed.replace(/\s+/g, " ");

  return fixed.trim();
}
export function captionScore(
  caption:string
){

  let score = 100;

  const lower =
  caption.toLowerCase();



  if(!caption.trim()){

    return 0;

  }



  if(
    caption.endsWith(".")
  ){

    score -= 15;

  }



  if(
    !lower.includes("with")
  ){

    score -= 20;

  }



  if(
    bannedWords.some(
      (word)=>
      lower.includes(word)
    )
  ){

    score -= 30;

  }



  return Math.max(
    score,
    0
  );

}
interface Action {
  id: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;
}

// EGO spec: verbs that always need a destination
const VERBS_NEED_DESTINATION = [
  "put", "place", "set down", "pour", "scoop", "insert", "stack", "hang",
  "move", "push", "pull", "transfer",
];

// EGO spec: prohibited verbs (from the Prohibited Subgoal Types document)
const PROHIBITED_VERBS = [
  "analyze", "assess", "browse", "check", "choose", "compare", "confirm",
  "count", "detail", "disengage", "ensure", "examine", "fine tune", "finesse",
  "group", "inspect", "look", "match", "measure", "monitor", "observe",
  "organize", "portion", "prepare", "reach for", "refine", "review", "rummage",
  "search", "select", "survey", "test", "tune", "verify", "view", "weigh",
  "begin", "complete", "continue", "finalize", "finish", "initiate", "maintain",
  "start", "assemble", "fix", "handle", "manipulate", "pace", "perform",
  "rearrange", "work", "unhang", "retrieve", "adjust",
];

// EGO spec: verbs that use "both hands" vs individual hands
const TWO_HANDED_VERBS = ["roll", "fold", "carry", "lift", "stack", "squeeze", "mix", "stir", "coil", "uncoil"];

// EGO: subject‑verb‑object suggestions
const VERB_OBJECT_SUGGESTIONS: Record<string, string[]> = {
  "pick up": ["bottle", "cup", "pen", "key", "spoon", "towel", "shirt", "book", "phone", "box"],
  "put": ["bottle", "cup", "plate", "book", "towel", "shirt", "box", "bag", "container", "spoon"],
  "fold": ["shirt", "towel", "pants", "blanket", "cloth", "paper", "napkin", "jacket"],
  "wipe": ["table", "counter", "desk", "surface", "mirror", "window", "board"],
  "pour": ["water", "oil", "milk", "juice", "soup", "rice", "granola"],
  "cut": ["bread", "tomato", "paper", "cloth", "vegetable", "rope"],
  "open": ["jar", "box", "door", "bag", "bottle", "container", "drawer"],
  "close": ["jar", "box", "door", "bag", "bottle", "container", "drawer", "lid"],
  "scrub": ["counter", "pan", "dish", "sink", "brush"],
  "grab": ["spoon", "towel", "cup", "key", "pen", "remote"],
  "remove": ["lid", "cap", "cover", "tag", "paper", "label"],
  "transfer": ["key", "spoon", "pen", "coin", "object", "item"],
  "hold": ["bottle", "cup", "plate", "towel", "box", "container"],
  "spread": ["butter", "jam", "glue", "cream", "paste"],
  "squeeze": ["towel", "sponge", "tube", "bottle"],
  "stir": ["soup", "coffee", "mixture", "paint"],
  "press": ["button", "key", "switch", "clip"],
  "pull": ["drawer", "handle", "rope", "lever", "tab"],
  "push": ["button", "drawer", "door", "cart", "box"],
  "twist": ["cap", "lid", "knob", "grinder", "screwdriver"],
  "roll": ["sock", "towel", "dough", "mat", "tape"],
  "slide": ["tray", "drawer", "paper", "box"],
  "stack": ["plate", "bowl", "box", "book", "towel", "shirt"],
  "hang": ["shirt", "jacket", "towel", "bag", "coat"],
  "insert": ["usb", "cable", "key", "card", "plug"],
  "sweep": ["floor", "crumbs", "dirt"],
  "scoop": ["rice", "granola", "flour", "sugar", "ice cream"],
  "wrap": ["gift", "sandwich", "box", "food"],
  "tape": ["paper", "box", "envelope", "wrapping paper"],
  "tie": ["string", "rope", "bag", "lace", "ribbon"],
  "write": ["note", "letter", "word", "name", "number"],
  "light": ["candle", "match", "wick", "stove"],
  "turn on": ["sink", "faucet", "lamp", "light", "stove", "tv"],
  "turn off": ["sink", "faucet", "lamp", "light", "stove", "tv"],
};

export function smartAssistant(actions: Action[]): {
  suggestions: string[];
  objectSuggestions: string[];
} {
  const suggestions: string[] = [];
  const objectSuggestions: string[] = [];

  actions.forEach((action) => {
    const verb = action.verb.toLowerCase();
    const idx = action.id;

    // --- Prohibited verb check ---
    if (PROHIBITED_VERBS.includes(verb)) {
      suggestions.push(
        `🔴 "${action.verb}" is banned. Use a specific action verb (Pick Up, Put, Fold, Wipe, etc.)`
      );
    }

    // --- Object required ---
    if (!action.object) {
      suggestions.push(
        `⚠️ Action ${idx}: name the object. EGO: "Verb + the + Object + Destination + hand"`
      );
    }

    // --- Hand required per EGO spec ---
    if (!action.hand) {
      suggestions.push(
        `⚠️ Action ${idx}: every subgoal must name a hand`
      );
    }

    // --- Destination required ---
    if (VERBS_NEED_DESTINATION.includes(verb) && !action.location) {
      suggestions.push(
        `⚠️ "${action.verb}" needs a destination (e.g. "on the table", "into the cup")`
      );
    }

    // --- "Both hands" check ---
    if (action.hand === "both" && !TWO_HANDED_VERBS.includes(verb)) {
      suggestions.push(
        `💡 "${action.verb}" with both hands: if hands do different things, separate them (e.g. "Hold with left, Pick up with right")`
      );
    }

    // --- Verb form: imperative (no -ing) ---
    if (verb.endsWith("ing")) {
      const stem = verb.replace(/ing$/, "");
      suggestions.push(`🔴 "${action.verb}" must be imperative. Use "${stem}" instead`);
    }

    // --- Object too verbose ---
    if (action.object && action.object.split(" ").length > 4) {
      suggestions.push("💡 Object description too long. Keep it minimally descriptive per EGO spec");
    }
  });

  // --- AI: Suggest objects for the first verb ---
  const firstVerb = actions[0]?.verb?.toLowerCase();
  if (firstVerb && !actions[0]?.object) {
    const aiSuggestions = VERB_OBJECT_SUGGESTIONS[firstVerb];
    if (aiSuggestions) {
      objectSuggestions.push(...aiSuggestions);
    } else {
      // Generic fallback
      objectSuggestions.push(
        ...["bottle", "cup", "plate", "towel", "shirt", "book", "box", "spoon", "key", "pen"]
      );
    }
  }

  // --- Multi-action transfer check ---
  if (actions.length >= 2) {
    const hasPickUp = actions.some((a) => a.verb.toLowerCase() === "pick up");
    const hasPut = actions.some((a) => a.verb.toLowerCase() === "put");
    const hasTransfer = actions.some((a) => a.verb.toLowerCase() === "transfer");

    if (hasPickUp && hasPut && !hasTransfer && actions.length === 2) {
      suggestions.push(
        "💡 Add a Transfer in the middle for: Pick up → Transfer → Put (max 3 actions per subgoal)"
      );
    }
    if (actions.length === 3 && !hasTransfer) {
      suggestions.push(
        "💡 With 3 actions, use a Transfer sequence: Verb → Transfer → Put"
      );
    }
  }

  return { suggestions, objectSuggestions };
}

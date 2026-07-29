interface Action {
  id: number;
  verb: string;
  object: string;
  color?: string;
  hand: string;
  reference: string;
  location: string;
}

function formatHand(hand: string): string {
  const value = hand.toLowerCase();

  if (value === "both") return "with both hands";
  if (value === "right") return "with the right hand";
  if (value === "left") return "with the left hand";
  return "";
}

/**
 * Returns the preposition + location phrase per EGO spec.
 * Put → "on the counter" / "in the drawer"
 * Pour → "into the cup"
 * Transfer → "to the left hand"
 * Pick Up → "from the table" (source)
 * Most verbs → preposition + "the " + location
 */
function formatLocation(verb: string, location: string): string {
  if (!location) return "";

  const v = verb.toLowerCase();

  // Verbs that use "into"
  if (["pour", "scoop", "insert", "pour/dump"].includes(v)) {
    return `into the ${location}`;
  }

  // Verbs that use "from"
  if (v === "pick up" || v === "grab" || v === "remove") {
    return `from the ${location}`;
  }

  // Verbs that use "to"
  if (["transfer", "move", "pull", "push", "fold", "tape"].includes(v)) {
    return `to the ${location}`;
  }

  // Verbs that use "across"
  if (v === "drag") {
    return `across the ${location}`;
  }

  // Verbs that use "with"
  if (v === "scrub" || v === "wrap") {
    return `with the ${location}`;
  }

  // Verbs that use "on"
  if (["stack", "hang", "spread", "place", "set down"].includes(v)) {
    return `on the ${location}`;
  }

  // Verbs that use "on/in" (put/place go on surfaces, in containers)
  if (v === "put") {
    return `on the ${location}`;
  }

  // For open/close etc. — no location needed
  return `on the ${location}`;
}

function formatVerb(verb: string, first: boolean): string {
  if (first) {
    return verb.charAt(0).toUpperCase() + verb.slice(1);
  }
  return verb.toLowerCase();
}

/**
 * Generate a caption in EGO format:
 * Verb + the + [object description] + object name + [destination] + with the hand(s)
 *
 * Examples:
 * "Pick up the soda can from the table with the right hand"
 * "Place the soda can on the kitchen counter with both hands"
 * "Remove the lid with the left hand and hold the bottle with the right hand"
 * "Pick up the spoon with the right hand; transfer it to the left hand"
 */
export function generateCaption(actions: Action[]): string {
  if (actions.length === 0) return "";

  const parts = actions.map((action, index) => {
    const verb = formatVerb(action.verb, index === 0);
    const hand = formatHand(action.hand);

    // Build the target phrase
    let target: string;

    if (index > 0 && (action.reference === "it" || action.reference === "them")) {
      // Use pronoun for subsequent actions on same object
      target = action.reference;
    } else if (action.object) {
      // EGO spec: "the" + color(optional) + object name
      // e.g. "the black watch" or "the watch"
      target = action.color ? `the ${action.color} ${action.object}` : `the ${action.object}`;
    } else {
      target = "the object";
    }

    // Location phrase
    const location = formatLocation(action.verb, action.location);

    // Assemble: Verb + target + location + hand
    // EGO order: Action + the + Object + Destination + hand
    const segments = [verb, target, location, hand].filter(Boolean);
    return segments.join(" ");
  });

  // Join actions per EGO spec:
  // - Single action: just the caption
  // - Two actions: " and " (e.g. "Pick up... and put...")
  // - Three actions with transfer: "Pick up...; transfer... and put..."
  //   (first verb becomes the subgoal type)
  if (parts.length === 1) {
    return parts[0];
  }

  // For 2+ actions, check if there's a transfer in the middle
  const hasTransfer = actions.some(
    (a) => a.verb.toLowerCase() === "transfer"
  );

  if (hasTransfer) {
    // Transfer format: "Verb; transfer it to the other hand and Verb"
    return parts.join("; ");
  }

  // Default: joined with " and "
  return parts.join(" and ");
}

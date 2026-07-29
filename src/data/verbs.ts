// Display category grouping for the Smart Library UI
export const VERB_DISPLAY_CATEGORIES: Record<string, string> = {
  "Grasp/Release": "Hand Actions",
  "Transfer": "Hand Actions",
  "Manipulate": "Hand Actions",
  "Kitchen": "Kitchen Actions",
  "Object": "Object Interaction",
  "Movement": "Movement",
  "Cleaning": "Cleaning Actions",
  "Clothing": "Clothing Actions",
  "Tool": "Tool Actions",
  "Office": "Office Actions",
};

/** Get the display-friendly category label from a verb's internal category */
export function getDisplayCategory(category: string): string {
  return VERB_DISPLAY_CATEGORIES[category] || category;
}

export interface VerbRule {
  name: string;
  needsHand: boolean;
  needsLocation: boolean;
  preposition: string;
  category: string;
  example: string;
}

export const verbs: VerbRule[] = [
  // ====== GRASP / RELEASE ======
  { name: "Pick Up", needsHand: true, needsLocation: false, preposition: "from", category: "Grasp/Release", example: "Pick up the bottle from the table with the right hand" },
  { name: "Grab", needsHand: true, needsLocation: false, preposition: "from", category: "Grasp/Release", example: "Grab the spoon from the drawer with the right hand" },
  { name: "Put", needsHand: true, needsLocation: true, preposition: "on/in", category: "Grasp/Release", example: "Put the bottle on the table with the right hand" },
  { name: "Place", needsHand: true, needsLocation: true, preposition: "on", category: "Grasp/Release", example: "Place the cap on the pen with the right hand" },
  { name: "Set Down", needsHand: true, needsLocation: true, preposition: "on", category: "Grasp/Release", example: "Set down the heavy box on the floor with both hands" },
  { name: "Drop", needsHand: true, needsLocation: false, preposition: "", category: "Grasp/Release", example: "Drop the wrapper into the trash bin with the right hand" },
  { name: "Remove", needsHand: true, needsLocation: false, preposition: "from", category: "Grasp/Release", example: "Remove the lid from the jar with the left hand" },
  { name: "Transfer", needsHand: true, needsLocation: false, preposition: "to", category: "Transfer", example: "Transfer the key to the left hand" },
  { name: "Slide", needsHand: true, needsLocation: false, preposition: "to", category: "Grasp/Release", example: "Slide the tray to the right with the right hand" },
  { name: "Carry", needsHand: true, needsLocation: true, preposition: "to", category: "Grasp/Release", example: "Carry the box to the table with both hands" },

  // ====== MANIPULATE ======
  { name: "Fold", needsHand: true, needsLocation: false, preposition: "to", category: "Manipulate", example: "Fold the left sleeve to the right shoulder with the right hand" },
  { name: "Unfold", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Unfold the shirt with both hands" },
  { name: "Roll", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Roll the socks on the table with both hands" },
  { name: "Unroll", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Unroll the yoga mat on the floor with both hands" },
  { name: "Straighten", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Straighten the cutlery tray with the right hand" },
  { name: "Twist", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Twist the pepper grinder with the right hand" },
  { name: "Untwist", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Untwist the wire with both hands" },
  { name: "Rotate", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Rotate the tray with both hands" },
  { name: "Flip", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Flip the pancake with the right hand" },
  { name: "Turn", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Turn the page with the right hand" },
  { name: "Squeeze", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Squeeze the towel with both hands" },
  { name: "Press", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Press the G key on the laptop keyboard with the right hand" },
  { name: "Pull", needsHand: true, needsLocation: false, preposition: "to", category: "Manipulate", example: "Pull the tray to the near edge of the table with the right hand" },
  { name: "Push", needsHand: true, needsLocation: false, preposition: "to", category: "Manipulate", example: "Push the trash can to the right with both hands" },
  { name: "Drag", needsHand: true, needsLocation: false, preposition: "across", category: "Manipulate", example: "Drag the lint roller across the T-shirt with the right hand" },
  { name: "Lift", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Lift the box from the floor with both hands" },
  { name: "Hold", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Hold the bottle with the left hand" },
  { name: "Grip", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Grip the bottle with the right hand" },
  { name: "Pinch", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Pinch the coin from the table with the right hand" },
  { name: "Insert", needsHand: true, needsLocation: true, preposition: "into", category: "Manipulate", example: "Insert the USB into the port with the right hand" },
  { name: "Stack", needsHand: true, needsLocation: true, preposition: "on", category: "Manipulate", example: "Stack the orange bowl on top of the blue bowl with both hands" },
  { name: "Hang", needsHand: true, needsLocation: true, preposition: "on", category: "Manipulate", example: "Hang the shirt on the hanger with both hands" },
  { name: "Screw", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Screw in the lightbulb with the right hand" },
  { name: "Unscrew", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Unscrew the lightbulb with the right hand" },
  { name: "Align", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Align the ruler with the paper with both hands" },
  { name: "Coil", needsHand: true, needsLocation: false, preposition: "onto", category: "Manipulate", example: "Coil the blue wire onto the spool with both hands" },
  { name: "Uncoil", needsHand: true, needsLocation: false, preposition: "from", category: "Manipulate", example: "Uncoil the blue wire from the spool with both hands" },
  { name: "Tie", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Tie the string around the flower stems with both hands" },
  { name: "Untie", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Untie the knot with both hands" },
  { name: "Wrap", needsHand: true, needsLocation: false, preposition: "with", category: "Manipulate", example: "Wrap the orange cup with bubble wrap with both hands" },
  { name: "Unwrap", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Unwrap the gift with both hands" },
  { name: "Tape", needsHand: true, needsLocation: false, preposition: "to", category: "Manipulate", example: "Tape the wrapping paper to the box with the right hand" },
  { name: "String", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "String the blue bead on the string with both hands" },
  { name: "Secure", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Secure the papers together with the paper clip with the right hand" },
  { name: "Seal", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Seal the plastic bag shut with both hands" },
  { name: "Break Down", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Break down the cardboard box with both hands" },
  { name: "Grasp", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Grasp the handle of the pot with the right hand" },
  { name: "Scrape", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Scrape the sticker off the surface with the right hand" },
  { name: "Brush", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Brush the dirt off the table with the right hand" },
  { name: "Dry", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Dry the table with the cloth with the right hand" },
  { name: "Shake", needsHand: true, needsLocation: false, preposition: "", category: "Manipulate", example: "Shake the bottle with the right hand" },

  // ====== KITCHEN / FOOD ======
  { name: "Pour", needsHand: true, needsLocation: true, preposition: "into", category: "Kitchen", example: "Pour the water into the cup with the right hand" },
  { name: "Scoop", needsHand: true, needsLocation: true, preposition: "into", category: "Kitchen", example: "Scoop the granola into the blue bowl with the right hand" },
  { name: "Stir", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Stir the soup with the spoon with the right hand" },
  { name: "Mix", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Mix the ingredients with the spoon with the right hand" },
  { name: "Spread", needsHand: true, needsLocation: false, preposition: "on", category: "Kitchen", example: "Spread the butter on the sandwich with the right hand" },
  { name: "Cut", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Cut the tomato with the right hand" },
  { name: "Slice", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Slice the bread with the right hand" },
  { name: "Peel", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Peel the potato with the right hand" },
  { name: "Wipe", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Wipe the table with the white napkin with the right hand" },
  { name: "Scrub", needsHand: true, needsLocation: false, preposition: "with", category: "Kitchen", example: "Scrub the counter with the brush with the right hand" },
  { name: "Clean", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Clean the kitchen countertop with the sponge with the right hand" },
  { name: "Spray", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Spray the screen using the cleaning bottle with the right hand" },
  { name: "Dispense", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Dispense the toothpaste on the toothbrush with the right hand" },

  // ====== OBJECT / CONTAINER ======
  { name: "Open", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Open the soda can with the right hand" },
  { name: "Close", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Close the lid on the jar with the right hand" },
  { name: "Zip", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Zip the pencil pouch with both hands" },
  { name: "Unzip", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Unzip the pencil pouch with both hands" },
  { name: "Unwrap", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Unwrap the candy with both hands" },
  { name: "Plug", needsHand: true, needsLocation: true, preposition: "into", category: "Object", example: "Plug the charger into the socket with the right hand" },
  { name: "Unplug", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Unplug the charger from the socket with the right hand" },
  { name: "Turn On", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Turn on the sink with the right hand" },
  { name: "Turn Off", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Turn off the sink with the right hand" },
  { name: "Light", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Light the wick on the candle with the right hand" },

  // ====== WRITING / DRAWING ======
  { name: "Write", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Write YES on the document with the right hand" },
  { name: "Draw", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Draw a circle on the paper with the right hand" },
  { name: "Erase", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Erase the writing from the whiteboard with the right hand" },
  { name: "Paint", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Paint the paper with the purple paint with the right hand" },
  { name: "Glue", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Glue the triangle cutout to the paper with the right hand" },
  { name: "Staple", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Staple the papers together with the right hand" },

  // ====== SPECIALIZED ======
  { name: "Apply", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Apply the bandage to the forearm with the right hand" },
  { name: "Comb", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Comb the wig with the right hand" },
  { name: "Deal", needsHand: true, needsLocation: false, preposition: "onto", category: "Object", example: "Deal the cards onto the table with the right hand" },
  { name: "Hammer", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Hammer the nail into the wood with the right hand" },
  { name: "Measure", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Measure the length of the paper with both hands" },
  { name: "Sweep", needsHand: true, needsLocation: false, preposition: "", category: "Kitchen", example: "Sweep the crumbs into the dustpan with the right hand" },
  { name: "Tear", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Tear the paper in half with both hands" },
  { name: "Connect", needsHand: true, needsLocation: false, preposition: "to", category: "Object", example: "Connect the cable to the monitor with the right hand" },
  { name: "Disconnect", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Disconnect the cable from the monitor with the right hand" },
  { name: "Attach", needsHand: true, needsLocation: true, preposition: "to", category: "Object", example: "Attach the hook to the wall with the right hand" },
  { name: "Detach", needsHand: true, needsLocation: false, preposition: "", category: "Object", example: "Detach the strap from the bag with both hands" },

  // ====== MOVEMENT ======
  { name: "Move", needsHand: true, needsLocation: true, preposition: "to", category: "Movement", example: "Move the box to the table with both hands" },
  { name: "Idle", needsHand: false, needsLocation: false, preposition: "", category: "Movement", example: "" },
];

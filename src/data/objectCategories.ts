/**
 * Object category mapping for the Smart Library UI
 */

export const OBJECT_DISPLAY_CATEGORIES: Record<string, string> = {
  "Electronics": "Electronics",
  "Kitchen": "Kitchen",
  "Clothing": "Clothing",
  "Tools": "Tools",
  "Workspace": "Workspace",
  "Household": "Household",
  "Kitchen & Food": "Kitchen",
  "Clothing & Fabric": "Clothing",
  "Office & School": "Workspace",
  "Tools & Hardware": "Tools",
  "Personal & Accessories": "Clothing",
  "Sports & Leisure": "Household",
  "Toys & Games": "Household",
  "Food": "Food",
  "Containers": "Containers",
};

/** Group an object name to a display category */
export function getObjectCategory(obj: string): string {
  const lower = obj.toLowerCase();
  // Check against known categories based on the objects.ts groupings
  const electronics = ["smart watch", "watch", "camera", "webcam", "keyboard", "mouse pad", "charger", "adapter", "power bank", "earbuds", "controller", "remote", "power strip", "cable", "USB", "headphone", "speaker", "monitor", "laptop", "phone", "tablet", "hard drive", "memory card", "headset", "microphone", "screen", "television", "gaming controller"];
  if (electronics.some(e => lower.includes(e))) return "Electronics";

  const kitchen = ["spatula", "knife", "fork", "plate", "bowl", "pan", "pot", "lid", "tray", "container", "jar", "bottle cap", "food wrapper", "wrapper", "measuring cup", "spoon", "whisk", "ladle", "peeler", "grater", "tongs", "oven mitt", "apron", "cutting board", "refrigerator", "microwave", "oven", "toaster", "blender", "mixer", "coffee maker", "kettle", "rice cooker", "air fryer", "stove", "cooktop", "food processor", "baking tray", "colander", "strainer", "mixing bowl", "salt shaker", "pepper shaker", "sauce bottle", "oil bottle", "thermos", "lunch box", "ice tray"];
  if (kitchen.some(k => lower.includes(k))) return "Kitchen";

  const clothing = ["shirt", "pants", "shorts", "jacket", "coat", "sweater", "hoodie", "vest", "suit", "tie", "scarf", "hat", "cap", "beanie", "sock", "shoe", "boot", "sandal", "sneaker", "belt", "glove", "mitten", "towel", "blanket", "pillow", "fabric", "cloth", "button", "zipper", "lace", "ribbon", "elastic", "bra", "underwear", "sleeve", "collar", "pocket", "uniform", "skirt", "dress", "pajama", "swimsuit", "shoe lace"];
  if (clothing.some(c => lower.includes(c))) return "Clothing";

  const food = ["apple", "banana", "bread", "sandwich", "tomato", "potato", "egg", "butter", "jam", "granola", "rice", "soup", "water", "oil", "flour", "sugar", "salt", "pepper", "milk", "cheese", "meat", "chicken", "fish", "onion", "garlic", "lettuce", "cucumber", "carrot", "fruit", "vegetable", "snack", "candy", "chocolate", "noodle", "pasta", "juice", "coffee", "tea", "cereal", "yogurt", "honey", "syrup", "bean", "corn", "mushroom", "spinach", "cabbage"];
  if (food.some(f => lower.includes(f))) return "Food";

  const tools = ["hammer", "screwdriver", "wrench", "pliers", "saw", "drill", "nail", "screw", "bolt", "nut", "washer", "tape measure", "level", "utility knife", "sandpaper", "paintbrush", "paint", "tool", "clamp", "hook", "bracket", "hinge", "lock", "chain", "pipe", "valve", "knob", "glue gun", "allen key", "wire cutter"];
  if (tools.some(t => lower.includes(t))) return "Tools";

  const workspace = ["pen", "pencil", "marker", "highlighter", "eraser", "ruler", "scissors", "tape", "glue", "stapler", "staple", "paper", "cardboard", "notebook", "folder", "binder", "envelope", "book", "magazine", "document", "letter", "sticker", "whiteboard", "paper clip", "rubber band", "desk", "chair", "office chair", "clipboard", "label", "calendar", "planner", "receipt", "business card"];
  if (workspace.some(w => lower.includes(w))) return "Workspace";

  const containers = ["box", "bag", "plastic bag", "grocery bag", "storage box", "storage bin", "basket", "crate", "trash can", "trash bin", "recycle bin", "waste bin", "tissue box"];
  if (containers.some(c => lower.includes(c))) return "Containers";

  return "Household";
}

export const OBJECT_DISPLAY_CATEGORIES_LIST = [
  "Electronics",
  "Kitchen",
  "Clothing",
  "Food",
  "Tools",
  "Workspace",
  "Containers",
  "Household",
] as const;

export type ObjectCategory = typeof OBJECT_DISPLAY_CATEGORIES_LIST[number];

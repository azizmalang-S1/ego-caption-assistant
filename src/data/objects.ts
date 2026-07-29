// EGO-compliant object names — generic, no brands, minimally descriptive
export const objects: string[] = [
  // ====== KITCHEN & FOOD ======
  "apple", "banana", "bread", "sandwich", "tomato", "potato", "egg",
  "butter", "jam", "granola", "rice", "soup", "water", "oil",
  "flour", "sugar", "salt", "pepper", "milk", "cheese", "meat",
  "chicken", "fish", "onion", "garlic", "lettuce", "cucumber", "carrot",
  "plate", "bowl", "cup", "mug", "glass", "spoon", "fork", "knife",
  "pan", "pot", "lid", "cutting board", "container", "jar", "bottle",
  "napkin", "towel", "sponge", "cloth", "paper towel", "trash bag",
  "stove", "oven", "microwave", "fridge", "sink", "faucet", "counter",
  "cutting board", "colander", "strainer", "measuring cup", "mixing bowl",
  "baking tray", "cookbook", "spatula", "ladle", "whisk", "rolling pin",

  // ====== CLOTHING & FABRIC ======
  "shirt", "t-shirt", "pants", "shorts", "jacket", "coat", "sweater",
  "hoodie", "vest", "suit", "tie", "scarf", "hat", "cap", "beanie",
  "sock", "shoe", "boot", "sandal", "sneaker", "belt", "glove", "mitten",
  "towel", "blanket", "pillow", "pillowcase", "sheet", "curtain", "rug",
  "fabric", "cloth", "rag", "tissue", "handkerchief", "uniform",
  "button", "zipper", "lace", "ribbon", "elastic",

  // ====== OFFICE & SCHOOL ======
  "pen", "pencil", "marker", "highlighter", "crayon", "chalk",
  "eraser", "ruler", "scissors", "tape", "glue", "stapler", "staple",
  "paper", "cardboard", "notebook", "folder", "binder", "envelope",
  "book", "magazine", "newspaper", "document", "letter", "sticker",
  "keyboard", "mouse", "monitor", "laptop", "phone", "tablet",
  "charger", "cable", "USB", "headphone", "earphone", "speaker",
  "remote", "battery", "lamp", "clock", "calculator",
  "whiteboard", "board marker", "paper clip", "rubber band",

  // ====== HOUSEHOLD ======
  "box", "bag", "plastic bag", "grocery bag", "wrapper",
  "soap", "shampoo", "conditioner", "lotion", "toothbrush", "toothpaste",
  "tissue box", "trash bin", "basket", "shelf", "drawer", "cabinet",
  "door", "window", "mirror", "frame", "picture", "photo",
  "vase", "candle", "flower", "plant", "pot", "soil",
  "key", "lock", "umbrella", "fan", "heater", "vacuum",
  "broom", "dustpan", "mop", "bucket", "cleaning spray",

  // ====== TOOLS & HARDWARE ======
  "hammer", "screwdriver", "wrench", "pliers", "saw", "drill",
  "nail", "screw", "bolt", "nut", "washer", "measuring tape",
  "level", "ruler", "utility knife", "sandpaper", "paintbrush",
  "paint", "tape measure", "toolbox", "tool", "flashlight",

  // ====== PERSONAL & ACCESSORIES ======
  "watch", "ring", "bracelet", "necklace", "earring", "glasses",
  "sunglasses", "wallet", "purse", "backpack", "bag", "suitcase",
  "comb", "brush", "hair tie", "clip", "makeup", "lipstick",
  "mask", "sanitizer", "tissue pack",

  // ====== SPORTS & LEISURE ======
  "ball", "racket", "bat", "glove", "helmet", "mat",
  "yoga mat", "dumbbell", "jump rope", "bottle", "towel",

  // ====== TOYS & GAMES ======
  "toy", "doll", "puzzle", "game", "card", "die", "board game",
  "lego", "block", "stuffed animal", "balloon",

  // ====== ELECTRONICS ======
  "smart watch", "watch", "camera", "webcam", "digital camera",
  "keyboard", "mouse pad", "charger cable", "charging cable",
  "adapter", "power bank", "earbuds case", "earbuds",
  "controller", "game controller", "remote control", "remote",
  "power strip", "extension cord", "battery charger", "hard drive",
  "USB drive", "memory card", "headset", "microphone", "speaker",
  "camera lens", "monitor stand", "laptop stand", "phone charger",
  "HDMI cable", "USB cable", "speaker cable", "charger block",
  "charging station", "television", "screen", "gaming controller",

  // ====== KITCHEN ======
  "spatula", "knife", "kitchen knife", "butter knife", "fork",
  "plate", "bowl", "small bowl", "large bowl", "pan", "frying pan",
  "pot", "cooking pot", "sauce pan", "lid", "tray", "baking tray",
  "container", "food container", "plastic container", "storage container",
  "jar", "glass jar", "bottle cap", "food wrapper", "wrapper",
  "measuring cup", "measuring spoon", "serving tray", "serving bowl",
  "mixing bowl", "storage jar", "spice container", "salt shaker",
  "pepper shaker", "sauce bottle", "oil bottle", "water pitcher",
  "thermos", "lunch box", "ice tray", "napkin holder", "cup holder",
  "dish rack", "sink rack", "colander", "strainer", "whisk",
  "ladle", "peeler", "grater", "tongs", "oven mitt", "apron",
  "cutting board", "refrigerator", "freezer", "microwave", "oven",
  "toaster", "blender", "mixer", "coffee maker", "kettle",
  "rice cooker", "air fryer", "dishwasher", "stove", "cooktop",
  "electric fan", "food processor",

  // ====== CLOTHING ======
  "bra", "underwear", "sock", "shoe lace", "button", "zipper",
  "jacket", "sleeve", "collar", "pocket", "vest", "uniform",
  "sweatshirt", "jogger pants", "leggings", "sweatpants", "raincoat",
  "sleepwear", "pajama", "swimsuit", "tie", "bow tie", "belt",
  "handkerchief", "headband", "hair tie", "hair clip", "glasses case",
  "shoe box", "polo shirt", "long sleeve shirt", "short sleeve shirt",
  "skirt", "dress", "hoodie", "sweater", "slipper", "boot",
  "scarf", "glove", "mitten", "cap", "beanie",

  // ====== TOOLS ======
  "screw", "bolt", "nut", "washer", "hammer", "screwdriver",
  "flat screwdriver", "phillips screwdriver", "pliers", "wire cutter",
  "drill", "drill bit", "wrench", "spanner", "saw", "handsaw",
  "tape measure", "measuring tape", "level", "level tool",
  "clamp", "clamp tool", "hook", "bracket", "hinge", "lock",
  "key lock", "chain", "pipe", "tube", "connector", "valve",
  "knob", "utility knife", "blade", "cutter", "sandpaper",
  "paintbrush", "paint roller", "paint can", "glue gun",
  "staple remover", "allen key", "socket wrench",
  "tool box", "tool bag", "tool kit", "work gloves",
  "safety glasses", "mask", "helmet",

  // ====== WORKSPACE ======
  "mouse", "keyboard", "laptop", "monitor", "notebook", "notepad",
  "pen", "pencil", "marker", "highlighter", "paper", "folder",
  "document", "file", "binder", "envelope", "clipboard",
  "business card", "receipt", "label", "planner", "calendar",
  "chair", "office chair", "desk", "whiteboard", "board marker",
  "paper clip", "binder clip", "rubber band", "stapler", "staple",
  "scissors", "ruler", "eraser", "crayon", "chalk",

  // ====== HOUSEHOLD ======
  "lamp", "fan", "electric fan", "pillow", "cushion", "blanket",
  "blanket cover", "curtain", "curtain rod", "basket", "trash bag",
  "trash can", "trash bin", "recycle bin", "recycling bin",
  "sofa", "couch", "rug", "carpet", "floor mat", "mat",
  "door", "window", "mirror", "clock", "picture frame", "frame",
  "vase", "candle", "plant", "flower", "pot", "plant pot",
  "flower pot", "key", "wallet", "purse", "backpack", "handbag",
  "umbrella", "lamp shade", "switch", "table cloth", "chair cover",
  "sofa cover", "remote holder", "phone stand", "book stand",
  "pen holder", "door handle", "door knob", "curtain hook",
  "mattress cover", "coaster", "placemat", "cushion cover",
  "storage box", "storage bin", "storage basket", "plastic crate",
  "broom", "dustpan", "mop", "bucket", "vacuum cleaner",
  "cleaning cloth", "microfiber cloth", "sponge", "scrub brush",
  "toilet brush", "detergent", "laundry detergent", "cleaning spray",
  "spray bottle", "garbage bag",

  // ====== MISCELLANEOUS ======
  "statue", "ornament", "decoration", "gift", "ribbon",
  "cushion", "tablecloth", "coffee mug", "tea cup", "thermos", "ice cube", "tray",
  "scale", "thermometer", "timer", "stopwatch",
];

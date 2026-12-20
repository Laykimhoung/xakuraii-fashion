const palette = {
  Red: "#d2162d", Cobalt: "#21479d", Lavender: "#b7a6ce", Honey: "#ba7b42",
  Slate: "#576377", Walnut: "#67412a", Periwinkle: "#928fc6",
  Ink: "#373537", Forest: "#214538", Burgundy: "#752537",
  Sky: "#abc2df", Chocolate: "#59372d", Cream: "#efe3cf", Olive: "#596042",
  Denim: "#7087a1", Pink: "#efb7c2", Cherry: "#b62338",
  Silver: "#bebcc1", Black: "#201e20", Plum: "#653564", Marine: "#204663",
  Sage: "#92b8a7", Navy: "#1c253b", Sand: "#cab699", Espresso: "#472e25",
  Teal: "#136d70", Oat: "#dccbac", Chestnut: "#8d502e", Oxblood: "#65252a",
  Aqua: "#39bdd6", Berry: "#942641", Indigo: "#233957", Pistachio: "#b6bc90",
  Rust: "#c25d31", Emerald: "#125548", Marigold: "#dc8d11", Plaid: "#5b3841",
};

export const FASHION_SWATCHES = Object.fromEntries(
  Object.entries(palette).map(([name, hex]) => [name, { name, hex }])
);

const samples = {
  men: [
    ["schooner", "Schooner Graphic Tee", "t-shirt", "Cobalt", "Burgundy", "Forest"],
    ["honey", "Apiary Piqué Polo", "shirt", "Forest", "Burgundy", "Marine"],
    ["pitlane", "Pit Lane Racing Jacket", "jacket", "Red", "Cobalt", "Teal"],
    ["cord", "Carpenter Corduroys", "trousers", "Walnut", "Forest", "Indigo"],
    ["sharkskin", "Portico Sharkskin Suit", "suit", "Slate", "Olive", "Plum"],
    ["workboot", "Summit Lace Boots", "boots", "Honey", "Chestnut", "Olive"],
    ["cranes", "Red Sun Crane Tee", "t-shirt", "Ink", "Marine", "Burgundy"],
    ["football", "Club 27 Jersey", "t-shirt", "Forest", "Oxblood", "Navy"],
    ["harbor", "Harbor Pocket Tee", "t-shirt", "Oat", "Sage", "Sky"],
    ["safari", "Leopard Camp Shirt", "shirt", "Black", "Espresso", "Navy"],
    ["oxford", "Regatta Oxford", "shirt", "Sky", "Pink", "Sage"],
    ["crochet", "Tide Crochet Shirt", "shirt", "Teal", "Burgundy", "Forest"],
    ["flannel", "Highland Flannel", "shirt", "Burgundy", "Marine", "Forest"],
    ["suede", "Shearling Trucker", "jacket", "Chestnut", "Olive", "Burgundy"],
    ["moto", "Circuit Leather Racer", "jacket", "Oxblood", "Navy", "Forest"],
    ["varsity", "Letterman Jacket", "jacket", "Forest", "Marine", "Burgundy"],
    ["trucker", "Archive Denim Jacket", "jacket", "Denim", "Sage", "Plum"],
    ["skate", "Baggy Skate Jeans", "jeans", "Denim", "Sage", "Slate"],
    ["cargo", "Utility Cargo Pants", "trousers", "Olive", "Marine", "Rust"],
    ["banker", "Regent Pinstripe Suit", "suit", "Navy", "Forest", "Oxblood"],
    ["linenSuit", "Capri Linen Suit", "suit", "Sand", "Sky", "Sage"],
    ["grove", "Grove Three-Piece", "suit", "Forest", "Espresso", "Burgundy"],
    ["check", "Windowpane Suit", "suit", "Espresso", "Navy", "Forest"],
    ["tux", "Shawl Collar Tuxedo", "suit", "Black", "Oxblood", "Marine"],
    ["runner", "Field Suede Runners", "sneakers", "Forest", "Navy", "Burgundy"],
    ["court", "Court Canvas High", "sneakers", "Burgundy", "Forest", "Marine"],
    ["loafers", "Penny Loafers", "loafers", "Espresso", "Black", "Oxblood"],
    ["chelsea", "Chelsea Boots", "boots", "Black", "Espresso", "Burgundy"],
  ],
  women: [
    ["scarlet", "Scarlet Red Tea Dress", "dress", "Red", "Cobalt", "Emerald"],
    ["iris", "Iris Embroidered Tee", "t-shirt", "Lavender", "Sky", "Pink"],
    ["regatta", "Regatta Stripe Blouse", "blouse", "Sky", "Pink", "Sage"],
    ["quilt", "Alpine Quilt Jacket", "jacket", "Forest", "Burgundy", "Navy"],
    ["flare", "Meadow Flare Jeans", "jeans", "Denim", "Sage", "Lavender"],
    ["tailored", "Opera Button Set", "set", "Berry", "Forest", "Indigo"],
    ["tennis", "Baseline Court Trainers", "sneakers", "Periwinkle", "Sage", "Pink"],
    ["orchard", "Orchard Baby Tee", "t-shirt", "Pink", "Sky", "Lavender"],
    ["seven", "Wave Seven Jersey", "t-shirt", "Aqua", "Pink", "Sage"],
    ["luna", "Luna Botanical Tee", "t-shirt", "Ink", "Plum", "Marine"],
    ["breton", "Breton Bow Tee", "t-shirt", "Cherry", "Marine", "Forest"],
    ["eyelet", "Eyelet Collar Blouse", "blouse", "Cream", "Pink", "Sky"],
    ["silk", "Berry Bow Blouse", "blouse", "Berry", "Teal", "Cobalt"],
    ["picnic", "Gingham Peplum", "blouse", "Sky", "Pink", "Sage"],
    ["willow", "Willow Print Blouse", "blouse", "Sage", "Lavender", "Sky"],
    ["biker", "Asymmetric Biker", "jacket", "Black", "Plum", "Marine"],
    ["petal", "Sakura Satin Bomber", "jacket", "Pink", "Sky", "Sage"],
    ["trucker", "Cropped Denim Jacket", "jacket", "Denim", "Sage", "Lavender"],
    ["varsity", "Campus Varsity Jacket", "jacket", "Burgundy", "Plum", "Forest"],
    ["wide", "Wide Leg Denim", "jeans", "Denim", "Plum", "Sage"],
    ["pleats", "Pleated Check Skirt", "skirt", "Plaid", "Navy", "Forest"],
    ["gingham", "Picnic Check Dress", "dress", "Cherry", "Forest", "Marine"],
    ["porcelain", "Porcelain Garden Midi", "dress", "Sky", "Pink", "Sage"],
    ["wrap", "Emerald Wrap Dress", "dress", "Emerald", "Red", "Cobalt"],
    ["polo", "Marigold Knit Dress", "dress", "Marigold", "Teal", "Berry"],
    ["indigo", "Belted Denim Set", "set", "Indigo", "Forest", "Burgundy"],
    ["tweed", "Bouclé Skirt Set", "set", "Cream", "Sky", "Pink"],
    ["sprint", "Orchid Track Set", "set", "Plum", "Forest", "Marine"],
    ["linenSet", "Pistachio Linen Set", "set", "Pistachio", "Pink", "Sky"],
    ["daisy", "Daisy Chore Set", "set", "Rust", "Teal", "Indigo"],
    ["runner", "Petal Mesh Runners", "sneakers", "Silver", "Berry", "Sage"],
    ["boots", "Lace Up Boots", "boots", "Black", "Espresso", "Plum"],
    ["ballet", "Bow Ballet Flats", "flats", "Oxblood", "Marine", "Forest"],
    ["platform", "Platform Mary Janes", "platform", "Chocolate", "Oxblood", "Marine"],
  ],
};

const slots = {
  "t-shirt": "upper", shirt: "upper", blouse: "upper", jacket: "outerwear",
  jeans: "lower", trousers: "lower", skirt: "lower", suit: "fullbody", set: "fullbody",
  dress: "fullbody", sneakers: "footwear", loafers: "footwear", boots: "footwear",
  flats: "footwear", platform: "footwear",
};

export const COLLECTION = Object.fromEntries(
  Object.entries(samples).flatMap(([gender, pieces]) =>
    pieces.map(([key, label, category, ...supportedColors]) => {
      const id = gender + "_" + key;
      return [id, {
        id, label, category, gender, slot: slots[category],
        supportedColors, defaultColor: supportedColors[0],
      }];
    })
  )
);

// The two halves of this order are the left and right rails.
export const DISPLAY_ORDER = {
  men: [
    "schooner", "pitlane", "sharkskin", "cranes", "crochet", "moto", "banker", "cargo", "oxford", "varsity",
    "check", "shorts", "safari", "trousers", "jacket",
    "honey", "cord", "linenSuit", "suede", "football", "skate", "shirt", "harbor", "grove", "jeans",
    "flannel", "trucker", "tshirt", "tux",
    "workboot", "runner", "court", "sneakers", "loafers", "chelsea",
  ],
  women: [
    "scarlet", "iris", "regatta", "orchard", "silk", "trucker", "porcelain", "jeans", "sprint", "luna", "eyelet",
    "varsity", "wrap", "pleats", "daisy", "tshirt", "shorts", "jacket",
    "quilt", "flare", "tailored", "indigo", "petal", "breton", "gingham", "willow", "wide", "tweed", "seven",
    "blouse", "polo", "biker", "picnic", "trousers", "linenSet", "dress",
    "tennis", "runner", "boots", "sneakers", "ballet", "platform",
  ],
};

export const PRESETS = {
  "Date Night": { men: ["sharkskin", "loafers"], women: ["scarlet", "ballet"] },
  "Urban Streetwear": { men: ["cranes", "skate", "court"], women: ["luna", "wide", "boots"] },
  "Korean Casual": { men: ["crochet", "trousers", "sneakers"], women: ["eyelet", "wide", "sneakers"] },
  "Retro Sportswear": { men: ["football", "shorts", "runner"], women: ["sprint", "runner"] },
  "Y2K": { men: ["football", "skate", "moto", "court"], women: ["seven", "pleats", "runner"] },
  "Minimal Luxury": { men: ["linenSuit", "loafers"], women: ["linenSet", "ballet"] },
  "Everyday Casual": { men: ["harbor", "cargo", "runner"], women: ["breton", "jeans", "sneakers"] },
  "Evening Edit": { men: ["tux", "chelsea"], women: ["wrap", "platform"] },
};

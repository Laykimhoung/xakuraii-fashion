// Original styling samples, separate from the product and variant records in Django.
const palette = {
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
    ["cranes", "Red Sun Crane Tee", "t-shirt", "Ink"],
    ["football", "Club 27 Jersey", "t-shirt", "Forest"],
    ["riviera", "Riviera Ringer", "t-shirt", "Cherry"],
    ["harbor", "Harbor Pocket Tee", "t-shirt", "Oat"],
    ["safari", "Leopard Camp Shirt", "shirt", "Black"],
    ["oxford", "Regatta Oxford", "shirt", "Sky"],
    ["crochet", "Tide Crochet Shirt", "shirt", "Teal"],
    ["flannel", "Highland Flannel", "shirt", "Burgundy"],
    ["suede", "Shearling Trucker", "jacket", "Chestnut"],
    ["moto", "Circuit Leather Racer", "jacket", "Oxblood"],
    ["varsity", "Letterman Jacket", "jacket", "Forest", "Marine"],
    ["trucker", "Archive Denim Jacket", "jacket", "Denim"],
    ["skate", "Baggy Skate Jeans", "jeans", "Denim"],
    ["cargo", "Utility Cargo Pants", "trousers", "Olive"],
    ["banker", "Regent Pinstripe Suit", "suit", "Navy"],
    ["linenSuit", "Capri Linen Suit", "suit", "Sand"],
    ["grove", "Grove Three-Piece", "suit", "Forest"],
    ["check", "Windowpane Suit", "suit", "Espresso"],
    ["tux", "Shawl Collar Tuxedo", "suit", "Black"],
    ["runner", "Field Suede Runners", "sneakers", "Forest"],
    ["court", "Court Canvas High", "sneakers", "Burgundy"],
    ["loafers", "Penny Loafers", "loafers", "Espresso"],
    ["chelsea", "Chelsea Boots", "boots", "Black"],
  ],
  women: [
    ["orchard", "Orchard Baby Tee", "t-shirt", "Pink"],
    ["seven", "Wave Seven Jersey", "t-shirt", "Aqua"],
    ["luna", "Luna Botanical Tee", "t-shirt", "Ink"],
    ["breton", "Breton Bow Tee", "t-shirt", "Cherry"],
    ["eyelet", "Eyelet Collar Blouse", "blouse", "Cream"],
    ["silk", "Berry Bow Blouse", "blouse", "Berry"],
    ["picnic", "Gingham Peplum", "blouse", "Sky"],
    ["willow", "Willow Print Blouse", "blouse", "Sage"],
    ["biker", "Asymmetric Biker", "jacket", "Black"],
    ["petal", "Sakura Satin Bomber", "jacket", "Pink"],
    ["trucker", "Cropped Denim Jacket", "jacket", "Denim"],
    ["varsity", "Campus Varsity Jacket", "jacket", "Burgundy", "Plum"],
    ["wide", "Wide Leg Denim", "jeans", "Denim"],
    ["pleats", "Pleated Check Skirt", "skirt", "Plaid"],
    ["gingham", "Picnic Check Dress", "dress", "Cherry"],
    ["porcelain", "Porcelain Garden Midi", "dress", "Sky"],
    ["wrap", "Emerald Wrap Dress", "dress", "Emerald"],
    ["polo", "Marigold Knit Dress", "dress", "Marigold"],
    ["indigo", "Belted Denim Set", "set", "Indigo"],
    ["tweed", "Bouclé Skirt Set", "set", "Cream"],
    ["sprint", "Orchid Track Set", "set", "Plum"],
    ["linenSet", "Pistachio Linen Set", "set", "Pistachio"],
    ["daisy", "Daisy Chore Set", "set", "Rust"],
    ["runner", "Petal Mesh Runners", "sneakers", "Silver"],
    ["boots", "Lace Up Boots", "boots", "Black"],
    ["ballet", "Bow Ballet Flats", "flats", "Oxblood"],
    ["platform", "Platform Mary Janes", "platform", "Chocolate"],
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
        id, label, category, gender, slot: slots[category], preview: true,
        supportedColors, defaultColor: supportedColors[0],
      }];
    })
  )
);

// The two halves of this order are the left and right rails.
export const DISPLAY_ORDER = {
  men: [
    "cranes", "crochet", "moto", "banker", "cargo", "riviera", "oxford", "varsity",
    "check", "shorts", "safari", "trousers", "jacket",
    "linenSuit", "suede", "football", "skate", "shirt", "harbor", "grove", "jeans",
    "flannel", "trucker", "tshirt", "tux",
    "runner", "court", "sneakers", "loafers", "chelsea",
  ],
  women: [
    "orchard", "silk", "trucker", "porcelain", "jeans", "sprint", "luna", "eyelet",
    "varsity", "wrap", "pleats", "daisy", "tshirt", "shorts", "jacket",
    "indigo", "petal", "breton", "gingham", "willow", "wide", "tweed", "seven",
    "blouse", "polo", "biker", "picnic", "trousers", "linenSet", "dress",
    "runner", "boots", "sneakers", "ballet", "platform",
  ],
};

export const PRESETS = {
  "Urban Streetwear": { men: ["cranes", "skate", "court"], women: ["luna", "wide", "boots"] },
  "Korean Casual": { men: ["crochet", "trousers", "sneakers"], women: ["eyelet", "wide", "sneakers"] },
  "Retro Sportswear": { men: ["football", "shorts", "runner"], women: ["sprint", "runner"] },
  "Y2K": { men: ["riviera", "skate", "moto", "court"], women: ["seven", "pleats", "runner"] },
  "Minimal Luxury": { men: ["linenSuit", "loafers"], women: ["linenSet", "ballet"] },
  "Everyday Casual": { men: ["harbor", "cargo", "runner"], women: ["breton", "jeans", "sneakers"] },
  "Evening Edit": { men: ["tux", "chelsea"], women: ["wrap", "platform"] },
};

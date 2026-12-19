// These samples have photography, but no SKU, price or stock in the store.
const palette = {
  Ink: "#373537", Forest: "#214538", Cobalt: "#204278", Burgundy: "#752537",
  Sky: "#abc2df", Mustard: "#c98a21", Chocolate: "#59372d", Cream: "#efe3cf",
  Olive: "#596042", Denim: "#7087a1", Sand: "#cab699", Pink: "#efb7c2",
  Cherry: "#a01e32", White: "#fcfaf4", Lavender: "#bda6d7", Lemon: "#ffe695",
  Teal: "#204a52", Plaid: "#5b3841", Silver: "#bebcc1", Black: "#201e20",
  Orange: "#d76627", Sage: "#92b8a7", Plum: "#653564", Marine: "#204663",
};

export const FASHION_SWATCHES = Object.fromEntries(
  Object.entries(palette).map(([name, hex]) => [name, { name, hex }])
);

const samples = {
  men: [
    ["falcon", "Sunset Flight Tee", "t-shirt", "Ink"],
    ["rugby", "Club Stripe Rugby", "shirt", "Forest", "Marine"],
    ["polo", "Tipped Knit Polo", "shirt", "Cobalt", "Forest"],
    ["league", "League 84 Tee", "t-shirt", "Burgundy", "Plum"],
    ["crane", "Crane Camp Shirt", "shirt", "Sky", "Sage"],
    ["zip", "Loopback Zip Hoodie", "hoodie", "Mustard", "Orange"],
    ["racing", "Racing Club Hoodie", "hoodie", "Chocolate"],
    ["trails", "Mountain Trails Tee", "t-shirt", "Cream"],
    ["varsity", "Letterman Jacket", "jacket", "Forest", "Marine"],
    ["bomber", "Flight Bomber", "jacket", "Olive"],
    ["track", "Circuit Track Jacket", "jacket", "Cobalt"],
    ["trucker", "Archive Denim Jacket", "jacket", "Denim"],
    ["skate", "Baggy Skate Jeans", "jeans", "Denim"],
    ["cargo", "Utility Cargo Pants", "trousers", "Olive"],
    ["jorts", "Longline Denim Shorts", "shorts", "Denim"],
    ["linen", "Pleated Linen Pants", "trousers", "Sand"],
    ["runner", "Field Suede Runners", "sneakers", "Forest"],
    ["shades", "Orbit Sunglasses", "sunglasses", "Black"],
  ],
  women: [
    ["cherry", "Cherry Baby Tee", "t-shirt", "Pink"],
    ["star", "Star Rib Crop", "t-shirt", "Cherry", "Plum"],
    ["ringer", "Tennis Club Ringer", "t-shirt", "White"],
    ["wings", "Butterfly Wash Tee", "t-shirt", "Ink"],
    ["zip", "Cropped Zip Hoodie", "hoodie", "Lavender", "Pink"],
    ["club", "Club 98 Hoodie", "hoodie", "Burgundy", "Plum"],
    ["cardigan", "Rosebud Cardigan", "shirt", "Cream"],
    ["bow", "Bow Tie Blouse", "shirt", "Lemon"],
    ["trucker", "Cropped Denim Jacket", "jacket", "Denim"],
    ["varsity", "Campus Varsity Jacket", "jacket", "Burgundy", "Plum"],
    ["track", "Ribbon Track Jacket", "jacket", "Chocolate"],
    ["bomber", "Swallow Bomber", "jacket", "Teal"],
    ["wide", "Wide Leg Denim", "jeans", "Denim"],
    ["cargo", "Parachute Cargo Pants", "trousers", "Olive"],
    ["pleats", "Pleated Check Skirt", "skirt", "Plaid"],
    ["cutoffs", "Cuffed Denim Shorts", "shorts", "Denim"],
    ["gingham", "Picnic Check Dress", "dress", "Cherry"],
    ["runner", "Petal Mesh Runners", "sneakers", "Silver"],
    ["boots", "Lace Up Boots", "boots", "Black"],
    ["shades", "Orbit Sunglasses", "sunglasses", "Black"],
  ],
};

const slots = {
  jacket: "outerwear", jeans: "lower", trousers: "lower", shorts: "lower", skirt: "lower",
  sneakers: "footwear", boots: "footwear", sunglasses: "accessory", dress: "fullbody",
};

export const COLLECTION = Object.fromEntries(
  Object.entries(samples).flatMap(([gender, pieces]) =>
    pieces.map(([key, label, category, ...supportedColors]) => {
      const id = gender + "_" + key;
      return [id, {
        id, label, category, gender, slot: slots[category] || "upper",
        supportedColors, defaultColor: supportedColors[0], preview: true,
      }];
    })
  )
);

// Alternate a featured design with a familiar staple on each side of the room.
export const DISPLAY_ORDER = {
  men: ["falcon", "rugby", "zip", "track", "shirt", "bomber", "polo", "league", "crane", "hoodie", "jacket",
    "skate", "varsity", "cargo", "trails", "trousers", "racing", "trucker", "jeans", "jorts", "linen", "shorts", "tshirt"],
  women: ["cherry", "varsity", "zip", "ringer", "blouse", "track", "star", "hoodie", "cardigan", "bow", "jacket", "dress",
    "wide", "gingham", "bomber", "pleats", "trousers", "trucker", "club", "cargo", "cutoffs", "tshirt", "shorts", "wings", "jeans"],
};

export const PRESETS = {
  "Urban Streetwear": { men: ["falcon", "skate", "runner", "shades"], women: ["wings", "cargo", "boots", "shades"] },
  "Korean Casual": { men: ["crane", "linen", "sneakers"], women: ["cardigan", "wide", "sneakers"] },
  "Retro Sportswear": { men: ["polo", "jeans", "track", "runner"], women: ["ringer", "pleats", "runner"] },
  "Y2K": { men: ["league", "jorts", "sneakers", "shades"], women: ["star", "wide", "runner", "shades"] },
  "Minimal Luxury": { men: ["shirt", "trousers", "sneakers"], women: ["blouse", "trousers", "sneakers"] },
  "Everyday Casual": { men: ["trails", "cargo", "runner"], women: ["gingham", "sneakers"] },
};

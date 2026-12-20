import { COLLECTION, DISPLAY_ORDER, FASHION_SWATCHES } from "./collection.js";

export const STUDIO_CATEGORIES = [
  { key: "all", label: "All", genders: ["men", "women"] },
  { key: "tees", label: "Tees", genders: ["men", "women"] },
  { key: "shirts", label: "Shirts", genders: ["men"] },
  { key: "blouses", label: "Blouses", genders: ["women"] },
  { key: "outerwear", label: "Jackets", genders: ["men", "women"] },
  { key: "lower", label: "Bottoms", genders: ["men", "women"] },
  { key: "suits", label: "Suits", genders: ["men"] },
  { key: "sets", label: "Matching Sets", genders: ["women"] },
  { key: "fullbody", label: "Dresses", genders: ["women"] },
  { key: "footwear", label: "Footwear", genders: ["men", "women"] },
];

export const COLOR_SWATCHES = {
  ...FASHION_SWATCHES,
  // Keep existing Django color names for SKU lookup. Use fabric tones independent of UI tokens.
  Obsidian: { name: "Obsidian", hex: "#242426" },
  Ivory: { name: "Ivory", hex: "#f0ece4" },
  Titanium: { name: "Titanium", hex: "#95989c" },
  "Ice Blue": { name: "Ice Blue", hex: "#b4d0e3" },
  Champagne: { name: "Champagne", hex: "#cbb293" },
};

export const TRY_ON_ASSETS = {
  ...COLLECTION,
  // --- MEN ---
  men_tshirt: {
    id: "men_tshirt",
    productSlug: "monolith-heavy-tee",
    label: "Monolith Heavyweight Tee",
    category: "t-shirt",
    slot: "upper",
    gender: "men",
    supportedColors: ["Obsidian", "Ivory", "Titanium", "Champagne", "Forest"],
    defaultColor: "Obsidian",
  },
  men_shirt: {
    id: "men_shirt",
    productSlug: "atelier-structured-overshirt",
    label: "Atelier Overshirt",
    category: "shirt",
    slot: "upper",
    gender: "men",
    supportedColors: ["Ivory", "Obsidian", "Titanium", "Ice Blue", "Sky"],
    defaultColor: "Ivory",
  },
  men_hoodie: {
    id: "men_hoodie",
    productSlug: "kinetics-sculpted-hoodie",
    label: "Kinetics Hoodie",
    category: "hoodie",
    slot: "upper",
    gender: "men",
    supportedColors: ["Titanium", "Obsidian", "Ivory", "Champagne", "Plum"],
    defaultColor: "Titanium",
  },
  men_jacket: {
    id: "men_jacket",
    productSlug: "monolith-wool-overcoat",
    label: "Monolith Wool Jacket",
    category: "jacket",
    slot: "outerwear",
    gender: "men",
    supportedColors: ["Obsidian", "Titanium", "Champagne", "Burgundy", "Forest"],
    defaultColor: "Obsidian",
  },
  men_jeans: {
    id: "men_jeans",
    productSlug: "selvedge-architect-jeans",
    label: "Selvedge Architect Jeans",
    category: "jeans",
    slot: "lower",
    gender: "men",
    supportedColors: ["Obsidian", "Titanium", "Ivory", "Indigo", "Forest"],
    defaultColor: "Obsidian",
  },
  men_trousers: {
    id: "men_trousers",
    productSlug: "pleated-column-trousers",
    label: "Pleated Column Trousers",
    category: "trousers",
    slot: "lower",
    gender: "men",
    supportedColors: ["Obsidian", "Ivory", "Titanium", "Champagne", "Marine"],
    defaultColor: "Obsidian",
  },
  men_shorts: {
    id: "men_shorts",
    productSlug: "slate-tailored-shorts",
    label: "Slate Tailored Shorts",
    category: "shorts",
    slot: "lower",
    gender: "men",
    supportedColors: ["Titanium", "Obsidian", "Ivory", "Sage", "Denim"],
    defaultColor: "Titanium",
  },
  men_sneakers: {
    id: "men_sneakers",
    productSlug: "vector-low-sneakers",
    label: "Vector Low Sneakers",
    category: "sneakers",
    slot: "footwear",
    gender: "men",
    supportedColors: ["Ivory", "Obsidian", "Titanium", "Ice Blue", "Pink"],
    defaultColor: "Ivory",
  },

  // --- WOMEN ---
  women_tshirt: {
    id: "women_tshirt",
    productSlug: "sculpt-jersey-tee",
    label: "Sculpt Jersey Tee",
    category: "t-shirt",
    slot: "upper",
    gender: "women",
    supportedColors: ["Ivory", "Obsidian", "Champagne", "Ice Blue", "Pink"],
    defaultColor: "Ivory",
  },
  women_blouse: {
    id: "women_blouse",
    productSlug: "champagne-draped-blouse",
    label: "Champagne Silk Blouse",
    category: "blouse",
    slot: "upper",
    gender: "women",
    supportedColors: ["Champagne", "Ivory", "Obsidian", "Ice Blue", "Lavender"],
    defaultColor: "Champagne",
  },
  women_hoodie: {
    id: "women_hoodie",
    productSlug: "cashmere-cropped-hoodie",
    label: "Cashmere Blend Hoodie",
    category: "hoodie",
    slot: "upper",
    gender: "women",
    supportedColors: ["Titanium", "Ivory", "Obsidian", "Champagne", "Sage"],
    defaultColor: "Titanium",
  },
  women_jacket: {
    id: "women_jacket",
    productSlug: "atelier-tailored-blazer-coat",
    label: "Atelier Blazer Coat",
    category: "jacket",
    slot: "outerwear",
    gender: "women",
    supportedColors: ["Obsidian", "Ivory", "Champagne", "Titanium", "Berry"],
    defaultColor: "Obsidian",
  },
  women_jeans: {
    id: "women_jeans",
    productSlug: "linear-straight-jeans",
    label: "Linear Straight Jeans",
    category: "jeans",
    slot: "lower",
    gender: "women",
    supportedColors: ["Obsidian", "Titanium", "Ivory", "Indigo", "Plum"],
    defaultColor: "Obsidian",
  },
  women_trousers: {
    id: "women_trousers",
    productSlug: "fluid-pleated-trousers",
    label: "Fluid Pleated Trousers",
    category: "trousers",
    slot: "lower",
    gender: "women",
    supportedColors: ["Ivory", "Obsidian", "Champagne", "Titanium", "Sage"],
    defaultColor: "Ivory",
  },
  women_shorts: {
    id: "women_shorts",
    productSlug: "champagne-tailored-shorts",
    label: "Champagne Tailored Shorts",
    category: "shorts",
    slot: "lower",
    gender: "women",
    supportedColors: ["Champagne", "Ivory", "Obsidian", "Sky", "Sage"],
    defaultColor: "Champagne",
  },
  women_sneakers: {
    id: "women_sneakers",
    productSlug: "aether-sculpt-sneakers",
    label: "Aether Sculpt Sneakers",
    category: "sneakers",
    slot: "footwear",
    gender: "women",
    supportedColors: ["Ivory", "Ice Blue", "Obsidian", "Champagne", "Pink"],
    defaultColor: "Ivory",
  },
  women_dress: {
    id: "women_dress",
    productSlug: "nocturne-column-dress",
    label: "Nocturne Column Dress",
    category: "dress",
    slot: "fullbody",
    gender: "women",
    supportedColors: ["Obsidian", "Champagne", "Ivory", "Red", "Emerald"],
    defaultColor: "Obsidian",
  },
};

// Keep shop-only try-on links available without adding extra pieces to the rails.
export const GARMENT_MANIFEST = Object.fromEntries(
  Object.entries(TRY_ON_ASSETS).filter(([, item]) => item.category !== "hoodie")
);

export const DEFAULT_OUTFITS = {
  men: {
    upper: "men_cranes",
    lower: "men_jeans",
    outerwear: null,
    footwear: "men_sneakers",
    fullbody: null,
  },
  women: {
    upper: "women_blouse",
    lower: "women_trousers",
    outerwear: null,
    footwear: "women_sneakers",
    fullbody: null,
  },
};

const categoryKeys = {
  "t-shirt": "tees", shirt: "shirts", blouse: "blouses",
  suit: "suits", set: "sets", dress: "fullbody",
};

export function getGarmentsForGender(gender, category = "all") {
  return DISPLAY_ORDER[gender]
    .map(key => GARMENT_MANIFEST[gender + "_" + key])
    .filter(item => category === "all" || (categoryKeys[item.category] || item.slot) === category);
}

const categoryFolders = {
  "t-shirt": "t-shirts",
  shirt: "shirts",
  blouse: "blouses",
  hoodie: "hoodies",
  jacket: "jackets",
  jeans: "jeans",
  trousers: "trousers",
  shorts: "shorts",
  skirt: "skirts",
  suit: "suits",
  set: "sets",
  dress: "dresses",
  sneakers: "footwear",
  loafers: "footwear",
  boots: "footwear",
  flats: "footwear",
  platform: "footwear",
};

export function studioPhoto(id, color, onRail = false) {
  const folder = categoryFolders[TRY_ON_ASSETS[id]?.category] || "base";
  const tone = color.name.toLowerCase().replaceAll(" ", "");
  return `/studio/${folder}/${onRail ? "rail-" : ""}${id}-${tone}.webp`;
}

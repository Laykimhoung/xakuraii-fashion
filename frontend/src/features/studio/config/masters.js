import { TRY_ON_ASSETS, studioPhoto } from "./assetManifest.js";

// Coordinates are local pixels in one exposure, measured from the upper left.
// Centre lines stay fixed. Widths describe the form under the fabric.
export const MASTERS = {
  men: {
    src: "/studio/base/master-men.webp", width: 380, height: 887, floor: 874,
    collarEnd: 215, collarInset: 0,
    shoulderY: 154, chestY: 235, waistY: 397, hipY: 446, wristY: 426,
    kneeY: 607, ankleY: 803, legStart: 592, armStart: 248,
    front: { neck: [190, 110], shoulders: [91, 289], chest: [104, 276], waist: [110, 270], hips: [101, 279],
      wrists: [74, 306], knees: [142, 238], ankles: [136, 244], heels: [136, 244], toes: [131, 249] },
    side: { neck: [186, 110], shoulders: [168], chest: [121, 251], waist: [128, 243], hips: [125, 247],
      wrists: [193], knees: [176], ankles: [164], heels: [132], toes: [279] },
    back: { neck: [190, 110], shoulders: [91, 289], chest: [104, 276], waist: [110, 270], hips: [101, 279],
      wrists: [74, 306], knees: [142, 238], ankles: [136, 244], heels: [136, 244], toes: [131, 249] },
  },
  women: {
    src: "/studio/base/master-women.webp", width: 310, height: 724, floor: 717,
    collarEnd: 170, collarInset: 32,
    shoulderY: 124, chestY: 188, waistY: 321, hipY: 366, wristY: 350,
    kneeY: 495, ankleY: 656, legStart: 414, armStart: 122,
    front: { neck: [155, 90], shoulders: [78, 232], chest: [94, 216], waist: [105, 205], hips: [83, 227],
      wrists: [63, 247], knees: [122, 188], ankles: [119, 191], heels: [119, 191], toes: [114, 196] },
    side: { neck: [149, 90], shoulders: [136], chest: [105, 207], waist: [112, 199], hips: [102, 201],
      wrists: [161], knees: [151], ankles: [140], heels: [112], toes: [228] },
    back: { neck: [155, 90], shoulders: [78, 232], chest: [94, 216], waist: [105, 205], hips: [83, 227],
      wrists: [63, 247], knees: [122, 188], ankles: [119, 191], heels: [119, 191], toes: [114, 196] },
  },
};

const shortSleeves = {
  men: ["schooner", "honey", "cranes", "football", "harbor", "safari", "crochet", "tshirt"],
  women: ["iris", "regatta", "scarlet", "orchard", "seven", "luna", "breton", "eyelet", "picnic", "porcelain", "polo", "tshirt", "gingham", "dress"],
};

export function showsLegs(item) {
  return ["shorts", "skirt", "dress"].includes(item.category) || item.id === "women_tweed";
}

// Reuse clipped portions of the same master so the hand overlaps the hip,
// the shoes sit underneath long hems and a closed jacket hides the sleeves.
export function outfitLayers(outfit, colors, view, reveal = false) {
  const { upper, lower, fullbody, footwear } = outfit;
  const outerwear = reveal ? null : outfit.outerwear;
  const body = fullbody || outerwear || upper;
  const { gender } = TRY_ON_ASSETS[body];
  const master = MASTERS[gender];
  const layers = [];
  const photo = id => studioPhoto(id, colors[id]);
  const section = (top, end, inset = 0) => ({
    src: master.src, clip: `inset(${100 * top / master.height}% ${inset}% ${100 * (master.height - end) / master.height}%)`,
  });
  const short = shortSleeves[gender].includes(body.slice(gender.length + 1));
  const hem = TRY_ON_ASSETS[lower || fullbody];
  const bareLegs = showsLegs(hem);
  layers.push(section(bareLegs ? master.legStart : master.ankleY - 10, master.height));
  layers.push({ src: photo(footwear) });
  if (lower) layers.push({ src: photo(lower) });
  // Expose the neck and only the portion of arm the sleeve leaves visible.
  layers.push(section(0, master.collarEnd, master.collarInset));
  const exposedArm = body === "women_dress" ? master.armStart : body === "women_scarlet" ? 138 : Math.max(master.armStart, 170);
  const armStart = short ? exposedArm : master.wristY - 18;
  const arms = section(armStart, master.legStart - 2);
  if (hem.category === "dress" && short && (view === "front" || view === "back")) {
    // Hide the residual inner edges of the arm mask that wider skirts covered.
    const top = 100 * armStart / master.height;
    const end = 100 * (master.legStart - 2) / master.height;
    arms.clip = `polygon(0 ${top}%, 100% ${top}%, 100% ${end}%, 73% ${end}%,
      73% 44%, 69% 33%, 31% 33%, 27% 44%, 27% ${end}%, 0 ${end}%)`;
  }
  layers.push(arms);
  if (outerwear?.endsWith("_jacket") && view === "front") {
    layers.push({ src: photo(upper), clip: "inset(13% 40% 74%)" });
  }
  if (hem.category === "dress") {
    layers.push({ src: photo(body), dress: body });
  } else {
    layers.push({ src: photo(body) });
  }
  return layers;
}

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  COLOR_SWATCHES,
  GARMENT_MANIFEST,
  getGarmentsForGender,
  studioPhoto,
} from "../src/features/studio/config/assetManifest.js";
import { useStudioStore } from "../src/features/studio/store/useStudioStore.js";

function checkPhoto(url, gender) {
  const file = readFileSync(new URL("../public" + url, import.meta.url));
  assert.equal(file.toString("ascii", 8, 12), "WEBP", url);
  assert.equal(file.toString("ascii", 12, 16), "VP8X", url);
  assert.ok(file[20] & 0x10, "Missing alpha in " + url);
  if (gender) {
    const [width, height] = gender === "men" ? [380, 887] : [310, 724];
    assert.equal(file.readUIntLE(24, 3) + 1, width * 3, url);
    assert.equal(file.readUIntLE(27, 3) + 1, height, url);
  }
}

test("Each color has a wardrobe photo and matching fitted exposures", () => {
  for (const { id, slot, gender, supportedColors, defaultColor } of Object.values(GARMENT_MANIFEST)) {
    assert.ok(supportedColors.includes(defaultColor));
    for (const name of supportedColors) {
      const color = COLOR_SWATCHES[name];
      checkPhoto(studioPhoto(id, color, true));
      if (slot !== "footwear") {
        checkPhoto(studioPhoto(id, color), gender);
      } else if (name !== "Ivory") {
        const bottoms = getGarmentsForGender(gender).filter(g => ["lower", "fullbody"].includes(g.slot));
        for (const bottom of bottoms) checkPhoto(studioPhoto(bottom.id + "-shoes", color), gender);
      }
    }
  }
});

test("Dresses, jackets and separates stay independent across gender switches", () => {
  const state = useStudioStore.getState;
  const { equipGarment, selectGender, applyTryOnDeepLink } = state();
  equipGarment("men_shorts");
  equipGarment("women_dress");
  applyTryOnDeepLink("women_jacket", "Champagne");
  applyTryOnDeepLink("women_jacket", "Champagne");
  assert.equal(state().outfits.women.outerwear, "women_jacket");
  assert.equal(state().selectedColors.women_jacket.name, "Champagne");
  assert.equal(state().outfits.women.lower, null);
  assert.equal(state().outfits.women.upper, null);
  equipGarment("women_jeans");
  assert.equal(state().outfits.women.fullbody, null);
  assert.equal(state().outfits.women.upper, "women_blouse");
  equipGarment("women_jacket");
  assert.equal(state().outfits.women.outerwear, null);
  selectGender("men");
  assert.equal(state().outfits.men.lower, "men_shorts");
});

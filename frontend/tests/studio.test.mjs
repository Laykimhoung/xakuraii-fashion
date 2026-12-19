import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  COLOR_SWATCHES,
  GARMENT_MANIFEST,
  getGarmentsForGender,
  studioPhoto,
} from "../src/features/studio/config/assetManifest.js";
import { PRESETS, COLLECTION, FASHION_SWATCHES } from "../src/features/studio/config/collection.js";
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
        if (slot === "fullbody") checkPhoto(studioPhoto(id + "-skirt", color), gender);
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

test("Studio samples have independent swatches and no price or catalog slug", () => {
  assert.equal(Object.keys(COLLECTION).length, 38);
  for (const item of Object.values(COLLECTION)) {
    assert.equal(item.preview, true);
    assert.equal(item.productSlug, undefined);
    assert.equal(item.price, undefined);
    for (const color of item.supportedColors) assert.ok(FASHION_SWATCHES[color], color);
  }
});

for (const gender of ["men", "women"]) {
  test(`Every ${gender} garment can be selected without losing compatible pieces`, () => {
    const state = useStudioStore.getState;
    state().selectGender(gender);
    state().resetOutfit();
    const items = getGarmentsForGender(gender);
    assert.equal(items.length, gender === "men" ? 26 : 29);
    for (const { id, slot } of items) {
      const previous = state().outfits[gender];
      state().equipGarment(id);
      const outfit = state().outfits[gender];
      assert.equal(outfit[slot], id);
      assert.equal(state().focusedAssetId, id);
      for (const key of Object.keys(previous)) {
        if (key === slot || !previous[key]) continue;
        if (slot === "fullbody" && ["upper", "lower"].includes(key)) continue;
        if (key === "fullbody" && ["upper", "lower"].includes(slot)) continue;
        assert.equal(outfit[key], previous[key], id);
      }
    }
  });

  test(`Each ${gender} preset is complete, editable and has one piece per slot`, () => {
    const state = useStudioStore.getState;
    state().selectGender(gender);
    for (const preset of Object.values(PRESETS)) {
      const ids = preset[gender].map(key => gender + "_" + key);
      state().applyPreset(preset[gender]);
      const outfit = state().outfits[gender];
      assert.deepEqual(Object.values(outfit).filter(Boolean).sort(), ids.sort());
      assert.ok(outfit.footwear && (outfit.fullbody || (outfit.upper && outfit.lower)));
      for (const id of ids) {
        assert.equal(state().selectedColors[id].name, GARMENT_MANIFEST[id].defaultColor);
      }
      state().equipGarment(gender + "_zip");
      assert.equal(state().outfits[gender].footwear, outfit.footwear);
      assert.equal(state().hideJacket, Boolean(outfit.outerwear));
      if (outfit.outerwear) {
        state().setFocusedAssetId(outfit.outerwear);
        assert.equal(state().hideJacket, false);
      }
    }
  });
}

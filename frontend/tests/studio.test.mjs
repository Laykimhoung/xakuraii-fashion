import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  COLOR_SWATCHES,
  STUDIO_CATEGORIES,
  GARMENT_MANIFEST,
  TRY_ON_ASSETS,
  DEFAULT_OUTFITS,
  getGarmentsForGender,
  studioPhoto,
} from "../src/features/studio/config/assetManifest.js";
import { PRESETS, COLLECTION, FASHION_SWATCHES } from "../src/features/studio/config/collection.js";
import { rackPages } from "../src/features/studio/scenes/racks.js";
import { drawDress, dressFits } from "../src/features/studio/scenes/dressFit.js";
import { MASTERS, outfitLayers } from "../src/features/studio/config/masters.js";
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
  for (const { id, gender, supportedColors, defaultColor } of Object.values(TRY_ON_ASSETS)) {
    assert.ok(supportedColors.includes(defaultColor));
    assert.ok(supportedColors.length >= 3, id);
    assert.equal(new Set(supportedColors).size, supportedColors.length, id);
    for (const name of supportedColors) {
      const color = COLOR_SWATCHES[name];
      checkPhoto(studioPhoto(id, color, true));
      checkPhoto(studioPhoto(id, color), gender);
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
  assert.equal(state().outfits.women.lower, DEFAULT_OUTFITS.women.lower);
  assert.equal(state().outfits.women.upper, DEFAULT_OUTFITS.women.upper);
  equipGarment("women_jeans");
  assert.equal(state().outfits.women.fullbody, null);
  assert.equal(state().outfits.women.upper, "women_blouse");
  equipGarment("women_jacket");
  assert.equal(state().outfits.women.outerwear, null);
  selectGender("men");
  assert.equal(state().outfits.men.lower, "men_shorts");
});

test("The collection defines fabric colors and leaves pricing to Django", () => {
  assert.equal(Object.keys(COLLECTION).length, 62);
  for (const item of Object.values(COLLECTION)) {
    assert.ok(!item.preview);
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
    assert.equal(items.length, gender === "men" ? 35 : 42);
    for (const { id, slot } of items) {
      const previous = state().outfits[gender];
      state().equipGarment(id);
      const outfit = state().outfits[gender];
      assert.equal(outfit[slot], id);
      assert.equal(state().focusedAssetId, id);
      for (const key of Object.keys(previous)) {
        if (key === slot || !previous[key]) continue;
        if (slot === "fullbody" && key !== "footwear") continue;
        if (key === "fullbody" && slot !== "footwear") continue;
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
      state().equipGarment(gender + "_tshirt");
      assert.equal(state().outfits[gender].footwear, outfit.footwear);
      assert.equal(state().hideJacket, Boolean(outfit.outerwear));
      if (outfit.outerwear) {
        state().setFocusedAssetId(outfit.outerwear);
        assert.equal(state().hideJacket, false);
      }
    }
  });
}

test("Each rack reaches all its items without sharing a garment or wrapping at the ends", () => {
  for (const gender of Object.keys(MASTERS)) {
    for (const category of STUDIO_CATEGORIES.filter(c => c.genders.includes(gender))) {
      for (const capacity of [1, 2, 4]) {
        const items = getGarmentsForGender(gender, category.key);
        const seen = new Set();
        const [west, east] = rackPages(items, capacity, { west: -1, east: -1 });
        assert.equal(west.start + east.start, 0);
        for (let left = 0; left <= west.last + 1; left++) {
          for (let right = 0; right <= east.last + 1; right++) {
            const [a, b] = rackPages(items, capacity, { west: left, east: right });
            assert.equal(a.start, Math.min(west.last, left));
            assert.equal(b.start, Math.min(east.last, right));
            assert.ok(a.items.every(item => !b.items.includes(item)));
            for (const item of [...a.items, ...b.items]) seen.add(item);
          }
        }
        assert.deepEqual(seen, new Set(items));
      }
    }
  }
});

test("Every footwear style uses a single fitted photo across all hems and views", () => {
  const colors = useStudioStore.getState().selectedColors;
  for (const [gender, master] of Object.entries(MASTERS)) {
    checkPhoto(master.src, gender);
    const shoes = getGarmentsForGender(gender, "footwear");
    assert.equal(shoes.length, 6);
    const hems = getGarmentsForGender(gender).filter(g => ["lower", "fullbody"].includes(g.slot));
    for (const shoe of shoes) for (const hem of hems) for (const view of ["front", "side", "back"]) {
      const outfit = { footwear: shoe.id, [hem.slot]: hem.id, upper: hem.slot === "lower" ? gender + "_tshirt" : null };
      const layers = outfitLayers(outfit, colors, view).map(layer => layer.src);
      assert.ok(layers.includes(master.src));
      assert.equal(layers[1], studioPhoto(shoe.id, colors[shoe.id]));
      assert.ok(layers.indexOf(studioPhoto(hem.id, colors[hem.id])) > 1);
      assert.ok(layers.every(src => !src.includes("rail-")));
    }
  }
});

test("All 77 rack designs appear once, independent of color", () => {
  const seen = new Set();
  for (const [gender, labels] of Object.entries({
    men: ["Tees", "Shirts", "Jackets", "Bottoms", "Suits", "Footwear"],
    women: ["Tees", "Blouses", "Jackets", "Bottoms", "Matching Sets", "Dresses", "Footwear"],
  })) {
    const filters = STUDIO_CATEGORIES.filter(c => c.key !== "all" && c.genders.includes(gender));
    assert.deepEqual(filters.map(c => c.label), labels);
    for (const filter of filters) {
      const items = getGarmentsForGender(gender, filter.key);
      assert.equal(items.length, gender === "men" && filter.key === "tees" ? 5 : 6);
      for (const item of items) {
        assert.equal(item.gender, gender);
        assert.ok(!seen.has(item.id));
        seen.add(item.id);
      }
    }
  }
  assert.equal(seen.size, 77);
  assert.deepEqual(seen, new Set(Object.keys(GARMENT_MANIFEST)));
});

test("Coordinated looks replace both separates and jackets while preserving shoes", () => {
  const state = useStudioStore.getState;
  for (const gender of ["men", "women"]) {
    state().selectGender(gender);
    const shoe = gender === "men" ? "men_loafers" : "women_ballet";
    state().equipGarment(shoe);
    for (const { id } of getGarmentsForGender(gender).filter(item => item.slot === "fullbody")) {
      state().equipGarment(gender + "_jacket");
      state().equipGarment(id);
      assert.deepEqual(state().outfits[gender], {
        upper: null, lower: null, fullbody: id, outerwear: null, footwear: shoe,
      });
      state().equipGarment(gender + "_sneakers");
      assert.equal(state().outfits[gender].fullbody, id);
      state().equipGarment(gender + "_trucker");
      const next = state().outfits[gender];
      assert.ok(next.upper && next.lower && next.outerwear && !next.fullbody);
      state().equipGarment(shoe);
    }
    state().setCategory(gender === "men" ? "suits" : "sets");
    state().selectGender(gender === "men" ? "women" : "men");
    assert.equal(state().activeCategory, "all");
    state().applyTryOnDeepLink(gender + "_hoodie", "Ivory");
    assert.equal(state().outfits[gender].upper, gender + "_hoodie");
  }
});

test("Breaking any complete look restores just the missing defaults, including their colors", () => {
  const state = useStudioStore.getState;
  for (const [gender, defaults] of Object.entries(DEFAULT_OUTFITS)) {
    const pieces = getGarmentsForGender(gender);
    for (const look of pieces.filter(item => item.slot === "fullbody")) {
      for (const piece of pieces.filter(item => ["upper", "lower", "outerwear"].includes(item.slot))) {
        const shoe = gender + "_runner";
        state().equipGarment(shoe);
        state().equipGarment(look.id);
        for (const part of ["upper", "lower"]) {
          const id = defaults[part];
          const alternate = TRY_ON_ASSETS[id].supportedColors.at(-1);
          state().setGarmentColor(id, COLOR_SWATCHES[alternate]);
        }
        state().equipGarment(piece.id);
        const outfit = state().outfits[gender];
        assert.deepEqual(outfit, { ...defaults, footwear: shoe, [piece.slot]: piece.id });
        assert.equal(state().focusedAssetId, piece.id);
        for (const part of ["upper", "lower"]) {
          if (part === piece.slot) continue;
          const restored = TRY_ON_ASSETS[outfit[part]];
          assert.equal(state().selectedColors[restored.id].name, restored.defaultColor);
        }
        for (const view of ["front", "side", "back"]) {
          const layers = outfitLayers(outfit, state().selectedColors, view);
          assert.ok(layers.every(layer => !layer.src.includes(look.id + "-")));
        }
      }
    }
  }
});

test("All dress colors use the same tailored fit without shifting the neckline or hem", () => {
  const dresses = getGarmentsForGender("women", "fullbody");
  const { width, height } = MASTERS.women;
  const colors = useStudioStore.getState().selectedColors;
  for (const { id, supportedColors } of dresses) {
    assert.ok(dressFits[id], id);
    const outfit = { fullbody: id, footwear: "women_sneakers" };
    for (const view of ["front", "side", "back", "left"]) {
      for (const name of supportedColors) {
        const layers = outfitLayers(outfit, { ...colors, [id]: COLOR_SWATCHES[name] }, view);
        const dress = layers.find(layer => layer.dress === id);
        assert.equal(dress.src, studioPhoto(id, { name }));
        assert.equal(layers[1].src, studioPhoto(outfit.footwear, colors[outfit.footwear]));
      }

      const offset = view === "front" ? 0 : view === "back" ? width * 2 : width;
      let narrowed = false;
      const context = {
        clearRect() {},
        drawImage(_, x, y, w, h, left, top, fittedWidth, fittedHeight) {
          assert.ok(x >= offset && x + w <= offset + width);
          assert.equal(top, y);
          assert.equal(fittedHeight, h);
          if (y === 0) {
            assert.ok(h > MASTERS.women.front.neck[1]);
            assert.equal(left, 0);
            assert.equal(fittedWidth, width);
          }
          if (y === 235 && fittedWidth < w) narrowed = true;
        },
      };
      drawDress({ width, height, getContext: () => context }, {}, id, view);
      assert.ok(narrowed, id + " " + view);
    }
  }
});

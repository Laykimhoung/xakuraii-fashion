import { create } from "zustand";
import {
  COLOR_SWATCHES,
  DEFAULT_OUTFITS,
  TRY_ON_ASSETS,
  STUDIO_CATEGORIES,
} from "../config/assetManifest.js";

const ENTRANCE_SESSION_KEY = "wearspace_studio_entrance_seen";

// Apply a complete look or break it into two real garments in one update.
function dress(outfit, item, colors) {
  const { gender, id, slot } = item;
  if (slot === "footwear") return { ...outfit, footwear: id };
  if (slot === "fullbody") {
    return { fullbody: id, upper: null, lower: null, outerwear: null, footwear: outfit.footwear };
  }

  if (outfit.fullbody) {
    outfit = { ...DEFAULT_OUTFITS[gender], footwear: outfit.footwear };
    for (const part of ["upper", "lower"]) {
      if (part === slot) continue;
      const restored = TRY_ON_ASSETS[outfit[part]];
      colors[restored.id] = COLOR_SWATCHES[restored.defaultColor];
    }
  }
  const remove = slot === "outerwear" && outfit.outerwear === id;
  return { ...outfit, [slot]: remove ? null : id };
}

function initialSelectedColors() {
  const map = {};
  Object.values(TRY_ON_ASSETS).forEach((item) => {
    map[item.id] = COLOR_SWATCHES[item.defaultColor];
  });
  return map;
}

function getInitialReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getEntranceSeen() {
  try {
    return sessionStorage.getItem(ENTRANCE_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export const useStudioStore = create((set, get) => ({
  activeGender: "men",
  outfits: {
    men: { ...DEFAULT_OUTFITS.men },
    women: { ...DEFAULT_OUTFITS.women },
  },
  selectedColors: initialSelectedColors(),
  activeCategory: "all",
  focusedAssetId: DEFAULT_OUTFITS.men.upper,
  view: "front",
  hideJacket: false,
  toggleJacketView: () => set(state => ({ hideJacket: !state.hideJacket })),
  zoom: 1,
  reduceMotion: getInitialReducedMotion(),
  hasPlayedEntrance: getEntranceSeen(),
  markEntrancePlayed: () => {
    try {
      sessionStorage.setItem(ENTRANCE_SESSION_KEY, "1");
    } catch {
      // Ignore storage failures
    }
    set({ hasPlayedEntrance: true });
  },

  toggleReduceMotion: () =>
    set((state) => ({ reduceMotion: !state.reduceMotion })),

  setCategory: (category) => set({ activeCategory: category }),

  setFocusedAssetId: (assetId) => set(state => ({
    focusedAssetId: assetId,
    hideJacket: Boolean(state.outfits[state.activeGender].outerwear && TRY_ON_ASSETS[assetId].slot === "upper"),
  })),

  selectGender: (gender) => {
    const state = get();
    if (gender === state.activeGender) return;
    const targetOutfit = state.outfits[gender];
    const nextFocused =
      targetOutfit.upper ||
      targetOutfit.fullbody ||
      targetOutfit.outerwear ||
      targetOutfit.lower ||
      targetOutfit.footwear;
    const nextCategory = STUDIO_CATEGORIES.some(c =>
      c.key === state.activeCategory && c.genders.includes(gender)
    ) ? state.activeCategory : "all";
    set({
      activeGender: gender,
      activeCategory: nextCategory,
      hideJacket: false,
      focusedAssetId: nextFocused,
    });
  },

  equipGarment: (assetId) => {
    const item = TRY_ON_ASSETS[assetId];
    if (!item) return;

    const state = get();
    const gender = item.gender;
    const selectedColors = { ...state.selectedColors };
    const currentOutfit = dress(state.outfits[gender], item, selectedColors);

    set({
      selectedColors,
      activeGender: gender,
      outfits: {
        ...state.outfits,
        [gender]: currentOutfit,
      },
      hideJacket: Boolean(currentOutfit.outerwear && item.slot === "upper"),
      focusedAssetId: !currentOutfit[item.slot]
        ? currentOutfit.upper || currentOutfit.fullbody : assetId,
    });
  },

  applyPreset: (pieces) => {
    const gender = get().activeGender;
    let outfit = { ...DEFAULT_OUTFITS[gender] };
    const selectedColors = { ...get().selectedColors };
    for (const key of pieces) {
      const id = gender + "_" + key;
      const piece = TRY_ON_ASSETS[id];
      outfit = dress(outfit, piece, selectedColors);
      selectedColors[id] = COLOR_SWATCHES[piece.defaultColor];
    }
    set(state => ({
      selectedColors, outfits: { ...state.outfits, [gender]: outfit },
      focusedAssetId: outfit.outerwear || outfit.fullbody || outfit.upper,
      hideJacket: false, activeCategory: "all",
    }));
  },

  removeOuterwear: () => {
    const state = get();
    const gender = state.activeGender;
    const currentOutfit = { ...state.outfits[gender], outerwear: null };
    const fallbackFocus =
      currentOutfit.upper || currentOutfit.fullbody || currentOutfit.lower;
    set({
      outfits: { ...state.outfits, [gender]: currentOutfit },
      hideJacket: false,
      focusedAssetId:
        state.focusedAssetId === state.outfits[gender].outerwear
          ? fallbackFocus
          : state.focusedAssetId,
    });
  },

  setGarmentColor: (assetId, colorObj) => {
    set((state) => ({
      selectedColors: {
        ...state.selectedColors,
        [assetId]: colorObj,
      },
    }));
  },

  resetOutfit: () => {
    const state = get();
    const gender = state.activeGender;
    const reset = { ...DEFAULT_OUTFITS[gender] };
    set({
      outfits: {
        ...state.outfits,
        [gender]: reset,
      },
      focusedAssetId: reset.upper,
      hideJacket: false,
    });
  },

  setView: (view) => set({ view }),
  resetView: () => set({ view: "front", zoom: 1 }),
  setZoom: (zoom) => set({ zoom: Math.max(0.8, Math.min(1.7, zoom)) }),

  applyTryOnDeepLink: (assetId, colorName = null) => {
    const item = TRY_ON_ASSETS[assetId];
    if (!item) return;
    if (get().outfits[item.gender][item.slot] === assetId) {
      get().selectGender(item.gender);
      get().setFocusedAssetId(assetId);
    } else {
      get().equipGarment(assetId);
    }
    get().setCategory("all");
    if (item.supportedColors.includes(colorName)) {
      get().setGarmentColor(assetId, COLOR_SWATCHES[colorName]);
    }
  },
}));

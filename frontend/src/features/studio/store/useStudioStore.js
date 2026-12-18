import { create } from "zustand";
import {
  COLOR_SWATCHES,
  DEFAULT_OUTFITS,
  GARMENT_MANIFEST,
} from "../config/assetManifest";

const ENTRANCE_SESSION_KEY = "wearspace_studio_entrance_seen";

function initialSelectedColors() {
  const map = {};
  Object.values(GARMENT_MANIFEST).forEach((item) => {
    map[item.id] =
      COLOR_SWATCHES[item.defaultColor] || {
        name: item.defaultColor,
        hex: "#18191D",
        secondaryHex: "#26282E",
      };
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
  cameraCommand: { preset: "front", zoomDelta: 0, seq: 0 },
  reduceMotion: getInitialReducedMotion(),
  hasPlayedEntrance: getEntranceSeen(),
  studioReady: false,

  setStudioReady: (ready) => set({ studioReady: ready }),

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

  setFocusedAssetId: (assetId) => set({ focusedAssetId: assetId }),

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
    const nextCategory =
      gender === "men" && state.activeCategory === "fullbody"
        ? "all"
        : state.activeCategory;
    set({
      activeGender: gender,
      activeCategory: nextCategory,
      focusedAssetId: nextFocused,
    });
  },

  equipGarment: (assetId) => {
    const item = GARMENT_MANIFEST[assetId];
    if (!item) return;

    const state = get();
    const gender = item.gender;
    const currentOutfit = { ...state.outfits[gender] };
    const defaults = DEFAULT_OUTFITS[gender];

    if (item.slot === "fullbody") {
      currentOutfit.fullbody = assetId;
      currentOutfit.upper = null;
      currentOutfit.lower = null;
    } else if (item.slot === "upper") {
      currentOutfit.fullbody = null;
      currentOutfit.upper = assetId;
      if (!currentOutfit.lower) {
        currentOutfit.lower = defaults.lower;
      }
    } else if (item.slot === "lower") {
      currentOutfit.fullbody = null;
      currentOutfit.lower = assetId;
      if (!currentOutfit.upper) {
        currentOutfit.upper = defaults.upper;
      }
    } else if (item.slot === "outerwear") {
      // Clicking an already-worn jacket toggles it off cleanly
      currentOutfit.outerwear =
        currentOutfit.outerwear === assetId ? null : assetId;
    } else if (item.slot === "footwear") {
      currentOutfit.footwear = assetId;
    }

    set({
      activeGender: gender,
      outfits: {
        ...state.outfits,
        [gender]: currentOutfit,
      },
      focusedAssetId: assetId,
    });
  },

  removeOuterwear: () => {
    const state = get();
    const gender = state.activeGender;
    const currentOutfit = { ...state.outfits[gender], outerwear: null };
    const fallbackFocus =
      currentOutfit.upper || currentOutfit.fullbody || currentOutfit.lower;
    set({
      outfits: { ...state.outfits, [gender]: currentOutfit },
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
    });
  },

  triggerCameraPreset: (preset) =>
    set((state) => ({
      cameraCommand: {
        preset,
        zoomDelta: 0,
        seq: state.cameraCommand.seq + 1,
      },
    })),

  triggerZoom: (zoomDelta) =>
    set((state) => ({
      cameraCommand: {
        preset: null,
        zoomDelta,
        seq: state.cameraCommand.seq + 1,
      },
    })),

  applyTryOnDeepLink: (assetId, colorName = null) => {
    const item = GARMENT_MANIFEST[assetId];
    if (!item) return;
    get().equipGarment(assetId);
    if (colorName && COLOR_SWATCHES[colorName]) {
      get().setGarmentColor(assetId, COLOR_SWATCHES[colorName]);
    }
  },
}));

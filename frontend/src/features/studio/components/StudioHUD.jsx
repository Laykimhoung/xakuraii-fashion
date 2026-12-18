import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  EyeOff,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  COLOR_SWATCHES,
  GARMENT_MANIFEST,
  STUDIO_CATEGORIES,
  getGarmentsForGender,
} from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";
import { Button } from "../../../components/ui/Button";

const SLOT_LABELS = {
  outerwear: "Outerwear",
  upper: "Top",
  fullbody: "Dress",
  lower: "Bottom",
  footwear: "Footwear",
};

export function StudioHUD({ studioCatalogMap, onOpenShopLook }) {
  const activeGender = useStudioStore((s) => s.activeGender);
  const outfit = useStudioStore((s) => s.outfits[activeGender]);
  const activeCategory = useStudioStore((s) => s.activeCategory);
  const focusedAssetId = useStudioStore((s) => s.focusedAssetId);
  const selectedColors = useStudioStore((s) => s.selectedColors);
  const reduceMotion = useStudioStore((s) => s.reduceMotion);

  const selectGender = useStudioStore((s) => s.selectGender);
  const setCategory = useStudioStore((s) => s.setCategory);
  const equipGarment = useStudioStore((s) => s.equipGarment);
  const removeOuterwear = useStudioStore((s) => s.removeOuterwear);
  const setFocusedAssetId = useStudioStore((s) => s.setFocusedAssetId);
  const setGarmentColor = useStudioStore((s) => s.setGarmentColor);
  const resetOutfit = useStudioStore((s) => s.resetOutfit);
  const triggerCameraPreset = useStudioStore((s) => s.triggerCameraPreset);
  const triggerZoom = useStudioStore((s) => s.triggerZoom);
  const toggleReduceMotion = useStudioStore((s) => s.toggleReduceMotion);

  const visibleGarments = useMemo(
    () => getGarmentsForGender(activeGender, activeCategory),
    [activeGender, activeCategory]
  );

  const equippedIds = useMemo(
    () =>
      [
        outfit.outerwear,
        outfit.fullbody,
        outfit.upper,
        outfit.lower,
        outfit.footwear,
      ].filter(Boolean),
    [outfit]
  );

  const focusedAsset =
    GARMENT_MANIFEST[focusedAssetId] ||
    GARMENT_MANIFEST[equippedIds[0]] ||
    visibleGarments[0];

  const focusedProduct = focusedAsset
    ? studioCatalogMap?.[focusedAsset.id]
    : null;

  const focusedColor = focusedAsset
    ? selectedColors[focusedAsset.id] || COLOR_SWATCHES[focusedAsset.defaultColor]
    : null;

  const cycleGarment = (dir) => {
    if (!visibleGarments.length) return;
    const currentIdx = visibleGarments.findIndex(
      (g) => g.id === focusedAsset?.id
    );
    const nextIdx =
      currentIdx === -1
        ? 0
        : (currentIdx + dir + visibleGarments.length) % visibleGarments.length;
    equipGarment(visibleGarments[nextIdx].id);
  };

  const handleRailKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      cycleGarment(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      cycleGarment(1);
    }
  };

  const availableColorNames = useMemo(() => {
    if (focusedProduct?.available_colors?.length) {
      return focusedProduct.available_colors.map((c) => c.name);
    }
    return focusedAsset?.supportedColors || [];
  }, [focusedProduct, focusedAsset]);

  const outfitTotal = useMemo(() => {
    return equippedIds.reduce((sum, id) => {
      const prod = studioCatalogMap?.[id];
      return sum + (prod ? Number(prod.price) : 0);
    }, 0);
  }, [equippedIds, studioCatalogMap]);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 lg:p-6">
      {/* Top Perimeter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 bg-ivory/88 backdrop-blur-md border border-obsidian/12 px-3 py-1.5 shadow-sm">
          <span className="text-[10px] uppercase tracking-[0.18em] text-titanium-dark hidden sm:inline">
            3D Styling Studio
          </span>
          <div
            className="inline-flex bg-ivory-muted p-0.5"
            role="group"
            aria-label="Mannequin model switch"
          >
            {[
              { id: "men", label: "Men" },
              { id: "women", label: "Women" },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => selectGender(g.id)}
                className={`px-3.5 py-1 text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  activeGender === g.id
                    ? "bg-obsidian text-ivory"
                    : "text-titanium-dark hover:text-obsidian"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Discreet Camera & Motion Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 bg-ivory/88 backdrop-blur-md border border-obsidian/12 p-1 shadow-sm">
          {[
            { id: "front", label: "Front" },
            { id: "side", label: "Side" },
            { id: "back", label: "Back" },
          ].map((view) => (
            <button
              key={view.id}
              type="button"
              onClick={() => triggerCameraPreset(view.id)}
              className="px-2.5 py-1 text-[11px] uppercase tracking-widest text-obsidian hover:bg-ivory-muted transition-colors cursor-pointer"
            >
              {view.label}
            </button>
          ))}
          <span className="w-px h-4 bg-obsidian/15 mx-0.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() => triggerZoom(-0.55)}
            aria-label="Zoom in"
            title="Zoom in"
            className="p-1.5 text-obsidian hover:bg-ivory-muted cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => triggerZoom(0.55)}
            aria-label="Zoom out"
            title="Zoom out"
            className="p-1.5 text-obsidian hover:bg-ivory-muted cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => triggerCameraPreset("reset")}
            aria-label="Reset camera view"
            title="Reset camera"
            className="p-1.5 text-obsidian hover:bg-ivory-muted cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleReduceMotion}
            aria-label={reduceMotion ? "Enable studio motion" : "Reduce studio motion"}
            aria-pressed={reduceMotion}
            title={reduceMotion ? "Motion reduced" : "Reduce motion"}
            className={`p-1.5 transition-colors cursor-pointer ${
              reduceMotion
                ? "bg-ice text-obsidian"
                : "text-titanium-dark hover:text-obsidian hover:bg-ivory-muted"
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Middle Side Wardrobe Selector (Desktop Left Rail, Mobile Compact) */}
      <div className="my-auto flex items-center justify-between pointer-events-none">
        <div
          onKeyDown={handleRailKeyDown}
          tabIndex={0}
          aria-label="Garment category and piece selector"
          className="pointer-events-auto w-56 hidden md:flex flex-col gap-2 bg-ivory/88 backdrop-blur-md border border-obsidian/12 p-3 shadow-sm max-h-97.5"
        >
          <div className="flex flex-wrap gap-1 border-b border-obsidian/10 pb-2">
            {STUDIO_CATEGORIES.filter((c) => c.genders.includes(activeGender)).map(
              (cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={`px-2 py-1 text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
                    activeCategory === cat.key
                      ? "bg-obsidian text-ivory"
                      : "text-titanium-dark hover:text-obsidian hover:bg-ivory-muted"
                  }`}
                >
                  {cat.label}
                </button>
              )
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-titanium-dark">
            <span>Garments ({visibleGarments.length})</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => cycleGarment(-1)}
                aria-label="Previous garment"
                className="p-1 hover:bg-ivory-muted text-obsidian cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => cycleGarment(1)}
                aria-label="Next garment"
                className="p-1 hover:bg-ivory-muted text-obsidian cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto space-y-1 pr-0.5">
            {visibleGarments.map((item) => {
              const isEquipped = equippedIds.includes(item.id);
              const prod = studioCatalogMap?.[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => equipGarment(item.id)}
                  className={`w-full text-left px-2.5 py-2 border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isEquipped
                      ? "bg-obsidian text-ivory border-obsidian"
                      : "bg-ivory-elevated/80 text-obsidian border-obsidian/10 hover:border-obsidian/35"
                  }`}
                >
                  <span className="text-xs font-medium truncate">
                    {item.label}
                  </span>
                  {prod && (
                    <span
                      className={`text-[11px] shrink-0 ${
                        isEquipped ? "text-champagne" : "text-titanium-dark"
                      }`}
                    >
                      ${Number(prod.price).toFixed(0)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Floating Outfit & Active Garment Dock */}
      <div className="space-y-2">
        {/* Mobile category & prev/next quick strip */}
        <div className="pointer-events-auto flex md:hidden items-center justify-between gap-2 bg-ivory/92 backdrop-blur-md border border-obsidian/12 px-2.5 py-1.5">
          <button
            type="button"
            onClick={() => cycleGarment(-1)}
            aria-label="Previous garment"
            className="p-1.5 bg-ivory-muted text-obsidian"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {STUDIO_CATEGORIES.filter((c) => c.genders.includes(activeGender)).map(
              (cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={`px-2 py-1 text-[10px] uppercase tracking-widest shrink-0 ${
                    activeCategory === cat.key
                      ? "bg-obsidian text-ivory"
                      : "text-titanium-dark"
                  }`}
                >
                  {cat.label}
                </button>
              )
            )}
          </div>
          <button
            type="button"
            onClick={() => cycleGarment(1)}
            aria-label="Next garment"
            className="p-1.5 bg-ivory-muted text-obsidian"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="pointer-events-auto bg-ivory/92 backdrop-blur-md border border-obsidian/14 px-4 py-3 shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Active Garment Details + Color Variants */}
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            {focusedAsset && (
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark">
                    {SLOT_LABELS[focusedAsset.slot] || focusedAsset.category}
                  </span>
                  {focusedProduct && !focusedProduct.in_stock && (
                    <span className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 bg-red-100 text-red-800">
                      Unavailable
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2.5">
                  {focusedProduct ? (
                    <Link
                      to={focusedProduct.detail_url}
                      className="font-editorial text-xl text-obsidian hover:underline truncate"
                    >
                      {focusedProduct.name}
                    </Link>
                  ) : (
                    <span className="font-editorial text-xl text-obsidian truncate">
                      {focusedAsset.label}
                    </span>
                  )}
                  {focusedProduct && (
                    <span className="text-sm font-medium text-obsidian">
                      ${focusedProduct.price}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Color Swatches */}
            {focusedAsset && availableColorNames.length > 0 && (
              <div className="flex items-center gap-2 pl-0 sm:pl-3 sm:border-l border-obsidian/12">
                <span className="text-[10px] uppercase tracking-[0.12em] text-titanium-dark">
                  {focusedColor?.name}
                </span>
                <div className="flex items-center gap-1.5">
                  {availableColorNames.map((colorName) => {
                    const swatch = COLOR_SWATCHES[colorName] || {
                      name: colorName,
                      hex: "#18191D",
                      secondaryHex: "#26282E",
                    };
                    const isSelected = focusedColor?.name === colorName;
                    return (
                      <button
                        key={colorName}
                        type="button"
                        aria-label={`Select color ${colorName}`}
                        title={colorName}
                        onClick={() => setGarmentColor(focusedAsset.id, swatch)}
                        className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                          isSelected
                            ? "border-obsidian ring-2 ring-champagne scale-110"
                            : "border-obsidian/25 hover:scale-105"
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Current Outfit Slot Pills + Actions */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5">
              {equippedIds.map((id) => {
                const g = GARMENT_MANIFEST[id];
                if (!g) return null;
                const isFocused = focusedAsset?.id === id;
                return (
                  <div
                    key={id}
                    className={`inline-flex items-center border text-[11px] ${
                      isFocused
                        ? "border-obsidian bg-champagne/40 text-obsidian"
                        : "border-obsidian/15 bg-ivory-elevated text-titanium-dark"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setFocusedAssetId(id)}
                      className="px-2 py-1 hover:text-obsidian cursor-pointer"
                    >
                      {SLOT_LABELS[g.slot]}
                    </button>
                    {g.slot === "outerwear" && (
                      <button
                        type="button"
                        onClick={removeOuterwear}
                        aria-label="Remove outerwear"
                        className="pr-1.5 text-titanium-dark hover:text-obsidian cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetOutfit}
              className="px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-titanium-dark hover:text-obsidian border border-obsidian/15 hover:border-obsidian transition-colors cursor-pointer"
            >
              Reset Outfit
            </button>

            <Button
              variant="primary"
              size="md"
              onClick={onOpenShopLook}
              className="shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-ice" />
              <span>
                Shop This Look
                {outfitTotal > 0 ? ` · $${outfitTotal.toFixed(0)}` : ""}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { PRESETS } from "../features/studio/config/collection";
import {
  COLOR_SWATCHES,
  DEFAULT_OUTFITS,
  TRY_ON_ASSETS,
} from "../features/studio/config/assetManifest";
import { MASTERS, outfitLayers } from "../features/studio/config/masters";
import { OutfitPhoto } from "../features/studio/scenes/OutfitPhoto";
import { useStudioStore } from "../features/studio/store/useStudioStore";
import { fetchStudioCatalog } from "../services/studioApi";
import { Button } from "../components/ui/Button";

const SLOT_ORDER = ["outerwear", "fullbody", "upper", "lower", "footwear"];

const GENDER_TABS = [
  { key: "all", label: "All" },
  { key: "men", label: "Men" },
  { key: "women", label: "Women" },
];

function applyPiece(outfit, item, colors) {
  const { gender, id, slot } = item;
  if (slot === "footwear") return { ...outfit, footwear: id };
  if (slot === "fullbody") {
    return {
      fullbody: id,
      upper: null,
      lower: null,
      outerwear: null,
      footwear: outfit.footwear,
    };
  }

  let next = outfit;
  if (outfit.fullbody) {
    next = { ...DEFAULT_OUTFITS[gender], footwear: outfit.footwear };
    for (const part of ["upper", "lower"]) {
      if (part === slot) continue;
      const restored = TRY_ON_ASSETS[next[part]];
      if (restored) colors[restored.id] = COLOR_SWATCHES[restored.defaultColor];
    }
  }
  const remove = slot === "outerwear" && next.outerwear === id;
  return { ...next, [slot]: remove ? null : id };
}

function buildPresetOutfit(gender, keys) {
  const colors = {};
  for (const item of Object.values(TRY_ON_ASSETS)) {
    colors[item.id] = COLOR_SWATCHES[item.defaultColor];
  }

  let outfit = { ...DEFAULT_OUTFITS[gender] };
  for (const key of keys) {
    const id = `${gender}_${key}`;
    const piece = TRY_ON_ASSETS[id];
    if (!piece) continue;
    outfit = applyPiece(outfit, piece, colors);
    colors[id] = COLOR_SWATCHES[piece.defaultColor];
  }

  const pieces = SLOT_ORDER.map((slot) => outfit[slot])
    .filter(Boolean)
    .map((id) => ({
      asset: TRY_ON_ASSETS[id],
      color: colors[id]?.name || TRY_ON_ASSETS[id]?.defaultColor || "",
    }))
    .filter((entry) => entry.asset);

  return {
    outfit,
    colors,
    pieces,
    layers: outfitLayers(outfit, colors, "front"),
  };
}

export function OutfitsPage() {
  const navigate = useNavigate();
  const selectGender = useStudioStore((s) => s.selectGender);
  const applyPreset = useStudioStore((s) => s.applyPreset);
  const [genderFilter, setGenderFilter] = useState("all");

  const { data: studioCatalog } = useQuery({
    queryKey: ["studio", "catalog"],
    queryFn: fetchStudioCatalog,
    staleTime: 60_000,
  });

  const byAssetId = studioCatalog?.by_asset_id || {};

  const looks = useMemo(() => {
    const genders = genderFilter === "all" ? ["men", "women"] : [genderFilter];
    return Object.entries(PRESETS).flatMap(([name, config]) =>
      genders
        .filter((gender) => Array.isArray(config[gender]) && config[gender].length > 0)
        .map((gender) => {
          const keys = config[gender];
          return {
            id: `${gender}-${name.toLowerCase().replaceAll(" ", "-")}`,
            name,
            gender,
            keys,
            ...buildPresetOutfit(gender, keys),
          };
        })
    );
  }, [genderFilter]);

  const handleTryOn = (look) => {
    selectGender(look.gender);
    applyPreset(look.keys);
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-obsidian/12 pb-6 mb-10">
        <div className="space-y-2">
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian leading-[1.06] tracking-tight">
            Outfits
          </h1>
          <p className="text-sm sm:text-base text-titanium-dark max-w-xl leading-relaxed">
            Ready-to-wear combinations built from our store. Load any look into
            the studio to swap colors or click a piece to pick your size.
          </p>
        </div>

        {/* Gender filter */}
        <div
          role="tablist"
          aria-label="Filter outfits by gender"
          className="inline-flex items-center border border-obsidian/15 bg-ivory-elevated p-1 self-start sm:self-auto shrink-0"
        >
          {GENDER_TABS.map((tab) => {
            const active = genderFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGenderFilter(tab.key)}
                className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors duration-150 cursor-pointer ${
                  active
                    ? "bg-obsidian text-ivory font-medium"
                    : "text-titanium-dark hover:text-obsidian"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count summary */}
      <p className="text-xs text-titanium-dark mb-6 tabular-nums">
        Showing {looks.length} {looks.length === 1 ? "outfit" : "outfits"}
      </p>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {looks.map((look) => {
          const master = MASTERS[look.gender];
          const pricedPieces = look.pieces.map((entry) => {
            const product = byAssetId[entry.asset.id];
            const numericPrice = product ? Number(product.price) : null;
            return { ...entry, product, numericPrice };
          });
          const hasAllPrices =
            pricedPieces.length > 0 &&
            pricedPieces.every((p) => Number.isFinite(p.numericPrice));
          const totalPrice = hasAllPrices
            ? pricedPieces.reduce((sum, p) => sum + p.numericPrice, 0)
            : null;

          return (
            <article
              key={look.id}
              className="group border border-obsidian/12 bg-ivory-elevated flex flex-col transition-all duration-200 hover:border-obsidian/35 hover:shadow-sm"
            >
              {/* Mannequin Preview */}
              <div className="relative h-88 sm:h-96 bg-ivory-muted border-b border-obsidian/8 flex items-center justify-center overflow-hidden py-4 px-6">
                <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] bg-ivory/92 text-obsidian border border-obsidian/12">
                  {look.gender === "men" ? "Men" : "Women"}
                </span>

                <div
                  role="img"
                  aria-label={`${look.name} ${look.gender} outfit preview`}
                  className="relative h-full max-w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  style={{ aspectRatio: `${master.width} / ${master.height}` }}
                >
                  <OutfitPhoto layers={look.layers} view="front" />
                </div>
              </div>

              {/* Details */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-obsidian/10">
                    <h2 className="font-editorial text-2xl font-normal text-obsidian leading-tight">
                      {look.name}
                    </h2>
                    {totalPrice !== null && (
                      <span className="text-sm font-medium text-obsidian tabular-nums shrink-0">
                        ${totalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <ul className="mt-3 divide-y divide-obsidian/6">
                    {pricedPieces.map(({ asset, color, product, numericPrice }) => {
                      const slug = product?.slug || asset.productSlug;
                      const label = product?.name || asset.label;
                      const href = slug
                        ? `/product/${slug}${color ? `?color=${encodeURIComponent(color)}` : ""}`
                        : null;

                      return (
                        <li
                          key={asset.id}
                          className="py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          {href ? (
                            <Link
                              to={href}
                              className="group/link flex items-center gap-1 min-w-0 text-titanium-dark hover:text-obsidian transition-colors"
                            >
                              <span className="truncate">{label}</span>
                              <ArrowUpRight className="w-3 h-3 shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                            </Link>
                          ) : (
                            <span className="truncate text-titanium-dark">
                              {label}
                            </span>
                          )}
                          {numericPrice !== null && (
                            <span className="text-obsidian tabular-nums shrink-0">
                              ${numericPrice.toFixed(2)}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => handleTryOn(look)}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Try on in studio</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

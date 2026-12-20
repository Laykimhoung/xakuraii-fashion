import { DEFAULT_OUTFITS, TRY_ON_ASSETS, studioPhoto } from "../studio/config/assetManifest";
import { MASTERS, outfitLayers } from "../studio/config/masters";
import { OutfitPhoto } from "../studio/scenes/OutfitPhoto";

export function StudioGalleryPhoto({ item, color, view, label }) {
  if (view === "rail") {
    return <img className="h-full w-full object-contain p-[12%]" src={studioPhoto(item.id, { name: color }, true)} alt={label} />;
  }

  const { gender, id, slot } = item;
  const { width, height } = MASTERS[gender];
  const outfit = { ...DEFAULT_OUTFITS[gender], [slot]: id };
  if (slot === "fullbody") {
    outfit.upper = null;
    outfit.lower = null;
  }
  const colors = {};
  for (const piece of Object.values(outfit)) {
    if (piece) colors[piece] = { name: piece === id ? color : TRY_ON_ASSETS[piece].defaultColor };
  }
  const layers = outfitLayers(outfit, colors, view);

  return (
    <span role="img" aria-label={label} className="relative mx-auto block h-[85%] max-w-full"
      style={{ aspectRatio: width / height }}>
      <OutfitPhoto layers={layers} view={view} />
    </span>
  );
}

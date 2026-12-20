import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { fetchStudioCatalog } from "../../../services/studioApi";
import { useUiStore } from "../../../store/useUiStore";
import { useStudioStore } from "../store/useStudioStore";
import "../studio.css";
import { MASTERS } from "../config/masters";
import { warmPhoto } from "../scenes/photoCache";
import { useExpandedStudio } from "./useExpandedStudio";
import { ShopLookDrawer } from "./ShopLookDrawer";
import { StudioHUD } from "./StudioHUD";

export function StylingStudioHero() {
  const [searchParams, setSearchParams] = useSearchParams();
  const applyTryOnDeepLink = useStudioStore((s) => s.applyTryOnDeepLink);
  const shopLookOpen = useUiStore((s) => s.shopLookOpen);
  const setShopLookOpen = useUiStore((s) => s.setShopLookOpen);

  const screen = useExpandedStudio(shopLookOpen);

  useEffect(() => {
    for (const { src } of Object.values(MASTERS)) warmPhoto(src);
  }, []);

  const { data } = useQuery({
    queryKey: ["studio", "catalog"],
    queryFn: fetchStudioCatalog,
    staleTime: 60_000,
  });

  useEffect(() => {
    const tryOnId = searchParams.get("tryOn");
    const colorName = searchParams.get("color");
    if (tryOnId) {
      applyTryOnDeepLink(tryOnId, colorName);
      const next = new URLSearchParams(searchParams);
      next.delete("tryOn");
      next.delete("color");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, applyTryOnDeepLink]);

  const studioCatalogMap = data?.by_asset_id || {};

  return (
    <div className="studio-host" ref={screen.root} data-expanded={screen.expanded}
      role={screen.expanded ? "dialog" : undefined} aria-modal={screen.expanded || undefined}
      aria-label={screen.expanded ? "Expanded styling studio" : undefined}
      data-lenis-prevent={screen.expanded ? "" : undefined}>
      <StudioHUD screen={screen}
        studioCatalogMap={studioCatalogMap}
        onOpenShopLook={() => setShopLookOpen(true)}
      />

      <ShopLookDrawer
        open={shopLookOpen}
        onClose={() => setShopLookOpen(false)}
        studioCatalogMap={studioCatalogMap}
      />
    </div>
  );
}

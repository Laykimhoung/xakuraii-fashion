import { lazy, Suspense, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { fetchStudioCatalog } from "../../../services/studioApi";
import { useUiStore } from "../../../store/useUiStore";
import { useStudioStore } from "../store/useStudioStore";
import { StudioFallback } from "../scenes/StudioFallback";
import { ShopLookDrawer } from "./ShopLookDrawer";
import { StudioHUD } from "./StudioHUD";

const LazyStudioCanvas = lazy(() =>
  import("../scenes/StudioCanvas").then((mod) => ({ default: mod.StudioCanvas }))
);

export function StylingStudioHero() {
  const [searchParams, setSearchParams] = useSearchParams();
  const applyTryOnDeepLink = useStudioStore((s) => s.applyTryOnDeepLink);
  const shopLookOpen = useUiStore((s) => s.shopLookOpen);
  const setShopLookOpen = useUiStore((s) => s.setShopLookOpen);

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
    <section
      aria-label="Interactive 3D Styling Studio"
      className="relative w-full h-[84vh] min-h-[580px] max-h-[860px] bg-[#F4F3EF] border-b border-[#18191D]/12 overflow-hidden"
    >
      <Suspense fallback={<StudioFallback reason="Loading 3D studio scene..." />}>
        <LazyStudioCanvas />
      </Suspense>

      <StudioHUD
        studioCatalogMap={studioCatalogMap}
        onOpenShopLook={() => setShopLookOpen(true)}
      />

      <ShopLookDrawer
        open={shopLookOpen}
        onClose={() => setShopLookOpen(false)}
        studioCatalogMap={studioCatalogMap}
      />
    </section>
  );
}

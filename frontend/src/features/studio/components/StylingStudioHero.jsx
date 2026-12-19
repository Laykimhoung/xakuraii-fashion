import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { fetchStudioCatalog } from "../../../services/studioApi";
import { useUiStore } from "../../../store/useUiStore";
import { useStudioStore } from "../store/useStudioStore";
import "../studio.css";
import { ShopLookDrawer } from "./ShopLookDrawer";
import { StudioHUD } from "./StudioHUD";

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
    <>
      <StudioHUD
        studioCatalogMap={studioCatalogMap}
        onOpenShopLook={() => setShopLookOpen(true)}
      />

      <ShopLookDrawer
        open={shopLookOpen}
        onClose={() => setShopLookOpen(false)}
        studioCatalogMap={studioCatalogMap}
      />
    </>
  );
}

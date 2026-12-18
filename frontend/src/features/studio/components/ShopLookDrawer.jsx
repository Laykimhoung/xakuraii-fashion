import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ExternalLink } from "lucide-react";
import { useCart } from "../../../hooks/useCart";
import { useUiStore } from "../../../store/useUiStore";
import { Button } from "../../../components/ui/Button";
import { Drawer } from "../../../components/ui/Drawer";
import { GARMENT_MANIFEST } from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";

export function ShopLookDrawer({ open, onClose, studioCatalogMap }) {
  const activeGender = useStudioStore((s) => s.activeGender);
  const outfit = useStudioStore((s) => s.outfits[activeGender]);
  const selectedColors = useStudioStore((s) => s.selectedColors);
  const { bulkAdd, isBulkAdding } = useCart();
  const addToast = useUiStore((s) => s.addToast);

  // Explicit customer-selected size per product ID (never auto-guessed)
  const [chosenSizes, setChosenSizes] = useState({});
  const [formError, setFormError] = useState("");

  const equippedEntries = useMemo(() => {
    const ids = [
      outfit.outerwear,
      outfit.fullbody,
      outfit.upper,
      outfit.lower,
      outfit.footwear,
    ].filter(Boolean);

    return ids.map((assetId) => {
      const manifest = GARMENT_MANIFEST[assetId];
      const product = studioCatalogMap?.[assetId] || null;
      const colorName =
        selectedColors[assetId]?.name || manifest?.defaultColor || "";
      const colorVariants =
        product?.variants?.filter(
          (v) => v.color_name.toLowerCase() === colorName.toLowerCase()
        ) || [];
      const fallbackVariants =
        colorVariants.length > 0 ? colorVariants : product?.variants || [];
      const selectedSize = product ? chosenSizes[product.id] || "" : "";
      const matchedVariant = fallbackVariants.find(
        (v) => v.size === selectedSize
      );

      return {
        assetId,
        manifest,
        product,
        colorName,
        variants: fallbackVariants,
        selectedSize,
        matchedVariant,
      };
    });
  }, [outfit, studioCatalogMap, selectedColors, chosenSizes]);

  const purchasableEntries = equippedEntries.filter(
    (entry) =>
      entry.product &&
      entry.product.in_stock &&
      entry.variants.some((v) => v.stock_quantity > 0)
  );

  const missingSizes = purchasableEntries.filter((e) => !e.matchedVariant);

  const lookTotal = purchasableEntries.reduce((sum, entry) => {
    const price = entry.matchedVariant
      ? Number(entry.matchedVariant.effective_price)
      : Number(entry.product.price);
    return sum + price;
  }, 0);

  const handleAddLook = async () => {
    setFormError("");
    if (!purchasableEntries.length) {
      setFormError("No in-stock pieces in this outfit.");
      return;
    }
    if (missingSizes.length > 0) {
      setFormError(
        `Please select a size for: ${missingSizes
          .map((m) => m.product.name)
          .join(", ")}`
      );
      return;
    }

    try {
      await bulkAdd(
        purchasableEntries.map((entry) => ({
          product_id: entry.product.id,
          variant_id: entry.matchedVariant.id,
          quantity: 1,
        }))
      );
      onClose();
    } catch (err) {
      setFormError(err.message || "Unable to add outfit to bag.");
      addToast(err.message || "Unable to add outfit to bag.", "error");
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Shop This Look"
      subtitle={`${activeGender === "men" ? "Men's" : "Women's"} 3D Studio Outfit · ${equippedEntries.length} pieces`}
      footer={
        <div className="space-y-3">
          {formError && (
            <div className="flex items-start gap-2 text-xs text-red-800 bg-red-50 border border-red-200 p-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="text-titanium-dark">Outfit Total</span>
            <span className="font-semibold text-obsidian">
              ${lookTotal.toFixed(2)}
            </span>
          </div>
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={isBulkAdding || purchasableEntries.length === 0}
            onClick={handleAddLook}
          >
            {isBulkAdding
              ? "Adding Outfit..."
              : `Add ${purchasableEntries.length} Pieces to Bag`}
          </Button>
          <p className="text-[11px] text-titanium-dark text-center">
            Select your preferred size for every garment before adding to bag.
          </p>
        </div>
      }
    >
      <div className="space-y-5">
        {equippedEntries.map((entry) => {
          const { assetId, manifest, product, colorName, variants, selectedSize } =
            entry;
          const isUnavailable =
            !product ||
            !product.in_stock ||
            variants.every((v) => v.stock_quantity <= 0);

          return (
            <div
              key={assetId}
              className="border border-obsidian/12 bg-ivory-elevated p-4 space-y-3"
            >
              <div className="flex gap-3.5">
                {product?.primary_image && (
                  <img
                    src={product.primary_image}
                    alt={product.name}
                    className="w-16 h-20 object-cover bg-ivory-muted shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark">
                        {manifest?.slot} · {colorName}
                      </p>
                      <h3 className="text-sm font-semibold text-obsidian">
                        {product ? product.name : manifest?.label}
                      </h3>
                    </div>
                    {product && (
                      <span className="text-sm font-medium text-obsidian">
                        ${product.price}
                      </span>
                    )}
                  </div>

                  {product && (
                    <Link
                      to={product.detail_url}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-widest text-titanium-dark hover:text-obsidian mt-1.5"
                    >
                      <span>Product Details</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>

              {isUnavailable ? (
                <p className="text-xs text-red-700">
                  Currently out of stock in {colorName || "this color"}.
                </p>
              ) : (
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-titanium-dark mb-1.5">
                    Select Size {selectedSize ? `(${selectedSize})` : "(Required)"}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {variants.map((variant) => {
                      const out = variant.stock_quantity <= 0;
                      const active = selectedSize === variant.size;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          disabled={out}
                          onClick={() => {
                            setFormError("");
                            setChosenSizes((prev) => ({
                              ...prev,
                              [product.id]: variant.size,
                            }));
                          }}
                          className={`min-w-9.5 px-2.5 py-1.5 text-xs border transition-colors cursor-pointer disabled:opacity-35 disabled:line-through disabled:cursor-not-allowed ${
                            active
                              ? "bg-obsidian text-ivory border-obsidian"
                              : "bg-ivory text-obsidian border-obsidian/20 hover:border-obsidian"
                          }`}
                        >
                          {variant.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Drawer>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Shirt, Heart, Minus, Plus, Ruler, ShoppingBag } from "lucide-react";
import { fetchProductBySlug } from "../services/productsApi";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useUiStore } from "../store/useUiStore";
import { TRY_ON_ASSETS } from "../features/studio/config/assetManifest";
import { StudioGalleryPhoto } from "../features/products/StudioGalleryPhoto";
import { ProductCard } from "../features/products/ProductCard";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { ErrorState, PriceDisplay } from "../components/ui/Feedback";
import { Skeleton } from "../components/ui/Skeleton";

export function ProductDetailPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const requested = params.get("color");
  const navigate = useNavigate();
  const { addItem, isAdding } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const addToast = useUiStore((s) => s.addToast);

  const { data: product, isLoading, isError, refetch } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug),
  });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [selectionError, setSelectionError] = useState("");

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    setSelectionError("");
    if (product?.available_colors?.length) {
      const firstAlt = (product.images?.[0]?.alt_text || "").toLowerCase();
      const matched = product.available_colors.find((c) => {
        const cn = c.name.toLowerCase();
        return firstAlt.endsWith(`— ${cn}`) || firstAlt.includes(`— ${cn} (front)`);
      });
      const colors = product.available_colors;
      const original = TRY_ON_ASSETS[product.studio_asset_id]?.defaultColor;
      const chosen = [requested, original, matched?.name].find(name => colors.some(c => c.name === name));
      setSelectedColor(chosen || colors[0].name);
    } else {
      setSelectedColor("");
    }
    setSelectedSize("");
  }, [product, requested]);

  const colorVariants = useMemo(() => {
    if (!product?.variants?.length) return [];
    if (!selectedColor) return product.variants;
    return product.variants.filter(
      (v) => v.color_name.toLowerCase() === selectedColor.toLowerCase()
    );
  }, [product, selectedColor]);

  const selectedVariant = useMemo(() => {
    if (!colorVariants.length) return null;
    if (!selectedSize) return null;
    return colorVariants.find((v) => v.size === selectedSize) || null;
  }, [colorVariants, selectedSize]);

  if (isLoading) {
    return (
      <div className="max-w-360 mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <Skeleton className="lg:col-span-7 aspect-3/4" />
        <div className="lg:col-span-5 space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-360 mx-auto px-4 sm:px-8 py-16">
        <ErrorState
          title="Product not found"
          description="This item may no longer be available."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const item = TRY_ON_ASSETS[product.studio_asset_id];
  const fitted = item?.supportedColors.includes(selectedColor);
  const images = fitted
    ? ["rail", "front", "side", "back"].map((view, index) => ({
        id: view, view, alt_text: product.name + " — " + selectedColor + " · " +
          ["Product", "Front", "Side", "Back"][index],
      }))
    : product.images?.length
    ? product.images
    : [{ id: 0, image_url: product.primary_image, alt_text: product.name }];
  const currentImg = images[activeImageIdx] || images[0];
  const saved = isWishlisted(product.id);

  const hasVariants = (product.variants?.length || 0) > 0;
  const maxStock = selectedVariant
    ? selectedVariant.stock_quantity
    : hasVariants
      ? 10
      : product.in_stock
        ? 10
        : 0;

  const displayPrice = selectedVariant
    ? selectedVariant.effective_price
    : product.price;

  const handleAddToBag = async () => {
    setSelectionError("");
    if (hasVariants && !selectedVariant) {
      setSelectionError("Please select your size before adding to bag.");
      return;
    }
    if (selectedVariant && selectedVariant.stock_quantity <= 0) {
      setSelectionError("This size is currently out of stock.");
      return;
    }
    try {
      await addItem({
        product_id: product.id,
        variant_id: selectedVariant ? selectedVariant.id : null,
        quantity,
      });
      addToast(`${product.name} added to bag.`, "success");
    } catch (err) {
      setSelectionError(err.message || "Could not add to bag.");
    }
  };

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-titanium-dark flex gap-2">
        <Link to="/" className="hover:text-obsidian">
          Home
        </Link>
        <span>/</span>
        <Link
          to={product.gender === "men" ? "/men" : product.gender === "women" ? "/women" : "/shop"}
          className="hover:text-obsidian capitalize"
        >
          {product.gender}
        </Link>
        <span>/</span>
        <span className="text-obsidian">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Image Gallery with Left Vertical Thumbnail Rail */}
        <div className="lg:col-span-6 xl:col-span-6 flex flex-col-reverse sm:flex-row gap-3 items-start justify-center">
          {images.length > 1 && (
            <div
              data-lenis-prevent
              className="flex sm:flex-col gap-2 w-full sm:w-18 shrink-0 overflow-x-auto sm:overflow-x-hidden sm:overflow-y-auto sm:max-h-[min(72vh,640px)] overscroll-contain pb-1 sm:pb-0"
              aria-label="Product views"
            >
              {images.map((img, idx) => {
                const isActive = idx === activeImageIdx;
                return (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={img.alt_text || `View ${idx + 1}`}
                    aria-pressed={isActive}
                    className={`group/thumb relative shrink-0 w-16 sm:w-full aspect-3/4 bg-ivory-muted overflow-hidden border transition-[border-color,opacity,transform] duration-150 cursor-pointer ${
                      isActive
                        ? "border-obsidian ring-1 ring-champagne opacity-100"
                        : "border-obsidian/10 opacity-65 hover:opacity-100 hover:border-obsidian/40"
                    }`}
                  >
                    {fitted ? (
                      <StudioGalleryPhoto item={item} color={selectedColor} view={img.view} label={img.alt_text} />
                    ) : <img
                      src={img.thumbnail_url || img.image_url}
                      alt={img.alt_text || `${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex-1 w-full max-w-lg">
            <div className="relative h-[min(72vh,640px)] w-full bg-ivory-muted overflow-hidden border border-obsidian/8 flex items-center justify-center">
              {fitted ? (
                <StudioGalleryPhoto item={item} color={selectedColor} view={currentImg.view} label={currentImg.alt_text} />
              ) : currentImg?.image_url && (
                <img
                  key={currentImg.image_url}
                  src={currentImg.image_url}
                  alt={currentImg.alt_text || product.name}
                  className="w-full h-full object-contain animate-fade-in"
                />
              )}
              {currentImg?.alt_text && images.length > 1 && (
                <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-ivory/90 backdrop-blur-sm border border-obsidian/10 text-[10px] uppercase tracking-[0.14em] text-obsidian">
                  {currentImg.alt_text.includes("—")
                    ? currentImg.alt_text.split("—").pop().trim()
                    : currentImg.view_type}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Product Info & Purchasing Controls */}
        <div className="lg:col-span-6 xl:col-span-6">
          <div className="lg:sticky lg:top-24 space-y-6">
          <div className="border-b border-obsidian/12 pb-5 space-y-2">
            <p className="text-[11px] uppercase tracking-[0.16em] text-titanium-dark">
              {product.collection || "Xakuraii Fashion"} — {product.category}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian leading-[1.08]">
              {product.name}
            </h1>
            <PriceDisplay
              price={displayPrice}
              compareAtPrice={product.compare_at_price}
              discountPercent={product.discount_percent}
              className="text-xl pt-1"
            />
          </div>

          <p className="text-sm text-titanium-dark leading-relaxed">
            {product.description}
          </p>

          {/* Color Selector (only shown when multiple colors exist) */}
          {product.available_colors?.length > 1 && (
            <div>
              <span className="block text-[11px] uppercase tracking-[0.14em] text-titanium-dark mb-2">
                Color — <strong className="text-obsidian">{selectedColor}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.available_colors.map((c) => {
                  const active = c.name === selectedColor;
                  return (
                    <button
                      key={c.name}
                      aria-pressed={active}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c.name);
                        setSelectedSize("");
                        setQuantity(1);
                        setSelectionError("");
                        if (fitted) return;
                        const colorLower = c.name.toLowerCase();
                        const matchingIdx = images.findIndex((im) => {
                          const alt = (im.alt_text || "").toLowerCase();
                          return (
                            alt.endsWith(`— ${colorLower}`) ||
                            alt.includes(`— ${colorLower} (front)`)
                          );
                        });
                        if (matchingIdx >= 0) {
                          setActiveImageIdx(matchingIdx);
                        }
                      }}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs border transition-[border-color,background-color] duration-150 cursor-pointer ${
                        active
                          ? "border-obsidian bg-champagne/25 text-obsidian font-medium"
                          : "border-obsidian/15 bg-transparent text-titanium-dark hover:border-obsidian/45"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-obsidian/25"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {colorVariants.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-titanium-dark">
                  Size {selectedSize ? `— ${selectedSize}` : "(Select)"}
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-obsidian underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {colorVariants.map((variant) => {
                  const out = variant.stock_quantity <= 0;
                  const active = selectedSize === variant.size;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={out}
                      onClick={() => {
                        setSelectedSize(variant.size);
                        setQuantity(1);
                        setSelectionError("");
                      }}
                      className={`min-w-11.5 px-3.5 py-2 text-xs border transition-colors cursor-pointer disabled:opacity-35 disabled:line-through disabled:cursor-not-allowed ${
                        active
                          ? "bg-obsidian text-ivory border-obsidian"
                          : "bg-ivory-elevated text-obsidian border-obsidian/20 hover:border-obsidian"
                      }`}
                    >
                      {variant.size}
                    </button>
                  );
                })}
              </div>
              {selectedVariant && (
                <p className="text-xs text-titanium-dark mt-2">
                  {selectedVariant.stock_quantity > 0
                    ? `${selectedVariant.stock_quantity} available in stock`
                    : "Out of stock"}
                </p>
              )}
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            {selectionError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                {selectionError}
              </p>
            )}

            <div className="flex items-stretch gap-3">
              <div className="inline-flex items-center border border-obsidian/25 bg-ivory-elevated">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-obsidian hover:bg-ivory-muted cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= maxStock}
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  className="px-3 py-2.5 text-obsidian hover:bg-ivory-muted disabled:opacity-35 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="flex-1"
                disabled={isAdding || !product.in_stock}
                onClick={handleAddToBag}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {!product.in_stock
                    ? "Unavailable"
                    : isAdding
                      ? "Adding..."
                      : "Add to Bag"}
                </span>
              </Button>

              <button
                type="button"
                onClick={() => toggle(product.id)}
                aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                className="px-4 border border-obsidian/25 bg-ivory-elevated hover:border-obsidian transition-colors cursor-pointer"
              >
                <Heart
                  className="w-4 h-4"
                  fill={saved ? "#18191D" : "none"}
                />
              </button>
            </div>

            {product.studio_asset_id && (
              <Button
                variant="champagne"
                size="md"
                className="w-full"
                onClick={() =>
                  navigate(
                    `/?tryOn=${encodeURIComponent(product.studio_asset_id)}${
                      selectedColor ? `&color=${encodeURIComponent(selectedColor)}` : ""
                    }`
                  )
                }
              >
                <Shirt className="w-4 h-4" />
                <span>View in Studio</span>
              </Button>
            )}
          </div>

          {/* Material & Care Specifications */}
          {(product.material_info || product.care_info) && (
            <div className="border-t border-obsidian/12 pt-5 space-y-3 text-xs">
              {product.material_info && (
                <div>
                  <span className="uppercase tracking-[0.12em] text-titanium-dark block mb-0.5">
                    Fabrication
                  </span>
                  <p className="text-obsidian leading-relaxed">{product.material_info}</p>
                </div>
              )}
              {product.care_info && (
                <div>
                  <span className="uppercase tracking-[0.12em] text-titanium-dark block mb-0.5">
                    Care
                  </span>
                  <p className="text-obsidian leading-relaxed">{product.care_info}</p>
                </div>
              )}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {product.related_products?.length > 0 && (
        <section className="border-t border-obsidian/12 pt-14">
          <h2 className="font-editorial text-3xl text-obsidian mb-8">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
            {product.related_products.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      <Modal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title="Size Guide"
      >
        <div className="space-y-4 text-xs text-titanium-dark">
          <p>
            Relaxed modern fit. Order your usual size, or size down for a closer
            look.
          </p>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-obsidian/15 text-obsidian">
                <th className="py-2">Size</th>
                <th className="py-2">Chest (cm)</th>
                <th className="py-2">Waist (cm)</th>
                <th className="py-2">EU</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              <tr><td className="py-2 font-medium text-obsidian">XS</td><td>86–90</td><td>70–74</td><td>44</td></tr>
              <tr><td className="py-2 font-medium text-obsidian">S</td><td>91–95</td><td>75–79</td><td>46</td></tr>
              <tr><td className="py-2 font-medium text-obsidian">M</td><td>96–101</td><td>80–85</td><td>48</td></tr>
              <tr><td className="py-2 font-medium text-obsidian">L</td><td>102–107</td><td>86–91</td><td>50</td></tr>
              <tr><td className="py-2 font-medium text-obsidian">XL</td><td>108–114</td><td>92–98</td><td>52</td></tr>
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}

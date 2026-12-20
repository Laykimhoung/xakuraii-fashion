import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Shirt, Heart, Minus, Plus, Ruler, ShoppingBag } from "lucide-react";
import { fetchProductBySlug } from "../services/productsApi";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useUiStore } from "../store/useUiStore";
import { ProductCard } from "../features/products/ProductCard";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { ErrorState, PriceDisplay } from "../components/ui/Feedback";
import { Skeleton } from "../components/ui/Skeleton";

export function ProductDetailPage() {
  const { slug } = useParams();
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
      setSelectedColor(product.available_colors[0].name);
    } else {
      setSelectedColor("");
    }
    setSelectedSize("");
  }, [product]);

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
          title="Garment not found"
          description="This piece may have been archived or moved."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const images = product.images?.length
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
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-20">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-3/4 bg-ivory-muted overflow-hidden">
            {currentImg?.image_url && (
              <img
                src={currentImg.image_url}
                alt={currentImg.alt_text || product.name}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-3/4 bg-ivory-muted overflow-hidden border-2 cursor-pointer ${
                    idx === activeImageIdx
                      ? "border-obsidian"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.thumbnail_url || img.image_url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchasing Controls */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 space-y-6">
          <div className="border-b border-obsidian/12 pb-5 space-y-2">
            <p className="text-[11px] uppercase tracking-[0.16em] text-titanium-dark">
              {product.collection || "XakuFashion Atelier"} — {product.category}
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

          {/* Color Selector */}
          {product.available_colors?.length > 0 && (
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
                      type="button"
                      onClick={() => {
                        setSelectedColor(c.name);
                        setSelectedSize("");
                        setQuantity(1);
                        setSelectionError("");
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
            Complementary Pieces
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
        title="Atelier Size Guide"
      >
        <div className="space-y-4 text-xs text-titanium-dark">
          <p>
            Measurements correspond to relaxed architectural tailoring. Select
            your true size for intended studio drape.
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

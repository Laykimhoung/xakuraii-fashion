import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "../hooks/useCart";
import { fetchProducts } from "../services/productsApi";
import { ProductCard } from "../features/products/ProductCard";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";

export function CartPage() {
  const { cart, isLoading, updateQuantity, removeItem, clearBag } = useCart();
  const navigate = useNavigate();

  const subtotalNum = Number(cart.subtotal || 0);
  const threshold = Number(cart.free_shipping_threshold || 50);
  const remaining = Math.max(0, threshold - subtotalNum);
  const progressPct = Math.min(100, (subtotalNum / threshold) * 100);

  const suggestionsQuery = useQuery({
    queryKey: ["products", "cart-suggestions"],
    queryFn: () => fetchProducts({ featured: "true", page_size: 4 }),
    enabled: !isLoading && cart.items.length === 0,
  });

  const suggestions = suggestionsQuery.data?.results || [];

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-obsidian/12 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-px bg-champagne" aria-hidden="true" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
              XakuFashion Bag
            </p>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian leading-[1.05]">
            Shopping Bag
          </h1>
        </div>

        <div className="flex items-center gap-5">
          {cart.items.length > 0 && (
            <>
              <span className="text-xs text-titanium-dark tabular-nums">
                {cart.item_count} {cart.item_count === 1 ? "piece" : "pieces"}
              </span>
              <button
                type="button"
                onClick={() => clearBag()}
                className="text-xs uppercase tracking-[0.12em] text-titanium-dark hover:text-obsidian underline underline-offset-4 cursor-pointer transition-colors"
              >
                Clear bag
              </button>
            </>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
          <Skeleton className="lg:col-span-4 h-80 w-full" />
        </div>
      ) : cart.items.length === 0 ? (
        <div className="space-y-16">
          <div className="bg-ivory-elevated border border-obsidian/10 p-10 sm:p-16 text-center space-y-5">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-obsidian text-champagne mx-auto">
              <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian">
              Your bag is currently empty
            </h2>
            <p className="text-sm text-titanium-dark max-w-md mx-auto leading-relaxed">
              Add garments from the catalog or build a complete outfit inside our
              interactive styling studio.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Button variant="primary" size="lg" onClick={() => navigate("/shop")}>
                Explore Catalog
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate("/")}>
                Open Studio
              </Button>
            </div>
          </div>

          {suggestions.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-end justify-between border-b border-obsidian/10 pb-4">
                <h3 className="font-editorial text-2xl sm:text-3xl text-obsidian">
                  Popular right now
                </h3>
                <Link
                  to="/shop"
                  className="text-xs uppercase tracking-[0.14em] text-obsidian hover:underline underline-offset-4 decoration-champagne"
                >
                  Shop all
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
                {suggestions.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Shipping Progress + Modern Item Cards */}
          <div className="lg:col-span-8 space-y-5">
            {/* Free Shipping Meter */}
            <div className="bg-ivory-elevated border border-obsidian/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Truck
                  className={`w-4.5 h-4.5 shrink-0 ${
                    remaining === 0 ? "text-champagne-deep" : "text-obsidian"
                  }`}
                  strokeWidth={1.6}
                />
                <p className="text-xs sm:text-sm text-obsidian tabular-nums">
                  {remaining === 0
                    ? "Complimentary standard courier unlocked."
                    : `Add $${remaining.toFixed(2)} more to unlock free standard shipping.`}
                </p>
              </div>
              <div className="w-full sm:w-44 h-1.5 bg-ivory-muted overflow-hidden shrink-0">
                <div
                  className={`h-full transition-[width] duration-300 ease-out ${
                    remaining === 0 ? "bg-champagne-deep" : "bg-obsidian"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Item Cards */}
            <ul className="space-y-4">
              {cart.items.map((item) => (
                <li
                  key={item.id}
                  className="bg-ivory-elevated border border-obsidian/10 p-4 sm:p-5 flex gap-4 sm:gap-6 transition-colors hover:border-obsidian/25"
                >
                  <Link
                    to={`/product/${item.product_slug}`}
                    className="shrink-0 w-24 sm:w-28 aspect-3/4 bg-ivory-muted overflow-hidden border border-obsidian/6"
                  >
                    <img
                      src={item.product_image}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <Link
                          to={`/product/${item.product_slug}`}
                          className="font-editorial text-2xl sm:text-[1.7rem] text-obsidian hover:underline underline-offset-4 decoration-champagne leading-tight block truncate"
                        >
                          {item.product_name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-titanium-dark">
                          {item.color_name && (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-ivory border border-obsidian/10 text-obsidian">
                              {item.color_hex && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-obsidian/20"
                                  style={{ backgroundColor: item.color_hex }}
                                />
                              )}
                              {item.color_name}
                            </span>
                          )}
                          {item.size && (
                            <span className="px-2 py-0.5 bg-ivory border border-obsidian/10 text-obsidian">
                              Size {item.size}
                            </span>
                          )}
                          <span className="tabular-nums">
                            ${item.unit_price} each
                          </span>
                        </div>
                        {item.studio_asset_id && (
                          <Link
                            to={`/?tryOn=${encodeURIComponent(item.studio_asset_id)}`}
                            className="inline-flex items-center gap-1.5 text-[11px] text-titanium-dark hover:text-obsidian pt-0.5 transition-colors"
                          >
                            <Shirt className="w-3.5 h-3.5 text-champagne-deep" />
                            <span>Preview in Studio</span>
                          </Link>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.product_name}`}
                        className="p-2 text-titanium-dark hover:text-obsidian hover:bg-ivory-muted/70 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                      </button>
                    </div>

                    {!item.is_available && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-1.5">
                        {item.max_available === 0
                          ? "Out of stock — please remove this item."
                          : `Only ${item.max_available} remaining in stock.`}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-obsidian/8">
                      <div className="inline-flex items-center border border-obsidian/18 bg-ivory">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQuantity({
                              lineId: item.id,
                              quantity: item.quantity - 1,
                            })
                          }
                          className="p-2 hover:bg-ivory-muted transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={item.quantity >= item.max_available}
                          onClick={() =>
                            updateQuantity({
                              lineId: item.id,
                              quantity: item.quantity + 1,
                            })
                          }
                          className="p-2 hover:bg-ivory-muted disabled:opacity-35 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-lg font-medium text-obsidian tabular-nums">
                        ${item.line_subtotal}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: High-Contrast Obsidian Order Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-obsidian text-ivory p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-titanium/20 pb-4">
                <h2 className="font-editorial text-2xl sm:text-3xl font-normal">
                  Order Summary
                </h2>
                <span className="text-[11px] uppercase tracking-[0.14em] text-champagne tabular-nums">
                  {cart.item_count} {cart.item_count === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="space-y-3 text-sm tabular-nums">
                <div className="flex justify-between text-titanium">
                  <span>Subtotal</span>
                  <span className="text-ivory">${cart.subtotal}</span>
                </div>
                <div className="flex justify-between text-titanium">
                  <span>Standard Courier</span>
                  <span className="text-ivory">
                    {Number(cart.estimated_shipping) === 0
                      ? "Complimentary"
                      : `$${cart.estimated_shipping}`}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline pt-4 border-t border-titanium/20 tabular-nums">
                <span className="text-xs uppercase tracking-[0.14em] text-champagne">
                  Estimated Total
                </span>
                <span className="font-editorial text-3xl text-ivory">
                  ${cart.total}
                </span>
              </div>

              <div className="space-y-3 pt-1">
                <Button
                  variant="champagne"
                  size="lg"
                  className="w-full"
                  disabled={cart.has_unavailable_items}
                  onClick={() => navigate("/checkout")}
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <Link
                  to="/shop"
                  className="block text-center text-[11px] uppercase tracking-[0.14em] text-titanium hover:text-ivory transition-colors py-1"
                >
                  Continue Shopping
                </Link>
              </div>

              <div className="pt-4 border-t border-titanium/15 space-y-2 text-[11px] text-titanium">
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-champagne shrink-0" />
                  <span>Fast courier across Phnom Penh &amp; provinces</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-champagne shrink-0" />
                  <span>Stock &amp; totals verified securely at checkout</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

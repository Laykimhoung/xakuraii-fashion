import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/Feedback";

export function CartPage() {
  const { cart, isLoading, updateQuantity, removeItem, clearBag } = useCart();
  const navigate = useNavigate();

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <div className="border-b border-[#18191D]/12 pb-5 mb-8 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6068]">
            WEARSPACE Atelier
          </p>
          <h1 className="font-editorial text-4xl font-normal text-[#18191D] mt-1">
            Shopping Bag
          </h1>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={() => clearBag()}
            className="text-xs uppercase tracking-[0.12em] text-[#5C6068] hover:text-[#18191D] underline underline-offset-4 cursor-pointer"
          >
            Clear bag
          </button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5C6068]">Loading shopping bag...</p>
      ) : cart.items.length === 0 ? (
        <EmptyState
          title="Your shopping bag is empty"
          description="Explore our architectural garments or assemble an outfit in the 3D Styling Studio."
          actionLabel="Browse Catalog"
          onAction={() => navigate("/shop")}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 divide-y divide-[#18191D]/12 border-t border-b border-[#18191D]/12">
            {cart.items.map((item) => (
              <div key={item.id} className="py-6 flex gap-5">
                <Link to={`/product/${item.product_slug}`} className="shrink-0">
                  <img
                    src={item.product_image}
                    alt={item.product_name}
                    className="w-24 h-32 object-cover bg-[#E9E7E0]"
                  />
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        to={`/product/${item.product_slug}`}
                        className="font-editorial text-2xl text-[#18191D] hover:underline"
                      >
                        {item.product_name}
                      </Link>
                      <p className="text-xs text-[#5C6068] mt-1">
                        {item.color_name || "Standard"}{" "}
                        {item.size ? `· Size ${item.size}` : ""}
                      </p>
                      <p className="text-xs text-[#5C6068] mt-0.5">
                        Unit price: ${item.unit_price}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.product_name}`}
                      className="text-[#5C6068] hover:text-[#18191D] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {!item.is_available && (
                    <p className="text-xs text-red-700 mt-2">
                      {item.max_available === 0
                        ? "Out of stock — please remove this item."
                        : `Only ${item.max_available} remaining in stock.`}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-4">
                    <div className="inline-flex items-center border border-[#18191D]/20 bg-[#FAF9F6]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity({
                            lineId: item.id,
                            quantity: item.quantity - 1,
                          })
                        }
                        className="p-2 hover:bg-[#E9E7E0] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3.5 text-xs font-medium">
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
                        className="p-2 hover:bg-[#E9E7E0] disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-base font-medium text-[#18191D]">
                      ${item.line_subtotal}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 bg-[#FAF9F6] border border-[#18191D]/12 p-6 h-fit space-y-5">
            <h2 className="font-editorial text-2xl text-[#18191D]">
              Order Summary
            </h2>
            <div className="space-y-2.5 text-sm border-b border-[#18191D]/10 pb-4">
              <div className="flex justify-between text-[#5C6068]">
                <span>Subtotal ({cart.item_count} items)</span>
                <span>${cart.subtotal}</span>
              </div>
              <div className="flex justify-between text-[#5C6068]">
                <span>Estimated standard shipping</span>
                <span>
                  {Number(cart.estimated_shipping) === 0
                    ? "Complimentary"
                    : `$${cart.estimated_shipping}`}
                </span>
              </div>
            </div>
            <div className="flex justify-between font-semibold text-base text-[#18191D]">
              <span>Estimated Total</span>
              <span>${cart.total}</span>
            </div>
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={cart.has_unavailable_items}
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}

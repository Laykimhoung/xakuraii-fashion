import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../../hooks/useCart";
import { useUiStore } from "../../store/useUiStore";
import { Button } from "../ui/Button";
import { Drawer } from "../ui/Drawer";

export function CartDrawer() {
  const open = useUiStore((s) => s.cartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const { cart, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const subtotalNum = Number(cart.subtotal || 0);
  const threshold = Number(cart.free_shipping_threshold || 250);
  const remaining = Math.max(0, threshold - subtotalNum);
  const progressPct = Math.min(100, (subtotalNum / threshold) * 100);

  return (
    <Drawer
      open={open}
      onClose={closeCart}
      title="Shopping Bag"
      subtitle={`${cart.item_count} ${cart.item_count === 1 ? "piece" : "pieces"}`}
      footer={
        cart.items.length > 0 && (
          <div className="space-y-4">
            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-titanium-dark">
                <span>Subtotal</span>
                <span>${cart.subtotal}</span>
              </div>
              <div className="flex justify-between text-titanium-dark">
                <span>Estimated standard shipping</span>
                <span>
                  {Number(cart.estimated_shipping) === 0
                    ? "Complimentary"
                    : `$${cart.estimated_shipping}`}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-obsidian pt-2.5 border-t border-obsidian/10">
                <span>Total</span>
                <span>${cart.total}</span>
              </div>
            </div>

            {cart.has_unavailable_items && (
              <p className="text-xs text-red-700">
                One or more pieces exceed available stock. Adjust quantities before
                checkout.
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                onClick={() => {
                  closeCart();
                  navigate("/cart");
                }}
              >
                View Bag
              </Button>
              <Button
                variant="primary"
                disabled={cart.has_unavailable_items}
                onClick={() => {
                  closeCart();
                  navigate("/checkout");
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
        )
      }
    >
      {cart.items.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <div
            className="w-8 h-px bg-champagne mx-auto mb-2"
            aria-hidden="true"
          />
          <p className="font-editorial text-2xl text-obsidian">
            Your bag is empty
          </p>
          <p className="text-sm text-titanium-dark max-w-xs mx-auto leading-relaxed">
            Style an outfit in the studio or explore our latest garments.
          </p>
          <div className="pt-2">
            <Button
              variant="primary"
              onClick={() => {
                closeCart();
                navigate("/shop");
              }}
            >
              Explore Catalog
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Free shipping progress */}
          <div className="bg-ivory-elevated border border-obsidian/10 p-3.5">
            <p className="text-xs text-obsidian tabular-nums">
              {remaining === 0
                ? "Complimentary standard courier unlocked."
                : `Add $${remaining.toFixed(2)} more for complimentary standard shipping.`}
            </p>
            <div className="mt-2.5 h-1 bg-ivory-muted overflow-hidden">
              <div
                className={`h-full transition-[width] duration-300 ease-out ${
                  remaining === 0 ? "bg-champagne-deep" : "bg-obsidian"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <ul className="divide-y divide-obsidian/10">
            {cart.items.map((item) => (
              <li key={item.id} className="py-4 flex gap-3.5">
                <Link
                  to={`/product/${item.product_slug}`}
                  onClick={closeCart}
                  className="shrink-0 overflow-hidden bg-ivory-muted"
                >
                  <img
                    src={item.product_image}
                    alt={item.product_name}
                    className="w-20 h-24 object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.product_slug}`}
                      onClick={closeCart}
                      className="text-sm font-medium text-obsidian hover:underline truncate"
                    >
                      {item.product_name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.product_name}`}
                      className="text-titanium-dark hover:text-obsidian transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </div>

                  {(item.color_name || item.size) && (
                    <p className="text-xs text-titanium-dark mt-0.5">
                      {[item.color_name, item.size ? `Size ${item.size}` : ""]
                        .filter(Boolean)
                        .join(" — ")}
                    </p>
                  )}

                  {!item.is_available && (
                    <p className="text-[11px] text-red-700 mt-1">
                      {item.max_available === 0
                        ? "Out of stock"
                        : `Only ${item.max_available} left`}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-obsidian/18 bg-ivory-elevated">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity({
                            lineId: item.id,
                            quantity: item.quantity - 1,
                          })
                        }
                        className="p-1.5 text-obsidian hover:bg-ivory-muted transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium tabular-nums">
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
                        className="p-1.5 text-obsidian hover:bg-ivory-muted disabled:opacity-35 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-medium text-obsidian tabular-nums">
                      ${item.line_subtotal}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}

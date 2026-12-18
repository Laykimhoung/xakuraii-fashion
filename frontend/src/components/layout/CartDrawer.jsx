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
            <div className="space-y-1.5 text-sm">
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
              <div className="flex justify-between font-semibold text-obsidian pt-2 border-t border-obsidian/12">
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
          <p className="font-editorial text-2xl text-obsidian">
            Your bag is empty
          </p>
          <p className="text-sm text-titanium-dark max-w-xs mx-auto">
            Style an architectural look in the 3D studio or browse seasonal pieces.
          </p>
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
      ) : (
        <div className="space-y-5">
          {/* Free shipping progress */}
          <div className="bg-ivory-elevated border border-obsidian/10 p-3.5">
            <p className="text-xs text-obsidian">
              {remaining === 0
                ? "Complimentary standard courier unlocked."
                : `Add $${remaining.toFixed(2)} more for complimentary standard shipping.`}
            </p>
            <div className="mt-2 h-1 bg-ivory-muted overflow-hidden">
              <div
                className="h-full bg-obsidian transition-all duration-300"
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
                  className="shrink-0"
                >
                  <img
                    src={item.product_image}
                    alt={item.product_name}
                    className="w-20 h-24 object-cover bg-ivory-muted"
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
                      className="text-titanium-dark hover:text-obsidian cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {(item.color_name || item.size) && (
                    <p className="text-xs text-titanium-dark mt-0.5">
                      {item.color_name} {item.size ? `· Size ${item.size}` : ""}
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
                    <div className="inline-flex items-center border border-obsidian/20 bg-ivory-elevated">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity({
                            lineId: item.id,
                            quantity: item.quantity - 1,
                          })
                        }
                        className="p-1.5 text-obsidian hover:bg-ivory-muted cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium">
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
                        className="p-1.5 text-obsidian hover:bg-ivory-muted disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-medium text-obsidian">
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

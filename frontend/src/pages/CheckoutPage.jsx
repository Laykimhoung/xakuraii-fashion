import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { fetchAddresses } from "../services/addressesApi";
import { submitCheckout } from "../services/ordersApi";
import { useUiStore } from "../store/useUiStore";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { EmptyState } from "../components/ui/Feedback";

const COUNTRY_OPTIONS = [
  { value: "cam", label: "Cambodia" },
  { value: "uk", label: "United Kingdom" },
  { value: "us", label: "United States of America" },
];

const EMPTY_ADDR = {
  name: "",
  address1: "",
  address2: "",
  zip_code: "",
  city: "",
  country: "cam",
};

export function CheckoutPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const addressesQuery = useQuery({
    queryKey: ["addresses"],
    queryFn: fetchAddresses,
    enabled: isAuthenticated,
  });

  const addresses = useMemo(() => addressesQuery.data || [], [addressesQuery.data]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDR);
  const [billingSame, setBillingSame] = useState(true);
  const [billingAddress, setBillingAddress] = useState(EMPTY_ADDR);
  const [deliveryMethod, setDeliveryMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === null && !useNewAddress) {
      setSelectedAddressId(addresses[0].id);
    } else if (addresses.length === 0 && !addressesQuery.isLoading) {
      setUseNewAddress(true);
    }
  }, [addresses, addressesQuery.isLoading, selectedAddressId, useNewAddress]);

  const checkoutMutation = useMutation({
    mutationFn: submitCheckout,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      addToast("Order confirmed.", "success");
      navigate(`/orders/${data.order.id}?confirmed=1`, { replace: true });
    },
    onError: (err) => {
      setFormError(err.message || "Checkout could not be completed.");
    },
  });

  if (authLoading) {
    return (
      <div className="max-w-280 mx-auto px-4 py-16 text-sm text-titanium-dark">
        Preparing checkout...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-190 mx-auto px-4 sm:px-8 py-16 text-center space-y-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
          Client Verification
        </p>
        <h1 className="font-editorial text-4xl text-obsidian">
          Sign in to complete your order
        </h1>
        <p className="text-sm text-titanium-dark max-w-md mx-auto">
          Your shopping bag items are preserved automatically when you sign in
          or create an account.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/login?next=/checkout">
            <Button variant="primary" size="lg">
              Sign In
            </Button>
          </Link>
          <Link to="/register?next=/checkout">
            <Button variant="secondary" size="lg">
              Create Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-280 mx-auto px-4 py-16">
        <EmptyState
          title="Your bag is empty"
          description="Add pieces to your bag before checking out."
          actionLabel="Return to Shop"
          onAction={() => navigate("/shop")}
        />
      </div>
    );
  }

  const shippingFee =
    deliveryMethod === "express"
      ? Number(cart.express_shipping_cost || 28)
      : Number(cart.standard_shipping_cost || 0);
  const estimatedTotal = Number(cart.subtotal || 0) + shippingFee;

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setFormError("");

    const payload = {
      delivery_method: deliveryMethod,
      payment_method: paymentMethod,
      billing_same_as_shipping: billingSame,
    };

    if (useNewAddress || !selectedAddressId) {
      payload.shipping_address = newAddress;
    } else {
      payload.shipping_address_id = selectedAddressId;
    }

    if (!billingSame) {
      payload.billing_address = billingAddress;
    }

    checkoutMutation.mutate(payload);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <div className="border-b border-obsidian/12 pb-5 mb-10 space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-px bg-champagne" aria-hidden="true" />
          <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
            XakuFashion Atelier
          </p>
        </div>
        <h1 className="font-editorial text-4xl font-normal text-obsidian leading-[1.05]">
          Checkout
        </h1>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-7 space-y-10">
          {/* 1. Shipping Address */}
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl text-obsidian">
              1. Shipping Address
            </h2>

            {addresses.length > 0 && (
              <div className="space-y-2.5">
                {addresses.map((addr) => {
                  const active = !useNewAddress && selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setUseNewAddress(false);
                        setSelectedAddressId(addr.id);
                      }}
                      className={`w-full text-left p-4 border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        active
                          ? "border-obsidian bg-champagne/18"
                          : "border-obsidian/15 bg-transparent hover:border-obsidian/40"
                      }`}
                    >
                      <div className="text-sm">
                        <p className="font-medium text-obsidian">{addr.name}</p>
                        <p className="text-titanium-dark">
                          {addr.address1}
                          {addr.address2 ? `, ${addr.address2}` : ""}
                        </p>
                        <p className="text-titanium-dark">
                          {addr.city}, {addr.zip_code} · {addr.country_display}
                        </p>
                      </div>
                      {active && <Check className="w-4 h-4 text-obsidian" />}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setUseNewAddress(!useNewAddress)}
                  className="text-xs uppercase tracking-[0.12em] text-obsidian underline underline-offset-4 cursor-pointer pt-1"
                >
                  {useNewAddress ? "Use a saved address" : "+ Add a new address"}
                </button>
              </div>
            )}

            {useNewAddress && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-ivory-elevated border border-obsidian/12 p-5">
                <div className="sm:col-span-2">
                  <Input
                    id="ship-name"
                    label="Recipient Full Name"
                    required
                    value={newAddress.name}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, name: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    id="ship-addr1"
                    label="Address Line 1"
                    required
                    value={newAddress.address1}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, address1: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    id="ship-addr2"
                    label="Address Line 2 (Optional)"
                    value={newAddress.address2}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, address2: e.target.value })
                    }
                  />
                </div>
                <Input
                  id="ship-city"
                  label="City"
                  required
                  value={newAddress.city}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, city: e.target.value })
                  }
                />
                <Input
                  id="ship-zip"
                  label="ZIP / Postal Code"
                  required
                  value={newAddress.zip_code}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, zip_code: e.target.value })
                  }
                />
                <div className="sm:col-span-2">
                  <label
                    htmlFor="ship-country"
                    className="block text-[11px] uppercase tracking-[0.12em] text-titanium-dark mb-1.5 font-medium"
                  >
                    Country
                  </label>
                  <select
                    id="ship-country"
                    value={newAddress.country}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, country: e.target.value })
                    }
                    className="w-full bg-ivory-elevated border border-obsidian/20 px-3.5 py-2.5 text-sm outline-none"
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-obsidian cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={billingSame}
                onChange={(e) => setBillingSame(e.target.checked)}
              />
              <span>Billing address is the same as shipping address</span>
            </label>

            {!billingSame && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-ivory-elevated border border-obsidian/12 p-5">
                <div className="sm:col-span-2">
                  <Input
                    id="bill-name"
                    label="Billing Full Name"
                    required
                    value={billingAddress.name}
                    onChange={(e) =>
                      setBillingAddress({ ...billingAddress, name: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    id="bill-addr1"
                    label="Billing Address Line 1"
                    required
                    value={billingAddress.address1}
                    onChange={(e) =>
                      setBillingAddress({
                        ...billingAddress,
                        address1: e.target.value,
                      })
                    }
                  />
                </div>
                <Input
                  id="bill-city"
                  label="City"
                  required
                  value={billingAddress.city}
                  onChange={(e) =>
                    setBillingAddress({ ...billingAddress, city: e.target.value })
                  }
                />
                <Input
                  id="bill-zip"
                  label="ZIP / Postal Code"
                  required
                  value={billingAddress.zip_code}
                  onChange={(e) =>
                    setBillingAddress({
                      ...billingAddress,
                      zip_code: e.target.value,
                    })
                  }
                />
                <div className="sm:col-span-2">
                  <select
                    aria-label="Billing country"
                    value={billingAddress.country}
                    onChange={(e) =>
                      setBillingAddress({
                        ...billingAddress,
                        country: e.target.value,
                      })
                    }
                    className="w-full bg-ivory-elevated border border-obsidian/20 px-3.5 py-2.5 text-sm outline-none"
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </section>

          {/* 2. Delivery Option */}
          <section className="space-y-3">
            <h2 className="font-editorial text-2xl text-obsidian">
              2. Delivery Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: "standard",
                  title: "Standard Courier",
                  desc: "3–5 business days",
                  cost:
                    Number(cart.standard_shipping_cost) === 0
                      ? "Complimentary"
                      : `$${cart.standard_shipping_cost}`,
                },
                {
                  id: "express",
                  title: "Express Atelier Delivery",
                  desc: "1–2 business days priority",
                  cost: `$${cart.express_shipping_cost}`,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliveryMethod(opt.id)}
                  className={`p-4 border text-left transition-colors cursor-pointer ${
                    deliveryMethod === opt.id
                      ? "border-obsidian bg-champagne/18"
                      : "border-obsidian/15 hover:border-obsidian/40"
                  }`}
                >
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span>{opt.title}</span>
                    <span>{opt.cost}</span>
                  </div>
                  <p className="text-xs text-titanium-dark mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </section>

          {/* 3. Payment Method (COD / Simulated Demo) */}
          <section className="space-y-3">
            <h2 className="font-editorial text-2xl text-obsidian">
              3. Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: "cod",
                  title: "Cash on Delivery",
                  desc: "Pay in person when your parcel arrives.",
                },
                {
                  id: "simulated_card",
                  title: "Simulated Studio Pay",
                  desc: "Academic demonstration instant settlement (no real card details collected).",
                },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-4 border text-left transition-colors cursor-pointer ${
                    paymentMethod === pm.id
                      ? "border-obsidian bg-champagne/18"
                      : "border-obsidian/15 hover:border-obsidian/40"
                  }`}
                >
                  <p className="text-sm font-medium text-obsidian">{pm.title}</p>
                  <p className="text-xs text-titanium-dark mt-1">{pm.desc}</p>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Summary Column */}
        <aside className="lg:col-span-5">
          <div className="bg-ivory-elevated border border-obsidian/12 p-6 space-y-5 sticky top-24">
            <h2 className="font-editorial text-2xl text-obsidian">
              Order Summary
            </h2>

            <ul className="divide-y divide-obsidian/10 max-h-72 overflow-y-auto">
              {cart.items.map((item) => (
                <li key={item.id} className="py-3 flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-obsidian truncate">
                      {item.product_name} × {item.quantity}
                    </p>
                    <p className="text-xs text-titanium-dark">
                      {item.color_name} {item.size ? `· Size ${item.size}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0">${item.line_subtotal}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-sm border-t border-obsidian/12 pt-4">
              <div className="flex justify-between text-titanium-dark">
                <span>Subtotal</span>
                <span>${cart.subtotal}</span>
              </div>
              <div className="flex justify-between text-titanium-dark">
                <span>Shipping</span>
                <span>
                  {shippingFee === 0
                    ? "Complimentary"
                    : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-base text-obsidian pt-2 border-t border-obsidian/12">
                <span>Total (Authoritative)</span>
                <span>${estimatedTotal.toFixed(2)}</span>
              </div>
            </div>

            {formError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                {formError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={checkoutMutation.isPending || cart.has_unavailable_items}
            >
              {checkoutMutation.isPending
                ? "Confirming Order..."
                : "Place Order"}
            </Button>

            <div className="flex items-center gap-2 text-[11px] text-titanium-dark">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                Final stock validation and order totals are verified securely by
                the Django backend.
              </span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

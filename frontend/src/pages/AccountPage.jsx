import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Phone,
  Plus,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { changePassword } from "../services/authApi";
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
} from "../services/addressesApi";
import { fetchOrders } from "../services/ordersApi";
import { useUiStore } from "../store/useUiStore";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

const NAV_TABS = [
  { id: "orders", label: "Orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "security", label: "Password", icon: KeyRound },
];

const EMPTY_ADDRESS = {
  name: "",
  phone: "",
  address1: "",
  address2: "",
  zip_code: "",
  city: "",
  country: "cam",
};

export function AccountPage() {
  const { user, isAuthenticated, isLoading, logout, updateProfile, profilePending } =
    useAuth();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const [tab, setTab] = useState("orders");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [pwForm, setPwForm] = useState({
    current_password: "",
    new_password: "",
  });
  const [showCurrPw, setShowCurrPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwError, setPwError] = useState("");

  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS);
  const [addrOpen, setAddrOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || "");
      setLastName(user.last_name || "");
    }
  }, [user]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/login?next=/account", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrders,
    enabled: isAuthenticated,
  });

  const addressesQuery = useQuery({
    queryKey: ["addresses"],
    queryFn: fetchAddresses,
    enabled: isAuthenticated,
  });

  const pwMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      setPwForm({ current_password: "", new_password: "" });
      setPwError("");
      addToast("Password updated.", "success");
    },
    onError: (err) => {
      setPwError(err.message || "Could not update password.");
    },
  });

  const addAddressMutation = useMutation({
    mutationFn: createAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setAddrForm(EMPTY_ADDRESS);
      setAddrOpen(false);
      addToast("Address saved.", "success");
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      addToast("Address deleted.", "info");
    },
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="max-w-360 mx-auto px-4 sm:px-8 py-16 text-xs text-titanium-dark">
        Loading account...
      </div>
    );
  }

  const orders = ordersQuery.data || [];
  const addresses = addressesQuery.data || [];
  const fullName = user.first_name
    ? `${user.first_name} ${user.last_name}`.trim()
    : user.email;
  const initials = user.first_name
    ? `${user.first_name[0]}${user.last_name?.[0] || ""}`.toUpperCase()
    : (user.email?.[0] || "X").toUpperCase();

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Clean Obsidian Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-obsidian text-ivory p-6 sm:p-7 space-y-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-4 pb-5 border-b border-titanium/20">
            <div className="w-12 h-12 rounded-full bg-obsidian-soft border border-champagne text-champagne flex items-center justify-center font-editorial text-xl shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="font-editorial text-2xl font-normal leading-tight truncate">
                {fullName}
              </h1>
              <p className="text-xs text-titanium truncate mt-0.5">
                {user.email}
              </p>
            </div>
          </div>

          {/* Interactive Quick Stats */}
          <div className="grid grid-cols-3 divide-x divide-titanium/20 text-center pb-5 border-b border-titanium/20 tabular-nums">
            <button
              type="button"
              onClick={() => setTab("orders")}
              className="py-1 hover:text-champagne transition-colors cursor-pointer"
            >
              <span className="font-editorial text-2xl text-ivory block leading-none">
                {orders.length}
              </span>
              <span className="text-[11px] text-titanium mt-1.5 block">
                Orders
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab("addresses")}
              className="py-1 hover:text-champagne transition-colors cursor-pointer"
            >
              <span className="font-editorial text-2xl text-ivory block leading-none">
                {addresses.length}
              </span>
              <span className="text-[11px] text-titanium mt-1.5 block">
                Addresses
              </span>
            </button>
            <Link
              to="/wishlist"
              className="py-1 hover:text-champagne transition-colors"
            >
              <span className="font-editorial text-2xl text-champagne block leading-none">
                {wishlistCount}
              </span>
              <span className="text-[11px] text-titanium mt-1.5 block">
                Saved
              </span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="space-y-1" aria-label="Account sections">
            {NAV_TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={active ? "page" : undefined}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs tracking-[0.06em] transition-colors cursor-pointer ${
                    active
                      ? "bg-champagne text-obsidian font-semibold"
                      : "text-ivory/80 hover:bg-obsidian-soft hover:text-ivory"
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.6} />
                  <span>{label}</span>
                </button>
              );
            })}

            <Link
              to="/wishlist"
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs tracking-[0.06em] text-ivory/80 hover:bg-obsidian-soft hover:text-ivory transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Heart className="w-4 h-4" strokeWidth={1.6} />
                <span>Wishlist</span>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-titanium" />
            </Link>
          </nav>

          <div className="pt-4 border-t border-titanium/20">
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate("/");
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-titanium/30 text-xs text-titanium hover:text-ivory hover:border-champagne transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Right: Clean Workspace */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* ORDERS TAB */}
          {tab === "orders" && (
            <div className="space-y-6">
              <div className="border-b border-obsidian/12 pb-4 flex items-baseline justify-between gap-4">
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian leading-none">
                  Orders
                </h2>
                <span className="text-xs text-titanium-dark tabular-nums">
                  {orders.length} total
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="bg-ivory-elevated border border-obsidian/10 p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-md">
                    <Package
                      className="w-6 h-6 text-champagne-deep mb-2"
                      strokeWidth={1.5}
                    />
                    <h3 className="font-editorial text-3xl font-normal text-obsidian">
                      No orders yet
                    </h3>
                    <p className="text-sm text-titanium-dark leading-relaxed">
                      Once you check out, you&rsquo;ll see live status updates,
                      delivery details, and receipts here.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate("/shop")}
                    className="shrink-0"
                  >
                    Start shopping
                  </Button>
                </div>
              ) : (
                <div className="bg-ivory-elevated border border-obsidian/10 divide-y divide-obsidian/10">
                  {orders.map((order) => (
                    <Link
                      key={order.id}
                      to={`/orders/${order.id}`}
                      className="group flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 hover:bg-ivory transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-editorial text-2xl text-obsidian">
                            Order #{order.id}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] bg-champagne/40 text-obsidian font-medium">
                            {order.status_label}
                          </span>
                        </div>
                        <p className="text-xs text-titanium-dark tabular-nums">
                          {new Date(order.date_added).toLocaleDateString()} —{" "}
                          {order.item_count}{" "}
                          {order.item_count === 1 ? "item" : "items"} —{" "}
                          {order.payment_method_label}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-lg font-medium text-obsidian tabular-nums">
                          ${order.total}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-titanium-dark group-hover:text-obsidian transition-colors" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {tab === "addresses" && (
            <div className="space-y-6">
              <div className="border-b border-obsidian/12 pb-4 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian leading-none">
                  Saved addresses
                </h2>
                <Button
                  variant={addrOpen ? "secondary" : "primary"}
                  size="sm"
                  onClick={() => setAddrOpen(!addrOpen)}
                >
                  {addrOpen ? (
                    "Cancel"
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add address</span>
                    </>
                  )}
                </Button>
              </div>

              {addrOpen && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addAddressMutation.mutate(addrForm);
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-ivory-elevated border border-obsidian/12 p-6 sm:p-7"
                >
                  <Input
                    id="acc-name"
                    label="Full name"
                    placeholder="Sokha Chan"
                    required
                    value={addrForm.name}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, name: e.target.value })
                    }
                  />
                  <Input
                    id="acc-phone"
                    label="Phone number"
                    placeholder="012 345 678"
                    value={addrForm.phone}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, phone: e.target.value })
                    }
                  />
                  <div className="sm:col-span-2">
                    <Input
                      id="acc-a1"
                      label="Street address"
                      placeholder="Street, House or Apartment"
                      required
                      value={addrForm.address1}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, address1: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      id="acc-a2"
                      label="Landmark / Apt (optional)"
                      placeholder="Floor, building, or nearby landmark"
                      value={addrForm.address2}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, address2: e.target.value })
                      }
                    />
                  </div>
                  <Input
                    id="acc-city"
                    label="City or province"
                    placeholder="Phnom Penh"
                    required
                    value={addrForm.city}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, city: e.target.value })
                    }
                  />
                  <Input
                    id="acc-zip"
                    label="Postal code"
                    placeholder="12000"
                    required
                    value={addrForm.zip_code}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, zip_code: e.target.value })
                    }
                  />
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="acc-country"
                      className="block text-[11px] uppercase tracking-[0.12em] text-titanium-dark mb-1.5 font-medium"
                    >
                      Country
                    </label>
                    <select
                      id="acc-country"
                      value={addrForm.country}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, country: e.target.value })
                      }
                      className="w-full bg-ivory border border-obsidian/18 px-3.5 py-2.5 text-sm outline-none focus:border-obsidian"
                    >
                      <option value="cam">Cambodia</option>
                      <option value="uk">United Kingdom</option>
                      <option value="us">United States of America</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <Button type="submit" disabled={addAddressMutation.isPending}>
                      {addAddressMutation.isPending ? "Saving..." : "Save address"}
                    </Button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className="bg-ivory-elevated border border-obsidian/10 p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <MapPin
                      className="w-5 h-5 text-champagne-deep mb-2"
                      strokeWidth={1.5}
                    />
                    <h3 className="font-editorial text-2xl text-obsidian">
                      No saved addresses
                    </h3>
                    <p className="text-sm text-titanium-dark">
                      Save a delivery address for faster checkout across Cambodia.
                    </p>
                  </div>
                  {!addrOpen && (
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => setAddrOpen(true)}
                      className="shrink-0"
                    >
                      Add your first address
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-ivory-elevated border border-obsidian/10 p-5 flex items-start justify-between gap-4 hover:border-obsidian/30 transition-colors"
                    >
                      <div className="text-sm space-y-1">
                        <p className="font-medium text-obsidian">{addr.name}</p>
                        {addr.phone && (
                          <p className="text-xs text-titanium-dark inline-flex items-center gap-1.5">
                            <Phone className="w-3 h-3" />
                            <span>{addr.phone}</span>
                          </p>
                        )}
                        <p className="text-titanium-dark">
                          {addr.address1}
                          {addr.address2 ? `, ${addr.address2}` : ""}
                        </p>
                        <p className="text-titanium-dark">
                          {addr.city}, {addr.zip_code} — {addr.country_display}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete ${addr.name}'s address`}
                        onClick={() => deleteAddressMutation.mutate(addr.id)}
                        className="p-1.5 text-titanium-dark hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {tab === "profile" && (
            <div className="space-y-6">
              <div className="border-b border-obsidian/12 pb-4">
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian leading-none">
                  Profile
                </h2>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await updateProfile({
                    first_name: firstName,
                    last_name: lastName,
                  });
                }}
                className="max-w-xl bg-ivory-elevated border border-obsidian/10 p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="prof-first"
                    label="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                  <Input
                    id="prof-last"
                    label="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
                <Input
                  id="prof-email"
                  label="Email address"
                  value={user.email}
                  disabled
                  className="opacity-65 cursor-not-allowed"
                />
                <div className="pt-1">
                  <Button type="submit" size="lg" disabled={profilePending}>
                    {profilePending ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* PASSWORD TAB */}
          {tab === "security" && (
            <div className="space-y-6">
              <div className="border-b border-obsidian/12 pb-4">
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian leading-none">
                  Update password
                </h2>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPwError("");
                  pwMutation.mutate(pwForm);
                }}
                className="max-w-xl bg-ivory-elevated border border-obsidian/10 p-6 sm:p-8 space-y-5"
              >
                <div className="relative">
                  <Input
                    id="pw-curr"
                    type={showCurrPw ? "text" : "password"}
                    label="Current password"
                    required
                    className="pr-11"
                    value={pwForm.current_password}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, current_password: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrPw((v) => !v)}
                    aria-label={showCurrPw ? "Hide password" : "Show password"}
                    className="absolute right-3 bottom-2.5 text-titanium-dark hover:text-obsidian transition-colors cursor-pointer"
                  >
                    {showCurrPw ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.6} />
                    )}
                  </button>
                </div>

                <div className="relative">
                  <Input
                    id="pw-new"
                    type={showNewPw ? "text" : "password"}
                    label="New password (min 8 characters)"
                    required
                    minLength={8}
                    className="pr-11"
                    value={pwForm.new_password}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, new_password: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((v) => !v)}
                    aria-label={showNewPw ? "Hide password" : "Show password"}
                    className="absolute right-3 bottom-2.5 text-titanium-dark hover:text-obsidian transition-colors cursor-pointer"
                  >
                    {showNewPw ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.6} />
                    )}
                  </button>
                </div>

                {pwError && (
                  <p
                    role="alert"
                    className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5"
                  >
                    {pwError}
                  </p>
                )}

                <div className="pt-1">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={pwMutation.isPending}
                  >
                    {pwMutation.isPending ? "Updating..." : "Update password"}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

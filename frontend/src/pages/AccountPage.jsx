import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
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
  const [pwError, setPwError] = useState("");

  const [addrForm, setAddrForm] = useState({
    name: "",
    phone: "",
    address1: "",
    address2: "",
    zip_code: "",
    city: "",
    country: "cam",
  });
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
      setAddrForm({
        name: "",
        phone: "",
        address1: "",
        address2: "",
        zip_code: "",
        city: "",
        country: "cam",
      });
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
      <div className="max-w-360 mx-auto px-4 sm:px-8 py-16 text-xs uppercase tracking-[0.16em] text-titanium-dark">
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
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Modern Obsidian Client Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-obsidian text-ivory p-6 sm:p-7 space-y-6 lg:sticky lg:top-24">
          {/* Identity */}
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

          {/* Quick KPIs */}
          <div className="grid grid-cols-3 gap-2 text-center pb-5 border-b border-titanium/20 tabular-nums">
            <div className="bg-obsidian-soft py-2.5 px-1">
              <span className="font-editorial text-2xl text-ivory block leading-none">
                {orders.length}
              </span>
              <span className="text-[9px] uppercase tracking-[0.14em] text-titanium mt-1 block">
                Orders
              </span>
            </div>
            <div className="bg-obsidian-soft py-2.5 px-1">
              <span className="font-editorial text-2xl text-ivory block leading-none">
                {addresses.length}
              </span>
              <span className="text-[9px] uppercase tracking-[0.14em] text-titanium mt-1 block">
                Addresses
              </span>
            </div>
            <div className="bg-obsidian-soft py-2.5 px-1">
              <span className="font-editorial text-2xl text-champagne block leading-none">
                {wishlistCount}
              </span>
              <span className="text-[9px] uppercase tracking-[0.14em] text-titanium mt-1 block">
                Saved
              </span>
            </div>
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
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    active
                      ? "bg-champagne text-obsidian font-semibold"
                      : "text-ivory/80 hover:bg-obsidian-soft hover:text-ivory"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" strokeWidth={1.6} />
                    <span>{label}</span>
                  </span>
                </button>
              );
            })}

            <Link
              to="/wishlist"
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-ivory/80 hover:bg-obsidian-soft hover:text-ivory transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Heart className="w-4 h-4" strokeWidth={1.6} />
                <span>Wishlist</span>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-titanium" />
            </Link>
          </nav>

          {/* Sign Out */}
          <div className="pt-4 border-t border-titanium/20">
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate("/");
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-titanium/30 text-xs uppercase tracking-[0.14em] text-titanium hover:text-ivory hover:border-champagne transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Right: Main Workspace */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* ORDERS TAB */}
          {tab === "orders" && (
            <div className="space-y-6">
              <div className="border-b border-obsidian/12 pb-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
                    Order History
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian mt-1">
                    Your Orders
                  </h2>
                </div>
                <span className="text-xs text-titanium-dark tabular-nums">
                  {orders.length} total
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="bg-ivory-elevated border border-obsidian/10 p-10 sm:p-14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-md">
                    <div className="w-10 h-10 bg-obsidian text-champagne flex items-center justify-center mb-3">
                      <Package className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-editorial text-3xl text-obsidian">
                      No orders yet
                    </h3>
                    <p className="text-sm text-titanium-dark leading-relaxed">
                      Once you place an order, you&rsquo;ll see live fulfillment
                      status, courier details, and receipts right here.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate("/shop")}
                    className="shrink-0"
                  >
                    Start Shopping
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Link
                      key={order.id}
                      to={`/orders/${order.id}`}
                      className="group block bg-ivory-elevated border border-obsidian/10 p-5 sm:p-6 hover:border-obsidian transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span className="font-editorial text-2xl text-obsidian">
                              Order #{order.id}
                            </span>
                            <span className="px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] bg-champagne/40 text-obsidian font-medium">
                              {order.status_label}
                            </span>
                          </div>
                          <p className="text-xs text-titanium-dark tabular-nums">
                            {new Date(order.date_added).toLocaleDateString()} —{" "}
                            {order.item_count} pieces —{" "}
                            {order.payment_method_label}
                          </p>
                        </div>

                        <div className="flex items-center gap-5">
                          <span className="text-lg font-medium text-obsidian tabular-nums">
                            ${order.total}
                          </span>
                          <ArrowUpRight className="w-4 h-4 text-titanium-dark group-hover:text-obsidian transition-colors" />
                        </div>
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
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
                    Delivery Book
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian mt-1">
                    Saved Addresses
                  </h2>
                </div>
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
                      <span>Add Address</span>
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
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-ivory-elevated border border-obsidian/12 p-6"
                >
                  <Input
                    id="acc-name"
                    label="Full Name"
                    required
                    value={addrForm.name}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, name: e.target.value })
                    }
                  />
                  <Input
                    id="acc-phone"
                    label="Phone Number"
                    placeholder="012 345 678"
                    value={addrForm.phone}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, phone: e.target.value })
                    }
                  />
                  <div className="sm:col-span-2">
                    <Input
                      id="acc-a1"
                      label="Address Line 1"
                      placeholder="Street, House / Apt"
                      required
                      value={addrForm.address1}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, address1: e.target.value })
                      }
                    />
                  </div>
                  <Input
                    id="acc-city"
                    label="City / Province"
                    placeholder="Phnom Penh"
                    required
                    value={addrForm.city}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, city: e.target.value })
                    }
                  />
                  <Input
                    id="acc-zip"
                    label="ZIP / Postal Code"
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
                      Save Address
                    </Button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className="bg-ivory-elevated border border-obsidian/10 p-10 text-center space-y-3">
                  <MapPin
                    className="w-6 h-6 text-champagne-deep mx-auto"
                    strokeWidth={1.5}
                  />
                  <h3 className="font-editorial text-2xl text-obsidian">
                    No saved addresses
                  </h3>
                  <p className="text-sm text-titanium-dark">
                    Save a delivery address for faster checkout across Cambodia.
                  </p>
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
                        <p className="text-titanium-dark">{addr.address1}</p>
                        <p className="text-titanium-dark">
                          {addr.city}, {addr.zip_code} — {addr.country_display}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete address"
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
                <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
                  Personal Details
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian mt-1">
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
                    label="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                  <Input
                    id="prof-last"
                    label="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
                <Input
                  id="prof-email"
                  label="Email Address"
                  value={user.email}
                  disabled
                  className="opacity-65 cursor-not-allowed"
                />
                <div className="pt-1">
                  <Button type="submit" size="lg" disabled={profilePending}>
                    {profilePending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECURITY / PASSWORD TAB */}
          {tab === "security" && (
            <div className="space-y-6">
              <div className="border-b border-obsidian/12 pb-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
                  Account Security
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-obsidian mt-1">
                  Update Password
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
                <Input
                  id="pw-curr"
                  type="password"
                  label="Current Password"
                  required
                  value={pwForm.current_password}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, current_password: e.target.value })
                  }
                />
                <Input
                  id="pw-new"
                  type="password"
                  label="New Password (min 8 characters)"
                  required
                  minLength={8}
                  value={pwForm.new_password}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, new_password: e.target.value })
                  }
                />
                {pwError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5">
                    {pwError}
                  </p>
                )}
                <div className="pt-1">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={pwMutation.isPending}
                  >
                    {pwMutation.isPending ? "Updating..." : "Update Password"}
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

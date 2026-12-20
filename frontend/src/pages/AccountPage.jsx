import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Package, Trash2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { changePassword } from "../services/authApi";
import { createAddress, deleteAddress, fetchAddresses } from "../services/addressesApi";
import { fetchOrders } from "../services/ordersApi";
import { useUiStore } from "../store/useUiStore";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { EmptyState } from "../components/ui/Feedback";

export function AccountPage() {
  const { user, isAuthenticated, isLoading, logout, updateProfile, profilePending } =
    useAuth();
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
      <div className="max-w-280 mx-auto px-4 py-16 text-sm text-titanium-dark">
        Loading account...
      </div>
    );
  }

  const orders = ordersQuery.data || [];
  const addresses = addressesQuery.data || [];

  return (
    <div className="max-w-280 mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      <div className="border-b border-obsidian/12 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-px bg-champagne" aria-hidden="true" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
              Client Account
            </p>
          </div>
          <h1 className="font-editorial text-4xl font-normal text-obsidian leading-[1.06]">
            {user.first_name
              ? `${user.first_name} ${user.last_name}`.trim()
              : user.email}
          </h1>
          <p className="text-xs text-titanium-dark pt-0.5">{user.email}</p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            await logout();
            navigate("/");
          }}
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-obsidian/12 pb-3">
        {[
          { id: "orders", label: `Orders (${orders.length})` },
          { id: "addresses", label: `Addresses (${addresses.length})` },
          { id: "profile", label: "Profile" },
          { id: "security", label: "Password" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.12em] transition-[background-color,color,border-color] duration-150 cursor-pointer border-b-2 ${
              tab === t.id
                ? "bg-obsidian text-ivory border-champagne"
                : "text-titanium-dark border-transparent hover:text-obsidian hover:bg-ivory-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="Your confirmed orders and fulfillment updates will appear here."
              actionLabel="Browse Catalog"
              onAction={() => navigate("/shop")}
            />
          ) : (
            orders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="block border border-obsidian/12 bg-ivory-elevated p-5 hover:border-obsidian transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Package className="w-5 h-5 text-titanium-dark" />
                    <div>
                      <p className="text-sm font-semibold text-obsidian">
                        Order #{order.id} · {order.status_label}
                      </p>
                      <p className="text-xs text-titanium-dark">
                        {new Date(order.date_added).toLocaleDateString()} ·{" "}
                        {order.item_count} pieces · {order.payment_method_label}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-obsidian">
                      ${order.total}
                    </p>
                    <span className="text-[11px] uppercase tracking-[0.12em] text-titanium-dark">
                      View Details
                    </span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "addresses" && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setAddrOpen(!addrOpen)}
            >
              {addrOpen ? "Cancel" : "Add Address"}
            </Button>
          </div>

          {addrOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addAddressMutation.mutate(addrForm);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-obsidian/12 bg-ivory-elevated p-5"
            >
              <div className="sm:col-span-2">
                <Input
                  id="acc-name"
                  label="Full Name"
                  required
                  value={addrForm.name}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, name: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  id="acc-a1"
                  label="Address Line 1"
                  required
                  value={addrForm.address1}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, address1: e.target.value })
                  }
                />
              </div>
              <Input
                id="acc-city"
                label="City"
                required
                value={addrForm.city}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, city: e.target.value })
                }
              />
              <Input
                id="acc-zip"
                label="ZIP / Postal Code"
                required
                value={addrForm.zip_code}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, zip_code: e.target.value })
                }
              />
              <div className="sm:col-span-2">
                <select
                  aria-label="Country"
                  value={addrForm.country}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, country: e.target.value })
                  }
                  className="w-full bg-ivory-elevated border border-obsidian/20 px-3.5 py-2.5 text-sm"
                >
                  <option value="cam">Cambodia</option>
                  <option value="uk">United Kingdom</option>
                  <option value="us">United States of America</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={addAddressMutation.isPending}>
                  Save Address
                </Button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            <EmptyState
              title="No saved addresses"
              description="Save shipping addresses for faster checkout."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="border border-obsidian/12 bg-ivory-elevated p-5 flex items-start justify-between gap-4"
                >
                  <div className="text-sm">
                    <p className="font-medium text-obsidian">{addr.name}</p>
                    <p className="text-titanium-dark">{addr.address1}</p>
                    <p className="text-titanium-dark">
                      {addr.city}, {addr.zip_code} · {addr.country_display}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete address"
                    onClick={() => deleteAddressMutation.mutate(addr.id)}
                    className="text-titanium-dark hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "profile" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateProfile({ first_name: firstName, last_name: lastName });
          }}
          className="max-w-md space-y-4 border border-obsidian/12 bg-ivory-elevated p-6"
        >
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
          <Button type="submit" disabled={profilePending}>
            {profilePending ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      )}

      {tab === "security" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPwError("");
            pwMutation.mutate(pwForm);
          }}
          className="max-w-md space-y-4 border border-obsidian/12 bg-ivory-elevated p-6"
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
          {pwError && <p className="text-xs text-red-700">{pwError}</p>}
          <Button type="submit" disabled={pwMutation.isPending}>
            {pwMutation.isPending ? "Updating..." : "Update Password"}
          </Button>
        </form>
      )}
    </div>
  );
}

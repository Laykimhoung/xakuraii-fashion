import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function RegisterPage() {
  const { register, registerPending } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const nextUrl = searchParams.get("next") || "/account";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate(nextUrl, { replace: true });
    } catch (err) {
      setError(err.message || "Could not create account.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12">
      {/* Editorial Image Panel (Desktop) */}
      <div className="hidden lg:block lg:col-span-6 relative bg-obsidian overflow-hidden">
        <img
          src="/images/editorial-women.jpg"
          alt="XakuFashion Editorial"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/30 to-obsidian/20" />
        <div className="relative z-10 h-full flex flex-col justify-between p-12 text-ivory">
          <Link
            to="/"
            className="font-editorial text-2xl font-medium tracking-[0.06em]"
          >
            <span className="text-ivory">Xaku</span>
            <span className="text-champagne">Fashion</span>
          </Link>

          <div className="space-y-4 max-w-md">
            <span className="block w-8 h-px bg-champagne" aria-hidden="true" />
            <h2 className="font-editorial text-4xl font-normal leading-[1.08]">
              Join XakuFashion for effortless styling and local delivery.
            </h2>
            <p className="text-sm text-ivory/75 leading-relaxed">
              Create your free account to sync your wishlist across devices,
              store delivery addresses, and track every order.
            </p>
          </div>
        </div>
      </div>

      {/* Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center px-5 sm:px-10 py-14 sm:py-20 bg-ivory">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-5 h-px bg-champagne" aria-hidden="true" />
              <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
                Client Membership
              </p>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian leading-[1.05]">
              Create account
            </h1>
            <p className="text-sm text-titanium-dark">
              Takes less than a minute — your shopping bag stays intact.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="reg-first"
                label="First Name"
                placeholder="Sokha"
                autoComplete="given-name"
                value={form.first_name}
                onChange={(e) =>
                  setForm({ ...form, first_name: e.target.value })
                }
              />
              <Input
                id="reg-last"
                label="Last Name"
                placeholder="Chan"
                autoComplete="family-name"
                value={form.last_name}
                onChange={(e) =>
                  setForm({ ...form, last_name: e.target.value })
                }
              />
            </div>

            <Input
              id="reg-email"
              type="email"
              label="Email Address"
              placeholder="you@example.com"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <div className="relative">
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Minimum 8 characters"
                required
                minLength={8}
                autoComplete="new-password"
                className="pr-11"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 bottom-2.5 text-titanium-dark hover:text-obsidian transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.6} />
                )}
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-3">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={registerPending}
            >
              {registerPending ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="pt-6 border-t border-obsidian/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-titanium-dark">
            <span>Already have an account?</span>
            <Link
              to={`/login${nextUrl !== "/account" ? `?next=${encodeURIComponent(nextUrl)}` : ""}`}
              className="uppercase tracking-[0.12em] font-medium text-obsidian underline decoration-champagne decoration-2 underline-offset-4 hover:opacity-75 transition-opacity"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

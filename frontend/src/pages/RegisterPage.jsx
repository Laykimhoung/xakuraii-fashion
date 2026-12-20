import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="border border-obsidian/12 bg-ivory-elevated p-8 sm:p-10 space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-px bg-champagne" aria-hidden="true" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
              XakuFashion Client
            </p>
          </div>
          <h1 className="font-editorial text-4xl font-normal text-obsidian leading-[1.05]">
            Create Account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="reg-first"
              label="First Name"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            />
            <Input
              id="reg-last"
              label="Last Name"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
          </div>
          <Input
            id="reg-email"
            type="email"
            label="Email Address"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            id="reg-password"
            type="password"
            label="Password (min 8 characters)"
            required
            minLength={8}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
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

        <p className="text-xs text-titanium-dark text-center pt-2">
          Already registered?{" "}
          <Link
            to={`/login${nextUrl !== "/account" ? `?next=${encodeURIComponent(nextUrl)}` : ""}`}
            className="text-obsidian underline decoration-champagne decoration-2 underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

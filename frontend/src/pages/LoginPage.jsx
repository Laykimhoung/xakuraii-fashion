import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function LoginPage() {
  const { login, loginPending } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const nextUrl = searchParams.get("next") || "/account";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login({ email, password });
      navigate(nextUrl, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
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
            Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="login-email"
            type="email"
            label="Email Address"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="login-password"
            type="password"
            label="Password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
            disabled={loginPending}
          >
            {loginPending ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        <p className="text-xs text-titanium-dark text-center pt-2">
          New to XakuFashion?{" "}
          <Link
            to={`/register${nextUrl !== "/account" ? `?next=${encodeURIComponent(nextUrl)}` : ""}`}
            className="text-obsidian underline decoration-champagne decoration-2 underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

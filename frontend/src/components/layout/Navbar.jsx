import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { useWishlist } from "../../hooks/useWishlist";
import { useUiStore } from "../../store/useUiStore";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/men", label: "Men" },
  { to: "/women", label: "Women" },
  { to: "/collections", label: "Collections" },
  { to: "/shop", label: "Shop" },
];

export function Navbar() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { cart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const openCart = useUiStore((s) => s.openCart);
  const openSearch = useUiStore((s) => s.openSearch);
  const mobileMenuOpen = useUiStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, setMobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-200 border-b ${
        scrolled
          ? "bg-ivory/96 backdrop-blur-md border-obsidian/12 shadow-sm"
          : "bg-ivory/92 backdrop-blur-sm border-obsidian/8"
      }`}
    >
      <div className="max-w-360 mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile menu trigger + Brand mark */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2 -ml-2 text-obsidian hover:bg-ivory-muted/70 transition-[background-color,transform] duration-150 active:scale-[0.95] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.6} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            )}
          </button>

          <Link
            to="/"
            className="group flex items-center gap-2.5 text-obsidian shrink-0"
          >
            <span
              className="inline-block w-2.5 h-2.5 border border-obsidian bg-champagne rotate-45 transition-transform duration-200 group-hover:rotate-90"
              aria-hidden="true"
            />
            <span className="font-editorial text-xl sm:text-2xl font-medium tracking-[0.06em] leading-none">
              XakuFashion
            </span>
          </Link>
        </div>

        {/* Center: Desktop navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-9">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1.5 text-[11px] uppercase tracking-[0.15em] transition-colors duration-150 ${
                  isActive
                    ? "text-obsidian font-semibold after:absolute after:left-0 after:right-0 after:-bottom-px after:h-[1.5px] after:bg-obsidian"
                    : "text-titanium-dark hover:text-obsidian after:absolute after:left-0 after:right-0 after:-bottom-px after:h-[1.5px] after:bg-champagne after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Utility actions */}
        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search products"
            className="p-2 text-obsidian hover:bg-ivory-muted/70 transition-[background-color,transform] duration-150 active:scale-[0.95] cursor-pointer"
          >
            <Search className="w-4.5 h-4.5" strokeWidth={1.6} />
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative p-2 text-obsidian hover:bg-ivory-muted/70 transition-[background-color,transform] duration-150 active:scale-[0.95]"
          >
            <Heart className="w-4.5 h-4.5" strokeWidth={1.6} />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-champagne text-obsidian text-[10px] font-semibold tabular-nums flex items-center justify-center border border-ivory">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Shopping bag (${cart.item_count} items)`}
            className="relative p-2 text-obsidian hover:bg-ivory-muted/70 transition-[background-color,transform] duration-150 active:scale-[0.95] cursor-pointer"
          >
            <ShoppingBag className="w-4.5 h-4.5" strokeWidth={1.6} />
            {cart.item_count > 0 && (
              <span className="absolute top-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-obsidian text-ivory text-[10px] font-semibold tabular-nums flex items-center justify-center border border-ivory">
                {cart.item_count}
              </span>
            )}
          </button>

          <Link
            to={isAuthenticated ? "/account" : "/login"}
            aria-label={isAuthenticated ? "My account" : "Sign in"}
            className="p-2 text-obsidian hover:bg-ivory-muted/70 transition-[background-color,transform] duration-150 active:scale-[0.95] flex items-center gap-1.5"
          >
            <User className="w-4.5 h-4.5" strokeWidth={1.6} />
            <span className="hidden xl:inline text-[11px] uppercase tracking-[0.12em]">
              {isAuthenticated ? "Account" : "Sign in"}
            </span>
          </Link>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-obsidian/10 bg-ivory px-4 py-4 space-y-1 animate-slide-down">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between py-3 px-2 text-xs uppercase tracking-[0.14em] border-b border-obsidian/8 transition-colors ${
                  isActive
                    ? "font-semibold text-obsidian"
                    : "text-titanium-dark hover:text-obsidian"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-champagne"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
          <div className="pt-3 flex items-center justify-between text-xs uppercase tracking-[0.12em]">
            <Link
              to="/wishlist"
              className="py-2 px-2 text-obsidian hover:text-titanium-dark transition-colors tabular-nums"
            >
              Wishlist ({wishlistCount})
            </Link>
            <Link
              to={isAuthenticated ? "/account" : "/login"}
              className="py-2 px-2 text-obsidian hover:text-titanium-dark transition-colors"
            >
              {isAuthenticated ? "My Account" : "Sign In"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

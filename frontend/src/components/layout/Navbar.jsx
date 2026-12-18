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
      className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
        scrolled
          ? "bg-[#F4F3EF]/95 backdrop-blur-md border-[#18191D]/12"
          : "bg-[#F4F3EF]/90 backdrop-blur-sm border-[#18191D]/8"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="p-2 -ml-2 text-[#18191D] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Brand mark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#18191D] tracking-[0.22em] text-sm sm:text-base font-semibold uppercase"
        >
          <span
            className="inline-block w-2.5 h-2.5 border border-[#18191D] bg-[#BDEEFF]/70 rotate-45"
            aria-hidden="true"
          />
          <span>WEARSPACE</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 text-xs uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? "text-[#18191D] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#18191D]"
                    : "text-[#5C6068] hover:text-[#18191D]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Utility actions */}
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search products"
            className="p-2 text-[#18191D] hover:bg-[#E9E7E0]/70 transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative p-2 text-[#18191D] hover:bg-[#E9E7E0]/70 transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E0C9A6] text-[#18191D] text-[10px] font-semibold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Shopping bag (${cart.item_count} items)`}
            className="relative p-2 text-[#18191D] hover:bg-[#E9E7E0]/70 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {cart.item_count > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#18191D] text-[#F4F3EF] text-[10px] font-semibold flex items-center justify-center">
                {cart.item_count}
              </span>
            )}
          </button>

          <Link
            to={isAuthenticated ? "/account" : "/login"}
            aria-label={isAuthenticated ? "My account" : "Sign in"}
            className="p-2 text-[#18191D] hover:bg-[#E9E7E0]/70 transition-colors flex items-center gap-1.5"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
            <span className="hidden xl:inline text-[11px] uppercase tracking-[0.12em]">
              {isAuthenticated ? "Account" : "Sign in"}
            </span>
          </Link>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#18191D]/12 bg-[#F4F3EF] px-4 py-5 space-y-2">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block py-2.5 px-2 text-xs uppercase tracking-[0.14em] border-b border-[#18191D]/8 ${
                  isActive ? "font-semibold text-[#18191D]" : "text-[#5C6068]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 flex items-center justify-between text-xs uppercase tracking-[0.12em]">
            <Link to="/wishlist" className="py-2 px-2 text-[#18191D]">
              Wishlist ({wishlistCount})
            </Link>
            <Link
              to={isAuthenticated ? "/account" : "/login"}
              className="py-2 px-2 text-[#18191D]"
            >
              {isAuthenticated ? "My Account" : "Sign In"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

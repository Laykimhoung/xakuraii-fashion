import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { useUiStore } from "../../store/useUiStore";
import { ToastContainer } from "../ui/ToastContainer";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { SearchOverlay } from "./SearchOverlay";

export function MainLayout() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const cartOpen = useUiStore((s) => s.cartOpen);
  const searchOpen = useUiStore((s) => s.searchOpen);
  const shopLookOpen = useUiStore((s) => s.shopLookOpen);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    if (prefersReduced || cartOpen || searchOpen || shopLookOpen) {
      return undefined;
    }
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReduced, cartOpen, searchOpen, shopLookOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] text-[#18191D]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <ToastContainer />
    </div>
  );
}

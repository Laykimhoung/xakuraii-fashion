import { Link } from "react-router-dom";
import { Button } from "../../../components/ui/Button";

export function StudioFallback({ reason }) {
  return (
    <section className="relative w-full min-h-[78vh] bg-[#18191D] text-[#F4F3EF] overflow-hidden flex items-center">
      <img
        src="/images/studio-poster.jpg"
        alt="WEARSPACE 3D Showroom Preview"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#18191D] via-[#18191D]/55 to-[#18191D]/40" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 sm:px-10 py-20 space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[#BDEEFF]">
          WEARSPACE Atelier
        </p>
        <h1 className="font-editorial text-4xl sm:text-6xl font-normal max-w-2xl leading-[1.06]">
          Architectural silhouettes engineered for spatial clarity.
        </h1>
        <p className="text-sm sm:text-base text-[#A9ADB4] max-w-lg leading-relaxed">
          {reason ||
            "Real-time WebGL styling is paused or unsupported on this device. Explore our full curated collections directly in the storefront."}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/shop">
            <Button variant="ice" size="lg">
              Enter the Shop
            </Button>
          </Link>
          <Link to="/collections">
            <Button
              variant="secondary"
              size="lg"
              className="border-[#F4F3EF]/35 text-[#F4F3EF] hover:bg-[#F4F3EF]/10"
            >
              View Collections
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

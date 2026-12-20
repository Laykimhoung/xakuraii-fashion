import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Heart } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { fetchProducts } from "../services/productsApi";
import { ProductCard } from "../features/products/ProductCard";
import { Button } from "../components/ui/Button";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

export function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const { items: authItems, productIds, isLoading } = useWishlist();
  const navigate = useNavigate();

  // For guest users, resolve saved IDs against catalog
  const guestProductsQuery = useQuery({
    queryKey: ["products", "wishlist-guest"],
    queryFn: () => fetchProducts({ page_size: 48 }),
    enabled: !isAuthenticated && productIds.length > 0,
  });

  const displayProducts = isAuthenticated
    ? authItems.map((entry) => entry.product)
    : (guestProductsQuery.data?.results || []).filter((p) =>
        productIds.includes(p.id)
      );

  const loading = isLoading || (!isAuthenticated && guestProductsQuery.isLoading);

  const recommendationsQuery = useQuery({
    queryKey: ["products", "wishlist-recs"],
    queryFn: () => fetchProducts({ featured: "true", page_size: 4 }),
    enabled: !loading && displayProducts.length === 0,
  });

  const recommendations = recommendationsQuery.data?.results || [];

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-12">
      {/* Modern Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-obsidian/12 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-px bg-champagne" aria-hidden="true" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
              Saved Pieces
            </p>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian leading-[1.05]">
            Wishlist
          </h1>
        </div>

        <div className="flex items-center gap-4 text-xs text-titanium-dark">
          <span className="px-3 py-1.5 bg-ivory-elevated border border-obsidian/10 tabular-nums text-obsidian font-medium">
            {displayProducts.length}{" "}
            {displayProducts.length === 1 ? "piece" : "pieces"} saved
          </span>
          {displayProducts.length > 0 && (
            <Link
              to="/shop"
              className="group inline-flex items-center gap-1.5 uppercase tracking-[0.14em] text-obsidian"
            >
              <span className="border-b border-obsidian/30 group-hover:border-champagne pb-0.5 transition-colors">
                Continue browsing
              </span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : displayProducts.length === 0 ? (
        <div className="space-y-16">
          {/* Sleek Split Empty State */}
          <div className="bg-obsidian text-ivory grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5">
              <div className="inline-flex items-center justify-center w-11 h-11 border border-champagne/40 bg-obsidian-soft text-champagne">
                <Heart className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h2 className="font-editorial text-3xl sm:text-5xl font-normal leading-[1.06]">
                Curate pieces you want to revisit.
              </h2>
              <p className="text-sm text-titanium max-w-md leading-relaxed">
                Tap the heart icon on any garment to save silhouettes, compare
                styles, and jump back straight into sizing when you&rsquo;re ready.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Button
                  variant="champagne"
                  size="lg"
                  onClick={() => navigate("/men")}
                >
                  Shop Men
                </Button>
                <Button
                  variant="outlineLight"
                  size="lg"
                  onClick={() => navigate("/women")}
                >
                  Shop Women
                </Button>
              </div>
            </div>
            <div className="hidden lg:block lg:col-span-5 relative min-h-80">
              <img
                src="/images/editorial-atelier.jpg"
                alt="XakuFashion Atelier"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian/55 to-transparent" />
            </div>
          </div>

          {/* Live Featured Suggestions */}
          {recommendations.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-end justify-between border-b border-obsidian/10 pb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-titanium-dark">
                    Curated Picks
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-obsidian mt-0.5">
                    Start with these pieces
                  </h3>
                </div>
                <Link
                  to="/shop"
                  className="text-xs uppercase tracking-[0.14em] text-obsidian hover:underline underline-offset-4 decoration-champagne"
                >
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
                {recommendations.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

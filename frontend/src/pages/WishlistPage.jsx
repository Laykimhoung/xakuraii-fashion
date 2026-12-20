import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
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
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Clean Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-obsidian/12 pb-5">
        <div className="flex items-baseline gap-4">
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian leading-none">
            Wishlist
          </h1>
          <span className="text-xs text-titanium-dark tabular-nums">
            {displayProducts.length}{" "}
            {displayProducts.length === 1 ? "saved item" : "saved items"}
          </span>
        </div>

        {displayProducts.length > 0 && (
          <Link
            to="/shop"
            className="text-xs text-obsidian border-b border-obsidian/30 hover:border-champagne pb-0.5 transition-colors w-fit"
          >
            Continue shopping
          </Link>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : displayProducts.length === 0 ? (
        <div className="space-y-14">
          {/* Split Empty State */}
          <div className="bg-obsidian text-ivory grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5">
              <div className="inline-flex items-center justify-center w-11 h-11 border border-champagne/40 bg-obsidian-soft text-champagne">
                <Heart className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h2 className="font-editorial text-3xl sm:text-5xl font-normal leading-[1.06] max-w-md">
                Nothing saved yet
              </h2>
              <p className="text-sm text-titanium max-w-md leading-relaxed">
                Tap the heart icon on any item to keep track of styles you like
                and come back when you&rsquo;re ready to pick a size.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Button
                  variant="champagne"
                  size="lg"
                  onClick={() => navigate("/men")}
                >
                  Shop men
                </Button>
                <Button
                  variant="outlineLight"
                  size="lg"
                  onClick={() => navigate("/women")}
                >
                  Shop women
                </Button>
              </div>
            </div>
            <div className="hidden lg:block lg:col-span-5 relative min-h-80">
              <img
                src="/images/editorial-atelier.jpg"
                alt="Xakuraii Fashion collection"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian/55 to-transparent" />
            </div>
          </div>

          {/* Trending Picks */}
          {recommendations.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-end justify-between border-b border-obsidian/10 pb-3.5">
                <h3 className="font-editorial text-2xl sm:text-3xl font-normal text-obsidian">
                  Trending right now
                </h3>
                <Link
                  to="/shop"
                  className="text-xs text-obsidian border-b border-obsidian/30 hover:border-champagne pb-0.5 transition-colors"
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

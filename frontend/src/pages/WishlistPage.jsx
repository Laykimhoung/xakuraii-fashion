import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { fetchProducts } from "../services/productsApi";
import { ProductCard } from "../features/products/ProductCard";
import { EmptyState } from "../components/ui/Feedback";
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

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <div className="border-b border-[#18191D]/12 pb-5 mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6068]">
          Saved Pieces
        </p>
        <h1 className="font-editorial text-4xl font-normal text-[#18191D] mt-1">
          Wishlist
        </h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : displayProducts.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save garments while browsing to revisit silhouettes and colorways later."
          actionLabel="Explore Catalog"
          onAction={() => navigate("/shop")}
        />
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

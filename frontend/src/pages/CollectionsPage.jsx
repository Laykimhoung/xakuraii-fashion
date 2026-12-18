import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { fetchCollections } from "../services/productsApi";
import { ProductCard } from "../features/products/ProductCard";
import { ErrorState } from "../components/ui/Feedback";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

export function CollectionsPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["collections"],
    queryFn: fetchCollections,
  });

  const collections = data?.collections || [];

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-16">
      <div className="border-b border-obsidian/12 pb-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
          Curated Capsules
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian mt-1">
          Seasonal Collections
        </h1>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        collections.map((col) => (
          <section key={col.slug} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark">
                  {col.product_count} Pieces
                </p>
                <h2 className="font-editorial text-3xl text-obsidian mt-1">
                  {col.name}
                </h2>
                <p className="text-sm text-titanium-dark mt-1 max-w-xl">
                  {col.description}
                </p>
              </div>
              <Link
                to={`/shop?collection=${encodeURIComponent(col.name)}`}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-obsidian hover:underline"
              >
                <span>Shop {col.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
              {col.preview_products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

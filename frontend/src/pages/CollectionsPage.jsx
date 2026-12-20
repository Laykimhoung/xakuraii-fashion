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
      <div className="border-b border-obsidian/12 pb-6 space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-px bg-champagne" aria-hidden="true" />
          <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
            Curated Capsules
          </p>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian leading-[1.05]">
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
          <section key={col.slug} className="space-y-7 pb-14 border-b border-obsidian/10 last:border-b-0 last:pb-0">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-titanium-dark tabular-nums">
                  {col.product_count} Pieces
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl text-obsidian mt-1">
                  {col.name}
                </h2>
                <p className="text-sm text-titanium-dark mt-1.5 max-w-xl leading-relaxed">
                  {col.description}
                </p>
              </div>
              <Link
                to={`/shop?collection=${encodeURIComponent(col.name)}`}
                className="group inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-obsidian shrink-0"
              >
                <span className="border-b border-obsidian/30 group-hover:border-champagne pb-0.5 transition-colors">
                  Shop {col.name}
                </span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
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

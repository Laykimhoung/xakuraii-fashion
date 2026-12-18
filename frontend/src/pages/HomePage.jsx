import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import { fetchCollections, fetchProducts } from "../services/productsApi";
import { StylingStudioHero } from "../features/studio/components/StylingStudioHero";
import { useStudioStore } from "../features/studio/store/useStudioStore";
import { ProductCard } from "../features/products/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import { Button } from "../components/ui/Button";

export function HomePage() {
  const navigate = useNavigate();
  const selectGender = useStudioStore((s) => s.selectGender);

  const newArrivalsQuery = useQuery({
    queryKey: ["products", "home", "new-arrivals"],
    queryFn: () => fetchProducts({ new_arrival: "true", page_size: 4 }),
  });

  const featuredQuery = useQuery({
    queryKey: ["products", "home", "featured"],
    queryFn: () => fetchProducts({ featured: "true", page_size: 8 }),
  });

  const collectionsQuery = useQuery({
    queryKey: ["collections"],
    queryFn: fetchCollections,
  });

  const newArrivals = newArrivalsQuery.data?.results || [];
  const featured = featuredQuery.data?.results || [];
  const collections = collectionsQuery.data?.collections || [];
  const looks = collectionsQuery.data?.looks || [];

  const handlePreviewLookInStudio = (look) => {
    selectGender(look.gender);
    look.items.forEach((item) => {
      if (item.studio_asset_id) {
        useStudioStore.getState().equipGarment(item.studio_asset_id);
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      {/* 2. Interactive 3D Styling Studio Hero */}
      <StylingStudioHero />

      {/* 3. New Arrivals */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4 border-b border-[#18191D]/12 pb-5 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6068]">
              Latest Releases
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#18191D] mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/shop?ordering=newest"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#18191D] hover:underline"
          >
            <span>Explore all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {newArrivalsQuery.isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))
            : newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>

      {/* 4 & 5. Men's & Women's Collections Split Editorial */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-16 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 4. Men's Collection */}
          <div className="group relative aspect-[4/5] bg-[#18191D] overflow-hidden">
            <img
              src="/images/editorial-men.jpg"
              alt="WEARSPACE Men's Collection"
              loading="lazy"
              className="w-full h-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#18191D]/85 via-[#18191D]/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 text-[#F4F3EF] space-y-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#BDEEFF]">
                Menswear
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal">
                Men&rsquo;s Collection
              </h2>
              <p className="text-sm text-[#A9ADB4] max-w-sm">
                Structured virgin wool coats, heavyweight cotton jersey, and
                tailored wide-straight trousers.
              </p>
              <div className="pt-2">
                <Link to="/men">
                  <Button variant="champagne" size="md">
                    Shop Men
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* 5. Women's Collection */}
          <div className="group relative aspect-[4/5] bg-[#18191D] overflow-hidden">
            <img
              src="/images/editorial-women.jpg"
              alt="WEARSPACE Women's Collection"
              loading="lazy"
              className="w-full h-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#18191D]/85 via-[#18191D]/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 text-[#F4F3EF] space-y-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#E0C9A6]">
                Womenswear
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal">
                Women&rsquo;s Collection
              </h2>
              <p className="text-sm text-[#A9ADB4] max-w-sm">
                Draped mulberry silk blouses, architectural blazers, and fluid
                column silhouettes.
              </p>
              <div className="pt-2">
                <Link to="/women">
                  <Button variant="ice" size="md">
                    Shop Women
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Featured Products */}
      <section className="bg-[#FAF9F6] border-y border-[#18191D]/10 py-16 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex items-end justify-between gap-4 border-b border-[#18191D]/12 pb-5 mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6068]">
                Atelier Curated
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#18191D] mt-1">
                Featured Products
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#18191D] hover:underline"
            >
              <span>View full catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-7">
            {featuredQuery.isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))
              : featured.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>
        </div>
      </section>

      {/* 7. Seasonal Collections */}
      {collections.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
          <div className="flex items-end justify-between gap-4 border-b border-[#18191D]/12 pb-5 mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6068]">
                Seasonal Capsules
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#18191D] mt-1">
                Seasonal Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#18191D] hover:underline"
            >
              <span>All capsules</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {collections.map((col) => (
              <Link
                key={col.slug}
                to={`/shop?collection=${encodeURIComponent(col.name)}`}
                className="group border border-[#18191D]/12 bg-[#FAF9F6] hover:border-[#18191D] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#E9E7E0] overflow-hidden">
                  {col.cover_image && (
                    <img
                      src={col.cover_image}
                      alt={col.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C6068]">
                      {col.product_count} Pieces
                    </p>
                    <h3 className="font-editorial text-2xl text-[#18191D] mt-1">
                      {col.name}
                    </h3>
                    <p className="text-sm text-[#5C6068] mt-2 leading-relaxed">
                      {col.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#18191D] pt-3">
                    <span>Explore capsule</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 8. Shop the Look */}
      {looks.length > 0 && (
        <section className="bg-[#18191D] text-[#F4F3EF] py-16 sm:py-20">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#A9ADB4]/20 pb-5 mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#BDEEFF]">
                  Complete Ensembles
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal mt-1">
                  Shop the Look
                </h2>
              </div>
              <p className="text-sm text-[#A9ADB4] max-w-md">
                Load any curated ensemble straight onto the studio mannequin to
                explore layering and color variations.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
              {looks.map((look) => (
                <div
                  key={look.id}
                  className="border border-[#A9ADB4]/20 bg-[#26282E]/60 p-5 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {look.items.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigate(item.detail_url)}
                          className="aspect-[3/4] bg-[#F4F3EF] overflow-hidden cursor-pointer"
                        >
                          <img
                            src={item.primary_image}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                          />
                        </button>
                      ))}
                    </div>

                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#E0C9A6]">
                      {look.subtitle}
                    </p>
                    <h3 className="font-editorial text-2xl mt-1">
                      {look.title}
                    </h3>
                    <ul className="mt-3 space-y-1 text-xs text-[#A9ADB4]">
                      {look.items.map((item) => (
                        <li key={item.id} className="flex justify-between">
                          <Link
                            to={item.detail_url}
                            className="hover:text-[#F4F3EF] truncate pr-2"
                          >
                            {item.name}
                          </Link>
                          <span>${item.price}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[#A9ADB4]/15 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.12em] text-[#A9ADB4] block">
                        Ensemble Value
                      </span>
                      <span className="text-base font-medium text-[#F4F3EF]">
                        ${look.total_price}
                      </span>
                    </div>
                    <Button
                      variant="ice"
                      size="sm"
                      onClick={() => handlePreviewLookInStudio(look)}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Load in 3D</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Brand Introduction */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 aspect-[4/3] bg-[#E9E7E0] overflow-hidden">
            <img
              src="/images/editorial-atelier.jpg"
              alt="WEARSPACE Architectural Atelier"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-5 lg:pl-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6068]">
              The Spatial Atelier
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-normal text-[#18191D] leading-[1.08]">
              Designed for proportion, clarity, and tactile permanence.
            </h2>
            <p className="text-base text-[#5C6068] leading-relaxed max-w-xl">
              WEARSPACE bridges real-time digital architecture with refined
              wardrobe construction. Every featured silhouette in our 3D
              showroom maps directly to physical garments milled from organic
              Japanese cotton, virgin wool, and mulberry silk.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/shop">
                <Button variant="primary" size="lg">
                  Browse Full Collection
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="secondary" size="lg">
                  Contact Concierge
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

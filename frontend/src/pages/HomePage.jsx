import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import { fetchCollections, fetchProducts } from "../services/productsApi";
import { StylingStudioHero } from "../features/studio/components/StylingStudioHero";
import { useStudioStore } from "../features/studio/store/useStudioStore";
import { ProductCard } from "../features/products/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import { Button } from "../components/ui/Button";

function SectionHeader({ label, title, actionTo, actionLabel }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-obsidian/12 pb-5 mb-9">
      <div className="space-y-1.5">
        {label && (
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-px bg-champagne" aria-hidden="true" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
              {label}
            </p>
          </div>
        )}
        <h2 className="font-editorial text-3xl sm:text-[2.65rem] font-normal text-obsidian leading-[1.06] tracking-tight">
          {title}
        </h2>
      </div>
      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="group inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-obsidian hover:text-obsidian-soft transition-colors pb-1 shrink-0"
        >
          <span className="border-b border-obsidian/30 group-hover:border-champagne pb-0.5 transition-colors">
            {actionLabel}
          </span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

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
      {/* Interactive Styling Studio Hero (untouched) */}
      <StylingStudioHero />

      {/* New Arrivals */}
      <section className="max-w-360 mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <SectionHeader
          label="Latest Releases"
          title="New Arrivals"
          actionTo="/shop?ordering=newest"
          actionLabel="Explore all"
        />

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

      {/* Men's & Women's Split Editorial */}
      <section className="max-w-360 mx-auto px-4 sm:px-8 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Men */}
          <div className="group relative aspect-4/5 bg-obsidian overflow-hidden">
            <img
              src="/images/editorial-men.jpg"
              alt="XakuFashion Men's Collection"
              loading="lazy"
              className="w-full h-full object-cover opacity-88 transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/88 via-obsidian/22 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-11 text-ivory space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-px bg-champagne" aria-hidden="true" />
                <p className="text-[11px] uppercase tracking-[0.18em] text-champagne">
                  Menswear
                </p>
              </div>
              <h2 className="font-editorial text-3xl sm:text-5xl font-normal leading-[1.06]">
                Men&rsquo;s Collection
              </h2>
              <p className="text-sm text-ivory/75 max-w-sm leading-relaxed">
                Structured virgin wool outerwear, heavyweight cotton jersey, and
                tailored wide-straight trousers.
              </p>
              <div className="pt-3">
                <Link to="/men">
                  <Button variant="champagne" size="md">
                    Shop Men
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Women */}
          <div className="group relative aspect-4/5 bg-obsidian overflow-hidden">
            <img
              src="/images/editorial-women.jpg"
              alt="XakuFashion Women's Collection"
              loading="lazy"
              className="w-full h-full object-cover opacity-88 transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/88 via-obsidian/22 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-11 text-ivory space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-px bg-champagne" aria-hidden="true" />
                <p className="text-[11px] uppercase tracking-[0.18em] text-champagne">
                  Womenswear
                </p>
              </div>
              <h2 className="font-editorial text-3xl sm:text-5xl font-normal leading-[1.06]">
                Women&rsquo;s Collection
              </h2>
              <p className="text-sm text-ivory/75 max-w-sm leading-relaxed">
                Draped mulberry silk blouses, architectural blazers, and fluid
                column silhouettes.
              </p>
              <div className="pt-3">
                <Link to="/women">
                  <Button variant="ivory" size="md">
                    Shop Women
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-ivory-elevated border-y border-obsidian/10 py-16 sm:py-24">
        <div className="max-w-360 mx-auto px-4 sm:px-8">
          <SectionHeader
            label="Atelier Curated"
            title="Featured Pieces"
            actionTo="/shop"
            actionLabel="View full catalog"
          />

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

      {/* Seasonal Collections */}
      {collections.length > 0 && (
        <section className="max-w-360 mx-auto px-4 sm:px-8 py-16 sm:py-24">
          <SectionHeader
            label="Seasonal Capsules"
            title="Collections"
            actionTo="/collections"
            actionLabel="All capsules"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {collections.map((col) => (
              <Link
                key={col.slug}
                to={`/shop?collection=${encodeURIComponent(col.name)}`}
                className="group border border-obsidian/12 bg-ivory-elevated hover:border-obsidian transition-colors duration-200 flex flex-col"
              >
                <div className="aspect-4/3 bg-ivory-muted overflow-hidden">
                  {col.cover_image && (
                    <img
                      src={col.cover_image}
                      alt={col.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-600 ease-out group-hover:scale-[1.035]"
                    />
                  )}
                </div>
                <div className="p-6 sm:p-7 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-titanium-dark tabular-nums">
                      {col.product_count} Pieces
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl text-obsidian mt-1 leading-tight">
                      {col.name}
                    </h3>
                    <p className="text-sm text-titanium-dark mt-2 leading-relaxed">
                      {col.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-obsidian pt-4 border-t border-obsidian/8 mt-4">
                    <span>Explore capsule</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Shop the Look */}
      {looks.length > 0 && (
        <section className="bg-obsidian text-ivory py-16 sm:py-24">
          <div className="max-w-360 mx-auto px-4 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-titanium/20 pb-5 mb-10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-px bg-champagne" aria-hidden="true" />
                  <p className="text-[11px] uppercase tracking-[0.18em] text-champagne">
                    Complete Ensembles
                  </p>
                </div>
                <h2 className="font-editorial text-3xl sm:text-[2.65rem] font-normal leading-[1.06]">
                  Shop the Look
                </h2>
              </div>
              <p className="text-sm text-titanium max-w-md leading-relaxed">
                Load any curated ensemble straight onto the studio mannequin to
                compare layering, silhouette, and color pairings.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
              {looks.map((look) => (
                <div
                  key={look.id}
                  className="border border-titanium/20 bg-obsidian-soft/75 p-5 sm:p-6 flex flex-col justify-between gap-6 transition-colors duration-200 hover:border-champagne/45"
                >
                  <div>
                    <div className="grid grid-cols-2 gap-2 mb-5">
                      {look.items.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigate(item.detail_url)}
                          className="aspect-3/4 bg-ivory overflow-hidden cursor-pointer group/thumb"
                        >
                          <img
                            src={item.primary_image}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/thumb:scale-[1.04]"
                          />
                        </button>
                      ))}
                    </div>

                    <p className="text-[10px] uppercase tracking-[0.16em] text-champagne">
                      {look.subtitle}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl mt-1 leading-tight">
                      {look.title}
                    </h3>
                    <ul className="mt-4 space-y-1.5 text-xs text-titanium tabular-nums">
                      {look.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between gap-2 pb-1.5 border-b border-titanium/10 last:border-b-0"
                        >
                          <Link
                            to={item.detail_url}
                            className="hover:text-ivory truncate transition-colors"
                          >
                            {item.name}
                          </Link>
                          <span className="shrink-0 text-ivory/80">
                            ${item.price}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-titanium/15 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-titanium block">
                        Ensemble Total
                      </span>
                      <span className="text-lg font-medium text-ivory tabular-nums">
                        ${look.total_price}
                      </span>
                    </div>
                    <Button
                      variant="champagne"
                      size="sm"
                      onClick={() => handlePreviewLookInStudio(look)}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Load in studio</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Brand Introduction */}
      <section className="max-w-360 mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 aspect-4/3 bg-ivory-muted overflow-hidden border border-obsidian/10">
            <img
              src="/images/editorial-atelier.jpg"
              alt="XakuFashion Atelier"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6 lg:pl-4">
            <div className="flex items-center gap-2.5">
              <span className="w-5 h-px bg-champagne" aria-hidden="true" />
              <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
                The Atelier
              </p>
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-normal text-obsidian leading-[1.06] tracking-tight">
              Designed for proportion, clarity, and tactile permanence.
            </h2>
            <p className="text-base text-titanium-dark leading-relaxed max-w-xl">
              XakuFashion pairs considered garment construction with an
              interactive styling showroom. Every featured piece in the studio
              maps directly to physical inventory cut from organic Japanese
              cotton, virgin wool, and mulberry silk.
            </p>

            <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-obsidian/12 max-w-lg">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark">
                  Materials
                </dt>
                <dd className="text-sm font-medium text-obsidian mt-1">
                  Wool &amp; Silk
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark">
                  Showroom
                </dt>
                <dd className="text-sm font-medium text-obsidian mt-1">
                  Live Try-On
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark">
                  Dispatch
                </dt>
                <dd className="text-sm font-medium text-obsidian mt-1">
                  Courier Delivery
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/shop">
                <Button variant="primary" size="lg">
                  Browse Collection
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

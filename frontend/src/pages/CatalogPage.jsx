import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal, X } from "lucide-react";
import { fetchProducts } from "../services/productsApi";
import { useDebounce } from "../hooks/useDebounce";
import { ProductCard } from "../features/products/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../components/ui/Feedback";
import { Button } from "../components/ui/Button";

export function CatalogPage({ fixedGender = null }) {
  const { slug: collectionSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [searchText, setSearchText] = useState(searchParams.get("search") || "");
  const debouncedSearch = useDebounce(searchText, 280);

  const gender = fixedGender || searchParams.get("gender") || "";
  const category = searchParams.get("category") || "";
  const collection =
    searchParams.get("collection") ||
    (collectionSlug ? collectionSlug.replace(/-/g, " ") : "");
  const size = searchParams.get("size") || "";
  const color = searchParams.get("color") || "";
  const minPrice = searchParams.get("min_price") || "";
  const maxPrice = searchParams.get("max_price") || "";
  const inStock = searchParams.get("in_stock") === "true";
  const studioOnly = searchParams.get("has_3d") === "true";
  const ordering = searchParams.get("ordering") || "featured";
  const page = Number(searchParams.get("page") || 1);

  useEffect(() => {
    const current = searchParams.get("search") || "";
    if (debouncedSearch !== current) {
      const next = new URLSearchParams(searchParams);
      if (debouncedSearch.trim()) next.set("search", debouncedSearch.trim());
      else next.delete("search");
      next.delete("page");
      setSearchParams(next, { replace: true });
    }
  }, [debouncedSearch, searchParams, setSearchParams]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === "" || value === false || value === null) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchText("");
    setSearchParams(new URLSearchParams());
  };

  const queryParams = {
    gender: gender || undefined,
    category: category || undefined,
    collection: collection || undefined,
    size: size || undefined,
    color: color || undefined,
    min_price: minPrice || undefined,
    max_price: maxPrice || undefined,
    in_stock: inStock ? "true" : undefined,
    has_3d: studioOnly ? "true" : undefined,
    search: debouncedSearch.trim() || undefined,
    ordering,
    page,
    page_size: 12,
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["products", "catalog", queryParams],
    queryFn: () => fetchProducts(queryParams),
  });

  const products = data?.results || [];
  const facets = data?.facets || {
    collections: [],
    categories: [],
    sizes: [],
    colors: [],
  };
  const totalCount = data?.count || 0;
  const totalPages = data?.total_pages || 1;

  const headingTitle =
    fixedGender === "men"
      ? "Men's Collection"
      : fixedGender === "women"
        ? "Women's Collection"
        : collection
          ? collection
          : "All Garments";

  const filterPanel = (
    <div className="space-y-6">
      {!fixedGender && (
        <div>
          <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-titanium-dark mb-2.5">
            Gender
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {[
              { value: "", label: "All" },
              { value: "men", label: "Men" },
              { value: "women", label: "Women" },
              { value: "unisex", label: "Unisex" },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => updateFilter("gender", opt.value)}
                className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                  gender === opt.value
                    ? "bg-obsidian text-ivory border-obsidian"
                    : "bg-ivory-elevated text-obsidian border-obsidian/15 hover:border-obsidian"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-titanium-dark mb-2.5">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateFilter("category", "")}
            className={`block w-full text-left text-sm py-1 cursor-pointer ${
              !category ? "font-semibold text-obsidian" : "text-titanium-dark hover:text-obsidian"
            }`}
          >
            All Categories
          </button>
          {facets.categories.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => updateFilter("category", cat.value)}
              className={`block w-full text-left text-sm py-1 cursor-pointer ${
                category === cat.value
                  ? "font-semibold text-obsidian"
                  : "text-titanium-dark hover:text-obsidian"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {facets.collections.length > 0 && (
        <div>
          <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-titanium-dark mb-2.5">
            Collection
          </h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => updateFilter("collection", "")}
              className={`block w-full text-left text-sm py-1 cursor-pointer ${
                !collection ? "font-semibold text-obsidian" : "text-titanium-dark hover:text-obsidian"
              }`}
            >
              All Capsules
            </button>
            {facets.collections.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => updateFilter("collection", col)}
                className={`block w-full text-left text-sm py-1 cursor-pointer ${
                  collection.toLowerCase() === col.toLowerCase()
                    ? "font-semibold text-obsidian"
                    : "text-titanium-dark hover:text-obsidian"
                }`}
              >
                {col}
              </button>
            ))}
          </div>
        </div>
      )}

      {facets.sizes.length > 0 && (
        <div>
          <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-titanium-dark mb-2.5">
            Size
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => updateFilter("size", size === s ? "" : s)}
                className={`min-w-9 px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                  size === s
                    ? "bg-obsidian text-ivory border-obsidian"
                    : "bg-ivory-elevated text-obsidian border-obsidian/15 hover:border-obsidian"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {facets.colors.length > 0 && (
        <div>
          <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-titanium-dark mb-2.5">
            Color
          </h3>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((c) => {
              const active = color.toLowerCase() === c.name.toLowerCase();
              return (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={() => updateFilter("color", active ? "" : c.name)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border cursor-pointer ${
                    active
                      ? "border-obsidian bg-champagne/35 text-obsidian"
                      : "border-obsidian/15 bg-ivory-elevated text-titanium-dark"
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-obsidian/25"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-titanium-dark mb-2.5">
          Price Range ($)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateFilter("min_price", e.target.value)}
            className="w-full bg-ivory-elevated border border-obsidian/20 px-2.5 py-1.5 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateFilter("max_price", e.target.value)}
            className="w-full bg-ivory-elevated border border-obsidian/20 px-2.5 py-1.5 text-xs"
          />
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-obsidian/10">
        <label className="flex items-center gap-2 text-xs text-obsidian cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateFilter("in_stock", e.target.checked ? "true" : "")}
          />
          <span>In stock only</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-obsidian cursor-pointer">
          <input
            type="checkbox"
            checked={studioOnly}
            onChange={(e) => updateFilter("has_3d", e.target.checked ? "true" : "")}
          />
          <span>Studio compatible</span>
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="text-xs uppercase tracking-[0.12em] text-titanium-dark hover:text-obsidian underline underline-offset-4 cursor-pointer"
      >
        Reset all filters
      </button>
    </div>
  );

  const activeFilters = [
    gender && !fixedGender ? { key: "gender", label: `Gender: ${gender}` } : null,
    category ? { key: "category", label: `Category: ${category}` } : null,
    collection ? { key: "collection", label: `Capsule: ${collection}` } : null,
    size ? { key: "size", label: `Size: ${size}` } : null,
    color ? { key: "color", label: `Color: ${color}` } : null,
    minPrice ? { key: "min_price", label: `Min: $${minPrice}` } : null,
    maxPrice ? { key: "max_price", label: `Max: $${maxPrice}` } : null,
    inStock ? { key: "in_stock", label: "In stock" } : null,
    studioOnly ? { key: "has_3d", label: "Studio compatible" } : null,
  ].filter(Boolean);

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-16">
      <div className="border-b border-obsidian/12 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-px bg-champagne" aria-hidden="true" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
              XakuFashion Catalog
            </p>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian leading-[1.05] capitalize">
            {headingTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Filter by keyword..."
            aria-label="Filter products by keyword"
            className="bg-ivory-elevated border border-obsidian/18 px-3.5 py-2 text-xs w-52 focus:border-obsidian focus:bg-ivory transition-colors outline-none"
          />

          <select
            value={ordering}
            onChange={(e) => updateFilter("ordering", e.target.value)}
            aria-label="Sort products"
            className="bg-ivory-elevated border border-obsidian/18 px-3 py-2 text-xs focus:border-obsidian outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-obsidian/18 bg-ivory-elevated text-xs uppercase tracking-widest cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {filtersOpen && (
        <div className="lg:hidden mb-8 border border-obsidian/12 bg-ivory-elevated p-5 animate-slide-down">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-[0.14em] font-semibold">
              Refine Selection
            </span>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label="Close filters"
              className="p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {filterPanel}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <aside className="hidden lg:block lg:col-span-3 pr-5 border-r border-obsidian/10">
          <div className="sticky top-24">{filterPanel}</div>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-titanium-dark tabular-nums">
              Showing {products.length} of {totalCount} pieces
            </span>
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeFilters.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => updateFilter(f.key, "")}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champagne/30 border border-champagne-deep/30 text-[11px] text-obsidian hover:bg-champagne/55 transition-colors cursor-pointer"
                  >
                    <span>{f.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-1 text-[11px] uppercase tracking-[0.12em] text-titanium-dark hover:text-obsidian underline underline-offset-4 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {isError ? (
            <ErrorState
              title="Could not load catalog"
              description="Make sure the Django backend server is running and try again."
              onRetry={() => refetch()}
            />
          ) : isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching pieces"
              description="Adjust your selected filters or clear your search query to browse the full collection."
              actionLabel="Reset filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 sm:gap-7">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateFilter("page", page - 1)}
                  >
                    Previous
                  </Button>
                  <span className="px-4 text-xs text-titanium-dark">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateFilter("page", page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

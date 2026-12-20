import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useDebounce } from "../../hooks/useDebounce";
import { fetchProducts } from "../../services/productsApi";
import { useUiStore } from "../../store/useUiStore";
import { PriceDisplay } from "../ui/Feedback";

export function SearchOverlay() {
  const open = useUiStore((s) => s.searchOpen);
  const closeSearch = useUiStore((s) => s.closeSearch);
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 240);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeSearch]);

  const { data, isFetching } = useQuery({
    queryKey: ["products", "search", debounced],
    queryFn: () => fetchProducts({ search: debounced, page_size: 6 }),
    enabled: open && debounced.trim().length > 0,
  });

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    closeSearch();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop");
  };

  const results = data?.results || [];

  return (
    <div
      className="fixed inset-0 z-50 bg-obsidian/50 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Search catalog"
      onClick={closeSearch}
    >
      <div
        className="bg-ivory border-b border-obsidian/12 shadow-xl animate-slide-down"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-280 mx-auto px-4 sm:px-8 py-6 sm:py-8">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 border-b border-obsidian pb-3"
          >
            <Search className="w-5 h-5 text-titanium-dark shrink-0" strokeWidth={1.6} />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search coats, pleated trousers, sneakers, capsules..."
              aria-label="Search products"
              className="flex-1 bg-transparent text-base sm:text-lg text-obsidian placeholder:text-titanium outline-none focus:outline-none focus-visible:outline-none focus-visible:shadow-none"
            />
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="p-1.5 text-titanium-dark hover:text-obsidian hover:bg-ivory-muted/70 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.6} />
            </button>
          </form>

          {debounced.trim().length > 0 && (
            <div className="pt-6">
              {isFetching ? (
                <p className="text-xs uppercase tracking-[0.14em] text-titanium-dark">
                  Searching catalog...
                </p>
              ) : results.length === 0 ? (
                <p className="text-sm text-titanium-dark">
                  No garments found for &ldquo;{debounced}&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {results.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        closeSearch();
                        navigate(item.detail_url);
                      }}
                      className="flex items-center gap-3.5 text-left p-2 hover:bg-ivory-elevated border border-transparent hover:border-obsidian/10 transition-[background-color,border-color] duration-150 cursor-pointer"
                    >
                      <img
                        src={item.primary_image}
                        alt={item.name}
                        className="w-16 h-20 object-cover bg-ivory-muted shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-obsidian truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] uppercase tracking-[0.1em] text-titanium-dark mt-0.5">
                          {item.collection || item.category}
                        </p>
                        <PriceDisplay
                          price={item.price}
                          compareAtPrice={item.compare_at_price}
                          className="text-xs mt-1"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-5 pt-3 border-t border-obsidian/10 flex justify-end">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="text-xs uppercase tracking-[0.14em] text-obsidian underline decoration-champagne decoration-2 underline-offset-4 hover:opacity-75 transition-opacity cursor-pointer"
                >
                  View all results in Shop
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { Heart, Shirt } from "lucide-react";
import { useWishlist } from "../../hooks/useWishlist";
import { PriceDisplay } from "../../components/ui/Feedback";

export function ProductCard({ product }) {
  const { isWishlisted, toggle } = useWishlist();
  const saved = isWishlisted(product.id);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-3/4 bg-ivory-muted overflow-hidden border border-obsidian/6">
        <Link to={product.detail_url} className="block w-full h-full">
          {product.primary_image && (
            <img
              src={product.primary_image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            />
          )}
          {product.secondary_image && (
            <img
              src={product.secondary_image}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggle(product.id)}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute top-3 right-3 p-2 backdrop-blur-sm border transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.92] cursor-pointer ${
            saved
              ? "bg-obsidian text-champagne border-obsidian"
              : "bg-ivory/88 text-obsidian border-obsidian/10 hover:bg-ivory hover:border-obsidian/30"
          }`}
        >
          <Heart
            className="w-3.5 h-3.5"
            strokeWidth={1.7}
            fill={saved ? "currentColor" : "none"}
          />
        </button>

        {product.studio_asset_id && (
          <Link
            to={`/?tryOn=${encodeURIComponent(product.studio_asset_id)}`}
            title="Preview in Styling Studio"
            className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-obsidian/88 backdrop-blur-sm text-ivory text-[10px] font-medium uppercase tracking-[0.12em] border border-champagne/25 hover:bg-obsidian hover:border-champagne transition-[background-color,border-color,transform] duration-150 active:scale-[0.96]"
          >
            <Shirt className="w-3 h-3 text-champagne" strokeWidth={1.7} />
            <span>Try on</span>
          </Link>
        )}
      </div>

      <div className="pt-3.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <Link
            to={product.detail_url}
            className="text-sm font-medium text-obsidian hover:underline underline-offset-4 decoration-champagne decoration-2 leading-snug block"
          >
            {product.name}
          </Link>
          <p className="text-[11px] uppercase tracking-[0.12em] text-titanium-dark mt-0.5">
            {product.collection || product.category}
          </p>
        </div>

        <div className="flex items-center justify-between pt-0.5 gap-2">
          <PriceDisplay
            price={product.price}
            compareAtPrice={product.compare_at_price}
            discountPercent={product.discount_percent}
            className="text-sm"
          />

          {product.available_colors?.length > 0 && (
            <div className="flex items-center gap-1.5" aria-label="Available colors">
              {product.available_colors.slice(0, 4).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-2.5 h-2.5 rounded-full border border-obsidian/25 ring-1 ring-ivory"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

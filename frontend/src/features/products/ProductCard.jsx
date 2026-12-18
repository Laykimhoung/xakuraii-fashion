import { Link } from "react-router-dom";
import { Box, Heart } from "lucide-react";
import { useWishlist } from "../../hooks/useWishlist";
import { PriceDisplay } from "../../components/ui/Feedback";

export function ProductCard({ product }) {
  const { isWishlisted, toggle } = useWishlist();
  const saved = isWishlisted(product.id);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] bg-[#E9E7E0] overflow-hidden">
        <Link to={product.detail_url} className="block w-full h-full">
          {product.primary_image && (
            <img
              src={product.primary_image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}
          {product.secondary_image && (
            <img
              src={product.secondary_image}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggle(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 p-2 bg-[#F4F3EF]/85 backdrop-blur-sm border border-[#18191D]/10 text-[#18191D] hover:bg-[#F4F3EF] transition-colors cursor-pointer"
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={1.6}
            fill={saved ? "#18191D" : "none"}
          />
        </button>

        {/* Subtle 3D Studio indicator ONLY when a real 3D garment exists */}
        {product.studio_asset_id && (
          <Link
            to={`/?tryOn=${encodeURIComponent(product.studio_asset_id)}`}
            title="Preview in 3D Styling Studio"
            className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-1 bg-[#18191D]/85 text-[#F4F3EF] text-[10px] uppercase tracking-[0.12em] hover:bg-[#18191D] transition-colors"
          >
            <Box className="w-3 h-3 text-[#BDEEFF]" />
            <span>3D</span>
          </Link>
        )}
      </div>

      <div className="pt-3.5 flex-1 flex flex-col justify-between gap-1.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={product.detail_url}
              className="text-sm font-medium text-[#18191D] hover:underline leading-snug"
            >
              {product.name}
            </Link>
          </div>
          <p className="text-[11px] uppercase tracking-[0.1em] text-[#5C6068] mt-0.5">
            {product.collection || product.category}
          </p>
        </div>

        <div className="flex items-center justify-between pt-1">
          <PriceDisplay
            price={product.price}
            compareAtPrice={product.compare_at_price}
            discountPercent={product.discount_percent}
            className="text-sm"
          />

          {product.available_colors?.length > 0 && (
            <div className="flex items-center gap-1" aria-label="Available colors">
              {product.available_colors.slice(0, 4).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-2.5 h-2.5 rounded-full border border-[#18191D]/25"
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

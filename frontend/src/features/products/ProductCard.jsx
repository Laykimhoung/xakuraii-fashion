import { useState } from "react";
import { TRY_ON_ASSETS, studioPhoto } from "../studio/config/assetManifest";
import { Link } from "react-router-dom";
import { Heart, Shirt } from "lucide-react";
import { useWishlist } from "../../hooks/useWishlist";
import { PriceDisplay } from "../../components/ui/Feedback";

export function ProductCard({ product, initialColor }) {
  const { isWishlisted, toggle } = useWishlist();
  const saved = isWishlisted(product.id);
  const [picked, setPicked] = useState("");
  const item = TRY_ON_ASSETS[product.studio_asset_id];
  const colors = product.available_colors || [];
  const color = [picked, initialColor, item?.defaultColor].find(name => colors.some(c => c.name === name));
  const photo = item?.supportedColors.includes(color) ? studioPhoto(item.id, { name: color }, true) : null;
  const detail = product.detail_url + (color ? "?color=" + encodeURIComponent(color) : "");

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-3/4 bg-ivory-muted overflow-hidden border border-obsidian/8 group-hover:border-obsidian/45 transition-[border-color,box-shadow] duration-200 group-hover:shadow-sm">
        <Link to={detail} className="block w-full h-full">
          {(photo || product.primary_image) && (
            <img
              src={photo || product.primary_image}
              alt={photo ? product.name + " in " + color : product.name}
              loading="lazy"
              className={`w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.03] ${photo ? "object-contain p-[12%]" : "object-cover"}`}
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
            to={`/?tryOn=${encodeURIComponent(product.studio_asset_id)}${color ? "&color=" + encodeURIComponent(color) : ""}`}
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
            to={detail}
            className="text-sm font-medium text-obsidian hover:underline underline-offset-4 decoration-champagne decoration-2 leading-snug block"
          >
            {product.name}
          </Link>
          <p className="text-[11px] uppercase tracking-[0.12em] text-titanium-dark mt-0.5">
            {product.collection || product.category}
          </p>
        </div>

        <div className="flex items-center justify-between flex-wrap pt-0.5 gap-2">
          <PriceDisplay
            price={product.price}
            compareAtPrice={product.compare_at_price}
            discountPercent={product.discount_percent}
            className="text-sm"
          />

          {colors.length > 1 && (
            <div className="flex items-center" aria-label="Available colors">
              {colors.map((c) => (
                <button type="button"
                  key={c.name}
                  aria-label={product.name + " in " + c.name}
                  aria-pressed={color === c.name}
                  onClick={() => setPicked(c.name)}
                  title={c.name}
                  className="p-1.5 cursor-pointer group/swatch"
                >
                  <span className="block size-3 rounded-full border border-obsidian/25 group-aria-pressed/swatch:outline group-aria-pressed/swatch:outline-offset-2 group-hover/swatch:scale-110"
                    style={{ backgroundColor: c.hex }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

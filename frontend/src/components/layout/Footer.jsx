import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-obsidian text-ivory border-t border-titanium/15">
      <div className="max-w-360 mx-auto px-4 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-5">
          <Link to="/" className="inline-flex items-center gap-2.5 text-ivory">
            <span
              className="inline-block w-2.5 h-2.5 border border-champagne bg-champagne rotate-45"
              aria-hidden="true"
            />
            <span className="font-editorial text-2xl font-medium tracking-[0.06em] leading-none">
              XakuFashion
            </span>
          </Link>
          <p className="text-sm text-titanium max-w-sm leading-relaxed">
            Small-batch tailoring grounded in proportion and tactile cloth, paired
            with an interactive styling studio for trying complete silhouettes.
          </p>
        </div>

        <div className="md:col-span-2 space-y-3.5">
          <h3 className="font-sans text-[11px] uppercase tracking-[0.16em] text-champagne">
            Catalog
          </h3>
          <ul className="space-y-2.5 text-sm text-ivory/85">
            <li>
              <Link
                to="/men"
                className="hover:text-champagne transition-colors duration-150"
              >
                Men
              </Link>
            </li>
            <li>
              <Link
                to="/women"
                className="hover:text-champagne transition-colors duration-150"
              >
                Women
              </Link>
            </li>
            <li>
              <Link
                to="/collections"
                className="hover:text-champagne transition-colors duration-150"
              >
                Collections
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                className="hover:text-champagne transition-colors duration-150"
              >
                All Pieces
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3.5">
          <h3 className="font-sans text-[11px] uppercase tracking-[0.16em] text-champagne">
            Client Care
          </h3>
          <ul className="space-y-2.5 text-sm text-ivory/85">
            <li>
              <Link
                to="/account"
                className="hover:text-champagne transition-colors duration-150"
              >
                Account &amp; Orders
              </Link>
            </li>
            <li>
              <Link
                to="/wishlist"
                className="hover:text-champagne transition-colors duration-150"
              >
                Wishlist
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="hover:text-champagne transition-colors duration-150"
              >
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="hover:text-champagne transition-colors duration-150"
              >
                Concierge
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3.5">
          <h3 className="font-sans text-[11px] uppercase tracking-[0.16em] text-champagne">
            Styling Studio
          </h3>
          <p className="text-xs text-titanium leading-relaxed">
            Preview curated garment combinations on male and female mannequins
            directly from the homepage. Always confirm your tailored size before
            adding pieces to your bag.
          </p>
        </div>
      </div>

      <div className="border-t border-titanium/15">
        <div className="max-w-360 mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-titanium">
          <span>XakuFashion — Modern Luxury Atelier</span>
          <span className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-ivory" aria-hidden="true" />
            <span className="inline-block w-2 h-2 rounded-full bg-obsidian border border-titanium/40" aria-hidden="true" />
            <span className="inline-block w-2 h-2 rounded-full bg-titanium" aria-hidden="true" />
            <span className="inline-block w-2 h-2 rounded-full bg-champagne" aria-hidden="true" />
            <span className="ml-1">Ivory, Obsidian, Titanium &amp; Champagne</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

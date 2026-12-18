import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-[#18191D] text-[#F4F3EF] border-t border-[#A9ADB4]/20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5 tracking-[0.22em] text-sm font-semibold uppercase">
            <span
              className="inline-block w-2.5 h-2.5 border border-[#F4F3EF] bg-[#BDEEFF]/80 rotate-45"
              aria-hidden="true"
            />
            <span>WEARSPACE</span>
          </div>
          <p className="text-sm text-[#A9ADB4] max-w-sm leading-relaxed">
            A spatial fashion atelier combining real-time 3D styling architecture
            with tactile, small-batch tailoring.
          </p>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#A9ADB4]">
            Catalog
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/men" className="hover:text-[#BDEEFF] transition-colors">
                Men
              </Link>
            </li>
            <li>
              <Link to="/women" className="hover:text-[#BDEEFF] transition-colors">
                Women
              </Link>
            </li>
            <li>
              <Link
                to="/collections"
                className="hover:text-[#BDEEFF] transition-colors"
              >
                Collections
              </Link>
            </li>
            <li>
              <Link to="/shop" className="hover:text-[#BDEEFF] transition-colors">
                All Pieces
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#A9ADB4]">
            Client Care
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/account" className="hover:text-[#BDEEFF] transition-colors">
                Account & Orders
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-[#BDEEFF] transition-colors">
                Wishlist
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-[#BDEEFF] transition-colors">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#BDEEFF] transition-colors">
                Concierge
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#A9ADB4]">
            3D Styling Studio
          </h3>
          <p className="text-xs text-[#A9ADB4] leading-relaxed">
            Interactive outfit previews visualize garment combinations on male
            and female studio mannequins. Always confirm your tailored size
            before adding pieces to your bag.
          </p>
        </div>
      </div>

      <div className="border-t border-[#A9ADB4]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A9ADB4]">
          <span>WEARSPACE Spatial Fashion Atelier</span>
          <span>Ivory / Obsidian / Titanium / Ice Blue / Champagne</span>
        </div>
      </div>
    </footer>
  );
}

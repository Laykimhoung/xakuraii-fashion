# System Architecture & Design Tokens

## 1. High-Level Architecture

**Xakuraii Fashion** follows a decoupled React SPA + Django REST Framework API architecture backed by PostgreSQL (`xakufashion_db`):

```text
Browser (React 19 JSX + Vite 6 + Tailwind CSS v4)
 ├── Storefront Routes (/shop, /men, /women, /outfits, /product/:slug, /cart, /checkout, /account, /wishlist, /contact)
 │    └── TanStack Query ──► /api/* (Session Cookie + X-CSRFToken) ──► Django 5.2 + DRF ──► PostgreSQL (xakufashion_db)
 ├── Try-On Studio (home route)
 │    ├── GSAP, Motion, and layered WebP outfit renderer (OutfitPhoto / dressFit)
 │    └── Shop This Look ──► /api/studio/catalog/ & /api/cart/items/bulk/
 └── Store Admin (/admin/)
      └── Custom dashboard, stock manager, contact inbox & one-click % promotions
```

### Key Architectural Decisions
- **Modular Django Backend (`backend/main/api/`):** Domain-split API views (`auth.py`, `catalog.py`, `cart.py`, `account.py`, `contact.py`), centralized `serializers.py`, and shared pricing/promotion rules in `backend/main/services/pricing.py`.
- **Unified Session Authentication:** Uses Django's custom email-based `main.User` (`USERNAME_FIELD = 'email'`), session cookies, and CSRF protection. Guest shopping bags persist in Django sessions (`basket_id`) and automatically merge into the user's open bag upon login or registration.
- **Authoritative Backend Pricing & Promotions:** Product prices, active percentage promotions (`Promotion`), variant price overrides, Cambodia delivery fees (`$2.50` standard under `$50.00`, free at `$50.00+`, `$5.00` express), and atomic stock decrements (`select_for_update()` inside `transaction.atomic()`) are strictly computed and enforced on the server.
- **Automatic Stock Sync:** `post_save` / `post_delete` signals in `backend/main/signals.py` automatically update `Product.in_stock` whenever any variant's stock changes.
- **Shop-Only vs. Try-On Studio Separation:** Regular products added in Django Admin (with a blank `studio_asset_id`) appear automatically in the **Shop**, **Men**, and **Women** pages, but never break or enter the interactive **Try-On Studio**.

---

## 2. Database Models (`backend/main/models.py`)

Migrations `0001`–`0009` manage the following tables in PostgreSQL (`xakufashion_db`):

| Model | Purpose | Key Fields |
|---|---|---|
| `Product` | Clothing item record | `name`, `slug` (unique), `price`, `compare_at_price`, `gender`, `category`, `collection`, `is_featured`, `is_new_arrival`, `material_info`, `care_info`, `studio_asset_id`, `in_stock`, `active`, `date_added` |
| `ProductVariant` | Purchasable SKU per size & color | `product`, `size`, `color_name`, `color_hex`, `sku` (unique), `stock_quantity`, `price_override` |
| `ProductImage` | Ordered photography + 300×300 Pillow thumbnails | `product`, `image`, `thumbnail`, `alt_text`, `view_type`, `sort_order` |
| `Promotion` | Admin-managed `%` discount campaigns | `name`, `discount_percent` (1–90), `scope` (`all` \| `men` \| `women` \| `products`), `products`, `is_active` |
| `ContactMessage` | Customer inquiries from `/contact` | `name`, `email`, `topic`, `message`, `status` (`new` \| `read` \| `replied`), `staff_note`, `created_at` |
| `WishlistItem` | Authenticated customer saved items | `user`, `product`, `created_at` (unique per `user` + `product`) |
| `Basket` / `BasketLine` | Session & user shopping bag | `user`, `status` (`OPEN` / `SUBMITTED`), `product`, `variant`, `quantity` |
| `Order` / `OrderLine` | Confirmed order & line snapshots | `status`, `payment_method`, `delivery_method`, `subtotal`, `shipping_cost`, `total`, `shipping_phone`, `size_snapshot`, `color_snapshot`, `unit_price` |
| `Address` | Saved customer delivery addresses | `user`, `name`, `phone`, `address1`, `address2`, `zip_code`, `city`, `country` (default `cam`) |

---

## 3. Official Design Tokens

Centralized in [`frontend/src/styles/tokens.css`](../frontend/src/styles/tokens.css) and Tailwind v4 `@theme` in [`frontend/src/styles/index.css`](../frontend/src/styles/index.css):

| Token | Hex | Visual Role |
|---|---|---|
| Ivory | `#F4F3EF` | Primary page background and clean storefront canvas |
| Ivory Elevated | `#FAF9F6` | Elevated panels, form containers, drawers |
| Ivory Muted | `#E9E7E0` | Skeleton loaders, product card wells, subtle surfaces |
| Obsidian | `#18191D` | Primary typography, primary CTAs, footer, dark editorial panels |
| Titanium | `#A9ADB4` | Borders, metallic accents, secondary text on dark surfaces |
| Titanium Dark | `#5C6068` | WCAG AA compliant secondary text on Ivory backgrounds |
| Champagne | `#E0C9A6` | Selected states, luxury highlights, wordmark accent |

- **Brand Marks:** `frontend/public/favicon.svg` (Obsidian `X` + Champagne `F` for light surfaces) and `frontend/public/logo-light.svg` (Ivory `X` + Champagne `F` for dark surfaces), rendered by `BrandLogo.jsx`.
- **Typography:** `Cormorant Garamond` for editorial headings & wordmark; `Plus Jakarta Sans` for UI controls, body copy, and tabular lining numerals.

---

## 4. Performance & Bundle Strategy

- Routes are code-split via `React.lazy` in `frontend/src/App.jsx`.
- The [Try-On Studio](./studio-guide.md) decodes outfit layers before crossfading and shares one WebP asset per garment colorway across `front`, `side`, and `back` views.
- API state is cached with TanStack Query; search inputs are debounced.
- Animations respect `prefers-reduced-motion` and provide an explicit reduced-motion control inside the studio.

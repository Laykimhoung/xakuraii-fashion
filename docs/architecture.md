# System Architecture & Design Tokens

## 1. High-Level Architecture

WEARSPACE follows a decoupled SPA + REST API architecture while preserving the existing Django MVT application and PostgreSQL schema:

```text
Browser (React 19 JSX + Vite)
 ├── Standard Storefront Routes (/shop, /men, /women, /collections, /product/:slug, /cart, /checkout, /account)
 │    └── TanStack Query ──► /api/* (Session Cookie + X-CSRFToken) ──► Django 5.2 + DRF ──► PostgreSQL (booktime)
 └── 3D Styling Studio Hero (/, lazy-loaded three-studio chunk)
      ├── Three.js / React Three Fiber / Drei + Draco WASM (/draco/)
      ├── GLB Assets (/models/mannequins/, /models/clothing/, /models/studio/)
      └── Shop This Look ──► /api/studio/catalog/ & /api/cart/items/bulk/
```

### Key Architectural Decisions
- **Existing Backend Preserved:** All original BookTime models, migrations (`0001`–`0004`), MVT templates/views, and 15 unit tests remain intact under `backend/main/`. Existing products are scoped as `catalog_scope="legacy"` via migration [0005_wearspace_extensions.py](../backend/main/migrations/0005_wearspace_extensions.py), while WEARSPACE storefront APIs query `catalog_scope="fashion"` by default.
- **Unified Authentication:** Reuses Django's custom email-based `main.User` (`USERNAME_FIELD = 'email'`), session cookies (`SESSION_COOKIE_SAMESITE = "Lax"`), and CSRF protection. Guest shopping baskets are persisted in Django sessions (`basket_id`) and automatically merged into the user's open basket upon login or registration.
- **Authoritative Backend Calculations:** Product prices, variant price overrides, free-shipping thresholds (`$250.00`), delivery fees (`$15.00` standard under threshold, `$28.00` express), and stock decrements (`select_for_update()` inside `transaction.atomic()`) are strictly computed and enforced on the Django server inside `Basket.create_order()`.

---

## 2. Database Model Extensions (`backend/main/models.py`)

| Model | Purpose | Key Fields |
|---|---|---|
| `Product` | Core product record | `name`, `slug`, `price`, `compare_at_price`, `gender`, `category`, `collection`, `catalog_scope`, `is_featured`, `is_new_arrival`, `material_info`, `care_info`, `studio_asset_id`, `in_stock`, `active` |
| `ProductVariant` | Purchasable SKU per size & color | `product`, `size`, `color_name`, `color_hex`, `sku`, `stock_quantity`, `price_override` |
| `ProductImage` | Ordered photography + 300x300 Pillow thumbnails | `product`, `image`, `thumbnail`, `alt_text`, `view_type`, `sort_order` |
| `WishlistItem` | Authenticated client saved items | `user`, `product`, `created_at` (unique per `user` + `product`) |
| `Basket` / `BasketLine` | Session & user shopping bag | `user`, `status` (`OPEN` / `SUBMITTED`), `product`, `variant`, `quantity` |
| `Order` / `OrderLine` | Confirmed order & line snapshots | `status`, `payment_method`, `delivery_method`, `subtotal`, `shipping_cost`, `total`, `size_snapshot`, `color_snapshot`, `unit_price` |
| `Address` | Saved client addresses | `user`, `name`, `address1`, `address2`, `zip_code`, `city`, `country` (`uk`, `cam`, `us`) |

---

## 3. Official Design Tokens

Centralized in [`frontend/src/styles/tokens.css`](../frontend/src/styles/tokens.css) and Tailwind v4 `@theme` in [`frontend/src/styles/index.css`](../frontend/src/styles/index.css):

| Token | Hex | Visual Role |
|---|---|---|
| Ivory | `#F4F3EF` | Primary page background, showroom walls, light studio surfaces |
| Ivory Elevated | `#FAF9F6` | Elevated panels, form containers, drawers |
| Ivory Muted | `#E9E7E0` | Skeleton loaders, subtle surfaces, hover states |
| Obsidian | `#18191D` | Primary typography, primary CTAs, footer, dark editorial blocks |
| Titanium | `#A9ADB4` | Borders, metallic 3D showroom surfaces, muted text on dark surfaces |
| Titanium Dark | `#5C6068` | WCAG AA compliant secondary text on Ivory backgrounds |
| Ice Blue | `#BDEEFF` | 3D pedestal/halo rim lighting, active highlights, subtle studio accents |
| Champagne | `#E0C9A6` | Selected color/outfit states, luxury highlights, wishlist indicators |

- **Typography:** `Cormorant Garamond` (`--ws-font-display`) for editorial headings; `Plus Jakarta Sans` (`--ws-font-sans`) for UI controls, body copy, and pricing.

---

## 4. Performance & Bundle Strategy

- **Route & 3D Code Splitting:** Every page in [`frontend/src/App.jsx`](../frontend/src/App.jsx) uses `React.lazy`, and [`frontend/vite.config.js`](../frontend/vite.config.js) isolates Three.js, `@react-three/fiber`, and `@react-three/drei` into a dedicated `three-studio` chunk so non-studio pages never download the 3D engine.
- **On-Demand Rendering & Viewport Pausing:** [`StudioCanvas.jsx`](../frontend/src/features/studio/scenes/StudioCanvas.jsx) uses `frameloop="demand"` (rendering only during camera orbit, outfit transitions, or carousel inertia) and pauses rendering completely (`frameloop="never"`) via `IntersectionObserver` when scrolled out of the viewport.
- **Adaptive Pixel Ratio:** `<PerformanceMonitor>` scales DPR between `[1, 1.75]` and `1` (reducing shadow map resolution from `1024` to `512`) on lower-powered devices.
- **WebGL Fallback & Reduced Motion:** Unsupported WebGL contexts render [`StudioFallback.jsx`](../frontend/src/features/studio/scenes/StudioFallback.jsx) with `/images/studio-poster.jpg`. All studio and page transitions respect `prefers-reduced-motion` and provide an explicit HUD motion toggle.

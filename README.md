# WEARSPACE — Immersive Spatial Fashion E-Commerce

WEARSPACE is a full-stack fashion e-commerce platform combining a **React + GSAP + Motion** interactive 2.5D styling studio with an existing **Python Django 5.2 + Django REST Framework + PostgreSQL** backend (`backend/`).

> Full technical documentation is available in [`docs/README.md`](./docs/README.md) ([Architecture](./docs/architecture.md), [API Reference](./docs/api-reference.md), [Studio Guide](./docs/studio-guide.md), [Setup & Testing](./docs/setup-and-testing.md)).

---

## 1. Architecture Overview

```text
XakuFashion/
├── backend/                          # Preserved Django 5.2 backend & PostgreSQL integration
│   ├── venv/                         # Python virtual environment
│   ├── config/                       # Settings, CORS/CSRF, DRF SessionAuth, root URLs
│   ├── main/
│   │   ├── models.py                 # Product, ProductVariant, ProductImage, WishlistItem, Basket, Order, User, Address
│   │   ├── api_serializers.py        # DRF serializers for catalog, studio, cart, orders, auth, addresses, wishlist
│   │   ├── api_views.py              # REST endpoints (/api/*) with authoritative backend pricing & stock checks
│   │   ├── api_urls.py               # /api/ route table
│   │   ├── management/commands/
│   │   │   └── seed_wearspace.py     # Idempotent WEARSPACE fashion catalog seeder (28 products)
│   │   ├── fixtures/wearspace_images/# Studio photography & editorial images
│   │   ├── migrations/               # 0001–0005 (backward-compatible extensions)
│   │   └── tests/                    # 15 original BookTime tests + 5 WEARSPACE API test suites
│   ├── media/                        # Uploaded product images & Pillow 300x300 thumbnails
│   └── requirements.txt
├── frontend/                         # React (JavaScript JSX) + Vite + Tailwind CSS + GSAP + Motion
│   ├── public/
│   │   ├── images/                   # Editorial lookbook imagery
│   │   └── studio/                   # Showroom, transparent hangers and fitted layers
│   └── src/
│       ├── components/               # Reusable UI primitives, Navbar, Footer, CartDrawer, SearchOverlay
│       ├── features/
│       │   ├── products/             # ProductCard
│       │   └── studio/               # Styling Studio (assetManifest, useStudioStore, scenes, StudioHUD, ShopLookDrawer)
│       ├── hooks/                    # useAuth, useCart, useWishlist, useDebounce, useReducedMotion
│       ├── pages/                    # Home, Catalog, Collections, ProductDetail, Cart, Checkout, Account, OrderDetail, Wishlist, Auth, Contact
│       ├── services/                 # CSRF-aware fetch client & domain API modules
│       ├── store/                    # Zustand UI state
│       └── styles/                   # Official WEARSPACE color tokens & Tailwind v4 CSS
└── scripts/blender/                  # Legacy tools, unused by the storefront
```

---

## 2. Official Color Palette & Design Tokens

Defined centrally in `frontend/src/styles/tokens.css` and `frontend/src/styles/index.css`:

| Token | Hex | Usage |
|---|---|---|
| Ivory | `#F4F3EF` | Primary website background & showroom architecture |
| Obsidian | `#18191D` | Primary typography, navigation, main CTAs, dark surfaces |
| Titanium | `#A9ADB4` | Borders, brushed metallic accents (`#5C6068` used for AA contrast secondary text on Ivory) |
| Ice Blue | `#BDEEFF` | subtle interactive highlights, active states |
| Champagne | `#E0C9A6` | Premium accents & selected states |

---

## 3. Prerequisites & Setup

### Prerequisites
- Python 3.10+ (`backend/venv/` uses Python 3.12)
- PostgreSQL running locally on `localhost:5432` with database `booktime`
- Node.js 20+ and npm 10+

### Backend Setup (`backend/`)

1. Activate the virtual environment and install dependencies:
   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. Apply migrations (preserves all existing database records):
   ```powershell
   python manage.py migrate
   ```
3. Seed the WEARSPACE fashion catalog (safe & idempotent; run as many times as needed):
   ```powershell
   python manage.py seed_wearspace
   ```
4. Start the Django development server:
   ```powershell
   python manage.py runserver
   ```
   Backend runs at `http://127.0.0.1:8000/`. Django Admin is at `http://127.0.0.1:8000/admin/`.

### Frontend Setup (`frontend/`)

1. Install packages:
   ```powershell
   cd frontend
   npm install
   ```
2. Copy `.env.example` to `.env` if you need a custom backend origin (empty default uses Vite's `/api` and `/media` proxy to `http://127.0.0.1:8000`):
   ```powershell
   Copy-Item .env.example .env
   ```
3. Start the Vite development server:
   ```powershell
   npm run dev
   ```
   Open `http://localhost:5173/`.

---

## 4. Environment Variables

### Frontend (`frontend/.env.example`)
- `VITE_API_BASE_URL` — Optional API origin override (defaults to `""` so Vite proxies `/api` and `/media` to `http://127.0.0.1:8000`).

### Backend (`backend/config/settings.py`)
- `DJANGO_ALLOWED_HOSTS` — Comma-separated allowed hosts (default: `localhost,127.0.0.1`).
- `DJANGO_CORS_ALLOWED_ORIGINS` — Comma-separated frontend origins (default: `http://localhost:5173,http://127.0.0.1:5173`).
- `DJANGO_CSRF_TRUSTED_ORIGINS` — Comma-separated trusted CSRF origins (default: `http://localhost:5173,http://127.0.0.1:5173`).

---

## 5. Styling studio

[Studio guide](./docs/studio-guide.md) covers camera views, swatches, masked WebP layers, image generation prompts and Django product mapping.

---

## 6. Running Tests & Production Build

### Backend Tests (Django + DRF API)
```powershell
cd backend
.\venv\Scripts\python.exe manage.py test
```

### Frontend Lint & Production Build
```powershell
cd frontend
npm run lint
npm run build
```

---

## 7. Known Limitations

- The photographic studio previews outfits on standard mannequins. Colors and details are approximate and the images do not predict individual fit.
- **Payment Simulation:** For academic demonstration safety, checkout supports **Cash on Delivery** and **Simulated Studio Pay** without collecting real payment card numbers or integrating a live payment gateway.
- **Preserved Legacy Catalog:** Existing BookTime records remain in PostgreSQL (`catalog_scope="legacy"`) and continue working on the original Django template routes without appearing in the WEARSPACE fashion storefront.

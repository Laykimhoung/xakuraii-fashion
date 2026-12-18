# WEARSPACE — Immersive Spatial Fashion E-Commerce

WEARSPACE is a full-stack fashion e-commerce platform combining a **React + Three.js / React Three Fiber** interactive 3D styling studio with an existing **Python Django 5.2 + Django REST Framework + PostgreSQL** backend (`backend/`).

> Full technical documentation is available in [`docs/README.md`](./docs/README.md) ([Architecture](./docs/architecture.md), [API Reference](./docs/api-reference.md), [3D Studio Guide](./docs/3d-studio-guide.md), [Setup & Testing](./docs/setup-and-testing.md)).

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
├── frontend/                         # React (JavaScript JSX) + Vite + Tailwind CSS + R3F
│   ├── public/
│   │   ├── draco/                    # Self-hosted Three.js Draco WASM decoders
│   │   ├── images/                   # Studio poster & editorial lookbook imagery
│   │   └── models/                   # Draco-compressed GLB assets
│   │       ├── mannequins/           # male_mannequin.glb, female_mannequin.glb
│   │       ├── studio/               # hanger.glb
│   │       └── clothing/{men,women}/ # 17 pre-fitted modular garments
│   └── src/
│       ├── components/               # Reusable UI primitives, Navbar, Footer, CartDrawer, SearchOverlay
│       ├── features/
│       │   ├── products/             # ProductCard
│       │   └── studio/               # 3D Styling Studio (assetManifest, useStudioStore, scenes, StudioHUD, ShopLookDrawer)
│       ├── hooks/                    # useAuth, useCart, useWishlist, useDebounce, useReducedMotion, useWebGLSupport
│       ├── pages/                    # Home, Catalog, Collections, ProductDetail, Cart, Checkout, Account, OrderDetail, Wishlist, Auth, Contact
│       ├── services/                 # CSRF-aware fetch client & domain API modules
│       ├── store/                    # Zustand UI state
│       └── styles/                   # Official WEARSPACE color tokens & Tailwind v4 CSS
└── scripts/blender/
    ├── build_wearspace_assets.py     # Blender 5.2 procedural mannequin & garment GLB generator
    └── render_studio_photos.py       # Blender 5.2 studio product photography renderer
```

---

## 2. Official Color Palette & Design Tokens

Defined centrally in `frontend/src/styles/tokens.css` and `frontend/src/styles/index.css`:

| Token | Hex | Usage |
|---|---|---|
| Ivory | `#F4F3EF` | Primary website background & showroom architecture |
| Obsidian | `#18191D` | Primary typography, navigation, main CTAs, dark surfaces |
| Titanium | `#A9ADB4` | Borders, brushed metallic 3D materials (`#5C6068` used for AA contrast secondary text on Ivory) |
| Ice Blue | `#BDEEFF` | 3D studio rim lighting, subtle interactive highlights, active states |
| Champagne | `#E0C9A6` | Premium accents & selected states |

---

## 3. Prerequisites & Setup

### Prerequisites
- Python 3.10+ (`backend/venv/` uses Python 3.12)
- PostgreSQL running locally on `localhost:5432` with database `booktime`
- Node.js 20+ and npm 10+
- Optional (only to regenerate 3D assets): Blender 5.2+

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

## 5. 3D Asset Structure & Pipeline

All 3D assets live in `frontend/public/models/` and are registered in `frontend/src/features/studio/config/assetManifest.js`:

- **Coordinate System:** Meters, origin `(0, 0, 0)` at floor center between the mannequin's feet, facing `+Z` in glTF (`+Y` up).
- **Compression:** Exported as Draco-compressed `.glb` (`14-bit` position, `10-bit` normal, `12-bit` texcoord). Decoders are self-hosted in `frontend/public/draco/`.
- **Anti-Clipping Body-Zone Architecture:** Both `male_mannequin.glb` and `female_mannequin.glb` export 9 named submeshes (`Mannequin_HeadNeck`, `Mannequin_TorsoUpper`, `Mannequin_ArmsUpper`, `Mannequin_ArmsLower`, `Mannequin_Hands`, `Mannequin_Pelvis`, `Mannequin_Thighs`, `Mannequin_Calves`, `Mannequin_Feet`). Each garment manifest entry declares `hidesZones` so covered mannequin geometry is hidden cleanly in `MannequinRig.jsx`.
- **Material Slots for Live Recoloring:** Garments use consistent material names (`Fabric_Primary`, `Fabric_Secondary`, `Trim_Hardware`, `Sole_Base`), allowing instant color-variant updates in Three.js without duplicating `.glb` files.

### Regenerating 3D Models via Blender 5.2
```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python scripts\blender\build_wearspace_assets.py
```

---

## 6. Adding New Featured 3D Products & Compatible Garments

1. **Create or export the `.glb` garment:**
   - Align the garment to the target mannequin's body table (`get_body_spec("male" | "female")` in `scripts/blender/build_wearspace_assets.py`) with `0.015m–0.025m` clearance for base layers or `0.032m–0.038m` + open front for outerwear.
   - Name the primary recolorable material `Fabric_Primary` (and optional tonal trim `Fabric_Secondary`).
   - Export Draco-compressed `.glb` with `+Y` up to `frontend/public/models/clothing/<gender>/<asset_id>.glb`.
2. **Register in `frontend/src/features/studio/config/assetManifest.js`:**
   - Add an entry to `GARMENT_MANIFEST` specifying `id`, `productSlug`, `slot` (`upper` | `lower` | `outerwear` | `footwear` | `fullbody`), `gender`, `modelPath`, `hidesZones`, `supportedColors`, `placement`, `scale`, and `rotation`.
3. **Link the Django Product:**
   - In Django Admin (`/admin/main/product/`) or `seed_wearspace.py`, create/update the `Product` (`catalog_scope="fashion"`), set its `studio_asset_id` to match the manifest `id`, add `ProductVariant` rows (sizes/colors/stock), and upload `ProductImage` photos.

---

## 7. Running Tests & Production Build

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

## 8. Known Limitations

- **Visual Outfit Styling vs. Fit Prediction:** The 3D studio provides architectural outfit and colorway visualization on standardized male and female studio mannequins, not individualized biometric tailoring or real-time cloth simulation.
- **Procedural 3D Garments:** The 17 modular `.glb` garments and 2 mannequins were procedurally sculpted in Blender 5.2 for clean Draco compression and web performance rather than photogrammetry scans.
- **Payment Simulation:** For academic demonstration safety, checkout supports **Cash on Delivery** and **Simulated Studio Pay** without collecting real payment card numbers or integrating a live payment gateway.
- **Preserved Legacy Catalog:** Existing BookTime records remain in PostgreSQL (`catalog_scope="legacy"`) and continue working on the original Django template routes without appearing in the WEARSPACE fashion storefront.

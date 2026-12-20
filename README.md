<div align="center">

<img src="frontend/public/favicon.svg" alt="Xakuraii Fashion Logo" width="112" />

# Xakuraii Fashion

**Full-stack fashion e-commerce platform with an interactive Try-On Studio**  
*Angkor University · Python Programming II Assignment · React 19 + Vite · Django 5.2 DRF · PostgreSQL*

<p>
  <img src="https://img.shields.io/badge/course-Python%20Programming%20II-E0C9A6?style=flat-square&labelColor=18191D" alt="Python Programming II Assignment" />
  <img src="https://img.shields.io/badge/frontend-React%2019%20%7C%20Vite%206%20%7C%20Tailwind%20v4-18191D?style=flat-square" alt="Frontend Stack" />
  <img src="https://img.shields.io/badge/backend-Django%205.2%20%7C%20DRF-18191D?style=flat-square" alt="Backend Stack" />
  <img src="https://img.shields.io/badge/database-PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
</p>

<p>
  <a href="#about-the-project">About</a> •
  <a href="#key-highlights">Key Highlights</a> •
  <a href="#core-modules">Core Modules</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#testing--build">Testing &amp; Build</a> •
  <a href="#documentation">Docs</a>
</p>

</div>

---

## About the Project

**Xakuraii Fashion** is a modern full-stack fashion e-commerce web application built as a **Python Programming II assignment at Angkor University**, pairing a **React (JavaScript JSX)** storefront with a **Python Django 5.2 + Django REST Framework + PostgreSQL** backend.

### Purpose of the Assignment
Standard class e-commerce projects often stop at a static product grid and a basic cart. **Xakuraii Fashion** pairs traditional fashion shopping with a signature **interactive outfit Try-On Studio** directly on the homepage—letting shoppers mix tops, bottoms, outerwear, suits, dresses, and footwear on men's and women's mannequins, preview colorways live, and add their exact size to a backend-validated shopping bag.

### Designed Around Real Store Operations
- **Traditional catalog + signature Try-On Studio:** Ordinary shoppers browse fast product photography across `Men`, `Women`, `Outfits`, and `Shop`, while featured garments link straight into the interactive mannequin studio.
- **Authoritative Django backend:** Product pricing, percentage promotions, stock quantities, shipping fees (`$2.50` standard, `$5.00` express, free over `$50`), cart totals, and order creation are validated server-side against PostgreSQL.
- **Non-IT-friendly Store Admin:** A customized Django Admin dashboard lets store staff add or hide clothing, edit size & color stock inline, launch or **one-click close** percentage promotions, manage orders, and read messages submitted from the `/contact` page.

---

## Key Highlights

- **Interactive Try-On Studio (Homepage Hero):** Men's and women's mannequin try-on powered by layered, pre-fitted WebP studio assets across **79 synced garments**, multi-angle views (`front`, `side`, `back`), colorway switching, rail browsing, and modular slot layering (tops, bottoms, jackets, dresses, suits, matching sets, footwear).
- **Outfits Lookbook (`/outfits`):** Dedicated lookbook page built from **16 styled presets** (8 Men, 8 Women) with live Django pricing, itemized product links, gender filter tabs, and one-click **Try on in studio** loading.
- **Full E-Commerce Storefront:** Navigation (`Home`, `Men`, `Women`, `Outfits`, `Shop`), debounced search overlay, gender-scoped category/collection/size/price filters, product detail gallery with vertical angle thumbnails, persistent wishlist, slide-over shopping bag drawer, checkout (**Cash on Delivery** & **Simulated Studio Pay**), customer accounts, saved addresses, and order history.
- **Percentage Promotions with One-Click Close:** Store admins create `%` discounts (`1–90%`) scoped to *All clothing*, *Men's clothing*, *Women's clothing*, or *Selected clothing items*. Active sales apply authoritatively across the shop, product pages, cart, and checkout, and revert to regular prices the instant an admin clicks **Close**.
- **Built-In Contact Message Inbox:** Customer inquiries sent via `/contact` are stored directly in PostgreSQL (`ContactMessage`) with topic tags, optional reply email, unread/read/replied status tracking, and internal staff notes inside Django Admin.
- **Friendly Store Owner Admin Dashboard (`/admin/`):** Xakuraii Fashion-themed Django Admin featuring KPI summary cards, quick-action buttons, low-stock & sold-out watchlist, active promotions panel, recent contact messages, recent orders, photo thumbnails, auto-generated SKUs, and automatic `in_stock` syncing.
- **Cambodia-Realistic USD Pricing & Delivery:** Apparel priced cleanly in USD (`$12–$81`), default country set to Cambodia, `$2.50` standard shipping (free over `$50.00`), and `$5.00` express delivery.

---

## Core Modules

| Module | Key Features | Backend / Data Guarantees |
| :--- | :--- | :--- |
| **Try-On Studio** | Men/Women mannequins, front/side/back views, color swatches, preset outfits, Shop the Look | Linked to real Django products via `studio_asset_id`; shop-only items never break try-on |
| **Catalog & Outfits** | `Men`, `Women`, `Outfits`, `Shop`, search overlay, sorting, pagination, skeleton loaders | Gender-scoped filter facets & live backend pricing from PostgreSQL |
| **Product Detail** | Vertical left thumbnail rail, single-color auto-hide, size picker, stock indicator, wishlist | Real variant-level stock check and optional `Try on in studio` deep link |
| **Promotions (%)** | Admin `%` discounts by store, gender, or selected items with one-click **Close / Reopen** | Server-side discount calculation across API, cart, and order snapshots |
| **Cart & Checkout** | Slide-over bag drawer + `/cart` sheet, `$50` free-shipping meter, COD & simulated payment | Atomic `select_for_update()` stock lock and authoritative order total calculation |
| **Accounts & Contact** | Session auth, register/login/logout, profile, password eye toggles, addresses, order history | Django SessionAuth + CSRF protection; `/contact` persists directly to `ContactMessage` |
| **Store Admin UX** | KPI dashboard, inline stock editing, bulk `+10 / +25` restock, message inbox, thumbnails | Auto-SKU generation on blank fields & signal-driven `Product.in_stock` synchronization |

---

## Visual Identity & Design Tokens

Defined centrally in [`frontend/src/styles/tokens.css`](frontend/src/styles/tokens.css):

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Ivory** | `#F4F3EF` | Primary website background and clean storefront canvas |
| **Obsidian** | `#18191D` | Primary typography, dark editorial panels, footer, and main buttons |
| **Titanium** | `#A9ADB4` | Borders, secondary metallic accents (`#5C6068` for AA text contrast on Ivory) |
| **Champagne** | `#E0C9A6` | Selected states, premium accents, and stacked two-tone brand mark |

Brand mark assets: [`frontend/public/favicon.svg`](frontend/public/favicon.svg) (Obsidian `X` + Champagne `F` for light surfaces) and [`frontend/public/logo-light.svg`](frontend/public/logo-light.svg) (Ivory `X` + Champagne `F` for dark surfaces).

---

## Architecture

```mermaid
flowchart LR
    UI["React 19 + Vite 6 Frontend\n(Tailwind v4, TanStack Query, Zustand, GSAP, Motion)"]
    Proxy["Vite Dev Proxy / CORS + CSRF\n(/api & /media -> 127.0.0.1:8000)"]
    API["Django 5.2 + DRF API\n(auth, catalog, cart, account, contact, studio)"]
    Admin["Customized Django Admin\n(Dashboard KPIs, Stock Manager, Promotions, Inbox)"]
    DB["PostgreSQL (xakufashion_db)\n(Products, Variants, Orders, Promotions, Messages)"]

    UI <-->|"JSON + Session Cookies"| Proxy
    Proxy <--> API
    API <-->|"ORM + Atomic Locks"| DB
    Admin <-->|"Staff Management"| DB
```

### Technical Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19 (JSX), Vite 6, Tailwind CSS v4, React Router 7, TanStack Query 5, Zustand 5, Lucide React |
| **Motion & Studio** | GSAP 3, Motion, Lenis smooth scroll, layered WebP outfit renderer (`OutfitPhoto` / `dressFit`) |
| **Backend** | Python 3.10+, Django 5.2, Django REST Framework, django-cors-headers, Pillow |
| **Database** | PostgreSQL (`xakufashion_db`) with Django migrations (`0001`–`0009`) |

---

## Repository Structure

```text
XakuFashion/
├── backend/                          # Django 5.2 API, Store Admin & PostgreSQL integration
│   ├── config/                       # Settings (.env loader), CORS/CSRF, DRF, root URLs
│   ├── main/
│   │   ├── api/                      # urls.py, serializers.py, views/{auth,catalog,cart,account,contact}.py
│   │   ├── management/commands/      # Idempotent seed_studio_catalog command
│   │   ├── migrations/               # Schema migrations 0001–0009 (incl. ContactMessage & Promotion)
│   │   ├── services/                 # pricing.py (shipping tiers & authoritative % promotion math)
│   │   ├── templatetags/             # xaku_admin_tags.py (live dashboard KPIs & watchlists)
│   │   ├── tests/                    # Django & DRF test suites (18 passing tests)
│   │   ├── admin.py                  # Store Admin (Product, Variant Stock, Promotion, ContactMessage, Order)
│   │   ├── forms.py                  # Contact form parser & notification helper
│   │   ├── models.py                 # Storefront, checkout, inbox & promotion models
│   │   └── signals.py                # Thumbnail generation & automatic in_stock sync
│   ├── static/admin/                 # Xakuraii Fashion admin theme CSS & logo SVGs
│   ├── templates/admin/              # Custom Store Dashboard, header & Add Clothing notice
│   ├── media/                        # Uploaded product photos & generated 300x300 thumbnails
│   ├── venv/                         # Python virtual environment
│   └── requirements.txt
├── frontend/                         # React (JSX) + Vite 6 storefront
│   ├── public/
│   │   ├── favicon.svg               # Dark-on-light XF monogram
│   │   ├── logo-light.svg            # Ivory+Champagne XF monogram for dark surfaces
│   │   ├── images/                   # Editorial photography
│   │   └── studio/                   # Organized try-on layers by garment category
│   ├── src/
│   │   ├── components/               # BrandLogo, Navbar, Footer, CartDrawer, SearchOverlay, UI primitives
│   │   ├── features/
│   │   │   ├── products/             # ProductCard, StudioGalleryPhoto
│   │   │   └── studio/               # Try-On Studio (assetManifest, collection, masters, scenes, store)
│   │   ├── hooks/                    # useAuth, useCart, useWishlist, useDebounce, useReducedMotion
│   │   ├── pages/                    # Home, Outfits, Catalog, ProductDetail, Cart, Checkout, Account, OrderDetail, Wishlist, Login, Register, Contact
│   │   ├── services/                 # CSRF-aware fetch client & domain API modules
│   │   ├── store/                    # Zustand UI state
│   │   └── styles/                   # Color tokens & Tailwind v4 CSS
│   ├── tests/                        # studio.test.mjs & studio_fit.py silhouette checks
│   ├── .env.example
│   └── package.json
├── docs/                             # Detailed architecture, API, studio & setup docs
├── run.ps1                           # One-command runner for backend + frontend together
└── README.md
```

---

## Getting Started

### Prerequisites
- **Python 3.10+** (virtual environment in `backend/venv/`)
- **PostgreSQL** running locally on `localhost:5432` with database `xakufashion_db`
- **Node.js 20+** and **npm 10+**

### Quick Start (Recommended)

From the project root, launch both the Django API (`http://127.0.0.1:8000`) and React frontend (`http://localhost:5173`) in one command:

```powershell
.\run.ps1
```

- **Storefront:** `http://localhost:5173/`
- **Backend API:** `http://127.0.0.1:8000/api/`
- **Store Admin:** `http://127.0.0.1:8000/admin/`

### Manual Setup

```powershell
# 1. Backend setup & database sync
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_studio_catalog   # Safe & idempotent (79 studio products)
python manage.py runserver 127.0.0.1:8000

# 2. Frontend setup (in a separate terminal)
cd frontend
npm install
npm run dev
```

### Environment Variables
- **`backend/.env`** — `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `POSTGRES_DB` (`xakufashion_db`), `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT`, `DJANGO_ALLOWED_HOSTS`, `DJANGO_CORS_ALLOWED_ORIGINS`, `DJANGO_CSRF_TRUSTED_ORIGINS`. *(Never commit real secrets.)*
- **`frontend/.env.example`** — Optional `VITE_API_BASE_URL` override (blank by default so Vite proxies `/api` and `/media` to `http://127.0.0.1:8000`).

---

## Store Admin & Adding Clothing

Log in at `http://127.0.0.1:8000/admin/` to manage the live store:

- **Add new clothing (Shop only):** New items added under **Clothing Items** appear immediately in `Men`, `Women`, and `Shop` once saved with a photo and at least one size/color stock row. Leave *Try-On Studio Link* blank—regular uploads do **not** appear in the interactive Try-On Studio.
- **Manage stock quickly:** Open **Size & Color Stock** to edit quantities inline, filter by *Out of stock* / *Low stock (1–5)*, or bulk-restock (`+10` / `+25` units).
- **Run % promotions:** Open **Promotions & Discounts** to create a percentage sale and click **Close** (or **Reopen**) anytime in one click.
- **Read customer messages:** All submissions from `/contact` appear directly under **Contact Messages** with status tracking and staff notes.

---

## Testing & Build

```powershell
# Backend system check & Django/DRF test suite (18 tests)
cd backend
.\venv\Scripts\python.exe manage.py check
.\venv\Scripts\python.exe manage.py test

# Studio logic & silhouette verification
cd frontend
node --test tests\studio.test.mjs
..\backend\venv\Scripts\python.exe tests\studio_fit.py

# Frontend lint & production build
npm run lint
npm run build
```

---

## Documentation

Full documentation index: **[docs/README.md](docs/README.md)**

| Document | Description |
| :--- | :--- |
| **[docs/architecture.md](docs/architecture.md)** | System architecture, module boundaries, and frontend/backend integration |
| **[docs/api-reference.md](docs/api-reference.md)** | REST API endpoints, serializers, filters, and authentication flows |
| **[docs/studio-guide.md](docs/studio-guide.md)** | Try-On Studio layers, swatches, views, and Django product mapping |
| **[docs/setup-and-testing.md](docs/setup-and-testing.md)** | Local setup guide, environment configuration, and verification steps |

---

## Known Limitations

- **Academic Payment Simulation:** For university demonstration safety, checkout supports **Cash on Delivery** and **Simulated Studio Pay**—no real card numbers are collected or processed.
- **Try-On Studio Scope:** Regular items added through Django Admin appear only in the Shop; the interactive Try-On Studio only displays garments backed by pre-fitted studio mannequin layers.
- **Standard Mannequin Previews:** Outfit previews visualize layering and color combinations on standard men's and women's mannequins rather than individualized body-fit prediction.

---

<div align="center">

**Xakuraii Fashion** — Python Programming II Assignment · **Angkor University**  
Built by **Lay Kimhoung**

</div>

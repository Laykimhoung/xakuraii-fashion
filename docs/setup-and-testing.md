# Setup, Environment Variables & Testing

## 1. Prerequisites

- **Python:** 3.10+ (virtual environment in `backend/venv/`)
- **Database:** PostgreSQL running locally on `localhost:5432` with database `xakufashion_db`
- **Node.js:** v20+ and npm 10+

---

## 2. Quick Start (Recommended)

Launch both the Django backend (`http://127.0.0.1:8000`) and Vite frontend (`http://localhost:5173`) together from the project root:

```powershell
.\run.ps1
```

---

## 3. Manual Setup

### Backend (`backend/`)
```powershell
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_studio_catalog   # Idempotent: syncs 79 studio products & 3 sample promotions
python manage.py runserver 127.0.0.1:8000
```

- API root: `http://127.0.0.1:8000/api/`
- Store Admin: `http://127.0.0.1:8000/admin/`

### Frontend (`frontend/`)
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

- Storefront URL: `http://localhost:5173/`
- In development, [`frontend/vite.config.js`](../frontend/vite.config.js) proxies `/api/*` and `/media/*` directly to `http://127.0.0.1:8000`.

---

## 4. Environment Variables

### Backend (`backend/.env`, loaded by `backend/config/settings.py`)
| Variable | Default | Description |
|---|---|---|
| `DJANGO_SECRET_KEY` | dev fallback | Secret key (always override in `backend/.env`) |
| `DJANGO_DEBUG` | `True` | Django debug mode |
| `POSTGRES_DB` | `xakufashion_db` | PostgreSQL database name |
| `POSTGRES_USER` | `postgres` | PostgreSQL user |
| `POSTGRES_PASSWORD` | *(set in `.env`)* | PostgreSQL password |
| `POSTGRES_HOST` | `localhost` | PostgreSQL host |
| `POSTGRES_PORT` | `5432` | PostgreSQL port |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | Comma-separated allowed hostnames |
| `DJANGO_CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed CORS origins with credentials |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Trusted origins for CSRF-protected requests |

### Frontend (`frontend/.env.example`)
| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `""` | Optional backend origin override when not using Vite's `/api` dev proxy |

---

## 5. Store Admin Guide (`/admin/`)

- **Add Clothing Items:** Create under **Clothing Items** with at least one photo and one **Size & Color Stock** row (blank SKUs auto-generate). Leave *Try-On Studio Link* blank—items appear immediately in the Shop, not in the Try-On Studio.
- **Manage Stock:** Open **Size & Color Stock** to edit quantities inline, filter by *Out of stock (0)* / *Low stock (1–5)*, or bulk-restock (`+10` / `+25` units). `Product.in_stock` updates automatically.
- **Run % Promotions:** Create under **Promotions & Discounts** (`1–90%` off all clothes, men's, women's, or selected items). Click **Close** / **Reopen** directly from the dashboard or promotions table.
- **Contact Messages Inbox:** View, filter, reply via `mailto:`, and annotate customer messages submitted on `/contact`.

---

## 6. Verification & Build Commands

### Backend Checks & Test Suite (18 tests)
```powershell
cd backend
.\venv\Scripts\python.exe manage.py check
.\venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\venv\Scripts\python.exe manage.py test
```

### Studio Tests, Frontend Lint & Production Build
```powershell
cd frontend
node --test tests\studio.test.mjs
..\backend\venv\Scripts\python.exe tests\studio_fit.py
npm run lint
npm run build
```

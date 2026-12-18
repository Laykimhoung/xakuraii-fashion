# Setup, Environment Variables & Testing

## 1. Prerequisites

- **Python:** 3.10+ (configured with Python 3.12 in `backend/venv/`)
- **Database:** PostgreSQL running locally on `localhost:5432` with database `booktime`
- **Node.js:** v20+ and npm 10+
- **Optional (3D regeneration only):** Blender 5.2+

---

## 2. Backend Setup (`backend/`)

```powershell
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_wearspace
python manage.py runserver
```

- API root: `http://127.0.0.1:8000/api/`
- Django Admin: `http://127.0.0.1:8000/admin/`
- `seed_wearspace` is idempotent (`update_or_create` by `slug` and `sku`) and preserves all pre-existing database records.

---

## 3. Frontend Setup (`frontend/`)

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

### Frontend (`frontend/.env.example`)
| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `""` | Optional backend origin override when not using Vite's `/api` dev proxy |

### Backend (`backend/config/settings.py`)
| Variable | Default | Description |
|---|---|---|
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | Comma-separated allowed hostnames |
| `DJANGO_CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed CORS origins with credentials |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Trusted origins for CSRF-protected requests |

---

## 5. Verification & Build Commands

### Backend Test Suite (Django + DRF API)
```powershell
cd backend
.\venv\Scripts\python.exe manage.py test
```
Covers all 15 original BookTime tests (`test_models.py`, `test_forms.py`, `test_views.py`, `test_signals.py`, `test_commands.py`) plus the 5 WEARSPACE API test suites in [`backend/main/tests/test_api.py`](../backend/main/tests/test_api.py).

### Frontend Lint & Production Build
```powershell
cd frontend
npm run lint
npm run build
```
- `npm run lint`: Verifies zero ESLint errors/warnings across `.js`/`.jsx` sources.
- `npm run build`: Builds optimized production bundles into `frontend/dist/`, splitting Three.js/R3F into `three-studio`.

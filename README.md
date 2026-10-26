# BookTime - Online Bookstore Web Application

BookTime is an e-commerce web platform built with **Django 5.2** and **PostgreSQL** that enables users to browse, search, and purchase books online.

---

## 🛠 Tech Stack

- **Backend:** Python, Django 5.2 (MVT architecture)
- **Database:** PostgreSQL (with `psycopg2`)
- **Image Processing:** Pillow (automated 300x300 thumbnail generation on upload)
- **Authentication:** Custom email-based authentication (replaces standard Django username)
- **Frontend:** Django Templates, Bootstrap 4, Bootstrap Icons

---

## 📁 Project Structure

```text
Practice/Project/
├── .gitignore                      # Git ignore rules for the entire repository
├── README.md                       # Repository documentation
├── venv/                           # Python virtual environment
└── booktime/                       # Django project root
    ├── manage.py                   # Django management utility
    ├── .gitignore                  # Project-level gitignore
    ├── config/                     # Configuration package (renamed from booktime)
    │   ├── __init__.py
    │   ├── asgi.py                 # ASGI entrypoint
    │   ├── settings.py             # Global settings (PostgreSQL, custom User, auth)
    │   ├── urls.py                 # Root URL configuration
    │   └── wsgi.py                 # WSGI entrypoint
    ├── main/                       # Core store application
    │   ├── admin.py                # Admin site configuration
    │   ├── apps.py                 # Application configuration & signal registration
    │   ├── forms.py                # Forms (Contact, Signup, Authentication)
    │   ├── middlewares.py          # Session basket middleware
    │   ├── models.py               # Models (User, Product, ProductTag, ProductImage, Address, Basket, BasketLine)
    │   ├── signals.py              # Pre-save signal creating thumbnails via Pillow
    │   ├── urls.py                 # Storefront & account routing
    │   ├── views.py                # Class-based and functional views
    │   ├── fixtures/               # Sample data (CSV and image assets)
    │   ├── management/commands/    # CLI tools (`import_data` to import catalog)
    │   ├── templates/              # HTML templates
    │   └── tests/                  # Automated unit test suite
    └── media/                      # Uploaded files (product-images, product-thumbnails)
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+ installed
- PostgreSQL running locally (default database port `5432`)

### 2. Activate Virtual Environment

**Windows (PowerShell):**
```powershell
.\venv\Scripts\Activate.ps1
```

**Windows (Command Prompt):**
```cmd
venv\Scripts\activate.bat
```

### 3. Database Configuration
Ensure a PostgreSQL database exists matching `config/settings.py`:
- **Database Name:** `booktime`
- **User:** `postgres`
- **Host:** `localhost`
- **Port:** `5432`

*(Update credentials in `booktime/config/settings.py` if your local PostgreSQL setup differs).*

### 4. Apply Migrations
From inside the `booktime/` directory:
```powershell
python manage.py migrate
```

### 5. Import Sample Data (Optional)
Seed the catalog with sample books and cover images:
```powershell
python manage.py import_data main/fixtures/product-sample.csv main/fixtures/product-sampleimages/
```

### 6. Create Superuser (Admin)
```powershell
python manage.py createsuperuser
```

### 7. Run the Development Server
```powershell
python manage.py runserver
```
Visit the store in your browser at: `http://127.0.0.1:8000/`

---

## 🧪 Running Tests

The test suite covers views, forms, models, signals, and management commands:

```powershell
cd booktime
python manage.py test
```

---

## 🔑 Key Features & URL Routes

| URL Pattern | View / Description |
|---|---|
| `/` | Home page |
| `/about-us/` | About BookTime |
| `/contact-us/` | Contact Us form (sends customer service email) |
| `/products/<slug:tag>/` | Product catalog filtered by tag (or `/products/all/`) |
| `/product/<slug:slug>/` | Detailed product page with cover thumbnails |
| `/add_to_basket/` | Add item to shopping basket |
| `/signup/` | User registration (email + password) |
| `/login/` | Authentication login |
| `/logout/` | Account logout |
| `/address/` | Saved delivery addresses (List, Create, Update, Delete) |
| `/admin/` | Django Administration dashboard |

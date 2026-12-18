# REST API Reference

All WEARSPACE REST endpoints are mounted under `/api/` in [`backend/main/api_urls.py`](../backend/main/api_urls.py) and implemented in [`backend/main/api_views.py`](../backend/main/api_views.py).

- **Authentication:** Django `SessionAuthentication` (`credentials: "include"`).
- **CSRF:** Unsafe methods (`POST`, `PATCH`, `DELETE`) require `X-CSRFToken`. Bootstrap the cookie via `GET /api/csrf/`.

---

## 1. CSRF & Catalog Endpoints

### `GET /api/csrf/`
Sets the `csrftoken` cookie and returns `{ "csrfToken": "..." }`.

### `GET /api/products/`
Paginated fashion product catalog (`catalog_scope="fashion"` by default) with filter facets.

**Query Parameters:**
- `gender`: `men` | `women` | `unisex` (`men`/`women` queries include `unisex` items)
- `category`: `t-shirt` | `shirt` | `hoodie` | `jacket` | `jeans` | `trousers` | `shorts` | `sneakers` | `dress` | `accessories`
- `collection`: Collection name (case-insensitive)
- `tag`: Tag slug
- `size`: In-stock variant size
- `color`: In-stock variant color name
- `min_price` / `max_price`: Decimal price bounds
- `in_stock`: `true`
- `featured`: `true`
- `new_arrival`: `true`
- `has_3d`: `true` (returns only items with a non-empty `studio_asset_id`)
- `search`: Matches name, description, collection, category, or tags
- `ordering`: `featured` (default) | `newest` | `price` | `-price` | `name`
- `page`: Page number (default `1`)
- `page_size`: Items per page (default `12`, max `48`)

**Response:** `{ count, page, page_size, total_pages, results, facets: { collections, categories, sizes, colors } }`.

### `GET /api/products/<slug:slug>/`
Returns full product detail including ordered `images`, `variants`, `tags`, `material_info`, `care_info`, `studio_asset_id`, and up to 4 `related_products`.

### `GET /api/studio/catalog/`
Returns all active fashion products linked to a 3D studio model (`studio_asset_id != ""`) as `{ items, by_asset_id }`.

### `GET /api/collections/`
Returns aggregated seasonal `collections` and curated `looks` ensembles referencing real database products.

---

## 2. Authentication & Profile Endpoints

| Method & Path | Auth Required | Description |
|---|---|---|
| `GET /api/auth/me/` | No | Returns `{ authenticated, user }` |
| `POST /api/auth/register/` | No | Registers user (`email`, `password`, optional `first_name`, `last_name`), logs in, merges guest basket |
| `POST /api/auth/login/` | No | Authenticates via `email` + `password`, merges guest basket into user's open basket |
| `POST /api/auth/logout/` | No | Logs out current session |
| `PATCH /api/auth/profile/` | Yes | Updates `first_name`, `last_name` |
| `POST /api/auth/change-password/` | Yes | Validates `current_password` and `new_password`, updates session hash |

---

## 3. Shopping Bag (Cart) Endpoints

Works seamlessly for both guests (session `basket_id`) and authenticated users (`Basket.status = OPEN`):

| Method & Path | Body | Description |
|---|---|---|
| `GET /api/cart/` | — | Returns items, `item_count`, `subtotal`, `free_shipping_threshold` (`250.00`), `standard_shipping_cost`, `express_shipping_cost`, `estimated_shipping`, `total`, `has_unavailable_items` |
| `POST /api/cart/items/` | `{ product_id, variant_id?, quantity }` | Validates variant & stock (`quantity <= stock_quantity`) before adding |
| `POST /api/cart/items/bulk/` | `{ items: [{ product_id, variant_id, quantity }] }` | Atomically validates every garment in a 3D studio look before adding; rejects missing sizes or out-of-stock variants |
| `PATCH /api/cart/items/<line_id>/` | `{ quantity }` | Updates quantity (or removes line if `<= 0`), enforcing stock cap |
| `DELETE /api/cart/items/<line_id>/` | — | Removes cart line |
| `DELETE /api/cart/` | — | Clears all items in the open basket |

---

## 4. Addresses, Wishlist, Checkout, Orders & Contact

| Method & Path | Auth Required | Description |
|---|---|---|
| `GET /api/addresses/` | Yes | Lists saved addresses owned by the current user |
| `POST /api/addresses/` | Yes | Creates a new address (`country`: `uk` \| `cam` \| `us`) |
| `PATCH /api/addresses/<pk>/` | Yes | Updates user-owned address |
| `DELETE /api/addresses/<pk>/` | Yes | Deletes user-owned address |
| `GET /api/wishlist/` | Yes | Lists saved wishlist products & `product_ids` |
| `POST /api/wishlist/toggle/` | Yes | Toggles `{ product_id }` in wishlist |
| `POST /api/checkout/` | Yes | Accepts `shipping_address_id` or inline `shipping_address`, `billing_same_as_shipping`, `delivery_method` (`standard` \| `express`), `payment_method` (`cod` \| `simulated_card`). Validates stock, decrements `ProductVariant.stock_quantity`, creates `Order` & `OrderLine` snapshots, clears session `basket_id`. |
| `GET /api/orders/` | Yes | Lists user's order history |
| `GET /api/orders/<pk>/` | Yes | Detailed order breakdown with grouped line items |
| `POST /api/contact/` | No | Validates `name` + `message` via `main.forms.ContactForm` and dispatches email |

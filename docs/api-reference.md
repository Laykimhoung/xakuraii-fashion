# REST API Reference

All **Xakuraii Fashion** REST endpoints are mounted under `/api/` in [`backend/main/api/urls.py`](../backend/main/api/urls.py) and implemented under [`backend/main/api/views/`](../backend/main/api/views/).

- **Authentication:** Django `SessionAuthentication` (`credentials: "include"`).
- **CSRF:** Unsafe methods (`POST`, `PATCH`, `DELETE`) require `X-CSRFToken`. Bootstrap the cookie via `GET /api/csrf/`.
- **Active Promotions:** All product, variant, cart, and checkout endpoints automatically apply the highest active `Promotion` discount (`price`, `compare_at_price`, `discount_percent`, `promotion_name`).

---

## 1. CSRF & Catalog Endpoints

### `GET /api/csrf/`
Sets the `csrftoken` cookie and returns `{ "csrfToken": "..." }`.

### `GET /api/products/`
Paginated fashion product catalog with gender-scoped filter facets.

**Query Parameters:**
- `gender`: `men` | `women`
- `category`: `t-shirt` | `shirt` | `blouse` | `hoodie` | `jacket` | `jeans` | `trousers` | `shorts` | `skirt` | `suit` | `set` | `sneakers` | `dress` | `accessories`
- `collection`: Collection name (case-insensitive)
- `tag`: Tag slug
- `size`: In-stock variant size
- `color`: In-stock variant color name
- `min_price` / `max_price`: Decimal price bounds
- `in_stock`: `true`
- `featured`: `true`
- `new_arrival`: `true`
- `has_3d`: `true` (returns only items linked to a studio asset)
- `search`: Matches name, description, collection, category, or tags
- `ordering`: `featured` (default) | `newest` | `price` | `-price` | `name`
- `page`: Page number (default `1`)
- `page_size`: Items per page (default `12`, max `48`)

**Response:** `{ count, page, page_size, total_pages, results, facets: { collections, categories, sizes, colors } }`.

### `GET /api/products/<slug:slug>/`
Returns full product detail including `price`, `compare_at_price`, `discount_percent`, `promotion_name`, ordered `images`, `variants` (with discounted `effective_price`), `tags`, `material_info`, `care_info`, `studio_asset_id`, and up to 4 `related_products`.

### `GET /api/studio/catalog/`
Returns all active products linked to a studio asset (`studio_asset_id != ""`) as `{ items, by_asset_id }`. Shop-only products added in Django Admin are intentionally excluded.

### `GET /api/collections/`
Returns aggregated seasonal `collections` and curated `looks` ensembles referencing live database products.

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
| `GET /api/cart/` | — | Returns items, `item_count`, `subtotal`, `free_shipping_threshold` (`50.00`), `standard_shipping_cost` (`2.50`), `express_shipping_cost` (`5.00`), `estimated_shipping`, `total`, `has_unavailable_items` |
| `POST /api/cart/items/` | `{ product_id, variant_id?, quantity }` | Validates variant & stock (`quantity <= stock_quantity`) before adding |
| `POST /api/cart/items/bulk/` | `{ items: [{ product_id, variant_id, quantity }] }` | Atomically validates every garment in a studio look before adding; rejects missing sizes or out-of-stock variants |
| `PATCH /api/cart/items/<line_id>/` | `{ quantity }` | Updates quantity (or removes line if `<= 0`), enforcing stock cap |
| `DELETE /api/cart/items/<line_id>/` | — | Removes cart line |
| `DELETE /api/cart/` | — | Clears all items in the open basket |

---

## 4. Addresses, Wishlist, Checkout, Orders & Contact

| Method & Path | Auth Required | Description |
|---|---|---|
| `GET /api/addresses/` | Yes | Lists saved addresses owned by the current user |
| `POST /api/addresses/` | Yes | Creates a new address (`phone` supported, `country`: `cam` \| `uk` \| `us`) |
| `PATCH /api/addresses/<pk>/` | Yes | Updates user-owned address |
| `DELETE /api/addresses/<pk>/` | Yes | Deletes user-owned address |
| `GET /api/wishlist/` | Yes | Lists saved wishlist products & `product_ids` |
| `POST /api/wishlist/toggle/` | Yes | Toggles `{ product_id }` in wishlist |
| `POST /api/checkout/` | Yes | Accepts `shipping_address_id` or inline `shipping_address`, `billing_same_as_shipping`, `delivery_method` (`standard` \| `express`), `payment_method` (`cod` \| `simulated_card`). Validates stock, applies active `%` promotions, decrements `ProductVariant.stock_quantity`, creates `Order` & `OrderLine` snapshots, clears session `basket_id`. |
| `GET /api/orders/` | Yes | Lists user's order history |
| `GET /api/orders/<pk>/` | Yes | Detailed order breakdown with grouped line items |
| `POST /api/contact/` | No | Validates `name`, optional `email`, optional `topic`, and `message`; saves directly to `ContactMessage` in PostgreSQL (visible in Django Admin inbox) and attempts email notification safely |

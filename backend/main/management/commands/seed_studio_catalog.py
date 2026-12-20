import json
import re
import shutil
import subprocess
from decimal import Decimal
from io import BytesIO
from pathlib import Path

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils.text import slugify
from PIL import Image

from main import models


CANVAS_W, CANVAS_H = 900, 1200
STUDIO_BG = (236, 234, 228)  # Soft warm Ivory matching product cards

CATEGORY_MAP = {
    "t-shirt": "t-shirt",
    "shirt": "shirt",
    "blouse": "blouse",
    "hoodie": "hoodie",
    "jacket": "jacket",
    "jeans": "jeans",
    "trousers": "trousers",
    "shorts": "shorts",
    "skirt": "skirt",
    "suit": "suit",
    "set": "set",
    "dress": "dress",
    "sneakers": "sneakers",
    "loafers": "sneakers",
    "boots": "sneakers",
    "flats": "sneakers",
    "platform": "sneakers",
}

CATEGORY_FOLDERS = {
    "t-shirt": "t-shirts",
    "shirt": "shirts",
    "blouse": "blouses",
    "hoodie": "hoodies",
    "jacket": "jackets",
    "jeans": "jeans",
    "trousers": "trousers",
    "shorts": "shorts",
    "skirt": "skirts",
    "suit": "suits",
    "set": "sets",
    "dress": "dresses",
    "sneakers": "footwear",
    "loafers": "footwear",
    "boots": "footwear",
    "flats": "footwear",
    "platform": "footwear",
}

BASE_PRICES = {
    "t-shirt": Decimal("12.00"),
    "shirt": Decimal("22.00"),
    "blouse": Decimal("20.00"),
    "hoodie": Decimal("28.00"),
    "jacket": Decimal("38.00"),
    "jeans": Decimal("25.00"),
    "trousers": Decimal("24.00"),
    "shorts": Decimal("15.00"),
    "skirt": Decimal("18.00"),
    "suit": Decimal("75.00"),
    "set": Decimal("38.00"),
    "dress": Decimal("28.00"),
    "sneakers": Decimal("32.00"),
    "loafers": Decimal("38.00"),
    "boots": Decimal("48.00"),
    "flats": Decimal("22.00"),
    "platform": Decimal("30.00"),
}

MATERIALS = {
    "t-shirt": "100% organic heavyweight cotton jersey, 280 gsm.",
    "shirt": "Crisp long-staple cotton poplin with mother-of-pearl buttons.",
    "blouse": "Fluid mulberry silk-blend crepe with soft matte sheen.",
    "jacket": "Structured wool-blend shell with breathable satin lining.",
    "jeans": "14 oz rigid selvedge cotton denim with reinforced bar-tacks.",
    "trousers": "Fine virgin wool twill with clean pressed front crease.",
    "shorts": "Tailored mid-weight cotton gabardine with relaxed drape.",
    "skirt": "Knife-pleated wool-blend suiting cloth with side zip.",
    "suit": "Half-canvas Italian wool suiting with cupro lining.",
    "set": "Coordinated breathable twill & knit capsule fabrication.",
    "dress": "Draped woven crepe cut on a clean elongated silhouette.",
    "sneakers": "Full-grain calf leather upper with sculpted rubber cupsole.",
    "loafers": "Polished box-calf leather with stacked leather heel.",
    "boots": "Vegetable-tanned leather upper with Goodyear-welted sole.",
    "flats": "Supple lambskin upper with cushioned leather insole.",
    "platform": "Smooth matte leather with contoured lightweight platform.",
}

CARE_INFO = {
    "t-shirt": "Machine wash cold inside out. Lay flat to dry.",
    "shirt": "Machine wash cold gentle cycle. Steam lightly.",
    "blouse": "Dry clean or cold hand wash inside out.",
    "jacket": "Professional dry clean only. Store on a wide hanger.",
    "jeans": "Spot clean or wash cold sparingly inside out.",
    "trousers": "Dry clean recommended. Steam vertically.",
    "shorts": "Machine wash cold. Cool iron if needed.",
    "skirt": "Dry clean only to preserve pleat structure.",
    "suit": "Dry clean only. Brush lightly and rest between wears.",
    "set": "Cold gentle wash or dry clean depending on trim.",
    "dress": "Dry clean only. Cool steam on reverse.",
    "sneakers": "Wipe clean with a soft damp cloth. Air dry away from heat.",
    "loafers": "Condition with neutral leather cream and insert shoe trees.",
    "boots": "Brush off dust after wear; apply leather balm seasonally.",
    "flats": "Wipe gently with a dry cloth. Store in dust bag.",
    "platform": "Wipe clean with a soft damp cloth.",
}

FEATURED_IDS = {
    "men_tshirt",
    "men_jacket",
    "men_cranes",
    "men_banker",
    "women_blouse",
    "women_jacket",
    "women_dress",
    "women_porcelain",
}

NEW_ARRIVAL_IDS = {
    "men_tshirt",
    "men_riviera",
    "men_suede",
    "men_linenSuit",
    "women_orchard",
    "women_silk",
    "women_wrap",
    "women_tweed",
}


def load_studio_manifest(repo_root: Path):
    """Read exact studio garments and swatches from the frontend JS modules."""
    script = (
        'import { GARMENT_MANIFEST, COLOR_SWATCHES } '
        'from "./src/features/studio/config/assetManifest.js"; '
        'console.log(JSON.stringify({ GARMENT_MANIFEST, COLOR_SWATCHES }));'
    )
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=repo_root / "frontend",
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout)


def make_jpeg_bytes(img: Image.Image, quality: int = 92) -> bytes:
    buf = BytesIO()
    img.convert("RGB").save(buf, "JPEG", quality=quality, optimize=True)
    return buf.getvalue()


def slice_views(sprite: Image.Image) -> dict:
    """Slice a 3-column studio sprite sheet into front, side, and back RGBA panels."""
    panel_w = sprite.width // 3
    h = sprite.height
    return {
        "front": sprite.crop((0, 0, panel_w, h)),
        "side": sprite.crop((panel_w, 0, panel_w * 2, h)),
        "back": sprite.crop((panel_w * 2, 0, sprite.width, h)),
    }


def render_rail_photo(rail_img: Image.Image, max_w_ratio: float = 0.72, max_h_ratio: float = 0.74) -> Image.Image:
    """Center a clean studio hanger/product cutout on a 900x1200 warm Ivory canvas."""
    canvas = Image.new("RGB", (CANVAS_W, CANVAS_H), STUDIO_BG)
    bbox = rail_img.getbbox()
    cropped = rail_img.crop(bbox) if bbox else rail_img
    cw, ch = cropped.size
    if cw == 0 or ch == 0:
        return canvas
    scale = min((CANVAS_W * max_w_ratio) / cw, (CANVAS_H * max_h_ratio) / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.LANCZOS)
    x = (CANVAS_W - nw) // 2
    y = (CANVAS_H - nh) // 2
    canvas.paste(resized, (x, y), resized if resized.mode == "RGBA" else None)
    return canvas


def composite_on_master_panel(
    master_panel: Image.Image,
    garment_panel: Image.Image,
    slot: str,
) -> Image.Image:
    """Composite one sliced garment view onto the matching mannequin view and frame at 3:4."""
    comp = Image.new("RGBA", master_panel.size, (*STUDIO_BG, 255))
    comp.alpha_composite(master_panel)
    layer = (
        garment_panel
        if garment_panel.size == master_panel.size
        else garment_panel.resize(master_panel.size, Image.LANCZOS)
    )
    comp.alpha_composite(layer)

    pw, ph = master_panel.size
    g_bbox = garment_panel.getbbox()
    m_bbox = master_panel.getbbox() or (0, 0, pw, ph)

    if slot == "footwear" and g_bbox:
        gx0, gy0, gx1, gy1 = g_bbox
        cx = (gx0 + gx1) / 2
        cy = (gy0 + gy1) / 2 - (gy1 - gy0) * 0.12
        crop_h = max((gy1 - gy0) * 2.2, ph * 0.30)
        crop_w = crop_h * 0.75
    elif slot in ("upper", "outerwear") and g_bbox:
        gx0, gy0, gx1, gy1 = g_bbox
        cx = (gx0 + gx1) / 2
        cy = (gy0 + gy1) / 2 - (gy1 - gy0) * 0.05
        crop_h = max((gy1 - gy0) * 1.48, ph * 0.56)
        crop_w = crop_h * 0.75
    elif slot == "lower" and g_bbox:
        gx0, gy0, gx1, gy1 = g_bbox
        cx = (gx0 + gx1) / 2
        cy = (gy0 + gy1) / 2
        crop_h = max((gy1 - gy0) * 1.30, ph * 0.60)
        crop_w = crop_h * 0.75
    else:
        mx0, my0, mx1, my1 = m_bbox
        cx = (mx0 + mx1) / 2
        cy = (my0 + my1) / 2
        crop_h = (my1 - my0) * 1.08
        crop_w = crop_h * 0.75

    x0 = int(round(cx - crop_w / 2))
    y0 = int(round(cy - crop_h / 2))
    x1 = int(round(cx + crop_w / 2))
    y1 = int(round(cy + crop_h / 2))

    cropped = Image.new("RGB", (max(1, x1 - x0), max(1, y1 - y0)), STUDIO_BG)
    src_x0, src_y0 = max(0, x0), max(0, y0)
    src_x1, src_y1 = min(pw, x1), min(ph, y1)
    if src_x1 > src_x0 and src_y1 > src_y0:
        region = comp.crop((src_x0, src_y0, src_x1, src_y1)).convert("RGB")
        cropped.paste(region, (src_x0 - x0, src_y0 - y0))

    return cropped.resize((CANVAS_W, CANVAS_H), Image.LANCZOS)


def choose_sizes(raw_category: str, gender: str):
    if raw_category in ("sneakers", "loafers", "boots", "flats", "platform"):
        return ["39", "40", "41", "42", "43", "44"] if gender == "men" else ["36", "37", "38", "39", "40", "41"]
    if raw_category in ("jeans", "trousers", "shorts", "skirt"):
        return ["28", "30", "32", "34"] if gender == "men" else ["24", "26", "28", "30"]
    return ["XS", "S", "M", "L", "XL"]


def choose_collection(raw_category: str, asset_id: str, idx: int) -> str:
    if raw_category in ("suit", "dress") or "tux" in asset_id or "moto" in asset_id or "biker" in asset_id:
        return "Nocturne Capsule"
    if raw_category in ("jacket", "set", "boots", "loafers", "platform") or idx % 3 == 1:
        return "Monolith FW26"
    return "Atelier Core"


def unique_slug(raw_label: str, fallback: str, used: set) -> str:
    base = slugify(raw_label)[:44] or slugify(fallback)[:44]
    slug = base
    n = 2
    while slug in used:
        suffix = f"-{n}"
        slug = f"{base[: 48 - len(suffix)]}{suffix}"
        n += 1
    used.add(slug)
    return slug


class Command(BaseCommand):
    help = "Replace all old fashion products with the 65 studio try-on garments and seamless multi-angle photos."

    def handle(self, *args, **options):
        repo_root = Path(settings.BASE_DIR).parent
        studio_root = repo_root / "frontend" / "public" / "studio"
        data = load_studio_manifest(repo_root)
        manifest = data["GARMENT_MANIFEST"]
        swatches = data["COLOR_SWATCHES"]

        masters = {
            "men": slice_views(Image.open(studio_root / "base" / "master-men.webp").convert("RGBA")),
            "women": slice_views(Image.open(studio_root / "base" / "master-women.webp").convert("RGBA")),
        }

        img_dir = Path(settings.MEDIA_ROOT) / "product-images"
        thumb_dir = Path(settings.MEDIA_ROOT) / "product-thumbnails"

        with transaction.atomic():
            self.stdout.write("Removing old fashion orders, baskets, wishlists, and products...")
            fashion_products = models.Product.objects.filter(catalog_scope="fashion")
            fashion_orders = list(
                models.Order.objects.filter(lines__product__in=fashion_products)
                .distinct()
                .values_list("id", flat=True)
            )
            models.OrderLine.objects.filter(product__in=fashion_products).delete()
            if fashion_orders:
                models.Order.objects.filter(id__in=fashion_orders, lines__isnull=True).delete()
            models.BasketLine.objects.filter(product__in=fashion_products).delete()
            models.WishlistItem.objects.filter(product__in=fashion_products).delete()
            models.ProductImage.objects.filter(product__in=fashion_products).delete()
            models.ProductVariant.objects.filter(product__in=fashion_products).delete()
            deleted_count, _ = fashion_products.delete()
            self.stdout.write(f"Deleted {deleted_count} old fashion records (legacy records preserved).")

            for folder in (img_dir, thumb_dir):
                if folder.exists():
                    shutil.rmtree(folder)
                folder.mkdir(parents=True, exist_ok=True)

            used_slugs = set(models.Product.objects.values_list("slug", flat=True))
            tag_studio, _ = models.ProductTag.objects.get_or_create(
                slug="studio-try-on",
                defaults={"name": "Studio Try-On", "description": "Available in the interactive styling studio."},
            )

            created_products = 0
            created_variants = 0
            created_images = 0

            for idx, (asset_id, item) in enumerate(manifest.items()):
                gender = item["gender"]
                raw_cat = item["category"]
                db_cat = CATEGORY_MAP.get(raw_cat, "general")
                folder = CATEGORY_FOLDERS.get(raw_cat, "base")
                label = item["label"]
                colors = list(item["supportedColors"])
                default_color = item.get("defaultColor") or colors[0]
                ordered_colors = [default_color] + [c for c in colors if c != default_color]

                slug = unique_slug(item.get("productSlug") or label, asset_id, used_slugs)
                base_price = BASE_PRICES.get(raw_cat, Decimal("160.00"))
                price = base_price + Decimal((idx % 4) * 2)
                compare_at = price + Decimal("8.00") if idx % 7 == 0 else None

                collection = choose_collection(raw_cat, asset_id, idx)
                material = MATERIALS.get(raw_cat, "Refined atelier-grade woven fabric.")
                care = CARE_INFO.get(raw_cat, "Follow garment care label.")

                description = (
                    f"{label} from our {collection}. Designed to pair cleanly across "
                    f"the XakuFashion wardrobe and ready to preview directly in the "
                    f"interactive styling studio."
                )

                product = models.Product.objects.create(
                    name=label,
                    slug=slug,
                    description=description,
                    price=price,
                    compare_at_price=compare_at,
                    gender=gender,
                    category=db_cat,
                    collection=collection,
                    catalog_scope="fashion",
                    active=True,
                    in_stock=True,
                    is_featured=asset_id in FEATURED_IDS,
                    is_new_arrival=asset_id in NEW_ARRIVAL_IDS,
                    material_info=material,
                    care_info=care,
                    studio_asset_id=asset_id,
                )
                product.tags.add(tag_studio)
                created_products += 1

                # Variants strictly for the real supportedColors of this studio garment
                sizes = choose_sizes(raw_cat, gender)
                for color_name in ordered_colors:
                    hex_code = swatches.get(color_name, {}).get("hex", "#18191D")
                    color_code = re.sub(r"[^A-Z0-9]", "", color_name.upper())[:4] or "STD"
                    asset_code = re.sub(r"[^A-Z0-9]", "", asset_id.upper())[:14]
                    for size in sizes:
                        sku = f"XF-{asset_code}-{color_code}-{size}"
                        stock = 8 + ((idx + len(size)) % 12)
                        models.ProductVariant.objects.create(
                            product=product,
                            size=size,
                            color_name=color_name,
                            color_hex=hex_code,
                            sku=sku,
                            stock_quantity=stock,
                        )
                        created_variants += 1

                # Gallery order:
                # 0: Clean hanger/studio cutout (default color) -> ProductCard primary
                # 1: On-model Front view -> ProductCard hover + left rail
                # 2: On-model Back view -> left rail
                # 3: On-model Side view -> left rail
                # 4+: Extra colorways' clean hanger/studio cutouts (only when >1 color)
                sort_order = 0
                is_footwear = item["slot"] == "footwear"
                rail_w = 0.68 if is_footwear else 0.72
                rail_h = 0.56 if is_footwear else 0.76
                has_multi_color = len(ordered_colors) > 1

                for c_idx, color_name in enumerate(ordered_colors):
                    tone = color_name.lower().replace(" ", "")
                    rail_path = studio_root / folder / f"rail-{asset_id}-{tone}.webp"
                    fitted_path = studio_root / folder / f"{asset_id}-{tone}.webp"

                    if rail_path.exists():
                        rail_img = Image.open(rail_path).convert("RGBA")
                        jpg_bytes = make_jpeg_bytes(render_rail_photo(rail_img, rail_w, rail_h))
                        alt = (
                            f"{label} — {color_name} (Front)"
                            if has_multi_color and c_idx == 0
                            else f"{label} — {color_name}"
                            if has_multi_color
                            else f"{label} — Front"
                        )
                        pi = models.ProductImage(
                            product=product,
                            alt_text=alt,
                            view_type="front",
                            sort_order=sort_order,
                        )
                        pi.image.save(
                            f"{asset_id}-{tone}-front.jpg",
                            ContentFile(jpg_bytes),
                            save=True,
                        )
                        sort_order += 1
                        created_images += 1

                    if c_idx == 0 and fitted_path.exists() and item["slot"] != "lower":
                        views = slice_views(Image.open(fitted_path).convert("RGBA"))
                        for view_key, view_label, view_type in (
                            ("front", "On Model", "editorial"),
                            ("back", "Back View", "back"),
                            ("side", "Side View", "detail"),
                        ):
                            comp = composite_on_master_panel(
                                masters[gender][view_key],
                                views[view_key],
                                item["slot"],
                            )
                            pi_view = models.ProductImage(
                                product=product,
                                alt_text=f"{label} — {view_label}",
                                view_type=view_type,
                                sort_order=sort_order,
                            )
                            pi_view.image.save(
                                f"{asset_id}-{tone}-model-{view_key}.jpg",
                                ContentFile(make_jpeg_bytes(comp)),
                                save=True,
                            )
                            sort_order += 1
                            created_images += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Done! Created {created_products} studio products, "
                f"{created_variants} variants, and {created_images} seamless multi-angle images."
            )
        )

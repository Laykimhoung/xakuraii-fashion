import json
import re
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
    "men_schooner", "men_honey", "men_pitlane", "men_cord", "men_sharkskin", "men_workboot",
    "women_iris", "women_regatta", "women_quilt", "women_flare", "women_tailored",
    "women_tennis", "women_scarlet",
    "men_tshirt",
    "men_suede",
    "men_linenSuit",
    "women_orchard",
    "women_silk",
    "women_wrap",
    "women_tweed",
}

SEED_PROMOTIONS = (
    {
        "name": "Studio Essentials 10% Off",
        "discount_percent": 10,
        "scope": models.Promotion.SCOPE_PRODUCTS,
        "is_active": True,
        "asset_ids": ("men_tshirt", "men_jacket", "women_dress", "women_blouse"),
    },
    {
        "name": "Weekend Menswear 20% Off",
        "discount_percent": 20,
        "scope": models.Promotion.SCOPE_MEN,
        "is_active": False,
        "asset_ids": (),
    },
    {
        "name": "Seasonal Womenswear 15% Off",
        "discount_percent": 15,
        "scope": models.Promotion.SCOPE_WOMEN,
        "is_active": False,
        "asset_ids": (),
    },
)


def load_studio_manifest(repo_root: Path):
    """Read exact studio garments and swatches from the frontend JS modules."""
    script = """
        import { TRY_ON_ASSETS, COLOR_SWATCHES, studioPhoto }
          from "./src/features/studio/config/assetManifest.js";
        for (const item of Object.values(TRY_ON_ASSETS)) {
          item.photos = item.supportedColors.map(name => ({
            name, hex: COLOR_SWATCHES[name].hex,
            rail: studioPhoto(item.id, {name}, true),
            worn: studioPhoto(item.id, {name}),
          }));
        }
        console.log(JSON.stringify(Object.values(TRY_ON_ASSETS)));
    """
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=repo_root / "frontend",
        capture_output=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout)


def make_jpeg_bytes(img: Image.Image, quality: int = 92) -> bytes:
    buf = BytesIO()
    img.convert("RGB").save(buf, "JPEG", quality=quality, optimize=True)
    return buf.getvalue()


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
    help = "Add missing studio products, color variants and rail photos without resetting existing data."

    def handle(self, *args, **options):
        root = Path(settings.BASE_DIR).parent
        public = root / "frontend" / "public"
        manifest = load_studio_manifest(root)
        for item in manifest:
            for photo in item["photos"]:
                for key in ("rail", "worn"):
                    path = public / photo[key].lstrip("/")
                    if not path.is_file():
                        raise FileNotFoundError(path)

        with transaction.atomic():
            used = set(models.Product.objects.values_list("slug", flat=True))
            tag, _ = models.ProductTag.objects.get_or_create(
                slug="studio-try-on",
                defaults={"name": "Studio Try-On", "description": "Available in the interactive styling studio."},
            )
            products = images = 0
            variants = []
            for idx, item in enumerate(manifest):
                asset, category, gender = item["id"], item["category"], item["gender"]
                try:
                    product = models.Product.objects.get(studio_asset_id=asset)
                except models.Product.DoesNotExist:
                    product = self.create_product(item, idx, used)
                    product.tags.add(tag)
                    products += 1

                existing = set(product.variants.values_list("color_name", "size"))
                gallery = list(product.productimage_set.all())
                new_order = max((image.sort_order for image in gallery), default=-1) + 1
                asset_code = re.sub(r"[^A-Z0-9]", "", asset.upper())[:14]
                for photo in item["photos"]:
                    name = photo["name"]
                    color_code = re.sub(r"[^A-Z0-9]", "", name.upper())[:4]
                    for size in choose_sizes(category, gender):
                        if (name, size) in existing:
                            continue
                        variants.append(models.ProductVariant(
                            product=product, size=size, color_name=name, color_hex=photo["hex"],
                            sku=f"XF-{asset_code}-{color_code}-{size}",
                            stock_quantity=8 + ((idx + len(size)) % 12),
                        ))

                    # Earlier imports used "Front" alone for single-color pieces.
                    tone = name.lower().replace(" ", "")
                    prefix = f"{asset}-{tone}-front"
                    if any(Path(image.image.name).stem.startswith(prefix) for image in gallery):
                        continue
                    is_shoe = item["slot"] == "footwear"
                    with Image.open(public / photo["rail"].lstrip("/")) as rail:
                        card = render_rail_photo(rail.convert("RGBA"), .68 if is_shoe else .72, .56 if is_shoe else .76)
                    image = models.ProductImage(
                        product=product, alt_text=f"{product.name} — {name}",
                        view_type="front", sort_order=new_order,
                    )
                    try:
                        image.image.save(f"{prefix}.jpg", ContentFile(make_jpeg_bytes(card)))
                    finally:
                        # The thumbnail signal opens the saved original for reading.
                        image.image.close()
                    new_order += 1
                    images += 1
            models.ProductVariant.objects.bulk_create(variants)
            promos_created = self.seed_promotions()
        self.stdout.write(self.style.SUCCESS(
            f"Added {products} products, {len(variants)} variants, {images} rail photos and {promos_created} promotions."
        ))

    @staticmethod
    def seed_promotions():
        created_count = 0
        for spec in SEED_PROMOTIONS:
            promo, created = models.Promotion.objects.get_or_create(
                name=spec["name"],
                defaults={
                    "discount_percent": spec["discount_percent"],
                    "scope": spec["scope"],
                    "is_active": spec["is_active"],
                },
            )
            if created:
                created_count += 1
                if spec["asset_ids"]:
                    items = models.Product.objects.filter(studio_asset_id__in=spec["asset_ids"])
                    promo.products.set(items)
        return created_count

    @staticmethod
    def create_product(item, idx, used):
        asset, category, label = item["id"], item["category"], item["label"]
        price = BASE_PRICES[category] + Decimal((idx % 4) * 2)
        collection = choose_collection(category, asset, idx)
        return models.Product.objects.create(
            name=label, studio_asset_id=asset,
            slug=unique_slug(item.get("productSlug") or label, asset, used),
            description=f"{label} from our {collection} collection. Try it on in the styling studio.",
            price=price, compare_at_price=price + Decimal("8.00") if idx % 7 == 0 else None,
            gender=item["gender"], category=CATEGORY_MAP[category], collection=collection,
            active=True, in_stock=True, is_featured=asset in FEATURED_IDS,
            is_new_arrival=asset in NEW_ARRIVAL_IDS,
            material_info=MATERIALS.get(category, ""), care_info=CARE_INFO.get(category, ""),
        )

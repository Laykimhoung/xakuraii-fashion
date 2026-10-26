from collections import Counter
import csv
import os.path
from django.core.files import File
from django.core.management.base import BaseCommand
from django.template.defaultfilters import slugify
from main import models


class Command(BaseCommand):
    help = "Import products in BookTime"

    def add_arguments(self, parser):
        parser.add_argument("csv_file", type=open)
        parser.add_argument("image_dir", type=str)

    def handle(self, *args, **options):
        self.stdout.write("Importing products")
        c = Counter()
        reader = csv.DictReader(options.pop("csv_file"))

        for row in reader:
            product, created = models.Product.objects.get_or_create(
                name=row["name"],
                defaults={
                    "price": row["price"],
                    "description": row["description"],
                    "slug": slugify(row["name"]),
                },
            )
            c["products"] += 1
            if created:
                c["products_created"] += 1

            # Process tags
            for tag_name in row["tags"].split("|"):
                tag, t_created = models.ProductTag.objects.get_or_create(
                    name=tag_name,
                    defaults={"slug": slugify(tag_name)},
                )
                product.tags.add(tag)
                c["tags"] += 1
                if t_created:
                    c["tags_created"] += 1

            # Process images
            with open(
                os.path.join(options["image_dir"], row["image_filename"]), "rb"
            ) as f:
                image = models.ProductImage(
                    product=product,
                    image=File(f, name=row["image_filename"]),
                )
                image.save()
                c["images"] += 1

        self.stdout.write(
            f"Products processed={c['products']} (created={c['products_created']})\n"
            f"Tags processed={c['tags']} (created={c['tags_created']})\n"
            f"Images processed={c['images']}"
        )
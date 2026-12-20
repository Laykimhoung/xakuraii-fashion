from io import BytesIO
import logging
import os

from PIL import Image
from django.core.files.base import ContentFile
from django.db.models.signals import post_delete, post_save, pre_save
from django.dispatch import receiver

from .models import Product, ProductImage, ProductVariant

THUMBNAIL_SIZE = (300, 300)
logger = logging.getLogger(__name__)


@receiver(pre_save, sender=ProductImage)
def generate_thumbnail(sender, instance, **kwargs):
    if not instance.image:
        return
    if instance.pk:
        previous = ProductImage.objects.filter(pk=instance.pk).first()
        if previous and previous.image == instance.image and instance.thumbnail:
            return
    logger.info("Generating thumbnail for product %s", instance.product_id)
    image = Image.open(instance.image)
    image = image.convert("RGB")
    image.thumbnail(THUMBNAIL_SIZE, Image.LANCZOS)
    temp_thumb = BytesIO()
    image.save(temp_thumb, "JPEG")
    temp_thumb.seek(0)
    # set save=False, otherwise it will run in an infinite loop
    instance.thumbnail.save(
        os.path.basename(instance.image.name),
        ContentFile(temp_thumb.read()),
        save=False,
    )
    temp_thumb.close()


def _sync_product_in_stock(product_id):
    if not product_id:
        return
    has_stock = ProductVariant.objects.filter(
        product_id=product_id, stock_quantity__gt=0
    ).exists()
    Product.objects.filter(pk=product_id).update(in_stock=has_stock)


@receiver(post_save, sender=ProductVariant)
def sync_stock_on_variant_save(sender, instance, **kwargs):
    _sync_product_in_stock(instance.product_id)


@receiver(post_delete, sender=ProductVariant)
def sync_stock_on_variant_delete(sender, instance, **kwargs):
    _sync_product_in_stock(instance.product_id)

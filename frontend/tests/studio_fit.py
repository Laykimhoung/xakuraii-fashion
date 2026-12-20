"""Check actual WebP silhouettes with the existing Django environment's Pillow."""
import json
import subprocess
from pathlib import Path

from PIL import Image

FRONTEND = Path(__file__).resolve().parents[1]
manifest = subprocess.check_output(
    ["node", "--input-type=module", "-e", """
      import { TRY_ON_ASSETS, studioPhoto } from "./src/features/studio/config/assetManifest.js";
      import { MASTERS, showsLegs } from "./src/features/studio/config/masters.js";
      const layers = Object.values(TRY_ON_ASSETS).flatMap(item =>
        item.supportedColors.map(name => ({ id: item.id, category: item.category, gender: item.gender, slot: item.slot,
          openCoat: item.id.endsWith("_jacket"), bare: showsLegs(item), src: studioPhoto(item.id, { name }) })));
      console.log(JSON.stringify({ masters: MASTERS, layers }));
    """], cwd=FRONTEND, text=True
)
data = json.loads(manifest)
errors = []
checks = 0


def alpha(url):
    with Image.open(FRONTEND / "public" / url.lstrip("/")) as photo:
        return photo.getchannel("A")


def check(ok, *context):
    global checks
    checks += 1
    if not ok:
        errors.append(context)


for gender, model in data["masters"].items():
    master = alpha(model["src"])
    width, height = model["width"], model["height"]
    floor, waist = model["floor"], model["waistY"]
    for index, angle in enumerate(("front", "side", "back")):
        anchors = model[angle]
        start = index * width
        middles = [start + width // 2 + dx for dx in (-20, 0, 20)]
        waistbands, hems = [], []
        leg_profiles, shoe_profiles = [], []
        inserts, coats = [], []
        for item in data["layers"]:
            if item["gender"] != gender:
                continue
            url, slot = item["src"], item["slot"]
            layer = alpha(url)
            box = layer.crop((start, 0, start + width, height)).getbbox()
            check(box and box[0] > 0 and box[2] < width, angle, url, "frame")
            if slot == "footwear":
                check(box[3] == floor + 1, angle, url, "ground", box[3])
                shoe_profiles.append((url, layer))
                for ankle in anchors["ankles"]:
                    x = start + ankle
                    band = layer.crop((x - 16, 0, x + 16, height)).getbbox()
                    check(band and floor - 4 <= band[3] <= floor + 1, angle, url, "sole", ankle, band)
                    # Test both open vamps and boots, including the shared ankle overlap.
                    check(all(any(layer.getpixel((u, y)) > 90 or master.getpixel((u, y)) > 90
                                  for u in range(x - 6, x + 7))
                              for y in range(model["ankleY"], floor - 2)), angle, url, "ankle", ankle)
            elif slot == "lower":
                leg_profiles.append((url, layer, item["bare"]))
                check(box[3] < floor - 8, angle, url, "embedded shoe")
                waistbands.append((url, [next(y for y in range(waist - 50, waist + 90)
                                               if layer.getpixel((x, y)) > 90) for x in middles]))
            else:
                # A continuous form must connect the jaw to the chest, even in profile.
                neck_x, neck_y = anchors["neck"]
                for offset in (-9, 0, 9):
                    x = start + neck_x + offset
                    if not (item["openCoat"] and angle == "front"):
                        check(all(max(master.getpixel((x, y)), layer.getpixel((x, y))) > 90
                                  for y in range(neck_y - 19, model["chestY"])),
                              angle, url, "neckline", offset)
                # A narrow strip down the neck misses gaps on either side of a crew collar.
                if item["category"] == "t-shirt" and angle != "side":
                    center = start + width // 2
                    gaps = 0
                    for y in range(neck_y + 12, model["shoulderY"] + 6):
                        occupied = [x for x in range(center - 50, center + 51)
                                    if max(layer.getpixel((x, y)), master.getpixel((x, y))) > 90]
                        if occupied:
                            gaps += occupied[-1] - occupied[0] + 1 - len(occupied)
                    check(gaps <= 10, angle, url, "collar gaps", gaps)
                if angle == "front" and item["id"].endswith("_trucker"):
                    check(any(layer.getpixel((start + neck_x, y)) > 90
                              for y in range(neck_y, neck_y + 46)), angle, url, "low denim collar")
                if angle == "front":
                    if item["openCoat"]:
                        coats.append((url, layer))
                    if slot == "upper":
                        inserts.append((url, layer))
                for wrist in anchors["wrists"]:
                    check(all(any(layer.getpixel((x, y)) > 96 or master.getpixel((x, y)) > 96
                              for x in range(start + wrist - 8, start + wrist + 9))
                              for y in range(model["wristY"] - 18, model["wristY"] + 24)),
                          angle, url, "wrist", wrist)
                check(box[1] >= anchors["neck"][1] - 10, angle, url, "embedded head")
                for x in anchors["shoulders"]:
                    check(layer.getpixel((start + x, model["shoulderY"] + 20)) > 80 or
                          master.getpixel((start + x, model["shoulderY"] + 20)) > 80,
                          angle, url, "shoulder", x)
                if slot != "fullbody":
                    ends = []
                    for x in middles:
                        # The canonical forearm occupies a cutout in the profile.
                        ends.append(max(y for y in range(waist - 40, waist + 92)
                                        if layer.getpixel((x, y)) > 90 or master.getpixel((x, y)) > 90))
                    hems.append((url, ends))
                else:
                    leg_profiles.append((url, layer, item["bare"]))
                    limit = model["ankleY"] if item["bare"] else floor - 8
                    check(box[3] < limit, angle, url, "hem")
        # The V between the lapels reveals the selected shirt through its inset.
        for coat, jacket in coats:
            for shirt, insert in inserts:
                check(all(max(master.getpixel((x, y)), jacket.getpixel((x, y)),
                              insert.getpixel((x, y)) if .13 * height <= y < .26 * height else 0) > 90
                          for x in middles for y in range(anchors["neck"][1], model["chestY"])),
                      angle, coat, shirt, "lapels")
        # Every hem must connect to the feet along each leg, including in profile.
        for hem, cloth, bare_legs in leg_profiles:
            exposed_y = model["legStart"] if bare_legs else model["ankleY"] - 10
            for shoe, footwear in shoe_profiles:
                for knee, ankle in zip(anchors["knees"], anchors["ankles"]):
                    def connected(y):
                        fraction = max(0, min(1, (y - model["kneeY"]) /
                                                 (model["ankleY"] - model["kneeY"])))
                        centre = start + round(knee + (ankle - knee) * fraction)
                        return any(max(cloth.getpixel((x, y)),
                                       master.getpixel((x, y)) if y >= exposed_y else 0,
                                       footwear.getpixel((x, y))) > 80
                                   for x in (centre, centre - 5, centre + 5))
                    check(all(connected(y) for y in range(model["hipY"] + 34, floor - 5)),
                          angle, hem, shoe, "leg", knee)
        for upper, end in hems:
            for lower, top in waistbands:
                check(all(a >= b for a, b in zip(end, top)), angle, upper, lower, "waist", end, top)

print(f"{checks} silhouette checks, {len(errors)} failures")
for error in errors[:80]:
    print(*error)
if errors:
    raise SystemExit(1)

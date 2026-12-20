# Photographic styling studio

The [React studio](../frontend/src/features/studio/) loads [original WebP assets](../frontend/public/studio/) on demand. The room and garments are AI-generated visual previews. Fit, color, and hardware details can differ from physical products. No OFFRAIL artwork is included.

## Controls

Select a hanger or drag it to the mannequin. Use the previous and next buttons at the edges of each rack, swipe horizontally, or focus that rack and press the left and right arrow keys. Each rack stops at its own ends and browsing leaves the outfit unchanged. The larger arrows beside the category filters cycle through items and try them on. Use the outfit thumbnails to edit a worn piece. Select a jacket again or use its remove button to take it off. A dress replaces both separates. Selecting a separate restores its missing counterpart.

Drag the mannequin to change angles. Use the wheel, pinch, or zoom controls to inspect fabric. Zoom follows the selected garment. Select a different outfit thumbnail to shift the focus. The reset camera control returns to the front at normal scale. Reduced motion skips parallax, entrance, swing, flight and crossfade transitions.

Use **Style presets** as a starting point and change individual pieces afterward. The studio keeps separate outfits for each mannequin. Select a top beneath a jacket to inspect the inner layer. **Show jacket** returns to the complete look.

**Expand Studio** keeps the current studio mounted. It requests browser fullscreen and uses the viewport when the browser disallows fullscreen. Exit with the button or Escape. Adding items to the bag returns to the regular page so the bag is visible.

## Collection and checkout

The rails contain 65 unique designs. Each filter offers five designs regardless of how many colors are available.

| Mannequin | Filters | Designs |
| --- | --- | --- |
| Men | Tees, shirts, jackets, bottoms, suits, footwear | 30 |
| Women | Tees, blouses, jackets, bottoms, matching sets, dresses, footwear | 35 |

Dresses, suits and matching sets each occupy the full body. Choosing one replaces both separates and any jacket. Dragging a top onto a complete look restores the default bottoms. Dragging bottoms onto it restores the default top. Choosing a jacket restores both default separates under the jacket. Restored garments use their default colors. Footwear stays independent throughout.

Fifteen designs on the rails have Django product links. The two original store hoodies are available through shop try-on links and retain their variant names. The 50 designs in [collection.js](../frontend/src/features/studio/config/collection.js) are labeled **Preview only**. Mixed outfits can be purchased in part. The drawer totals only in-stock products and requires an explicit size for each. A preview needs a real product, matching variants and removal of the preview flag before sale.

The fashion swatches are independent of the site's theme. Keep each garment's list limited to colors with complete photographs. The studio loads the visible rails and selected layers, warms a few adjacent hangers, and retains up to 28 recently decoded photos. A data-saving connection skips adjacent preloading.

Run `node --test tests/studio.test.mjs` in `frontend` to check the image grid, swatches, wardrobe and presets. Run `backend/venv/Scripts/python.exe frontend/tests/studio_fit.py` from the project root on Windows with the Django environment installed. This reads the WebP alpha channels with Pillow and checks neckline continuity, lapel inserts, shoulder coverage, wrist continuity, waist overlap, the ground line, and leg coverage with each hem and shoe combination. Inspect the front, profile and back visually as well, especially when changing a cuff or neckline.

## Adding or replacing photography

1. Match a Django product's `studio_asset_id` with a key in [assetManifest.js](../frontend/src/features/studio/config/assetManifest.js). Provide its slot, supported colors, and default color. Keep Django variants, stock, and prices authoritative.
2. For each supported color, export a transparent front-facing hanger cutout named `rail-{id}-{tone}.webp`. Use a lowercase color name with spaces removed. Crop around the hook and hem. Shoes use a pair on a shelf.
3. For fitted garments, export `{folder}/{id}-{tone}.webp` (organized by category folder under `frontend/public/studio/`, with `showroom.webp` and master templates in `base/`) with three adjacent equal-width frames ordered front, right profile and back. The other profile mirrors the middle frame. Keep the same canvas and baseline for every layer. Men's frames are 380 × 887 and women's are 310 × 724. Use [the two master templates](../frontend/src/features/studio/config/masters.js) for all clothing. Their transparent WebPs store the exposed anatomy. Each template uses a single pose, wrist position, ankle line and floor. The renderer clips the same source into regions so the hands can overlap the hips. The left view mirrors the right profile, including printed details.
4. Export shoes on the same canvas as `{id}-{tone}.webp`. Align the soles with the ground at y = 874 for men and y = 717 for women. The hems cover the footwear, so photos of trousers, shorts, dresses and skirts must omit shoes and exposed legs. Remove the original head and hands from each fitted top. Match the sleeve openings to the master arm cutouts and register short sleeves in `masters.js`. Cut the opening along the inner front edge of each collar so the neck of the master is visible. The fitted photos only extend the shoulders where needed to fill the neckline. Keep the original back of the collar on the rail photo. The open blazer and coat reveal the selected shirt between the lapels.
5. Check `/?tryOn={id}&color={name}`, mobile and desktop selection, and the sizes in Shop this look. The existing Django filter parameter remains `has_3d` for compatibility.

## Asset provenance

The built-in image generation tool produced the source photographs. These prompts include earlier source sheets with unused rows. The following prompts generated the room, matching model sheets, garment grids and dress. The export process cropped the sheets, used masks to separate garments and preserve the mannequin, graded the fabric for each swatch and encoded WebP. For a replacement, align new exposures to the existing cutouts before exporting.

### room

Generate an original ultrawide 2.2:1 architectural photograph, straight-on symmetrical viewpoint inside a real futuristic couture boutique. No people, no furniture, no signs, no text, no clothes. Empty circular fitting room, quiet luxury, a striking huge recessed elliptical luminous white ring in the ceiling centered above ONE very low round solid brushed titanium display plinth on pale polished limestone floor, thin glowing white edge at its foot. The entire platform is in frame with top center 82% down the photograph and width 32% of photo, leave plenty of foreground floor. The empty seamless curved pale pearl grey ivory wall behind it beautifully lit from above. At both far sides broad empty open wardrobe alcoves with brushed silver recessed back panels with soft vertical grain, integrated luminous vertical white strips. Alcoves occupy left and right thirds respectively, from ceiling almost to floor. They are COMPLETELY EMPTY to composite clothing later, do not add any rails, shelves, hangers, products, objects or mannequins. Sophisticated minimalist Italian retail architecture, satin metallic silver and warm porcelain ivory tones, very subtle glacial ice-blue reflected light, beautiful shadows, realistic natural reflections and falloff, slightly moody grey edges, high dynamic range photography. Cinematic and tactile, Vogue fashion campaign set. No illustration, no CGI, no game aesthetic, no clutter, no black lines.

### men-front

Original luxury fashion e-commerce product photography. Single wide lineup of exactly FOUR complete identical life-size adult male with broad shoulders and athletic proportions matte white shop window mannequins with smooth blank abstract featureless white heads and elegant long legs. All in a single row evenly spaced, feet completely visible, identical heights. Transparent cutout alpha background, NO shadow, no floor, no base. Strict straight-on FRONT facing camera view for EVERY single figure. Camera at waist height, long lens, absolutely identical neutral symmetrical poses, relaxed straight arms hanging down slightly clear of hips and hands fully visible, feet hip width apart in matching ivory low profile lace-up leather trainers. Each outfit is DIFFERENT. Left to right:
1. Light mid-grey premium heavyweight cotton short sleeve boxy oversized crew T-shirt untucked over charcoal grey pleated relaxed full length suit trousers.
2. Light mid-grey untucked button up structured pointed collar overshirt with chest patch pockets, long sleeves, charcoal washed straight denim jeans.
3. Light mid-grey thick hooded pullover sweatshirt with hood down, kangaroo pocket, with charcoal tailored knee length shorts, white mannequin legs.
4. Mid grey wool notched lapel tailored jacket buttoned up, white tee under it, charcoal full length pleated trousers.
Show luxurious photographic fabric texture, natural wrinkles and crisp seam detailing. Soft key light from above left, realistic studio lighting and deep folds. Real retail display dolls, no human skin, no faces, no accessories, no words or text. All heads level and soles level, lots of empty transparent space BETWEEN cutouts, just a tiny margin above and below. High-resolution.

### women-front

Original luxury fashion e-commerce product photography. Single wide lineup of exactly FIVE complete identical life-size adult female with feminine proportions and narrow waist matte white shop window mannequins with smooth blank abstract featureless white heads and elegant long legs. All in a single row evenly spaced, feet completely visible, identical heights. Transparent cutout alpha background, NO shadow, no floor, no base. Strict straight-on FRONT facing camera view for EVERY single figure. Camera at waist height, long lens, absolutely identical neutral symmetrical poses, relaxed straight arms hanging down slightly clear of hips and hands fully visible, feet hip width apart in matching ivory low profile lace-up leather trainers. Each outfit is DIFFERENT. Left to right:
1. Light mid-grey premium heavyweight cotton short sleeve boxy oversized crew T-shirt untucked over charcoal grey pleated relaxed full length suit trousers.
2. Light mid-grey untucked button up structured pointed collar silk blouse, long sleeves, charcoal washed straight denim jeans.
3. Light mid-grey thick hooded pullover sweatshirt with hood down, kangaroo pocket, with charcoal tailored mid thigh shorts, white mannequin legs.
4. Mid grey wool tailored long blazer buttoned up, white tee under it, charcoal full length pleated trousers.
5. Mid grey elegant sleeveless fitted column midi dress, white mannequin calves.
Show luxurious photographic fabric texture, natural wrinkles and crisp seam detailing. Soft key light from above left, realistic studio lighting and deep folds. Real retail display dolls, no human skin, no faces, no accessories, no words or text. All heads level and soles level, lots of empty transparent space BETWEEN cutouts, just a tiny margin above and below. High-resolution.

### men-back

Photograph this EXACT same entire lineup of mannequins from the BACK. Each mannequin turned exactly 180 degrees facing AWAY from camera, only rear of garments and heels visible. Preserve all 4 adult men mannequins, identical clothing, poses, order left to right, lighting, photorealistic fabric, leg lengths, features, sizes and exact colors. Keep all feet, heads and white mannequin hands in frame. Separated, aligned, no overlap between figures, no text, no shadows, no stands. True transparent alpha cutout background.

### women-back

Photograph this EXACT same entire lineup of mannequins from the BACK. Each mannequin turned exactly 180 degrees facing AWAY from camera, only rear of garments and heels visible. Preserve all 5 adult women mannequins, identical clothing, poses, order left to right, lighting, photorealistic fabric, leg lengths, features, sizes and exact colors. Keep all feet, heads and white mannequin hands in frame. Separated, aligned, no overlap between figures, no text, no shadows, no stands. True transparent alpha cutout background.

### women-side

Photograph this EXACT same entire lineup of mannequins from the SIDE. Every mannequin turned exactly 90 degrees facing RIGHT, strict side profile of bodies, feet and heads. Preserve all 5 adult women mannequins, identical clothing, poses, order left to right, lighting, photorealistic fabric, leg lengths, features, sizes and exact colors. Keep all feet, heads and white mannequin hands in frame. Separated, aligned, no overlap between figures, no text, no shadows, no stands. True transparent alpha cutout background.

### men-side

Photograph this EXACT same entire lineup of mannequins from the SIDE. Every mannequin turned exactly 90 degrees facing RIGHT, strict side profile of bodies, feet and heads. Preserve all 4 adult men mannequins, identical clothing, poses, order left to right, lighting, photorealistic fabric, leg lengths, features, sizes and exact colors. Keep all feet, heads and white mannequin hands in frame. Separated, aligned, no overlap between figures, no text, no shadows, no stands. True transparent alpha cutout background.

### men-rail

Original photoreal luxury fashion studio product photography contact sheet. Transparent alpha background. EXACTLY EIGHT separated apparel cutouts arranged in a precise regular 4 column by 2 row grid, no lines or panels. Each cell contains only one product centered, ample space surrounding each product, no overlap. Front view, hanging naturally from matching thin black wooden clothes hangers with a shiny steel curved hook, show ENTIRE hook and garment. No rail, no people, no floor. Crisp detailed natural folds, texture, shadows in fabric, soft light from above left. Understated contemporary designer tailoring, premium real clothes, no text, no graphics, no logos.
Top row four men garments, left to right: (1) charcoal black boxy heavyweight crew T-shirt (2) ivory structured collared button front overshirt with two patch chest pockets (3) heather grey oversized pullover hoodie with kangaroo pocket (4) charcoal black tailored wool single breasted suit jacket with notch lapels.
Second row left to right: (1) full length washed black straight denim jeans on clip hanger (2) full length charcoal black pleated wide dress trousers on clip hanger (3) titanium grey knee length tailored shorts on clip hanger (4) pair of ivory lace up low court leather sneakers angled in three-quarter view together, no hanger for shoes. No other objects. Extremely high resolution.

### dress

Photoreal studio catalogue product shot of one sleeveless black elegant minimalist column midi dress on black wooden hanger with silver hook. Front view, fitted waist, boat neck, straight hem, long luxurious flowing matte crepe, subtle natural folds and seams. Transparent cutout background. Entire dress and hook visible. Soft lighting from above left. No people, no words, no props.

### women-rail

Original photoreal luxury fashion studio product photography contact sheet. Transparent alpha background. EXACTLY EIGHT separated apparel cutouts arranged in a precise regular 4 column by 2 row grid, no lines or panels. Each cell contains only one product centered, ample space surrounding each product, no overlap. Front view, hanging naturally from matching thin black wooden clothes hangers with a shiny steel curved hook, show ENTIRE hook and garment. No rail, no people, no floor. Crisp detailed natural folds, texture, shadows in fabric, soft light from above left. Understated contemporary designer tailoring, premium real clothes, no text, no graphics, no logos.
Top row four women garments, left to right: (1) charcoal black boxy heavyweight crew T-shirt (2) ivory delicate silk collared buttoned blouse (3) heather grey cashmere pullover hoodie with kangaroo pocket (4) charcoal black tailored wool fitted longline blazer with notch lapels.
Second row left to right: (1) full length washed black straight denim jeans on clip hanger (2) full length ivory pleated wide dress trousers on clip hanger (3) champagne beige short tailored shorts on clip hanger (4) pair of ivory lace up sculpted leather sneakers angled in three-quarter view together, no hanger for shoes. No other objects. Extremely high resolution.

## Collection expansion prompts

The built-in image generation tool produced the following original contact sheets. M and W denote the two mannequin sets. Rows were cut into rail photos and fitted exposures, aligned to the original template, masked and exported to [public/studio](../frontend/public/studio/). Alternate color grades use the same folds and pose. The current footwear layers are independent of the hems. These are styling previews only and do not replace catalog photography.

### M1

High resolution fashion e-commerce photography, square regular catalog contact sheet. One single grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent photographic transparent cutouts equally spaced in four rows of equal height, one garment style per ROW. Strictly preserve column order for EACH row:
Column 1: straight FRONT view worn by a white matte faceless adult male store mannequin with smooth blank egg head, realistic shoulders and straight relaxed arms slightly away from torso and visible white hands. Show only from crown down to the shirt hem including wrists and fingers.
Column 2: same mannequin WEARING the same garment, strict SIDE PROFILE facing right, showing one white hand.
Column 3: exact REAR view mannequin wearing same shirt, back of head, white hands.
Column 4: same garment hanging naturally on a thin black wood hanger with a silver curved hook, front view, NO mannequin.
All columns are transparent alpha background. No pants or legs anywhere. End at the bottom hem, just empty transparency below it, no torso or base visible below garment. Keep each of the 16 products completely inside frame, centered in its cell, adjacent rows and columns NOT touching. Consistent scale. Real photographs, modern Korean streetwear, actual fabric weave, contrast seam details and natural creases, soft overhead light from left. Professionally composed original prints and embroidery, no commercial brand logos. No labels outside clothing, no grid lines or borders.
ROW 1 all four images: Black vintage washed oversized graphic tee with large distressed orange sunset and ivory soaring falcon chest print with vintage arch lettering XAKU and smaller matching print on back.
ROW 2 all four images: Cream and forest green wide horizontal striped long sleeve rugby shirt, white polo collar, tiny embroidered gold crest.
ROW 3 all four images: Cobalt blue short sleeve knitted polo, textured piqué, narrow white tipping on collar and cuffs.
ROW 4 all four images: Rich burgundy heavyweight short sleeve boxy tee with off-white distressed varsity 84 sports chest graphic and pale gold outline, smaller XAKU graphic across shoulder blades.

### M2

High resolution fashion e-commerce photography, square regular catalog contact sheet. One single grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent photographic transparent cutouts equally spaced in four rows of equal height, one garment style per ROW. Strictly preserve column order for EACH row:
Column 1: straight FRONT view worn by a white matte faceless adult male store mannequin with smooth blank egg head, realistic shoulders and straight relaxed arms slightly away from torso and visible white hands. Show only from crown down to the shirt hem including wrists and fingers.
Column 2: same mannequin WEARING the same garment, strict SIDE PROFILE facing right, showing one white hand.
Column 3: exact REAR view mannequin wearing same shirt, back of head, white hands.
Column 4: same garment hanging naturally on a thin black wood hanger with a silver curved hook, front view, NO mannequin.
All columns are transparent alpha background. No pants or legs anywhere. End at the bottom hem, just empty transparency below it, no torso or base visible below garment. Keep each of the 16 products completely inside frame, centered in its cell, adjacent rows and columns NOT touching. Consistent scale. Real photographs, modern Korean streetwear, actual fabric weave, contrast seam details and natural creases, soft overhead light from left. Professionally composed original prints and embroidery, no commercial brand logos. No labels outside clothing, no grid lines or borders.
ROW 1 all four images: Light powder blue summer linen short sleeve button down camp collar shirt, tiny embroidered blue cranes at heart pocket.
ROW 2 all four images: Sunflower mustard yellow full-zip hooded sweatshirt, hood down, natural fleece texture and brass zipper, double pockets.
ROW 3 all four images: Chocolate brown oversized pullover hoodie, hood down, cream curved XAKU racing club collegiate graphic and red stylized race car screen print, large rear car artwork.
ROW 4 all four images: Vintage cream tee with distressed dark teal and burnt orange retro graphic mountain landscape and arched XAKU Trails typography, big matching back print.
Keep gaps between rows, all heads and fingertips in frame.

### M3

High resolution fashion e-commerce photography, square regular catalog contact sheet. One single grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent photographic transparent cutouts equally spaced in four rows of equal height, one garment style per ROW. Strictly preserve column order for EACH row:
Column 1: straight FRONT view worn by a white matte faceless adult male store mannequin with smooth blank egg head, realistic shoulders and straight relaxed arms slightly away from torso and visible white hands. Show only from crown down to the shirt hem including wrists and fingers.
Column 2: same mannequin WEARING the same garment, strict SIDE PROFILE facing right, showing one white hand.
Column 3: exact REAR view mannequin wearing same shirt, back of head, white hands.
Column 4: same garment hanging naturally on a thin black wood hanger with a silver curved hook, front view, NO mannequin.
All columns are transparent alpha background. No pants or legs anywhere. End at the bottom hem, just empty transparency below it, no torso or base visible below garment. Keep each of the 16 products completely inside frame, centered in its cell, adjacent rows and columns NOT touching. Consistent scale. Real photographs, modern Korean streetwear, actual fabric weave, contrast seam details and natural creases, soft overhead light from left. Professionally composed original prints and embroidery, no commercial brand logos. No labels outside clothing, no grid lines or borders.
ROW 1 all four images: Forest green wool varsity jacket with cream leather sleeves, large cream X embroidered letter, striped collar and cuffs. Snap fastened, retro stitched XAKU arch lettering on back.
ROW 2 all four images: Olive green MA-1 nylon bomber jacket, zip sleeve pocket, orange woven tab, heavy ribbed hems. Fully zipped.
ROW 3 all four images: Retro cobalt blue and white color block track jacket with red diagonal chest band and small star embroidery, zip to neck.
ROW 4 all four images: Classic worn light blue denim trucker jacket, two chest pockets, metal buttons fastened, ochre double stitching.
Keep gaps between rows, all heads and fingertips in frame.

### M4

High resolution fashion catalog photography, square contact sheet. Regular grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent transparent cutouts equally spaced. Same garment style in each ROW. Strictly preserve column order in ALL rows:
Column 1: strict FRONT view of bottom clothing on a standing matte white adult male mannequin legs, showing from waistband down ONLY, complete with simple low white lace-up sneakers. Straight relaxed legs, feet hip width apart.
Column 2: same mannequin bottom wearing same garment, strict SIDE PROFILE facing right with shoes.
Column 3: same legs and shoes wearing garment from BACK.
Column 4: same garment hanging alone on a black clip hanger, front view, NO legs, NO shoes.
Every single cell isolated alpha transparent background, no shadows. No arms, no upper bodies, no hands ever. Show waistband to shoes. Leave distinct clear gap BETWEEN rows. Each of 16 products completely inside frame, centered in its cell. Consistent heights, same scale and pose. Real product photography, Korean streetwear, realistic fabric weave, seam details, natural creases, soft overhead light from left. No logos or text, grid lines or borders.
ROW 1 all four images: Light vintage denim blue washed baggy wide-leg skater jeans, contrast stitching, faded whiskers.
ROW 2 all four images: Dark olive loose cargo trousers, utility flap pockets and webbing.
ROW 3 all four images: Worn mid blue denim long jorts, past knees, subtle frayed hem, white mannequin legs below.
ROW 4 all four images: Sand beige wide pleated linen pants with deep soft folds.

### W1

High resolution fashion e-commerce photography, square regular catalog contact sheet. One single grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent photographic transparent cutouts equally spaced in four rows of equal height, one garment style per ROW. Strictly preserve column order for EACH row:
Column 1: straight FRONT view worn by a white matte faceless adult female with feminine narrow waist and feminine proportions store mannequin with smooth blank egg head, realistic shoulders and straight relaxed arms slightly away from torso and visible white hands. Show only from crown down to the shirt hem including wrists and fingers.
Column 2: same mannequin WEARING the same garment, strict SIDE PROFILE facing right, showing one white hand.
Column 3: exact REAR view mannequin wearing same shirt, back of head, white hands.
Column 4: same garment hanging naturally on a thin black wood hanger with a silver curved hook, front view, NO mannequin.
All columns are transparent alpha background. No pants or legs anywhere. End at the bottom hem, just empty transparency below it, no torso or base visible below garment. Keep each of the 16 products completely inside frame, centered in its cell, adjacent rows and columns NOT touching. Consistent scale. Real photographs, modern Korean streetwear, actual fabric weave, contrast seam details and natural creases, soft overhead light from left. Professionally composed original prints and embroidery, no commercial brand logos. No labels outside clothing, no grid lines or borders.
ROW 1 all four images: Fitted light pink short sleeve baby tee, embroidered pair of deep red cherries with green stems on chest, neat small red bow at back.
ROW 2 all four images: Cherry red ribbed short sleeve cropped fitted crew top with white double athletic bands on sleeves and small stitched star.
ROW 3 all four images: White retro fitted short sleeve ringer T-shirt with dark green trim on collar and sleeves and small vintage green XAKU tennis club illustration and lettering.
ROW 4 all four images: Oversized faded charcoal tee with large purple distressed butterfly screen print and tiny starbursts across chest and larger matching print across back.
Keep gaps between rows, all heads and fingertips in frame.

### W2

High resolution fashion e-commerce photography, square regular catalog contact sheet. One single grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent photographic transparent cutouts equally spaced in four rows of equal height, one garment style per ROW. Strictly preserve column order for EACH row:
Column 1: straight FRONT view worn by a white matte faceless adult female with feminine narrow waist and feminine proportions store mannequin with smooth blank egg head, realistic shoulders and straight relaxed arms slightly away from torso and visible white hands. Show only from crown down to the shirt hem including wrists and fingers.
Column 2: same mannequin WEARING the same garment, strict SIDE PROFILE facing right, showing one white hand.
Column 3: exact REAR view mannequin wearing same shirt, back of head, white hands.
Column 4: same garment hanging naturally on a thin black wood hanger with a silver curved hook, front view, NO mannequin.
All columns are transparent alpha background. No pants or legs anywhere. End at the bottom hem, just empty transparency below it, no torso or base visible below garment. Keep each of the 16 products completely inside frame, centered in its cell, adjacent rows and columns NOT touching. Consistent scale. Real photographs, modern Korean streetwear, actual fabric weave, contrast seam details and natural creases, soft overhead light from left. Professionally composed original prints and embroidery, no commercial brand logos. No labels outside clothing, no grid lines or borders.
ROW 1 all four images: Lavender cropped zip-up hoodie, hood down, soft fluffy fleece drawstrings and silver zipper.
ROW 2 all four images: Oversized deep burgundy red hoodie, hood down, cream varsity XAKU club embroidery and small laurel branches, 98 on back.
ROW 3 all four images: Ivory cable knit buttoned fitted cardigan with pearl buttons and tiny scattered embroidered red flowers.
ROW 4 all four images: Soft lemon yellow lightweight short sleeve button up blouse with a delicate tie neck bow and gathered short puff sleeves.
Keep gaps between rows, all heads and fingertips in frame.

### W3

High resolution fashion e-commerce photography, square regular catalog contact sheet. One single grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent photographic transparent cutouts equally spaced in four rows of equal height, one garment style per ROW. Strictly preserve column order for EACH row:
Column 1: straight FRONT view worn by a white matte faceless adult female with feminine narrow waist and feminine proportions store mannequin with smooth blank egg head, realistic shoulders and straight relaxed arms slightly away from torso and visible white hands. Show only from crown down to the shirt hem including wrists and fingers.
Column 2: same mannequin WEARING the same garment, strict SIDE PROFILE facing right, showing one white hand.
Column 3: exact REAR view mannequin wearing same shirt, back of head, white hands.
Column 4: same garment hanging naturally on a thin black wood hanger with a silver curved hook, front view, NO mannequin.
All columns are transparent alpha background. No pants or legs anywhere. End at the bottom hem, just empty transparency below it, no torso or base visible below garment. Keep each of the 16 products completely inside frame, centered in its cell, adjacent rows and columns NOT touching. Consistent scale. Real photographs, modern Korean streetwear, actual fabric weave, contrast seam details and natural creases, soft overhead light from left. Professionally composed original prints and embroidery, no commercial brand logos. No labels outside clothing, no grid lines or borders.
ROW 1 all four images: Light washed sky blue cropped denim trucker jacket with two patch pockets and metal buttons fastened.
ROW 2 all four images: Dark red wool varsity jacket with white contrast leather sleeves, big chenille X embroidery, striped ribs, snap buttons fastened, large XAKU embroidery across back.
ROW 3 all four images: Chocolate brown vintage zip up track jacket with blush pink side panels, pink sleeve stripes and high funnel collar, fully zipped.
ROW 4 all four images: Dark teal quilted bomber jacket, silver front zip, subtle embroidered golden swallow at chest, larger embroidered botanical swallows on back.
Keep gaps between rows, all heads and fingertips in frame.

### W4

High resolution fashion catalog photography, square contact sheet. Regular grid of EXACTLY 4 ROWS and 4 COLUMNS. 16 independent transparent cutouts equally spaced. Same garment style in each ROW. Strictly preserve column order in ALL rows:
Column 1: strict FRONT view of bottom clothing on a standing matte white adult female mannequin legs, showing from waistband down ONLY, complete with simple low white lace-up sneakers. Straight relaxed legs, feet hip width apart.
Column 2: same mannequin bottom wearing same garment, strict SIDE PROFILE facing right with shoes.
Column 3: same legs and shoes wearing garment from BACK.
Column 4: same garment hanging alone on a black clip hanger, front view, NO legs, NO shoes.
Every single cell isolated alpha transparent background, no shadows. No arms, no upper bodies, no hands ever. Show waistband to shoes. Leave distinct clear gap BETWEEN rows. Each of 16 products completely inside frame, centered in its cell. Consistent heights, same scale and pose. Real product photography, Korean streetwear, realistic fabric weave, seam details, natural creases, soft overhead light from left. No logos or text, grid lines or borders.
ROW 1 all four images: Pale blue washed denim high-waisted wide leg jeans.
ROW 2 all four images: Olive green wide-leg cargo parachute pants with big flap pockets.
ROW 3 all four images: Dark charcoal and burgundy plaid pleated tennis skirt mid-thigh, white mannequin legs visible below.
ROW 4 all four images: Light blue denim shorts, folded cuffs, white mannequin legs visible below.

### summer

Original photorealistic fashion ecommerce contact sheet, single horizontal row of exactly FOUR separate evenly spaced full length views of the same casual summer dress. Transparent alpha background. Minimalist adult female shop mannequin, matte white featureless blank oval head, tall feminine body, realistic white hands hanging by her sides slightly clear of hips. Upright, symmetrical pose, straight legs hip width apart, low white ivory lace-up leather sneakers. Show from crown to soles completely in frame. First mannequin from straight FRONT, second from strict SIDE profile facing RIGHT, third from BACK. Fourth is JUST the dress hanging on a black wooden clothes hanger with a silver hook facing front, NO mannequin. Same scale throughout. Dress is cherry red and ivory gingham small checks, square neckline, short gathered puff sleeves, knee-length flared skirt, fitted waist with matching bow at the back. Beautiful natural cotton fabric drape, crisp seams. Soft overhead lighting from left. Neutral camera at waist height. No base or shadow, no text. Leave space between each cutout, no overlaps.

### shoes

Original footwear e-commerce product photography. Regular square contact sheet of exactly THREE horizontal rows by FOUR columns. Transparent alpha cutout background. Twelve separated photographs. EACH row features ONE pair of shoes from four angles, consistent real product, no commercial logos, soft studio light from upper left.
Column 1: front view of both shoes pointing at camera, left and right spaced hip width apart as if worn by standing adult person. NO legs or feet.
Column 2: ONE single shoe in side profile TOE POINTING RIGHT.
Column 3: exact REAR view of both shoes, spaced apart, heels towards viewer.
Column 4: editorial three quarter angle pair of shoes for sales display, TOES pointing to left.
Row one: men's low retro color-block ivory and forest green suede running sneakers, beige gum soles, white laces.
Row two: women's silver mesh early 2000s Y2K chunky running sneakers with light pink accents, curved leather panels, silver laces.
Row three: women's black polished leather lace-up ankle combat boots with chunky black lug soles and silver eyelets.
Four evenly spaced angles across all three rows, leave ample empty space between each group. Each cell contains complete shoes only, no socks no legs no hands, no words or labels, no grid lines, no ground, no shadows.

## Footwear expansion

The built-in image generation tool produced the two contact sheets below. The first three columns supplied the fitted front, right profile and rear, and the last supplied separate shelf images. The original clothing photos were fitted to the two shared templates, including manual adjustments around cuffs, arm openings, collars, waistbands and hems. The resulting files are in [public/studio](../frontend/public/studio/).

### Men's footwear

Create a portrait fashion product photo contact sheet, immaculate TRANSPARENT alpha background, 7 evenly spaced horizontal rows and FOUR equal width columns. Original contemporary men's footwear. Each row presents ONE shoe style from FOUR distinct angles. Every cell cleanly separated by empty gutters on all sides. No captions, letters or watermark, no trademarks, no dividing lines. Photoreal premium catalog lighting from upper left, real stitching, folds and materials.
Column ONE: a PAIR facing straight toward camera, symmetrical, both toes facing viewer, about 1/4 shoe width gap between shoes, shot from slightly above.
Column TWO: strict SIDE view of a SINGLE shoe toe pointing RIGHT.
Column THREE: a PAIR from straight behind, narrow gap, both heels facing viewer.
Column FOUR: matching PAIR arranged for catalog in a casual three-quarter view.
All flat on same invisible surface. Empty unworn shoes only, no feet, legs, socks, floor or shadows. Ensure full silhouette of each shoe is visible, no touching adjacent cells or image edges. NEVER omit rows. Use tallest available portrait format.
Rows top to bottom:
1. Black low top suede skate sneakers with gum soles and black laces.
2. Off-white and stone chunky mesh sneakers with layered sculpted soles.
3. Burgundy high-top canvas basketball sneakers white toe caps and cream laces.
4. Color-block street sneakers in cobalt, amber orange and ice blue.
5. Espresso brown smooth leather penny loafers with apron seam and stacked welt.
6. Black polished leather Chelsea ankle boots with elastic side panels.
7. Warm tan leather casual lace up derbies in natural grain and brown soles.

### Women's footwear

Create a portrait fashion product photo contact sheet, immaculate TRANSPARENT alpha background, 6 evenly spaced horizontal rows and FOUR equal width columns. Original contemporary women's footwear. Each row presents ONE shoe style from FOUR distinct angles. Every cell cleanly separated by empty gutters on all sides. No captions, letters or watermark, no trademarks, no dividing lines. Photoreal premium catalog lighting from upper left, real stitching, folds and materials.
Column ONE: a PAIR facing straight toward camera, symmetrical, both toes facing viewer, about 1/4 shoe width gap between shoes, shot from slightly above.
Column TWO: strict SIDE view of a SINGLE shoe toe pointing RIGHT.
Column THREE: a PAIR from straight behind, narrow gap, both heels facing viewer.
Column FOUR: matching PAIR arranged for catalog in a casual three-quarter view.
All flat on same invisible surface. Empty unworn shoes only, no feet, legs, socks, floor or shadows. Ensure full silhouette of each shoe is visible, no touching adjacent cells or image edges. NEVER omit rows. Use tallest available portrait format.
Rows top to bottom:
1. Cream and lavender chunky mesh sneakers, thick sculpted sole.
2. Cherry red and pale pink colorblock suede low top street sneakers.
3. Periwinkle high-top basketball sneakers, white laces and ecru sole.
4. Oxblood red soft flat leather ballet shoes, tiny tied bows, flat heel.
5. Polished black leather penny loafers with contrast cream stitching and moc toe.
6. Chocolate platform Mary Janes with chunky soles, instep straps and silver buckles.

## Curated collection source sheets

Each row supplies one design. The first three exposures are fitted to the master template for the corresponding mannequin. The fourth is the isolated rack photo. The resulting WebP files are in [the studio asset directory](../frontend/public/studio/).

### Pinstripe, linen and three-piece suits

High resolution luxury ecommerce photography. TRANSPARENT alpha background. A carefully aligned contact sheet of EXACTLY 3 rows by FOUR columns, 12 distinct photographic cutouts, portrait 4:5 canvas. Each horizontal row shows one men’s suit in 4 views. All garments FULLY visible with empty space around every item. No borders, no labels. Blank transparent gaps between rows.
First column: WORN front view men’s suit on an INVISIBLE ghost mannequin with realistic adult proportions. Strictly centered, symmetrical, sleeves straight down at sides with a little air between cuffs and hips, legs straight apart at hip width, forward facing.
Second column: exact SIDE profile of the SAME invisible worn outfit facing RIGHT. Single sleeve and only one leg visible in profile.
Third column: exact BACK of same outfit worn on invisible form, with same stance.
Fourth column: same men’s suit on a dark wood hanger with a tall silver hook for boutique display, matching bottom draped under jacket.
NO visible body, head, hands, legs, feet, shoes or mannequin. Only the actual clothing. All tops long sleeved, wrist length. Paired top and bottom connect at waist with NO gap and hang naturally on the same invisible form. True premium product photography, natural directional softbox from upper left, elegant seams, fabric weight and texture, crisp realistic wrinkles and shadows within fabric. No backdrop, no drop shadow, no accessories. All four columns equal width. Maintain CONSISTENT scale and poses across all rows.
Row 1 Midnight navy pinstripe double breasted wool suit with peak lapels, white poplin shirt, merlot silk tie, straight matching slacks.
Row 2 Light sand summer linen two button suit with ivory open neck shirt, relaxed pleat linen pants.
Row 3 Bottle green fine corduroy three piece suit, brass buttons, matching waistcoat with white shirt and black tie, narrow trousers.

### Windowpane suit and tuxedo

High resolution luxury ecommerce photography. TRANSPARENT alpha background. A carefully aligned contact sheet of EXACTLY 2 rows by FOUR columns, 8 distinct photographic cutouts, landscape 3:2 canvas. Each horizontal row shows one men’s suit in 4 views. All garments FULLY visible with empty space around every item. No borders, no labels. Blank transparent gaps between rows.
First column: WORN front view men’s suit on an INVISIBLE ghost mannequin with realistic adult proportions. Strictly centered, symmetrical, sleeves straight down at sides with a little air between cuffs and hips, legs straight apart at hip width, forward facing.
Second column: exact SIDE profile of the SAME invisible worn outfit facing RIGHT. Single sleeve and only one leg visible in profile.
Third column: exact BACK of same outfit worn on invisible form, with same stance.
Fourth column: same men’s suit on a dark wood hanger with a tall silver hook for boutique display, matching bottom draped under jacket.
NO visible body, head, hands, legs, feet, shoes or mannequin. Only the actual clothing. All tops long sleeved, wrist length. Paired top and bottom connect at waist with NO gap and hang naturally on the same invisible form. True premium product photography, natural directional softbox from upper left, elegant seams, fabric weight and texture, crisp realistic wrinkles and shadows within fabric. No backdrop, no drop shadow, no accessories. All four columns equal width. Maintain CONSISTENT scale and poses across all rows.
Row 1 Espresso brown and camel windowpane wool check single breasted suit with cream turtleneck, welt pockets, relaxed tailored check pants.
Row 2 Jet black satin shawl lapel evening tuxedo with a black bow tie and ivory pintuck shirt, slim tuxedo trousers with single satin stripe.

### Denim, bouclé and track sets

High resolution luxury ecommerce photography. TRANSPARENT alpha background. A carefully aligned contact sheet of EXACTLY 3 rows by FOUR columns, 12 distinct photographic cutouts, portrait 4:5 canvas. Each horizontal row shows one women’s matching two-piece co-ord in 4 views. All garments FULLY visible with empty space around every item. No borders, no labels. Blank transparent gaps between rows.
First column: WORN front view women’s matching two-piece co-ord on an INVISIBLE ghost mannequin with realistic adult proportions. Strictly centered, symmetrical, sleeves straight down at sides with a little air between cuffs and hips, legs straight apart at hip width, forward facing.
Second column: exact SIDE profile of the SAME invisible worn outfit facing RIGHT. Single sleeve and only one leg visible in profile.
Third column: exact BACK of same outfit worn on invisible form, with same stance.
Fourth column: same women’s matching two-piece co-ord on a dark wood hanger with a tall silver hook for boutique display, matching bottom draped under jacket.
NO visible body, head, hands, legs, feet, shoes or mannequin. Only the actual clothing. All tops long sleeved, wrist length. Paired top and bottom connect at waist with NO gap and hang naturally on the same invisible form. True premium product photography, natural directional softbox from upper left, elegant seams, fabric weight and texture, crisp realistic wrinkles and shadows within fabric. No backdrop, no drop shadow, no accessories. All four columns equal width. Maintain CONSISTENT scale and poses across all rows.
Row 1 Sapphire blue indigo denim tailored shirt jacket with wide contrast white topstitch, large chest flap pockets and belted waist, and matching wide flared jeans.
Row 2 Cream boucle tweed cropped boxy jacket with black fringe trim and jewel buttons and matching softly flared knee-length skirt with contrast trim.
Row 3 Deep plum lightweight matching track set with a funnel-neck zipped jacket, diagonal pink and peach sleeve stripes, matching straight track pants.

### Linen and daisy sets

High resolution luxury ecommerce photography. TRANSPARENT alpha background. A carefully aligned contact sheet of EXACTLY 2 rows by FOUR columns, 8 distinct photographic cutouts, landscape 3:2 canvas. Each horizontal row shows one women’s matching two-piece co-ord in 4 views. All garments FULLY visible with empty space around every item. No borders, no labels. Blank transparent gaps between rows.
First column: WORN front view women’s matching two-piece co-ord on an INVISIBLE ghost mannequin with realistic adult proportions. Strictly centered, symmetrical, sleeves straight down at sides with a little air between cuffs and hips, legs straight apart at hip width, forward facing.
Second column: exact SIDE profile of the SAME invisible worn outfit facing RIGHT. Single sleeve and only one leg visible in profile.
Third column: exact BACK of same outfit worn on invisible form, with same stance.
Fourth column: same women’s matching two-piece co-ord on a dark wood hanger with a tall silver hook for boutique display, matching bottom draped under jacket.
NO visible body, head, hands, legs, feet, shoes or mannequin. Only the actual clothing. All tops long sleeved, wrist length. Paired top and bottom connect at waist with NO gap and hang naturally on the same invisible form. True premium product photography, natural directional softbox from upper left, elegant seams, fabric weight and texture, crisp realistic wrinkles and shadows within fabric. No backdrop, no drop shadow, no accessories. All four columns equal width. Maintain CONSISTENT scale and poses across all rows.
Row 1 Cool pistachio single-breasted belted linen pantsuit, white crew tee inside and long matching pleated wide leg linen trousers.
Row 2 Rust burnt orange and cream floral chore shirt pattern cotton co-ord suit, structured hip-length shirt jacket with front patch pockets and matching full-length straight pants, all over white daisy print.

### Garden, wrap and knit dresses

High resolution luxury ecommerce photography. TRANSPARENT alpha background. A carefully aligned contact sheet of EXACTLY 3 rows by FOUR columns, 12 distinct photographic cutouts, portrait 4:5 canvas. Each horizontal row shows one women’s dress in 4 views. All garments FULLY visible with empty space around every item. No borders, no labels. Blank transparent gaps between rows.
First column: WORN front view women’s dress on an INVISIBLE ghost mannequin with realistic adult proportions. Strictly centered, symmetrical, sleeves straight down at sides with a little air between cuffs and hips, legs straight apart at hip width, forward facing.
Second column: exact SIDE profile of the SAME invisible worn outfit facing RIGHT. Single sleeve and only one leg visible in profile.
Third column: exact BACK of same outfit worn on invisible form, with same stance.
Fourth column: same women’s dress on a dark wood hanger with a tall silver hook for boutique display, full length dress.
NO visible body, head, hands, legs, feet, shoes or mannequin. Only the actual clothing.  True premium product photography, natural directional softbox from upper left, elegant seams, fabric weight and texture, crisp realistic wrinkles and shadows within fabric. No backdrop, no drop shadow, no accessories. All four columns equal width. Maintain CONSISTENT scale and poses across all rows.
Row 1 Cornflower blue and white porcelain botanical print summer midi sundress with short puff sleeves, gathered waist, open V neckline with covered buttons and flared skirt.
Row 2 Deep emerald silk wrap cocktail dress, long flowing cuffed sleeves, sash tie at hip, asymmetric knee-length skirt.
Row 3 Warm marigold rib-knit polo midi dress with short sleeves, chocolate twin-stripe collar, body skimming straight silhouette, side vent.

### Men’s tees

Premium modern designer product photographs, real textiles, invisible mannequin fashion cutouts. TRANSPARENT alpha background. PORTRAIT or square contact sheet with exactly FOUR rows and FOUR columns, sixteen separate cutouts. All garments are men's. Every row shows the SAME unique product in four angles.
Column 1. Worn on an invisible ghost torso, straight front with sleeves naturally hanging downward at sides, hem untucked.
Column 2. Strict SIDE PROFILE, same worn ghost form facing RIGHT, only ONE sleeve visible facing outwards.
Column 3. Straight back view, same worn form.
Column 4. Same garment on an elegant black hanger with a curved chrome hook.
Keep an ample transparent gutter around every cell. Keep all images ENTIRELY in frame. True-to-life volume, fine stitching and natural folds, key light from top left. Each top finishes at high hip. All short sleeves. No arms or hands, heads, necks, skin or mannequin visible. No bottoms. No labels or text outside garments, no grid lines or commercial logos.
Row 1 Oversized charcoal faded cotton boxy graphic tee. Large elaborate vintage red sun and ivory illustrated Japanese cranes with crashing blue waves on front, small sun on back.
Row 2 Forest and bone raglan soccer jersey, airy jacquard mesh, cream piping, ribbed V, varsity number 27 on front and back.
Row 3 Vintage tomato red ringer jersey tee in fitted cut, white binding, pearl embroidered script Riviera at chest.
Row 4 Relaxed oatmeal textured jersey t-shirt thin horizontal navy stripes, ochre contrasting pocket, rolled sleeves.

### Men’s shirts

Premium modern designer product photographs, real textiles, invisible mannequin fashion cutouts. TRANSPARENT alpha background. PORTRAIT or square contact sheet with exactly FOUR rows and FOUR columns, sixteen separate cutouts. All garments are men's. Every row shows the SAME unique product in four angles.
Column 1. Worn on an invisible ghost torso, straight front with sleeves naturally hanging downward at sides, hem untucked.
Column 2. Strict SIDE PROFILE, same worn ghost form facing RIGHT, only ONE sleeve visible facing outwards.
Column 3. Straight back view, same worn form.
Column 4. Same garment on an elegant black hanger with a curved chrome hook.
Keep an ample transparent gutter around every cell. Keep all images ENTIRELY in frame. True-to-life volume, fine stitching and natural folds, key light from top left. Each top finishes at high hip. All shirts fully buttoned, sleeves down. No arms or hands, heads, necks, skin or mannequin visible. No bottoms. No labels or text outside garments, no grid lines or commercial logos.
Row 1 Loose short sleeve silky black resort bowling shirt with ivory piping, large golden embroidered leopards and palm fronds.
Row 2 Washed cornflower blue Oxford stripe long sleeve button down, white pinstripes, white contrast collar and cuffs, tiny red embroidered sailboat.
Row 3 Short sleeve boxy open weave crochet knit button shirt, teal and ecru vertical zigzag color bands, cream placket.
Row 4 Classic long sleeve burgundy red and charcoal buffalo plaid flannel overshirt with two angled plaid button pockets.

### Women’s tees

Premium modern designer product photographs, real textiles, invisible mannequin fashion cutouts. TRANSPARENT alpha background. PORTRAIT or square contact sheet with exactly FOUR rows and FOUR columns, sixteen separate cutouts. All garments are women's. Every row shows the SAME unique product in four angles.
Column 1. Worn on an invisible ghost torso, straight front with sleeves naturally hanging downward at sides, hem untucked.
Column 2. Strict SIDE PROFILE, same worn ghost form facing RIGHT, only ONE sleeve visible facing outwards.
Column 3. Straight back view, same worn form.
Column 4. Same garment on an elegant black hanger with a curved chrome hook.
Keep an ample transparent gutter around every cell. Keep all images ENTIRELY in frame. True-to-life volume, fine stitching and natural folds, key light from top left. Each top finishes at high hip. All short sleeves. No arms or hands, heads, necks, skin or mannequin visible. No bottoms. No labels or text outside garments, no grid lines or commercial logos.
Row 1 Fitted soft pink ribbed cap sleeve baby tee with a pair of small embroidered cherries at the heart.
Row 2 Aqua and cobalt retro 90s fitted athletic jersey with short raglan sleeves, white arcing seams, small white seven on front and large 7 on back.
Row 3 Oversized faded graphite tee with exquisite large blush and lavender moth botanical print, distressed antique gold stars.
Row 4 Poppy red striped boat-neck cotton jersey hip-length tee with narrow ivory stripes, little black bow at neckline.

### Women’s blouses

Premium modern designer product photographs, real textiles, invisible mannequin fashion cutouts. TRANSPARENT alpha background. PORTRAIT or square contact sheet with exactly FOUR rows and FOUR columns, sixteen separate cutouts. All garments are women's. Every row shows the SAME unique product in four angles.
Column 1. Worn on an invisible ghost torso, straight front with sleeves naturally hanging downward at sides, hem untucked.
Column 2. Strict SIDE PROFILE, same worn ghost form facing RIGHT, only ONE sleeve visible facing outwards.
Column 3. Straight back view, same worn form.
Column 4. Same garment on an elegant black hanger with a curved chrome hook.
Keep an ample transparent gutter around every cell. Keep all images ENTIRELY in frame. True-to-life volume, fine stitching and natural folds, key light from top left. Each top finishes at high hip. All shirts fully buttoned, sleeves down. No arms or hands, heads, necks, skin or mannequin visible. No bottoms. No labels or text outside garments, no grid lines or commercial logos.
Row 1 Cream cotton eyelet broderie anglaise blouse, short round puff sleeves, delicate scalloped collar, button front with embroidered flowers.
Row 2 Rich berry red silky satin pussy bow blouse with a big tied bow under neck, fitted waist, full length sleeves and long cuffs.
Row 3 Light blue and white gingham, fitted short puff sleeves, square neckline and smocked waist with a short peplum ruffle.
Row 4 Loose sage green silk blouse, long bishop sleeves with buttoned cuff, delicate cream leaf print, high neck gathered yoke.

### Jackets

Premium modern designer product photographs, real textiles, invisible mannequin fashion cutouts. TRANSPARENT alpha background. PORTRAIT or square contact sheet with exactly FOUR rows and FOUR columns, sixteen separate cutouts. All garments are jackets as detailed below. Every row shows the SAME unique product in four angles.
Column 1. Worn on an invisible ghost torso, straight front with sleeves naturally hanging downward at sides, hem untucked.
Column 2. Strict SIDE PROFILE, same worn ghost form facing RIGHT, only ONE sleeve visible facing outwards.
Column 3. Straight back view, same worn form.
Column 4. Same garment on an elegant black hanger with a curved chrome hook.
Keep an ample transparent gutter around every cell. Keep all images ENTIRELY in frame. True-to-life volume, fine stitching and natural folds, key light from top left. Each top finishes at high hip. All sleeves full length, arms rest straight down by sides on the invisible form. No arms or hands, heads, necks, skin or mannequin visible. No bottoms. No labels or text outside garments, no grid lines or commercial logos.
Row 1 Men’s rich chestnut suede aviator trucker jacket with ecru shearling collar, silver snap buttons, waist pockets and seam detailing.
Row 2 Men’s vintage cafe racer oxblood leather moto jacket, cream and black racing stripes around the upper sleeve and chest, diagonal zip pockets, stand collar.
Row 3 Women’s fitted black lambskin asymmetric biker jacket, silver hardware, zipped sleeves and small buckled half-belt.
Row 4 Women’s cropped powder pink satin sukajan bomber with large ivory embroidered swallows and red piping raglan sleeves, exquisite embroidered spring branches on back.

### Head and neck reference sheet

Photoreal premium boutique retail product photography, an original reference contact sheet of SIX isolated white window-display mannequin HEAD AND NECK busts. True alpha transparent background. Landscape overall ratio 3:2 arranged in EXACTLY 2 rows by 3 equally wide columns, no grid lines, no words. In each row show three angles of the very same matte pearl-white fiberglass fashion store display mannequin: first column dead straight-on front facing camera; second column strict 90 degree right-facing side profile; third column dead straight rear view. Top row is an adult men's athletic display form, bottom row a more slender elegant adult women's display form. Smooth minimalist egg-shaped fully featureless blank faces without eyes, ears, nose, mouth, hair or facial features, only a subtle taper to a rounded chin and a graceful jaw. White satin porcelain matte finish. Short realistic proportional continuous well-sculpted neck flowing into shoulders, visible subtle clavicle contours, do not exaggerate length of neck. Upright neutral, level chin in all views. The six heads must all be the same size, same elevation within rows. Soft beautiful neutral high key studio key light from upper right, fine subtle natural self-shadows under chin, soft grey sculptural modeling from left. Each crop includes the ENTIRE HEAD, NECK, collarbones, beginning of shoulders stopping at upper chest, like the bust of a fashion mannequin used specifically for modeling shirts. No pedestal, no mounting, no clothing, no ornamentation or details. Keep six busts separated with gaps, ensure every whole head is in the frame. No human subjects.

# Photographic styling studio

The [React studio](../frontend/src/features/studio/) loads [original WebP assets](../frontend/public/studio/) on demand. The room and garments are AI-generated visual previews. Fit, color, and hardware details can differ from physical products. No OFFRAIL artwork is included.

## Controls

Select a hanger or drag it to the mannequin. A horizontal drag away from the mannequin shifts the wardrobe. The arrows also cycle through filtered items. Use the outfit thumbnails to edit a worn piece. Select a jacket again or use its remove button to take it off. A dress replaces both separates. Selecting a separate restores its missing counterpart.

Drag the mannequin to change angles. Use the wheel, pinch, or zoom controls to inspect fabric. The reset camera control returns to the front at normal scale. Reduced motion skips parallax, entrance, swing, flight and crossfade transitions.

Use **Style presets** as a starting point and change individual pieces afterward. The studio keeps separate outfits for each mannequin. Select a top beneath a jacket to inspect the inner layer. **Show jacket** returns to the complete look. The glasses show in the front and profile views.

**Expand Studio** keeps the current studio mounted. It requests browser fullscreen and uses the viewport when the browser disallows fullscreen. Exit with the button or Escape. Adding items to the bag returns to the regular page so the bag is visible.

## Collection and checkout

The collection has 26 pieces for men and 29 for women. The 17 original garments retain Django product links and variant names. The 38 designs in [collection.js](../frontend/src/features/studio/config/collection.js) are labeled **Preview only**. Mixed outfits can be purchased in part. The drawer totals only in-stock products and requires an explicit size for each. A preview needs a real product, matching variants and removal of the preview flag before sale.

The fashion swatches are independent of the site's theme. Keep each garment's list limited to colors with complete photographs. The studio loads the visible rails and selected layers, warms a few adjacent hangers, and retains up to 28 recently decoded photos. A data-saving connection skips adjacent preloading.

Run `node --test tests/studio.test.mjs` in `frontend` to check the image grid, swatches, wardrobe and presets.

## Adding or replacing photography

1. Match a Django product's `studio_asset_id` with a key in [assetManifest.js](../frontend/src/features/studio/config/assetManifest.js). Provide its slot, supported colors, and default color. Keep Django variants, stock, and prices authoritative.
2. For each supported color, export a transparent front-facing hanger cutout named `rail-{id}-{tone}.webp`. Use a lowercase color name with spaces removed. Crop around the hook and hem. Shoes use a pair on a shelf.
3. For fitted garments, export `{id}-{tone}.webp` with three adjacent equal-width frames ordered front, right profile and back. The other profile mirrors the middle frame. Keep the same canvas and baseline for every layer. Men's frames are 380 × 887 and women's are 310 × 724. The top includes the head, arms and hands. The bottom starts behind the hem and includes the ivory shoes. The dress includes the entire mannequin. For a dress under outerwear, prepare a separate lower layer named `{id}-skirt-{tone}.webp` with the original hem and legs, omitting the arms and torso. Only the original open jackets need a neckline insert.
4. For each non-ivory shoe color, export `{bottom-or-dress-id}-shoes-{tone}.webp` using the same frame grid. Mask only shoe pixels so each hem overlaps correctly. Inspect the full range of tops, outerwear and bottoms at maximum zoom.
5. Check `/?tryOn={id}&color={name}`, mobile and desktop selection, and the sizes in Shop this look. The existing Django filter parameter remains `has_3d` for compatibility.

## Asset provenance

The built-in image generation tool produced the source photographs. The following prompts generated the room, matching model sheets, garment grids and dress. The export process cropped the sheets, used masks to separate garments and preserve the mannequin, graded the fabric for each swatch and encoded WebP. For a replacement, align new exposures to the existing cutouts before exporting.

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

The built-in image generation tool produced the following original contact sheets. M and W denote the two mannequin sets. Rows were cut into rail photos and fitted exposures, aligned to the original template, masked and exported to [public/studio](../frontend/public/studio/). Alternate color grades use the same folds and pose. Footwear is prepared for each hem. These are styling previews only and do not replace catalog photography.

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

### eyewear

High resolution premium original sunglasses product photography. Single transparent cutout sprite sheet with exactly THREE separate views of the SAME black narrow retro oval acetate sunglasses with deep smoke grey opaque lenses and tiny silver hinges. One column, THREE ROWS, fully isolated on transparent background. Row 1: strict straight-on frontal view, symmetrical, arms hidden completely BEHIND lenses, for overlay on a mannequin. Row 2: strict SIDE view of these sunglasses worn by an invisible person facing RIGHT, temple stem extending to LEFT ear in a completely horizontal straight line, lens edge on right. Row 3: elegant three-quarter angle product display view facing slightly left. Polished designer sunglasses with realistic softbox reflections, minimalist, no text, no logos, no heads or mannequins. Leave generous transparent gaps between rows, every pair fully within bounds, no shadows on background.

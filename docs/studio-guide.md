# Photographic styling studio

The [React studio](../frontend/src/features/studio/) loads [original WebP assets](../frontend/public/studio/) on demand. The room and garments are AI-generated visual previews. Fit, color, and hardware details can differ from physical products. No OFFRAIL artwork is included.

## Controls

Select a hanger or drag it to the mannequin. A horizontal drag away from the mannequin shifts the wardrobe. The arrows also cycle through filtered items. Use the outfit thumbnails to edit a worn piece. Select a jacket again or use its remove button to take it off. A dress replaces both separates. Selecting a separate restores its missing counterpart.

Drag the mannequin to change angles. Use the wheel, pinch, or zoom controls to inspect fabric. The reset camera control returns to the front at normal scale. Reduced motion skips parallax, entrance, swing, flight and crossfade transitions.

## Adding or replacing photography

1. Match a Django product's `studio_asset_id` with a key in [assetManifest.js](../frontend/src/features/studio/config/assetManifest.js). Provide its slot, supported colors, and default color. Keep Django variants, stock, and prices authoritative.
2. For each supported color, export a transparent front-facing hanger cutout named `rail-{id}-{tone}.webp`. Use a lowercase color name with spaces removed. Crop around the hook and hem. Shoes use a pair on a shelf.
3. For fitted garments, export `{id}-{tone}.webp` with three adjacent equal-width frames ordered front, right profile and back. The other profile mirrors the middle frame. Keep the same canvas and baseline for every layer. Men's frames are 380 × 887 and women's are 310 × 724. The top includes the head, arms and hands. The bottom starts behind the hem and includes the ivory shoes. The dress includes the entire mannequin. Leave the jacket neckline open to reveal the inner layer.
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

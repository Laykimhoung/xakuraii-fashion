# Interactive 3D Styling Studio & Asset Pipeline

## 1. Studio Scene Architecture (`frontend/src/features/studio/`)

| File | Responsibility |
|---|---|
| `config/assetManifest.js` | Central registry of mannequins, hanger, 17 modular garments, `hidesZones`, colorways, placement/scale, and asset license metadata |
| `store/useStudioStore.js` | Zustand state for active mannequin (`men`/`women`), per-gender outfit persistence, slot compatibility rules, active category, selected colors, camera presets, and reduced motion |
| `scenes/ShowroomEnvironment.jsx` | Curved Ivory rotunda wall, instanced fluted pilasters (`<Instances>`), Titanium ceiling halo + Ice Blue emissive strip, central Obsidian/Ivory/Champagne pedestal, `<Environment>` lightformers, and baked `<ContactShadows frames={1} />` |
| `scenes/MannequinRig.jsx` | Loads active mannequin, hides body zones covered by equipped garments, renders each `GarmentMesh` in its own `<Suspense>`, updates `Fabric_Primary`/`Fabric_Secondary` colors live, and disposes cloned materials on unmount |
| `scenes/WardrobeCarousel.jsx` | Curved brushed-Titanium garment rail (`radius = 2.34`) holding hanging 3D garments (`hanger.glb` + scaled garments) with isolated horizontal pointer drag (`e.stopPropagation()`), inertia, and pendulum swing |
| `scenes/CameraRig.jsx` | `<OrbitControls>` with safe polar/distance limits, one-time initial entrance dolly (persisted in `sessionStorage`), and smooth `Front` / `Side` / `Back` / `Zoom` / `Reset` transitions |
| `scenes/StudioCanvas.jsx` | WebGL capability check, React `ErrorBoundary`, `StudioFallback`, `IntersectionObserver` off-screen pause, and `<PerformanceMonitor>` adaptive DPR |
| `components/StudioHUD.jsx` | Perimeter controls keeping the central mannequin unobstructed: gender switch, camera/motion bar, keyboard-navigable category/garment rail, active garment price/swatches, `Reset Outfit`, and `Shop This Look` |
| `components/ShopLookDrawer.jsx` | Hydrates worn outfit from `/api/studio/catalog/`, requires explicit size selection per piece, flags out-of-stock variants, and submits `POST /api/cart/items/bulk/` |

---

## 2. Modular Outfit Slot & Layering Rules

Implemented in `useStudioStore.equipGarment(assetId)`:

- **Upper (`upper`):** Replaces the active top. If a `fullbody` dress was worn, clears `fullbody` and restores the default `lower` garment so the mannequin never renders undressed.
- **Lower (`lower`):** Replaces the active bottom. If a `fullbody` dress was worn, clears `fullbody` and restores the default `upper` garment.
- **Full-Body (`fullbody`):** Replaces both `upper` and `lower` (keeping `outerwear` and `footwear` compatible).
- **Outerwear (`outerwear`):** Layers over `upper` or `fullbody`. Clicking an already-equipped jacket toggles it off.
- **Footwear (`footwear`):** Replaces active footwear.
- **Gender Switching:** Preserves each mannequin's customized outfit independently when toggling between `Men` and `Women`.

---

## 3. Anti-Clipping Body-Zone System

Both `male_mannequin.glb` (`1.82m`) and `female_mannequin.glb` (`1.72m`) are exported with 9 named submeshes:
- `Mannequin_HeadNeck`
- `Mannequin_TorsoUpper`
- `Mannequin_ArmsUpper`
- `Mannequin_ArmsLower`
- `Mannequin_Hands`
- `Mannequin_Pelvis`
- `Mannequin_Thighs`
- `Mannequin_Calves`
- `Mannequin_Feet`

Each entry in `GARMENT_MANIFEST` declares `hidesZones`. `MannequinRig.jsx` computes the union of `hidesZones` across all currently worn garments and toggles `child.visible = !hiddenZones.has(child.name)`, preventing body geometry from clipping through garments without needing runtime cloth physics.

---

## 4. Blender 5.2 Procedural Asset Pipeline (`scripts/blender/`)

- **`build_wearspace_assets.py`**: Generates both mannequins, `hanger.glb`, and all 17 garments from unified anatomical profile tables (`get_body_spec("male" | "female")`) with layered radial clearances (`+0.015m–0.025m` base layers, `+0.032m–0.038m` open-front outerwear) and exports Draco-compressed `.glb` files (`14-bit` position, `10-bit` normal, `12-bit` texcoord).
- **`render_studio_photos.py`**: Renders `900x1200` studio photography on a seamless warm Ivory backdrop for garments and extra catalog items.

Regenerate all 3D `.glb` assets:
```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python scripts\blender\build_wearspace_assets.py
```

---

## 5. Adding a New Featured 3D Product

1. **Author the `.glb` asset** aligned to the target mannequin origin `(0, 0, 0)` (`+Y` up, facing `+Z`), naming the recolorable material `Fabric_Primary` (and optional trim `Fabric_Secondary`). Export with Draco compression into `frontend/public/models/clothing/<gender>/<asset_id>.glb`.
2. **Register in [`assetManifest.js`](../frontend/src/features/studio/config/assetManifest.js)** with `id`, `productSlug`, `slot`, `gender`, `modelPath`, `hidesZones`, `supportedColors`, `placement`, `scale`, and `rotation`.
3. **Create/link the Django `Product`** in Django Admin (`/admin/main/product/`) or [`seed_wearspace.py`](../backend/main/management/commands/seed_wearspace.py) with `catalog_scope="fashion"` and `studio_asset_id="<asset_id>"`, along with `ProductVariant` rows and `ProductImage` photos.

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Hand, MoveHorizontal, Minus, Plus, RotateCcw, Scan, ShoppingBag, Waves, X } from "lucide-react";
import gsap from "gsap";
import { motion } from "motion/react";
import { COLOR_SWATCHES, GARMENT_MANIFEST, STUDIO_CATEGORIES, getGarmentsForGender, studioPhoto } from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";
import { Mannequin } from "../scenes/Mannequin";
import { useWardrobe } from "../scenes/useWardrobe";

function watchSize(onChange) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

function railCapacity() {
  if (window.innerWidth <= 600) return 1;
  return window.innerWidth <= 850 ? 2 : 4;
}

function Camera() {
  const { view, setView, zoom, setZoom, resetView, reduceMotion, toggleReduceMotion } = useStudioStore();
  return (
    <div className="camera" role="group" aria-label="Camera controls">
      <div className="switch">
        {["front", "side", "back"].map(angle => (
          <button key={angle} aria-pressed={(view === "left" ? "side" : view) === angle}
            onClick={() => setView(angle)}>{angle}</button>
        ))}
      </div>
      <div className="camera-tools">
        <button title="Zoom out" aria-label="Zoom out" onClick={() => setZoom(zoom - 0.15)}><Minus /></button>
        <button title="Zoom in" aria-label="Zoom in" onClick={() => setZoom(zoom + 0.15)}><Plus /></button>
        <button title="Reset camera view" aria-label="Reset camera view" onClick={resetView}><Scan /></button>
        <button title={reduceMotion ? "Enable studio motion" : "Reduce studio motion"}
          aria-label={reduceMotion ? "Enable studio motion" : "Reduce studio motion"}
          aria-pressed={reduceMotion} onClick={toggleReduceMotion}><Waves /></button>
      </div>
    </div>
  );
}

function Rail({ side, items, select, catalog }) {
  const { activeGender, outfits, selectedColors, reduceMotion } = useStudioStore();
  const clothes = items.filter(item => item.slot !== "footwear");
  const shorts = clothes.findIndex(g => g.category === "shorts");
  const shelf = shorts < 0 ? clothes.findIndex(g => ["upper", "outerwear"].includes(g.slot)) : shorts;
  const shoePosition = shelf >= 0 ? (shelf + 0.5) / clothes.length : 0.5;
  return (
    <div className={`wardrobe ${side}`}>
      {clothes.length > 0 && <div className="clothes-rod" />}
      {items.map(item => {
        const product = catalog[item.id];
        const shoe = item.slot === "footwear";
        const worn = outfits[activeGender][item.slot] === item.id;
        const label = product?.name || item.label;
        return (
          <motion.button key={item.id} data-piece={item.id}
            initial={false} layout={reduceMotion ? false : "position"}
            transition={{ duration: 0.32, ease: "easeOut" }} data-kind={item.category}
            aria-label={label} aria-pressed={worn} onClick={() => select(item.id)}
            className={shoe ? (shelf < 0 ? "shoe-shelf low" : "shoe-shelf") : "hanger"}
            style={{ left: (shoe ? shoePosition : (clothes.indexOf(item) + 0.5) / clothes.length) * 100 + "%" }}>
            <motion.img src={studioPhoto(item.id, selectedColors[item.id], true)} alt="" draggable="false"
              whileHover={reduceMotion ? {} : { rotate: shoe ? 0 : [0, -3, 1.5, 0], scale: 1.07 }}
              transition={{ duration: 0.5, ease: "easeOut" }} />
            <span className="piece-caption">{worn && <Check size={13} />}{label}
              {product && <span>${Number(product.price)}</span>}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

function OutfitDock({ catalog, onOpen, cancel }) {
  const { activeGender, outfits, selectedColors, focusedAssetId, setFocusedAssetId, removeOuterwear,
    resetOutfit, setGarmentColor } = useStudioStore();
  const outfit = outfits[activeGender];
  const ids = [outfit.outerwear, outfit.fullbody, outfit.upper, outfit.lower, outfit.footwear].filter(Boolean);
  const focused = GARMENT_MANIFEST[focusedAssetId];
  const product = catalog[focused.id];
  const color = selectedColors[focused.id];
  const swatches = focused.supportedColors.filter(name =>
    !product?.available_colors?.length || product.available_colors.some(c => c.name === name));
  const total = ids.reduce((sum, id) => sum + Number(catalog[id]?.price || 0), 0);
  return (
    <div className="outfit-dock">
      <div className="piece-details">
        <div aria-live="polite">
          <div className="piece-name">
            {product ? <Link to={product.detail_url}>{product.name}</Link> : focused.label}
          </div>
          {product && <span className="piece-price">${product.price}{!product.in_stock && " · Unavailable"}</span>}
        </div>
        <div className="colors">
          {swatches.map(name => (
            <button key={name} title={name} aria-label={"Select color " + name}
              aria-pressed={color.name === name} style={{ backgroundColor: COLOR_SWATCHES[name].hex }}
              onClick={() => setGarmentColor(focused.id, COLOR_SWATCHES[name])} />
          ))}
          <span>{color.name}</span>
        </div>
      </div>
      <div className="outfit-pieces" aria-label="Current outfit" role="group">
        {ids.map(id => (
          <div key={id}>
            <button title={GARMENT_MANIFEST[id].label} aria-pressed={id === focused.id}
              onClick={() => setFocusedAssetId(id)}>
              <img src={studioPhoto(id, selectedColors[id], true)} alt={GARMENT_MANIFEST[id].label} />
            </button>
            {id === outfit.outerwear && (
              <button className="remove" title="Remove outerwear" aria-label="Remove outerwear"
                onClick={() => { cancel(); removeOuterwear(); }}><X size={13} /></button>
            )}
          </div>
        ))}
      </div>
      <div className="look-actions">
        <button className="reset-look" title="Reset outfit" aria-label="Reset outfit"
          onClick={() => { cancel(); resetOutfit(); }}><RotateCcw size={16} /><span>Reset outfit</span></button>
        <button className="shop-look" onClick={() => { cancel(); onOpen(); }}>
          <ShoppingBag size={17} /> Shop this look {total > 0 && <span>${total.toFixed(0)}</span>}
        </button>
      </div>
    </div>
  );
}

export function StudioHUD({ studioCatalogMap, onOpenShopLook }) {
  const { activeGender, activeCategory, selectGender, setCategory, focusedAssetId, zoom,
    reduceMotion, markEntrancePlayed } = useStudioStore();
  const capacity = useSyncExternalStore(watchSize, railCapacity);
  const { stage, model, select, offset, setOffset, cancel } = useWardrobe(capacity);
  const queued = useRef(null);
  const garments = getGarmentsForGender(activeGender, activeCategory);
  const clothes = garments.filter(g => g.slot !== "footwear");
  const shoes = garments.filter(g => g.slot === "footwear");
  const order = clothes.map((_, i) => clothes[gsap.utils.wrap(0, clothes.length, i + offset)]);
  const split = Math.ceil(order.length / 2);
  const left = order.slice(0, Math.min(split, capacity));
  const right = order.slice(split, split + capacity);
  const showShoesOnRight = !right.length || right.some(g => g.category === "shorts") ||
    !left.some(g => g.category === "shorts" || ["upper", "outerwear"].includes(g.slot));
  if (showShoesOnRight) right.push(...shoes);
  else left.push(...shoes);
  const entrance = useRef(!useStudioStore.getState().hasPlayedEntrance);

  function cycle(dir) {
    const i = garments.findIndex(item => item.id === focusedAssetId);
    const next = garments[i < 0 ? 0 : gsap.utils.wrap(0, garments.length, i + dir)];
    if (!left.includes(next) && !right.includes(next)) {
      queued.current = next.id;
      setOffset(clothes.indexOf(next));
    } else {
      select(next.id);
    }
  }

  useLayoutEffect(() => {
    if (queued.current) {
      select(queued.current);
      queued.current = null;
    }
  }, [offset, select]);

  useLayoutEffect(() => {
    const root = stage.current;
    if (reduceMotion) return;
    const ctx = gsap.context(() => {
      if (entrance.current) {
        gsap.from(".room", { scale: 1.06, duration: 1.2, ease: "power3.out",
          onComplete: () => { entrance.current = false; markEntrancePlayed(); } });
      }
      const wall = gsap.quickTo(".architecture", "x", { duration: 0.85 });
      const racks = gsap.quickTo(".rails", "x", { duration: 0.55 });
      function follow(e) {
        const shift = e.type === "pointerleave" || e.pointerType !== "mouse" ? 0 : e.clientX / window.innerWidth - 0.5;
        wall(shift * -8);
        racks(shift * -18);
      }
      root.addEventListener("pointermove", follow);
      root.addEventListener("pointerleave", follow);
      return () => {
        root.removeEventListener("pointermove", follow);
        root.removeEventListener("pointerleave", follow);
      };
    }, root);
    return () => ctx.revert();
  }, [stage, reduceMotion, markEntrancePlayed]);

  return (
    <section className="studio" aria-label="Interactive styling studio"
      onKeyDown={e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          cycle(e.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <div className="stage" ref={stage}>
        <div className="room">
          <motion.div className="interior" initial={false} animate={{ scale: Math.max(1, zoom) }}
            transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}>
            <img className="architecture" src="/studio/showroom.webp" alt="" draggable="false" fetchPriority="high" />
          </motion.div>
          <div className="rails">
            <Rail side="west" items={left} select={select} catalog={studioCatalogMap} />
            <Rail side="east" items={right} select={select} catalog={studioCatalogMap} />
          </div>
          <Mannequin modelRef={model} />
        </div>
        <div className="studio-title">
          <h1>Styling Studio</h1>
          <div className="switch" role="group" aria-label="Mannequin model switch">
            {["men", "women"].map(g => (
              <button key={g} aria-pressed={g === activeGender} onClick={() => selectGender(g)}>{g}</button>
            ))}
          </div>
        </div>
        <Camera />
        <div className="studio-hint"><Hand /> Drag a piece to try it on</div>
        <div className="studio-hint turn"><MoveHorizontal /> Drag to turn the mannequin</div>
        <div className="browse">
          <button aria-label="Previous garment" onClick={() => cycle(-1)}><ArrowLeft /></button>
          <div className="categories" role="group" aria-label="Garment categories">
            {STUDIO_CATEGORIES.filter(c => c.genders.includes(activeGender)).map(c => (
              <button key={c.key} aria-pressed={c.key === activeCategory} onClick={() => setCategory(c.key)}>{c.label}</button>
            ))}
          </div>
          <button aria-label="Next garment" onClick={() => cycle(1)}><ArrowRight /></button>
        </div>
      </div>
      <OutfitDock catalog={studioCatalogMap} onOpen={onOpenShopLook} cancel={cancel} />
    </section>
  );
}

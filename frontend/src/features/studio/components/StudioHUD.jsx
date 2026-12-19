import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Hand, Maximize, Minimize, MoveHorizontal, Minus, Plus, RotateCcw, Scan, ShoppingBag, Waves, X } from "lucide-react";
import gsap from "gsap";
import { motion } from "motion/react";
import { COLOR_SWATCHES, GARMENT_MANIFEST, STUDIO_CATEGORIES, getGarmentsForGender, studioPhoto } from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";
import { Mannequin } from "../scenes/Mannequin";
import { PRESETS } from "../config/collection";
import { warmPhoto } from "../scenes/photoCache";
import { useWardrobe } from "../scenes/useWardrobe";

function watchSize(onChange) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

function railCapacity() {
  if (window.innerWidth <= 600) return 1;
  return window.innerWidth <= 850 ? 2 : 4;
}

function Camera({ screen }) {
  const { view, setView, zoom, setZoom, resetView, reduceMotion, toggleReduceMotion } = useStudioStore();
  return (
    <div className="camera" role="group" aria-label="Camera controls">
      <button className="expand-studio" ref={screen.toggle} aria-pressed={screen.expanded}
        onClick={screen.toggleExpanded}>
        {screen.expanded ? <Minimize /> : <Maximize />}
        {screen.expanded ? "Exit Fullscreen" : "Expand Studio"}
      </button>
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
  const clothes = items.filter(item => !["footwear", "accessory"].includes(item.slot));
  const shelfItems = items.filter(item => !clothes.includes(item));
  const shelf = clothes.findIndex(g => ["shorts", "skirt"].includes(g.category));
  const anchor = shelf < 0 ? clothes.findIndex(g => ["upper", "outerwear"].includes(g.slot)) : shelf;
  return (
    <div className={`wardrobe ${side}`}>
      {clothes.length > 0 && <div className="clothes-rod" />}
      {items.map(item => {
        const product = item.preview ? null : catalog[item.id];
        const shoe = shelfItems.includes(item);
        const shoePosition = anchor >= 0 ? (anchor + 0.5) / clothes.length
          : (shelfItems.indexOf(item) + 0.5) / shelfItems.length;
        const worn = outfits[activeGender][item.slot] === item.id;
        const label = product?.name || item.label;
        return (
          <motion.button key={item.id} data-piece={item.id}
            initial={false} layout={reduceMotion ? false : "position"}
            transition={{ duration: 0.32, ease: "easeOut" }} data-kind={item.category}
            aria-label={label} aria-pressed={worn} onClick={() => select(item.id)}
            className={shoe ? (anchor < 0 ? "shoe-shelf low" : "shoe-shelf") : "hanger"}
            style={{ left: (shoe ? shoePosition : (clothes.indexOf(item) + 0.5) / clothes.length) * 100 + "%" }}>
            <motion.img fetchPriority="high" src={studioPhoto(item.id, selectedColors[item.id], true)} alt="" draggable="false"
              whileHover={reduceMotion ? {} : { rotate: shoe ? 0 : [0, -3, 1.5, 0], scale: 1.07 }}
              transition={{ duration: 0.5, ease: "easeOut" }} />
            <span className="piece-caption">{worn && <Check size={13} />}{label}
              {item.preview && <span>Preview only</span>}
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
    resetOutfit, setGarmentColor, equipGarment } = useStudioStore();
  const outfit = outfits[activeGender];
  const ids = [outfit.outerwear, outfit.fullbody, outfit.upper, outfit.lower, outfit.footwear, outfit.accessory].filter(Boolean);
  const focused = GARMENT_MANIFEST[focusedAssetId];
  const product = focused.preview ? null : catalog[focused.id];
  const color = selectedColors[focused.id];
  const swatches = focused.supportedColors.filter(name =>
    !product?.available_colors?.length || product.available_colors.some(c => c.name === name));
  const total = ids.every(id => !GARMENT_MANIFEST[id].preview && catalog[id]) && ids.reduce((sum, id) => sum + Number(catalog[id]?.price || 0), 0);
  return (
    <div className="outfit-dock">
      <div className="piece-details">
        <div aria-live="polite">
          <div className="piece-name">
            {product ? <Link to={product.detail_url}>{product.name}</Link> : focused.label}
          </div>
          {focused.preview && <span className="piece-price">Preview only</span>}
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
            {id === outfit.accessory && (
              <button className="remove" title="Remove accessory" aria-label="Remove accessory"
                onClick={() => { cancel(); equipGarment(id); }}><X size={13} /></button>
            )}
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

export function StudioHUD({ screen, studioCatalogMap, onOpenShopLook }) {
  const { activeGender, activeCategory, selectGender, setCategory, focusedAssetId, zoom,
    selectedColors, outfits, setFocusedAssetId, applyPreset, hideJacket, toggleJacketView, reduceMotion, markEntrancePlayed } = useStudioStore();
  const capacity = useSyncExternalStore(watchSize, railCapacity);
  const { stage, model, select, offset, setOffset, cancel } = useWardrobe(capacity);
  const queued = useRef(null);
  const garments = getGarmentsForGender(activeGender, activeCategory);
  const clothes = garments.filter(g => !["footwear", "accessory"].includes(g.slot));
  const extras = garments.filter(g => !clothes.includes(g));
  const order = clothes.map((_, i) => clothes[gsap.utils.wrap(0, clothes.length, i + offset)]);
  const split = Math.ceil(order.length / 2);
  const left = order.slice(0, Math.min(split, capacity));
  const right = order.slice(split, split + capacity);
  if (!clothes.length) {
    const middle = Math.ceil(extras.length / 2);
    left.push(...extras.slice(0, middle));
    right.push(...extras.slice(middle));
  } else if (extras.length) {
    const index = gsap.utils.wrap(0, extras.length, offset);
    left.push(extras[index]);
    if (extras.length > 1) right.push(extras[(index + 1) % extras.length]);
  }
  const entrance = useRef(!useStudioStore.getState().hasPlayedEntrance);

  function cycle(dir) {
    const i = garments.findIndex(item => item.id === focusedAssetId);
    const next = garments[i < 0 ? 0 : gsap.utils.wrap(0, garments.length, i + dir)];
    const hidden = !left.includes(next) && !right.includes(next);
    const nextOffset = clothes.includes(next) ? clothes.indexOf(next) : extras.indexOf(next);
    if (["accessory", "outerwear"].includes(next.slot) && outfits[activeGender][next.slot] === next.id) {
      cancel();
      if (hidden) setOffset(nextOffset);
      setFocusedAssetId(next.id);
    } else if (hidden) {
      queued.current = next.id;
      setOffset(nextOffset);
    } else {
      select(next.id);
    }
  }

  const nearby = [order[capacity], order[split + capacity], order.at(-1)]
    .filter(Boolean).map(item => studioPhoto(item.id, selectedColors[item.id], true)).join("|");
  useEffect(() => {
    if (!nearby || navigator.connection?.saveData) return;
    const timer = setTimeout(() => nearby.split("|").forEach(src => warmPhoto(src)), 350);
    return () => clearTimeout(timer);
  }, [nearby]);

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
    <section className="studio" data-still={reduceMotion} aria-label="Interactive styling studio"
      onKeyDown={e => {
        if (e.target.tagName === "SELECT") return;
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
          <label className="preset-picker">
            <select aria-label="Curated outfits" value="" onChange={e => {
              if (!e.target.value) return;
              cancel();
              applyPreset(PRESETS[e.target.value][activeGender]);
            }}>
              <option value="" disabled>Style presets</option>
              {Object.keys(PRESETS).map(name => <option key={name}>{name}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
        <Camera screen={screen} />
        {outfits[activeGender].outerwear && (
          <button className="layer-toggle" onClick={toggleJacketView} aria-pressed={hideJacket}>
            {hideJacket ? "Show jacket" : "View underneath"}
          </button>
        )}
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

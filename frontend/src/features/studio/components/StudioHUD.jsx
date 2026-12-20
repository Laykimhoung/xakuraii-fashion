import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Hand, Maximize, Minimize, MoveHorizontal, Minus, Plus, RotateCcw, Scan, ShoppingBag, Waves, X } from "lucide-react";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import { COLOR_SWATCHES, TRY_ON_ASSETS, STUDIO_CATEGORIES, getGarmentsForGender, studioPhoto } from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";
import { Mannequin } from "../scenes/Mannequin";
import { PRESETS } from "../config/collection";
import { warmPhoto } from "../scenes/photoCache";
import { rackPages } from "../scenes/racks";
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

function Rail({ page, select, catalog, move, direction }) {
  const { side, items, start, last } = page;
  const label = side === "west" ? "left" : "right";
  const { activeGender, activeCategory, outfits, selectedColors, reduceMotion } = useStudioStore();
  const clothes = items.filter(item => item.slot !== "footwear");
  const shelfItems = items.filter(item => !clothes.includes(item));
  const shelf = clothes.findIndex(g => ["shorts", "skirt"].includes(g.category));
  const anchor = shelf < 0 ? clothes.findIndex(g => ["upper", "outerwear"].includes(g.slot)) : shelf;
  return (
    <div className={`wardrobe ${side}`} data-rack={side} role="group" aria-label={label + " wardrobe"}
      onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.stopPropagation();
        event.preventDefault();
        const step = event.key === "ArrowLeft" ? -1 : 1;
        if (start + step >= 0 && start + step <= last) {
          const controls = event.currentTarget.querySelectorAll(".rack-arrow");
          controls[step > 0 ? 1 : 0].focus({ preventScroll: true });
          move(side, step);
        }
      }}>
      {clothes.length > 0 && <div className="clothes-rod" />}
      <AnimatePresence key={activeGender + activeCategory} initial={false} custom={direction}>
        {items.map(item => {
          const product = item.preview ? null : catalog[item.id];
          const shoe = shelfItems.includes(item);
          const shoePosition = anchor >= 0 ? (anchor + 0.5) / clothes.length
            : (shelfItems.indexOf(item) + 0.5) / shelfItems.length;
          const worn = outfits[activeGender][item.slot] === item.id;
          const label = product?.name || item.label;
          return (
            <motion.button key={item.id} data-piece={item.id}
              custom={direction} layout={reduceMotion ? false : "position"}
              initial={reduceMotion ? false : "enter"} animate="shown" exit="leave"
              variants={{
                enter: d => ({ opacity: 0, x: 28 * d }),
                shown: { opacity: 1, x: 0, pointerEvents: "auto" },
                leave: d => ({ opacity: 0, x: reduceMotion ? 0 : -28 * d, pointerEvents: "none" }),
              }}
              transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }} data-kind={item.category}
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
      </AnimatePresence>
      {last > 0 && [-1, 1].map(step => {
        const disabled = step === -1 ? start === 0 : start === last;
        return (
          <button key={step} className={`rack-arrow ${step === -1 ? "prev" : "next"}`}
            aria-label={`${step === -1 ? "Previous" : "Next"} on ${label} rack`}
            aria-disabled={disabled} onClick={() => !disabled && move(side, step)}>
            {step === -1 ? <ChevronLeft /> : <ChevronRight />}
          </button>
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
  const focused = TRY_ON_ASSETS[focusedAssetId];
  const product = focused.preview ? null : catalog[focused.id];
  const color = selectedColors[focused.id];
  const swatches = focused.supportedColors.filter(name =>
    !product?.available_colors?.length || product.available_colors.some(c => c.name === name));
  const total = ids.every(id => !TRY_ON_ASSETS[id].preview && catalog[id]) && ids.reduce((sum, id) => sum + Number(catalog[id]?.price || 0), 0);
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
            <button title={TRY_ON_ASSETS[id].label} aria-pressed={id === focused.id}
              onClick={() => setFocusedAssetId(id)}>
              <img src={studioPhoto(id, selectedColors[id], true)} alt={TRY_ON_ASSETS[id].label} />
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

export function StudioHUD({ screen, studioCatalogMap, onOpenShopLook }) {
  const { activeGender, activeCategory, selectGender, setCategory, focusedAssetId, zoom,
    selectedColors, outfits, setFocusedAssetId, applyPreset, hideJacket, toggleJacketView, reduceMotion, markEntrancePlayed } = useStudioStore();
  const capacity = useSyncExternalStore(watchSize, railCapacity);
  const queued = useRef(null);
  const garments = getGarmentsForGender(activeGender, activeCategory);
  const key = activeGender + ":" + activeCategory;
  const [position, setPosition] = useState({ key, west: 0, east: 0 });
  const pages = rackPages(garments, capacity, position);
  const [{ start: left, last: leftEnd }, { start: right, last: rightEnd }] = pages;

  const move = useCallback((side, step) => {
    const start = side === "west" ? left : right;
    const end = side === "west" ? leftEnd : rightEnd;
    const next = Math.min(end, Math.max(0, start + step));
    if (next !== start) setPosition(old => ({ ...old, [side]: next, direction: Math.sign(step) }));
  }, [left, leftEnd, right, rightEnd]);

  const { stage, model, select, cancel } = useWardrobe(pages, move);
  if (position.key !== key) setPosition({ key, west: 0, east: 0 });

  const entrance = useRef(!useStudioStore.getState().hasPlayedEntrance);

  function cycle(dir) {
    const i = garments.findIndex(item => item.id === focusedAssetId);
    const next = garments[i < 0 ? 0 : gsap.utils.wrap(0, garments.length, i + dir)];
    const page = pages.find(rack => rack.positionOf(next) >= 0);
    const hidden = !page.items.includes(next);
    if (hidden) move(page.side, page.positionOf(next) - page.start);
    if (next.slot === "outerwear" && outfits[activeGender].outerwear === next.id) {
      cancel();
      setFocusedAssetId(next.id);
    } else if (hidden) queued.current = next.id;
    else select(next.id);
  }

  const nearby = pages.flatMap(page => page.nearby)
    .map(item => studioPhoto(item.id, selectedColors[item.id], true)).join("|");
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
  }, [position, select]);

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
            <img className="architecture" src="/studio/base/showroom.webp" alt="" draggable="false" fetchPriority="high" />
          </motion.div>
          <div className="rails">
            {pages.map(page => (
              <Rail key={page.side} page={page} move={move} direction={position.direction || 1}
                select={select} catalog={studioCatalogMap} />
            ))}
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
          <button className="layer-toggle" data-zoomed={zoom > 1} onClick={toggleJacketView} aria-pressed={hideJacket}>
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

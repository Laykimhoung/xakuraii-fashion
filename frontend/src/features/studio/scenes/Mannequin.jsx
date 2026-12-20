import { warmPhoto } from "./photoCache";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TRY_ON_ASSETS } from "../config/assetManifest";
import { outfitLayers } from "../config/masters";
import { useStudioStore } from "../store/useStudioStore";

const angles = ["front", "side", "back", "left"];

export function Mannequin({ modelRef }) {
  const { activeGender, outfits, focusedAssetId, hideJacket, selectedColors, view, setView, zoom, setZoom, reduceMotion } = useStudioStore();
  const outfit = outfits[activeGender];
  // Keep the selected area in frame as the camera moves in. At normal scale
  // all the exposures share the same ground line.
  const slot = TRY_ON_ASSETS[focusedAssetId].slot;
  const anchor = slot === "footwear" ? 98 : slot === "lower" ? 85 : 6;
  const shift = (1 - zoom) * ((zoom <= 1 ? 100 : anchor) - 65);
  const layers = outfitLayers(outfit, selectedColors, view, hideJacket);
  const frame = JSON.stringify({ layers, view });
  const [ready, setReady] = useState(frame);
  const current = JSON.parse(ready);
  const surface = useRef(null);
  const pointers = useRef(new Map());
  const pinch = useRef(null);

  useEffect(() => {
    if (frame === ready) return;
    let cancelled = false;
    const urls = new Set(JSON.parse(frame).layers.map(layer => layer.src));
    const preload = Array.from(urls, src => warmPhoto(src, "high"));
    Promise.allSettled(preload).then(() => {
      if (!cancelled) setReady(frame);
    });
    return () => { cancelled = true; };
  }, [frame, ready]);

  useEffect(() => {
    const target = surface.current;
    function wheel(event) {
      event.preventDefault();
      setZoom(useStudioStore.getState().zoom - Math.sign(event.deltaY) * 0.1);
    }
    target.addEventListener("wheel", wheel, { passive: false });
    return () => target.removeEventListener("wheel", wheel);
  }, [setZoom]);

  function rotate(dir) {
    setView(angles[(angles.indexOf(view) + dir + angles.length) % angles.length]);
  }

  function track(event) {
    const touches = pointers.current;
    if (!touches.has(event.pointerId)) return;
    const { clientX, clientY } = event;
    if (touches.size === 2) {
      touches.set(event.pointerId, { clientX, clientY });
      const [a, b] = touches.values();
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (!pinch.current) pinch.current = { distance: distance || 1, zoom };
      setZoom(pinch.current.zoom * distance / pinch.current.distance);
    } else if (!pinch.current) {
      const dx = clientX - touches.get(event.pointerId).clientX;
      if (Math.abs(dx) > 42) {
        rotate(Math.sign(dx));
        touches.set(event.pointerId, { clientX, clientY });
      }
    }
  }

  return (
    <div className="model-surface" ref={surface} data-lenis-prevent
      role="group" aria-label="Drag to turn the mannequin, scroll or pinch to zoom"
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
      }}
      onPointerMove={track}
      onLostPointerCapture={event => {
        pointers.current.delete(event.pointerId);
        if (!pointers.current.size) pinch.current = null;
      }}
    >
      <motion.div className="model" ref={modelRef} initial={false}
        animate={{ scale: zoom, y: shift + "%" }}
        transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}>
        <AnimatePresence initial={false}>
          <motion.div className="model-exposure" key={ready}
            role="img" aria-label={`${activeGender === "men" ? "Male" : "Female"} mannequin, ${current.view} view`}
            initial={false} animate={{ opacity: 1 }} exit={{ opacity: 0, zIndex: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}>
            {current.layers.map(({ src, clip }) => (
              <span key={src + clip} style={{ clipPath: clip }}>
                <img alt="" fetchPriority="high" draggable="false" src={src}
                  style={{ left: [0, -100, -200, -100][angles.indexOf(current.view)] + "%",
                    transform: current.view === "left" ? "scaleX(-1)" : undefined }} />
              </span>
            ))}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

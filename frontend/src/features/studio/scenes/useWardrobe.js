import { warmPhoto } from "./photoCache";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { GARMENT_MANIFEST, studioPhoto } from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";

gsap.registerPlugin(Draggable);

const targets = {
  accessory: [0.07, 0.035], upper: [0.32, 0.42], outerwear: [0.33, 0.46],
  lower: [0.69, 0.53], footwear: [0.95, 0.13], fullbody: [0.49, 0.71],
};

export function useWardrobe(capacity) {
  const { activeGender, activeCategory, reduceMotion, equipGarment } = useStudioStore();
  const stage = useRef(null);
  const model = useRef(null);
  const flight = useRef(null);
  const [offset, setOffset] = useState(0);

  const select = useCallback(async (id, dx = 0, dy = 0) => {
    flight.current?.cancel();
    const piece = stage.current.querySelector(`[data-piece="${id}"] img`);
    if (piece && !reduceMotion && !piece.complete) {
      // Cycling can bring a previously unloaded hanger onto the rail.
      let cancelled = false;
      flight.current = { cancel: () => { cancelled = true; } };
      await piece.decode().catch(() => {});
      if (cancelled || !piece.isConnected) return;
      flight.current = null;
    }
    if (reduceMotion || !piece || !piece.clientWidth || !piece.clientHeight) {
      equipGarment(id);
      return;
    }
    const item = GARMENT_MANIFEST[id];
    const { selectedColors, outfits } = useStudioStore.getState();
    const outfit = outfits[item.gender];
    const layer = item.slot === "footwear" ? (outfit.lower || outfit.fullbody) + "-shoes" : id;
    if (item.slot !== "footwear" || selectedColors[id].name !== "Ivory") {
      warmPhoto(studioPhoto(layer, selectedColors[id]), "high");
    }
    const [center, height] = targets[item.slot];
    const start = piece.getBoundingClientRect();
    const room = stage.current.getBoundingClientRect();
    const body = model.current.getBoundingClientRect();
    const x = body.left + body.width / 2 - start.left - start.width / 2;
    const y = body.top + body.height * center - start.top - start.height / 2;
    const scale = Math.min(body.height * height / start.height, body.width / start.width);
    const flying = piece.cloneNode();
    flying.className = "moving-piece";
    stage.current.appendChild(flying);
    gsap.set(flying, {
      width: start.width, height: start.height, left: start.left - room.left,
      top: start.top - room.top, x: dx, y: dy,
    });
    const timeline = gsap.timeline({ onComplete: cleanup });
    function cleanup() {
      flying.remove();
      piece.style.removeProperty("opacity");
      flight.current = null;
    }
    flight.current = { cancel() { timeline.kill(); cleanup(); } };
    piece.style.opacity = "0.36";
    const glide = dx || dy ? 0.25 : 0.54;
    timeline
      .to(flying, { x, duration: glide, ease: "power2.inOut" }, 0)
      .to(flying, { y: dy - 23, rotation: 5 * Math.sign(x), scale: 1.09,
        duration: glide * 0.32, ease: "sine.out" }, 0)
      .to(flying, { y, rotation: 0, scale, duration: glide * 0.68, ease: "sine.inOut" }, glide * 0.32)
      .call(() => equipGarment(id))
      .to(flying, { opacity: 0, duration: 0.18 });
  }, [equipGarment, reduceMotion]);

  useLayoutEffect(() => {
    setOffset(0);
    return () => flight.current?.cancel();
  }, [activeGender, activeCategory, reduceMotion]);

  useLayoutEffect(() => {
    const root = stage.current;
    const drags = Array.from(root.querySelectorAll("[data-piece]"), button => {
      const proxy = document.createElement("div");
      const img = button.querySelector("img");
      let copy;
      function clear() {
        copy?.remove();
        img.style.removeProperty("visibility");
      }
      const [drag] = Draggable.create(proxy, {
        trigger: button, type: "x,y", minimumMovement: 6, dragClickables: true,
        onPress() {
          gsap.set(proxy, { x: 0, y: 0 });
          this.update();
        },
        onDragStart() {
          const rect = img.getBoundingClientRect();
          const bounds = root.getBoundingClientRect();
          copy = img.cloneNode();
          copy.className = "moving-piece";
          root.appendChild(copy);
          gsap.set(copy, { left: rect.left - bounds.left, top: rect.top - bounds.top,
            width: rect.width, height: rect.height });
          img.style.visibility = "hidden";
        },
        onDrag() {
          gsap.set(copy, { x: this.x, y: this.y,
            rotation: reduceMotion ? 0 : gsap.utils.clamp(-7, 7, -this.deltaX / 2) });
        },
        onDragEnd() {
          const hit = Draggable.hitTest(copy, model.current, "12%");
          clear();
          if (hit) select(button.dataset.piece, this.x, this.y);
          else if (Math.abs(this.x) > 28) setOffset(n => n - Math.sign(this.x));
        },
      });
      return () => { drag.kill(); clear(); };
    });
    return () => drags.forEach(dispose => dispose());
  }, [activeGender, activeCategory, reduceMotion, offset, select, capacity]);

  return { stage, model, select, offset, setOffset, cancel: () => flight.current?.cancel() };
}

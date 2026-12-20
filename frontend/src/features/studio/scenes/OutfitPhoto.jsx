import { useLayoutEffect, useRef } from "react";
import { MASTERS } from "../config/masters";
import { drawDress, dressFits } from "./dressFit";
import { warmPhoto } from "./photoCache";

function FittedDress({ src, id, view, priority }) {
  const canvas = useRef(null);
  useLayoutEffect(() => {
    let cancelled = false;
    warmPhoto(src, priority).then(photo => {
      if (!cancelled && photo) drawDress(canvas.current, photo, id, view);
    });
    return () => { cancelled = true; };
  }, [src, id, view, priority]);

  return <canvas ref={canvas} width={MASTERS.women.width} height={MASTERS.women.height}
    aria-hidden="true" className="absolute inset-0 h-full w-full"
    style={{ transform: view === "left" ? "scaleX(-1)" : undefined }} />;
}

export function OutfitPhoto({ layers, view, priority = "auto" }) {
  const offset = { front: 0, side: -100, back: -200, left: -100 }[view];
  return layers.map(({ src, clip, dress }) => dressFits[dress] ? (
    <FittedDress key={src} src={src} id={dress} view={view} priority={priority} />
  ) : (
    <span key={src + clip} className="absolute inset-0 overflow-hidden" style={{ clipPath: clip }}>
      <img alt="" fetchPriority={priority} draggable="false" src={src}
        className="absolute top-0 h-full w-[300%] max-w-none"
        style={{ left: offset + "%", transform: view === "left" ? "scaleX(-1)" : undefined }} />
    </span>
  ));
}

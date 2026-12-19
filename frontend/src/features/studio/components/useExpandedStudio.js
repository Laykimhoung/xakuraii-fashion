import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useUiStore } from "../../../store/useUiStore";

export function useExpandedStudio(drawerOpen) {
  const root = useRef(null);
  const toggle = useRef(null);
  const scrollPosition = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const cartOpen = useUiStore(s => s.cartOpen);

  const exit = useCallback(() => {
    if (document.fullscreenElement === root.current) {
      document.exitFullscreen().catch(() => setExpanded(document.fullscreenElement === root.current));
    } else setExpanded(false);
  }, []);

  function toggleExpanded() {
    if (expanded) return exit();
    scrollPosition.current = window.scrollY;
    setExpanded(true);
    // The fixed viewport also covers restricted iframes and browsers without this API.
    const host = root.current;
    if (document.fullscreenEnabled && host.requestFullscreen) {
      try {
        host.requestFullscreen().catch(() => {});
      } catch {
        // Keep the viewport fallback on synchronous permission errors.
      }
    }
  }

  useEffect(() => {
    const host = root.current;
    const sync = () => setExpanded(document.fullscreenElement === host);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      if (document.fullscreenElement === host) document.exitFullscreen().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (cartOpen && expanded) exit();
  }, [cartOpen, expanded, exit]);

  useLayoutEffect(() => {
    const button = toggle.current;
    if (!expanded) {
      if (scrollPosition.current !== null) {
        button.focus({ preventScroll: true });
        window.scrollTo({ top: scrollPosition.current, behavior: "instant" });
        scrollPosition.current = null;
      }
      return;
    }
    const html = document.documentElement;
    const overflow = html.style.overflow;
    // Isolate the same mounted studio even when native fullscreen is unavailable.
    const background = [];
    for (let node = root.current; node && node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          background.push(sibling);
        }
      }
    }
    html.style.overflow = "hidden";
    button.focus({ preventScroll: true });
    return () => {
      for (const sibling of background) sibling.inert = false;
      html.style.overflow = overflow;
    };
  }, [expanded]);

  useLayoutEffect(() => {
    if (!expanded && !drawerOpen) return;
    const host = root.current;
    const area = drawerOpen ? host.querySelector("aside") : host;
    const previous = document.activeElement;
    const controls = () => Array.from(area.querySelectorAll("button:enabled, a[href], select"))
      .filter(el => el.getClientRects().length);
    if (drawerOpen) controls()[0]?.focus({ preventScroll: true });

    function key(event) {
      if (event.key === "Escape" && !drawerOpen) {
        event.preventDefault();
        exit();
      }
      if (event.key !== "Tab") return;
      const list = controls();
      const boundary = event.shiftKey ? list[0] : list.at(-1);
      if (document.activeElement === boundary || !area.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? list.at(-1) : list[0])?.focus();
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      if (drawerOpen && previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [expanded, drawerOpen, exit]);

  return { root, toggle, expanded, toggleExpanded };
}

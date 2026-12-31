import { useEffect } from "react";

// Tsukaguchi-style magnetic buttons: LINE booking buttons lean toward a nearby mouse pointer.
const SELECTOR = ".tk-line-button, .how-button, [data-magnet]";
const RANGE = 120;
const MAX = 28;

export function useMagnets() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const offsets = new WeakMap<HTMLElement, { x: number; y: number }>();
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const update = () => {
      frame = 0;
      const allowed = fine.matches && !reduce.matches && pointer;
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        const prev = offsets.get(el) ?? { x: 0, y: 0 };
        let x = 0;
        let y = 0;
        if (allowed && pointer) {
          const r = el.getBoundingClientRect();
          if (r.width && r.bottom >= 0 && r.top <= innerHeight) {
            // Measure from the resting position so the pull does not feed back on itself.
            const left = r.left - prev.x;
            const top = r.top - prev.y;
            const dx = pointer.x - left - r.width / 2;
            const dy = pointer.y - top - r.height / 2;
            const distance = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
            if (distance < RANGE) {
              const length = Math.hypot(dx, dy);
              const amount = Math.min(MAX, length * 0.45) * (1 - distance / RANGE);
              if (length) { x = (dx / length) * amount; y = (dy / length) * amount; }
            }
          }
        }
        const nx = prev.x + (x - prev.x) * 0.25;
        const ny = prev.y + (y - prev.y) * 0.25;
        const settled = Math.abs(nx - x) < 0.05 && Math.abs(ny - y) < 0.05;
        const fx = settled ? x : nx;
        const fy = settled ? y : ny;
        if (fx === prev.x && fy === prev.y) return;
        offsets.set(el, { x: fx, y: fy });
        el.style.translate = fx || fy ? `${fx.toFixed(2)}px ${fy.toFixed(2)}px` : "";
        if (!settled) schedule();
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { pointer = { x: e.clientX, y: e.clientY }; schedule(); } };
    const onLeave = () => { pointer = null; schedule(); };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
}

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const MAX_ZOOM = 4;
const NORMAL = { scale: 1, x: 0, y: 0 };
const between = (low, value, high) => Math.min(high, Math.max(low, value));

// Zooms to `scale` while keeping `point` (measured from the middle of the box) under the finger.
export const zoomTo = (view, scale, point, box) => {
  const next = between(1, scale, MAX_ZOOM);
  const place = (from, spot, size) => {
    const edge = (size * (next - 1)) / 2;
    return between(-edge, spot - (spot - from) * (next / view.scale), edge) + 0; // + 0 turns -0 into 0
  };
  return { scale: next, x: place(view.x, point.x, box.width), y: place(view.y, point.y, box.height) };
};

const roundButton = { width: 48, height: 48, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 24, lineHeight: 1, padding: 0, cursor: "pointer" };

// Full-screen photos, one at a time. Swipe or use the arrows to change photo; pinch, double tap,
// scroll the mouse wheel or use + and − to zoom; drag to look around a zoomed photo.
// Whoever opens this adds a step to the browser history, so the phone's Back button closes it.
export const PhotoViewer = ({ photos, place, startAt, onClose }) => {
  const [index, setIndex] = useState(startAt);
  const [view, setView] = useState(NORMAL);
  const [drag, setDrag] = useState(0); // how far a normal-size photo has been pulled sideways
  const stage = useRef(null);
  const closeButton = useRef(null);
  const fingers = useRef(new Map());
  const gesture = useRef(null);
  const lastTap = useRef(null);
  const leaving = useRef(false);

  const go = (next) => {
    if (photos.length < 2) return;
    setIndex((next + photos.length) % photos.length); // round without end
    setView(NORMAL);
  };
  const close = () => {
    if (leaving.current) return; // a second press must not leave the site
    leaving.current = true;
    window.history.back();
  };
  const box = () => stage.current.getBoundingClientRect();
  const fromMiddle = ({ x, y }) => {
    const b = box();
    return { x: x - b.left - b.width / 2, y: y - b.top - b.height / 2 };
  };
  const zoomBy = (times, point = { x: 0, y: 0 }) => setView(v => zoomTo(v, v.scale * times, point, box()));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "ArrowRight") go(index + 1);
    };
    const onBack = () => onClose(index);
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onBack);
    };
  });

  // Stop the page behind from scrolling, and give the keyboard back afterwards
  useEffect(() => {
    const before = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  const pair = () => {
    const [a, b] = [...fingers.current.values()];
    return { gap: Math.hypot(a.x - b.x, a.y - b.y) || 1, middle: fromMiddle({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }) };
  };

  const onDown = (e) => {
    stage.current.setPointerCapture?.(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size === 1) gesture.current = { x: e.clientX, y: e.clientY, zoomed: view.scale > 1, pinched: false };
    else { gesture.current.pinched = true; setDrag(0); }
  };

  const onMove = (e) => {
    const was = fingers.current.get(e.pointerId);
    if (!was) return;
    const now = { x: e.clientX, y: e.clientY };
    if (fingers.current.size === 2) {
      const before = pair();
      fingers.current.set(e.pointerId, now);
      const after = pair();
      const b = box();
      setView(v => zoomTo({ ...v, x: v.x + after.middle.x - before.middle.x, y: v.y + after.middle.y - before.middle.y }, v.scale * (after.gap / before.gap), after.middle, b));
      return;
    }
    fingers.current.set(e.pointerId, now);
    if (gesture.current.zoomed || gesture.current.pinched) {
      const b = box();
      setView(v => zoomTo({ ...v, x: v.x + now.x - was.x, y: v.y + now.y - was.y }, v.scale, { x: 0, y: 0 }, b));
    } else setDrag(now.x - gesture.current.x);
  };

  const onUp = (e) => {
    if (!fingers.current.delete(e.pointerId) || fingers.current.size) return;
    const { x, y, zoomed, pinched } = gesture.current;
    const dx = e.clientX - x, dy = e.clientY - y;
    setDrag(0);
    if (pinched || e.type === "pointercancel") return;
    if (Math.hypot(dx, dy) < 10) {
      const tap = lastTap.current;
      const second = tap && e.timeStamp - tap.time < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 40;
      lastTap.current = second ? null : { time: e.timeStamp, x: e.clientX, y: e.clientY };
      if (second) {
        const point = fromMiddle({ x: e.clientX, y: e.clientY });
        const b = box();
        setView(v => (v.scale > 1 ? NORMAL : zoomTo(v, 2.5, point, b)));
      }
    } else if (!zoomed && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  };

  const photo = photos[index];
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Photos of the house in ${place}`} style={{ position: "fixed", inset: 0, zIndex: 2000, background: "#000", color: "#fff", fontFamily: "'Segoe UI', system-ui, sans-serif", touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>
      <div ref={stage} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onWheel={e => zoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2, fromMiddle({ x: e.clientX, y: e.clientY }))}
        style={{ position: "absolute", inset: 0, overflow: "hidden", touchAction: "none", cursor: view.scale > 1 ? "grab" : "zoom-in" }}>
        <img key={photo.url} src={photo.url} alt={`${photo.room}, ${place}`} draggable={false}
          style={{ width: "100%", height: "100%", objectFit: "contain", WebkitTouchCallout: "none", transform: `translate(${view.x + drag}px, ${view.y}px) scale(${view.scale})` }} />
      </div>
      <div style={{ position: "absolute", top: 12, left: 12, background: "rgba(0,0,0,0.6)", borderRadius: 20, padding: "8px 14px", fontSize: 14, fontWeight: 700, pointerEvents: "none" }}>{photo.room} · {index + 1} of {photos.length}</div>
      <button ref={closeButton} type="button" aria-label="Close photos" onClick={close} style={{ ...roundButton, position: "absolute", top: 8, right: 12 }}>✕</button>
      {photos.length > 1 && <button type="button" aria-label="Previous photo" onClick={() => go(index - 1)} style={{ ...roundButton, position: "absolute", left: 12, top: "calc(50% - 24px)" }}>‹</button>}
      {photos.length > 1 && <button type="button" aria-label="Next photo" onClick={() => go(index + 1)} style={{ ...roundButton, position: "absolute", right: 12, top: "calc(50% - 24px)" }}>›</button>}
      <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16, pointerEvents: "none" }}>
        <button type="button" aria-label="Zoom out" disabled={view.scale <= 1} onClick={() => zoomBy(1 / 1.5)} style={{ ...roundButton, pointerEvents: "auto", opacity: view.scale <= 1 ? 0.4 : 1 }}>−</button>
        <button type="button" aria-label="Zoom in" disabled={view.scale >= MAX_ZOOM} onClick={() => zoomBy(1.5)} style={{ ...roundButton, pointerEvents: "auto", opacity: view.scale >= MAX_ZOOM ? 0.4 : 1 }}>+</button>
      </div>
    </div>,
    document.body
  );
};

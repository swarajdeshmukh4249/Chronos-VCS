"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(hover: none)").matches) return;
    const dot = el.querySelector<HTMLElement>(".dot")!;
    const ring = el.querySelector<HTMLElement>(".ring")!;
    const label = ring.querySelector<HTMLElement>("span")!;
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const t = e.target as HTMLElement;
      const tag = t.closest<HTMLElement>("[data-cursor]");
      const link = t.closest("a,button");
      const show = !!tag && !link;
      el.classList.toggle("label", show);
      el.classList.toggle("big", !!link);
      label.textContent = show ? tag!.dataset.cursor || "" : "";
    };
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      dot.style.transform = `translate(${x}px,${y}px)`;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <div className="dot" />
      <div className="ring"><span /></div>
    </div>
  );
}

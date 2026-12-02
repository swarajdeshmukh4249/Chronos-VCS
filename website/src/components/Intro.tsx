"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const TICKS = 60;

/* Press-and-hold to enter: the dial's minute marks fill while you hold. Let go early and it drains. */
export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const lines = useRef<(SVGLineElement | null)[]>([]);
  const pct = useRef<HTMLSpanElement>(null);
  const holding = useRef(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prog = 0, last = performance.now(), raf = 0, shown = -1, done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const tl = gsap.timeline({ onComplete: () => setGone(true) });
      tl.to(".intro-dial", { scale: 1.25, rotate: -90, opacity: 0, duration: 0.9, ease: "power3.in" })
        .to(".intro-copy", { y: -30, opacity: 0, duration: 0.6, ease: "power3.in" }, 0)
        .add(onDone, 0.55)
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" }, 0.45);
    };
    if (reduce) { finish(); return; }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      prog += holding.current ? dt / 1.15 : -dt / 0.5;
      prog = Math.max(0, Math.min(1, prog));
      const n = Math.round(prog * TICKS);
      if (n !== shown) {
        shown = n;
        lines.current.forEach((l, i) => l?.setAttribute("data-on", i < n ? "1" : "0"));
        if (pct.current) pct.current.textContent = String(Math.round(prog * 100)).padStart(2, "0");
      }
      if (prog >= 1) { finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const key = (v: boolean) => (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); holding.current = v; }
    };
    const kd = key(true), ku = key(false);
    addEventListener("keydown", kd);
    addEventListener("keyup", ku);
    return () => { cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku); };
  }, [onDone]);

  if (gone) return null;
  const set = (v: boolean) => () => { holding.current = v; };
  return (
    <div
      className="intro"
      ref={root}
      data-cursor="Hold"
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerLeave={set(false)}
      onPointerCancel={set(false)}
    >
      <svg className="intro-dial" viewBox="0 0 300 300" aria-hidden="true">
        {Array.from({ length: TICKS }, (_, i) => {
          const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0;
          const r1 = 140, r2 = big ? 118 : 128;
          return (
            <line key={i} ref={(el) => { lines.current[i] = el; }}
              x1={(150 + r1 * Math.cos(a)).toFixed(2)} y1={(150 + r1 * Math.sin(a)).toFixed(2)}
              x2={(150 + r2 * Math.cos(a)).toFixed(2)} y2={(150 + r2 * Math.sin(a)).toFixed(2)}
              strokeWidth={big ? 2.2 : 1.2} data-on="0" />
          );
        })}
        <circle cx="150" cy="150" r="5" className="hub" />
      </svg>
      <div className="intro-copy">
        <p className="intro-name display">chrono</p>
        <p className="intro-line">A version control system that understands spreadsheets.</p>
        <p className="intro-hint"><span ref={pct}>00</span> Press and hold anywhere to enter</p>
        <button className="intro-skip" onClick={() => { holding.current = true; }}>Or click here to enter</button>
      </div>
    </div>
  );
}

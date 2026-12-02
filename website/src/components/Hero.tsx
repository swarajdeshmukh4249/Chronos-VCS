"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COMMITS, hold } from "@/lib/hold";
import Words from "./Words";
import { useShell } from "./Shell";
import GatePoster from "./GatePoster";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function Hero({ entered }: { entered: boolean }) {
  const root = useRef<HTMLElement>(null);
  const { navigate } = useShell();
  const copy = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const [active, setActive] = useState(true);
  const [gl, setGl] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setGl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch { setGl(false); }
  }, []);

  // keyboard: hold R to rewind
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "r" || e.repeat || (e.target as HTMLElement).closest("input,textarea")) return;
      if (window.scrollY < window.innerHeight) { hold.target = 1; root.current?.classList.add("holding"); }
    };
    const up = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "r") { hold.target = 0; root.current?.classList.remove("holding"); } };
    addEventListener("keydown", down); addEventListener("keyup", up);
    return () => { removeEventListener("keydown", down); removeEventListener("keyup", up); };
  }, []);

  // pause the WebGL loop when the hero is off screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // live commit counter + fade the headline while rewinding
  useEffect(() => {
    let raf = 0, shown = -1;
    const loop = () => {
      const h = hold.value;
      const n = Math.round(COMMITS - h * (COMMITS - 1));
      if (n !== shown && count.current) { shown = n; count.current.textContent = String(n).padStart(2, "0"); }
      if (arc.current) arc.current.style.strokeDashoffset = String(1 - h);
      if (copy.current) { copy.current.style.opacity = String(1 - h * 0.75); copy.current.style.filter = `blur(${h * 6}px)`; }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  // entrance + scroll-out
  useEffect(() => {
    if (!entered) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(".hero .rv > span", { yPercent: 115 }, { yPercent: 0, duration: 1.4, stagger: 0.07, ease: "expo.out", delay: 0.2 });
      gsap.fromTo(".hero-fade", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: "power3.out", delay: 0.7 });
      gsap.to(".hero-inner", { yPercent: -35, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-canvas", { scale: 1.12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [entered]);

  const press = (v: boolean) => (e: React.PointerEvent) => {
    if (v && (e.target as HTMLElement).closest("a,button")) return;
    hold.target = v ? 1 : 0;
    root.current?.classList.toggle("holding", v);
  };

  return (
    <section
      id="top" ref={root} className="hero" data-bg="light" data-cursor="Hold"
      onPointerDown={press(true)} onPointerUp={press(false)} onPointerLeave={press(false)} onPointerCancel={press(false)}
    >
      <div className="hero-canvas">{gl === false ? <GatePoster /> : gl ? <Scene active={active} onFail={() => setGl(false)} /> : null}</div>
      <div className="hero-inner">
        <div className="hero-copy" ref={copy}>
          <p className="hero-kicker hero-fade">Version control for spreadsheets</p>
          <h1>
            <Words className="serif h-serif" text="Time travel" />
            <br />
            <Words className="display h-display" text="for your formulas" />
          </h1>
          <div className="hero-cta hero-fade">
            <a className="pill" href="#paradox" onClick={(e) => { e.preventDefault(); navigate("/#paradox"); }}>
              See the paradox <span className="arr">↘</span>
            </a>
            <a className="pill ghost" href={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/playground"} onClick={(e) => { e.preventDefault(); navigate("/playground"); }}>
              Try it live
            </a>
          </div>
        </div>
      </div>
      <div className="hero-bar">
        <div className="hero-hold hero-fade">
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <circle cx="17" cy="17" r="15" className="trk" />
            <circle cx="17" cy="17" r="15" className="arc" ref={arc} pathLength={1} />
          </svg>
          <span>Hold anywhere, or the R key, to rewind</span>
        </div>
        <div className="hero-count hero-fade">
          <span>Commit</span> <b ref={count} className="display">14</b> <span>of {COMMITS}</span>
        </div>
        <div className="hero-scroll hero-fade"><span>Scroll</span><i /></div>
      </div>
    </section>
  );
}

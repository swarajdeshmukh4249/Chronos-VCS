"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Nav from "./Nav";
import Footer from "./Footer";
import Cursor from "./Cursor";
import Rewind from "./Rewind";
import { Mark } from "./Nav";
import { PAGES } from "@/lib/site";

type ShellApi = { entered: boolean; setEntered: (v: boolean) => void; navigate: (href: string) => void };
const Ctx = createContext<ShellApi>({ entered: false, setEntered: () => {}, navigate: () => {} });
export const useShell = () => useContext(Ctx);

const THEMES: Record<string, [string, string]> = {
  light: ["#d9e1d8", "#141814"],
  dark: ["#0e1310", "#eef0e6"],
  bone: ["#eef0e6", "#141814"],
  celadon: ["#9fb8a8", "#141814"],
};

export function getLenis() {
  return (window as unknown as { __lenis?: Lenis }).__lenis;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [entered, setEntered] = useState(false);
  const label = useRef<HTMLSpanElement>(null);

  // smooth scroll, shared by every page
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    history.scrollRestoration = "manual";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ lerp: reduce ? 1 : 0.085, smoothWheel: !reduce });
    (window as unknown as { __lenis: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);

  // every page but the home page skips the intro
  useEffect(() => {
    if (path !== "/") setEntered(true);
  }, [path]);

  // lift the curtain once the new route has rendered
  useEffect(() => {
    const w = window as unknown as { __curtain?: boolean };
    if (!w.__curtain) return;
    w.__curtain = false;
    gsap.fromTo(".curtain", { yPercent: 0, visibility: "visible" }, { yPercent: -100, duration: 0.9, ease: "expo.inOut", delay: 0.2, onComplete: () => { gsap.set(".curtain", { visibility: "hidden" }); } });
    gsap.fromTo("main", { y: 80 }, { y: 0, duration: 1.2, ease: "expo.out", delay: 0.25, clearProps: "transform" });
  }, [path]);

  // per page: unlock, scroll to top (or hash), colour triggers, heading reveals
  useEffect(() => {
    const lenis = getLenis();
    if (!entered) { lenis?.stop(); document.body.classList.add("locked"); return; }
    lenis?.start();
    document.body.classList.remove("locked");
    const hash = window.location.hash;
    if (hash && document.querySelector(hash)) setTimeout(() => lenis?.scrollTo(hash, { immediate: true }), 50);
    else lenis?.scrollTo(0, { immediate: true });

    const ctx = gsap.context(() => {
      const first = document.querySelector<HTMLElement>("main [data-bg]");
      if (first) {
        const [bg, fg] = THEMES[first.dataset.bg || "light"];
        gsap.set(document.body, { backgroundColor: bg, color: fg });
        document.documentElement.dataset.tone = first.dataset.bg;
      }
      document.querySelectorAll<HTMLElement>("[data-bg]").forEach((sec) => {
        const [bg, fg] = THEMES[sec.dataset.bg || "light"];
        const host = sec.parentElement?.classList.contains("pin-spacer") ? sec.parentElement : sec;
        ScrollTrigger.create({
          trigger: host, start: "top 50%", end: "bottom 50%",
          onToggle: (self) => {
            if (!self.isActive) return;
            gsap.to(document.body, { backgroundColor: bg, color: fg, duration: 0.8, ease: "power2.out", overwrite: true });
            document.documentElement.dataset.tone = sec.dataset.bg;
          },
        });
      });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((h) => {
        const parts = h.querySelectorAll(":scope > span");
        gsap.from(parts, { yPercent: 60, opacity: 0, rotate: 2, stagger: 0.1, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%" } });
      });
      gsap.utils.toArray<HTMLElement>(".rise").forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } });
      });
      gsap.from(".bigword", { yPercent: 60, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [entered, path]);

  // page transitions: a curtain rises over the page, the route changes, then it lifts away once the new path renders
  const navigate = useCallback((href: string) => {
    const [to, hash] = href.split("#");
    const target = to || "/";
    if (target === path) {
      getLenis()?.scrollTo(hash ? `#${hash}` : 0, { duration: 1.4 });
      return;
    }
    const page = PAGES.find((p) => p.href === target);
    if (label.current) label.current.textContent = page ? `${page.a} ${page.b}` : "";
    (window as unknown as { __curtain?: boolean }).__curtain = true;
    gsap.fromTo(".curtain", { yPercent: 100, visibility: "visible" }, {
      yPercent: 0, duration: 0.75, ease: "expo.inOut",
      onComplete: () => router.push(href),
    });
  }, [path, router]);

  return (
    <Ctx.Provider value={{ entered, setEntered, navigate }}>
      <a className="skip" href="#main">Skip to content</a>
      <Nav show={entered} />
      <main id="main">{children}</main>
      <Footer />
      <div className="curtain" aria-hidden="true"><div><Mark size={34} /><span ref={label} className="serif" /></div></div>
      <Rewind />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </Ctx.Provider>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { BASE, GITHUB, PAGES } from "@/lib/site";
import { useShell } from "./Shell";

export { GITHUB };

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="12.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M14 14V6.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 14l6 3.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="14" r="2.2" fill="#ff4a2e" />
    </svg>
  );
}

export default function Nav({ show }: { show: boolean }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const { navigate } = useShell();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!menu.current) return;
    gsap.to(menu.current, {
      clipPath: open ? "circle(150% at calc(100% - 44px) 44px)" : "circle(0% at calc(100% - 44px) 44px)",
      duration: open ? 1 : 0.7, ease: "expo.inOut",
    });
    if (open) gsap.fromTo(".menu-l > span", { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.9, ease: "expo.out", delay: 0.3 });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  const pick = (href: string) => { setOpen(false); setTimeout(() => navigate(href), 380); };
  const link = (href: string) => (e: React.MouseEvent) => { e.preventDefault(); navigate(href); };

  return (
    <>
      <header className={`nav ${show ? "in" : ""} ${solid ? "solid" : ""}`}>
        <a className="nav-logo" href={BASE + "/"} onClick={link("/")}>
          <Mark /> <span className="display">chrono</span>
        </a>
        <nav className="nav-links" aria-label="Main">
          {PAGES.slice(1, 5).map((p) => (
            <a key={p.href} href={BASE + p.href} onClick={link(p.href)} aria-current={path === p.href ? "page" : undefined}>
              {p.a}{p.b === "log" ? "" : " "}{p.b}
            </a>
          ))}
        </nav>
        <button className="nav-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <i /><i />
        </button>
      </header>
      <div className={`menu ${open ? "open" : ""}`} ref={menu} aria-hidden={!open}>
        <div className="menu-inner wrap">
          {PAGES.map((p) => (
            <a key={p.href} href={BASE + p.href} className={`menu-l ${path === p.href ? "cur" : ""}`} tabIndex={open ? 0 : -1} onClick={(e) => { e.preventDefault(); pick(p.href); }}>
              <span><em className="serif">{p.a}</em>{p.b === "log" ? "" : " "}<b className="display">{p.b}</b></span>
            </a>
          ))}
          <div className="menu-foot">
            <a href={GITHUB} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>GitHub ↗</a>
            <span>Type “undo” anywhere on the site and see what happens.</span>
          </div>
        </div>
      </div>
    </>
  );
}

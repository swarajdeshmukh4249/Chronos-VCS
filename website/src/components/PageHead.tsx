"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import Words from "./Words";

/* Header used by every page except home: a slowly turning dial behind a two-line title. */
export default function PageHead({ kicker, serif, display, lead, tone = "light" }: { kicker: string; serif: string; display: string; lead: string; tone?: string }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".rv > span", { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.06, ease: "expo.out", delay: 0.35 });
      gsap.from(".lead, .kicker", { opacity: 0, y: 20, duration: 1, ease: "power3.out", delay: 0.7, stagger: 0.1 });
    }, root);
    return () => ctx.revert();
  }, []);
  const ticks = Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * Math.PI * 2, big = i % 10 === 0, r2 = big ? 392 : 406;
    return { x1: (430 + 420 * Math.cos(a)).toFixed(1), y1: (430 + 420 * Math.sin(a)).toFixed(1), x2: (430 + r2 * Math.cos(a)).toFixed(1), y2: (430 + r2 * Math.sin(a)).toFixed(1), big };
  });
  return (
    <header className="phead" data-bg={tone} ref={root}>
      <svg className="phead-dial" viewBox="0 0 860 860" aria-hidden="true">
        {ticks.map((t, i) => <line key={i} {...{ x1: t.x1, y1: t.y1, x2: t.x2, y2: t.y2 }} strokeOpacity={t.big ? 0.4 : 0.15} strokeWidth={t.big ? 1.6 : 1} />)}
      </svg>
      <div className="wrap">
        <p className="kicker">{kicker}</p>
        <h1><Words className="serif" text={serif} /><Words className="display" text={display} /></h1>
        <p className="lead">{lead}</p>
      </div>
    </header>
  );
}

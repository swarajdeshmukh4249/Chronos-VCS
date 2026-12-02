"use client";
import { useEffect, useState } from "react";
import { getLenis } from "./Shell";

/* Sticky table of contents that highlights the section in view. */
export default function DocsNav({ items }: { items: [string, string][] }) {
  const [cur, setCur] = useState(items[0][0]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setCur(e.target.id); });
    }, { rootMargin: "-30% 0px -60% 0px" });
    items.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className="docs-nav" aria-label="On this page">
      {items.map(([id, label]) => (
        <a key={id} href={`#${id}`} className={cur === id ? "on" : ""} onClick={(e) => { e.preventDefault(); getLenis()?.scrollTo(`#${id}`, { offset: -90, duration: 1.2 }); history.replaceState(null, "", `#${id}`); }}>{label}</a>
      ))}
    </nav>
  );
}

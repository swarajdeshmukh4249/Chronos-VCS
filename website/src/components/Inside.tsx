"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const STATEMENT =
  "Three layers. A core that keeps every version, a brain that reads every formula, and a voice that understands plain English.";

const LAYERS = [
  { name: "Plain-English interface", note: "Turns sentences into commands", cls: ["Tokenizer", "IntentMatcher", "CommandFactory"], c: "var(--x)" },
  { name: "Spreadsheet intelligence", note: "Knows what every cell reads", cls: ["FormulaParser", "SheetEvaluator", "DependencyGraph", "DependencyAwareMerge"], c: "var(--red)" },
  { name: "VCS core", note: "Commits, branches and merges", cls: ["Repository", "History<T>", "LCSDiff", "LineMerge", "StorageManager"], c: "var(--y)" },
];

const PATTERNS = ["Strategy", "Command", "Factory", "Memento", "Interpreter", "Template method", "Open–closed"];

export default function Inside() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(".stmt .w", { opacity: 0.14 }, {
        opacity: 1, stagger: 0.05, ease: "none",
        scrollTrigger: { trigger: ".stmt", start: "top 80%", end: "bottom 40%", scrub: true },
      });
      gsap.from(".layer", { y: 60, opacity: 0, stagger: 0.12, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".layers", start: "top 80%" } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section id="inside" ref={root} className="inside" data-bg="dark">
      <div className="wrap">
        <p className="kicker">Under the hood</p>
        <p className="stmt display">
          {STATEMENT.split(" ").map((w, i) => <span className="w" key={i}>{w} </span>)}
        </p>
        <div className="layers">
          {LAYERS.map((l) => (
            <div className="layer" key={l.name}>
              <i style={{ background: l.c }} />
              <h3 className="display">{l.name}</h3>
              <p>{l.note}</p>
              <div className="cls">{l.cls.map((c) => <code key={c}>{c}</code>)}</div>
            </div>
          ))}
        </div>
        <p className="body inside-note">The repository picks a diff and merge strategy for each file. Text files get line merging; spreadsheets get the dependency-aware merge. Nothing else in the core has to change.</p>
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-in">
          {[0, 1].map((k) => (
            <span key={k}>{PATTERNS.map((p) => <em className="serif" key={p}>{p} <b>✦</b> </em>)}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

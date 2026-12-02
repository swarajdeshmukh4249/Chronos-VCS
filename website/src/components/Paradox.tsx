"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const STEPS = [
  { t: "The base", d: "A budget sheet. The check in B5 doubles the rent in B2, so it shows 20." },
  { t: "On main", d: "Someone raises the rent in B2 from 10 to 50. On main, B5 shows 100." },
  { t: "On experiment", d: "Someone else rewrites B5 to warn when B2 goes over 20. There, it still shows 20." },
  { t: "Git merges", d: "Line 2 changed on one side, line 5 on the other. Git sees no overlap and merges without a word." },
  { t: "Chrono catches it", d: "Chrono follows B5’s formula back to B2, sees both sides moved, and stops the merge to show you." },
];

/* The paradox: a small red shard with one eye. It slips into C1 when Git merges; Chrono pins it down. */
function Shard() {
  return (
    <svg className="shard" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 3 42 18 35 44 11 42 5 17Z" fill="#ff4a2e" />
      <path d="M24 3 42 18 26 22Z" fill="#ff7a5f" />
      <path d="M5 17 26 22 11 42Z" fill="#d93519" />
      <g className="eye">
        <ellipse cx="24" cy="24" rx="7" ry="7.5" fill="#fff" />
        <circle className="pupil" cx="25.5" cy="24.5" r="3.4" fill="#0e1310" />
        <path className="xx" d="M20 20l8 8M28 20l-8 8" stroke="#0e1310" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function Paradox() {
  const root = useRef<HTMLElement>(null);
  const [s, setS] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    // large screens: the story is pinned and driven by scroll
    mm.add("(min-width: 901px)", () => {
      ScrollTrigger.create({
        trigger: root.current, start: "top top", end: "+=340%", pin: true, scrub: true,
        onUpdate: (self) => setS(Math.min(4, Math.floor(self.progress * 5.2))),
      });
      gsap.fromTo(".px-bar i", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "+=340%", scrub: true } });
    });
    // phones: the story plays on its own while the board is on screen
    mm.add("(max-width: 900px)", () => {
      let step = 0, t: ReturnType<typeof setTimeout> | undefined;
      const next = () => {
        setS(step);
        gsap.to(".px-bar i", { scaleX: (step + 1) / 5, duration: 0.6, ease: "power2.out" });
        t = setTimeout(() => { step = (step + 1) % 5; next(); }, step === 4 ? 5200 : 2200);
      };
      const st = ScrollTrigger.create({
        trigger: ".board", start: "top 85%", end: "bottom 15%",
        onToggle: (self) => { clearTimeout(t); if (self.isActive) next(); },
      });
      return () => { clearTimeout(t); st.kill(); };
    });
    return () => mm.revert();
  }, []);

  const b2 = s === 0 || s === 2 ? "10" : "50";
  const b5 = s === 0 ? "20" : s === 1 ? "100" : s === 2 ? "20" : "OVER BUDGET";
  const fx = s >= 2 ? '=IF(B2>20, "OVER BUDGET", B2*2)' : "=B2*2";
  const rows: [string, string, string][] = [
    ["Rent", b2, "b2"],
    ["Fuel", "14", ""],
    ["Food", "9", ""],
    ["Check", b5, "b5"],
  ];

  return (
    <section id="paradox" ref={root} className={`px s${s}`} data-bg="dark">
      <div className="px-grid wrap">
        <div className="px-text">
          <p className="kicker">The paradox</p>
          <h2><span className="display">Two clean edits.</span><br /><span className="serif">One broken budget.</span></h2>
          <ol className="px-steps">
            {STEPS.map((st, i) => (
              <li key={i} className={i === s ? "on" : i < s ? "past" : ""}>
                <b>{st.t}</b>
                <span>{st.d}</span>
              </li>
            ))}
          </ol>
          <div className="px-bar" aria-hidden="true"><i /></div>
        </div>

        <div className="board" aria-label="Animated example of a merge that Git misses and Chrono catches">
          <svg className="lanes" viewBox="0 0 560 150" aria-hidden="true">
            <path d="M10 75H120" className="ln base on" pathLength={1} />
            <path d="M120 75C160 75 160 25 200 25H360C400 25 400 75 440 75" className={`ln x ${s >= 1 ? "on" : ""}`} pathLength={1} />
            <path d="M120 75C160 75 160 125 200 125H360C400 125 400 75 440 75" className={`ln y ${s >= 2 ? "on" : ""}`} pathLength={1} />
            <path d="M440 75H550" className={`ln out ${s >= 3 ? "on" : ""}`} pathLength={1} />
            <circle cx="120" cy="75" r="6" className="nd" />
            <circle cx="280" cy="25" r="6" className={`nd x ${s >= 1 ? "on" : ""}`} />
            <circle cx="280" cy="125" r="6" className={`nd y ${s >= 2 ? "on" : ""}`} />
            <circle cx="440" cy="75" r="8" className={`nd m ${s >= 3 ? "on" : ""}`} />
            <text x="10" y="62">base</text>
            <text x="280" y="12" textAnchor="middle" className={s >= 1 ? "on" : ""}>main</text>
            <text x="280" y="148" textAnchor="middle" className={s >= 2 ? "on" : ""}>experiment</text>
          </svg>

          <div className="fbar"><span>{s === 1 ? "B2" : "B5"}</span><code>{s === 1 ? "50" : fx}</code></div>
          <div className="sheet">
            <div className="h" />{["A", "B"].map((c) => <div key={c} className="h">{c}</div>)}
            <div className="h">1</div><div className="lbl th">Item</div><div className="th">Amount</div>
            {rows.map(([label, v, id], i) => (
              <div className="row" key={i} style={{ display: "contents" }}>
                <div className="h">{i + 2}</div>
                <div className="lbl">{label}</div>
                <div className={id === "b2" ? `a1 ${s === 1 || s >= 3 ? "hx" : ""}` : id === "b5" ? `c1 ${s === 2 ? "hy" : ""} ${s >= 3 ? "bad" : ""}` : ""}>
                  {v}
                  {id === "b5" && <span className="net" aria-hidden="true"><i /><i /><i /><i /></span>}
                  {id === "b5" && <Shard />}
                </div>
              </div>
            ))}
            <span className="scan" aria-hidden="true" />
          </div>

          <div className="verdicts">
            <p className={`vd git ${s >= 3 ? "on" : ""}`}><span className="tag">git</span> Merged cleanly. No conflicts.</p>
            <p className={`vd chr ${s >= 4 ? "on" : ""}`}><span className="tag">chrono</span> B5 (changed on experiment) reads B2 (changed on main). Merged, it is OVER BUDGET, a value neither branch saw: main had 100 and experiment 20.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

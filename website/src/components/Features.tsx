"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function Art({ k }: { k: number }) {
  switch (k) {
    case 0:
      return (
        <div className="art art-stack" aria-hidden="true">
          {[1, 2, 3].map((n, i) => (
            <div key={n} style={{ transform: `translate(${(2 - i) * 18}px, ${(2 - i) * 16}px)` }}><span>commit {n}</span><b>{["First budget", "Fix fuel", "Final numbers"][i]}</b></div>
          ))}
        </div>
      );
    case 1:
      return (
        <div className="art art-diff mono" aria-hidden="true">
          <span className="del">- Rent,1200,=B2*12</span>
          <span className="add">+ Rent,1350,=B2*12</span>
          <span>  Fuel,180,=B3*12</span>
          <span className="add">+ Travel,90,=B4*12</span>
        </div>
      );
    case 2:
      return (
        <svg className="art" viewBox="0 0 320 170" aria-hidden="true">
          <path d="M10 85H80C120 85 120 40 160 40H200C240 40 240 85 280 85H310" fill="none" stroke="#8fc1d4" strokeWidth="3" />
          <path d="M80 85C120 85 120 130 160 130H200C240 130 240 85 280 85" fill="none" stroke="#e4cf9e" strokeWidth="3" />
          <circle cx="80" cy="85" r="7" fill="#eef0e6" /><circle cx="280" cy="85" r="9" fill="#0e1310" stroke="#eef0e6" strokeWidth="3" />
          <circle cx="180" cy="40" r="5" fill="#8fc1d4" /><circle cx="180" cy="130" r="5" fill="#e4cf9e" />
        </svg>
      );
    case 3:
      return (
        <div className="art art-diff mono" aria-hidden="true">
          <span>$ chrono verify</span>
          <span>checking 42 objects…</span>
          <span className="del">✗ budget.csv was changed</span>
          <span className="del">  in commit 2</span>
        </div>
      );
    case 4:
      return (
        <div className="art art-diff mono" aria-hidden="true">
          <span>$ chrono revert 1</span>
          <span>$ chrono undo</span>
          <span className="add">Undid: revert 1</span>
          <span>Working tree restored.</span>
        </div>
      );
    case 6:
      return (
        <div className="art art-view" aria-hidden="true">
          <div className="bar"><i /><i /><i /><span>chrono view</span></div>
          <svg viewBox="0 0 260 90"><path d="M10 45H70C95 45 95 18 120 18H170C195 18 195 45 220 45H250" fill="none" stroke="#8fc1d4" strokeWidth="3" /><path d="M70 45C95 45 95 72 120 72H170C195 72 195 45 220 45" fill="none" stroke="#e4cf9e" strokeWidth="3" /><circle cx="220" cy="45" r="8" fill="#ff4a2e" /><circle cx="70" cy="45" r="5" fill="#eef0e6" /></svg>
        </div>
      );
    default:
      return (
        <div className="art art-os" aria-hidden="true">
          {[["Linux", "GCC"], ["macOS", "Clang"], ["Windows", "MSVC"]].map(([o, c]) => (
            <div key={o}><b>{o}</b><span>{c}</span><i>✓</i></div>
          ))}
        </div>
      );
  }
}

const CARDS = [
  ["Snapshots", "Commit every tracked file at once. Ids count 1, 2, 3, and checkout --before goes back to any day."],
  ["Readable diffs", "A longest-common-subsequence diff shows which lines changed between any two commits, in colour."],
  ["Branch and merge", "Finds the common ancestor, merges what doesn’t overlap, and writes the rest into the file for you to settle."],
  ["Tamper detection", "Every stored file is named by its hash. verify names the exact file and commit that was altered."],
  ["Undo anything", "Each command saves a snapshot first, so one undo takes back the last change, even a revert."],
  ["Runs everywhere", "Every pull request is built and tested on Linux, macOS and Windows before it can merge."],
  ["A page for your history", "chrono view opens the repository as a web page: every commit, branch and paradox, drawn as a timeline."],
];

export default function Features() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const dist = () => el.scrollWidth - window.innerWidth + 80;
      gsap.to(el, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="features" ref={root} className="feat" data-bg="bone">
      <div className="wrap feat-head">
        <p className="kicker">Features</p>
        <h2 className="reveal"><span className="display">Everything a time machine</span><br /><span className="serif">should do.</span></h2>
      </div>
      <div className="feat-track" ref={track}>
        {CARDS.map(([t, d], i) => (
          <article className="fcard" key={t}>
            <div className="fcard-art"><Art k={i} /></div>
            <h3 className="display">{t}</h3>
            <p>{d}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

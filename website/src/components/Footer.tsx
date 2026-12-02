"use client";
import { useState } from "react";
import { GITHUB, PAGES } from "@/lib/site";
import { Mark } from "./Nav";
import TLink from "./TLink";

const BUILD = "cmake -S . -B build\ncmake --build build\nctest --test-dir build --output-on-failure";

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(BUILD); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };
  return (
    <footer id="start" className="foot" data-bg="celadon">
      <div className="wrap foot-grid">
        <div>
          <p className="kicker">Get started</p>
          <h2 className="reveal"><span className="display">Build it in</span><br /><span className="serif">under a minute.</span></h2>
          <p className="body">Needs CMake 3.16 or newer and a C++17 compiler: GCC, Clang, MSVC or MinGW. It builds the <code>chrono</code> tool and four test suites.</p>
          <div className="foot-cta">
            <a className="pill dark" href={GITHUB} target="_blank" rel="noreferrer">Get the source <span className="arr">↘</span></a>
            <TLink className="pill ghost" href="/docs">Read the docs</TLink>
          </div>
        </div>
        <div className="term">
          <div className="term-bar"><i /><i /><i /><span>Terminal</span><button onClick={copy}>{copied ? "Copied" : "Copy"}</button></div>
          <pre className="mono">{BUILD.split("\n").map((l) => <span key={l}><em>$</em> {l}{"\n"}</span>)}</pre>
        </div>
      </div>
      <div className="wrap foot-links">
        <TLink href="/" className="foot-mark"><Mark size={24} /> chrono</TLink>
        <nav aria-label="Footer">
          {PAGES.slice(1).map((p) => <TLink key={p.href} href={p.href}>{p.a}{p.b === "log" ? "" : " "}{p.b}</TLink>)}
          <a href={GITHUB} target="_blank" rel="noreferrer">GitHub ↗</a>
        </nav>
        <span>A C++17 course project by Swaraj and Tanishka.</span>
      </div>
      <div className="bigword display" aria-hidden="true">chrono</div>
    </footer>
  );
}

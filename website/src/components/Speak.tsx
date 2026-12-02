"use client";
import { useEffect, useRef, useState } from "react";

// "Understood" lines follow the wording chrono say prints.
const ASKS: [string, string, string, string][] = [
  ["undo that", "chrono undo", "Understood: take back the last command", "Asks first if unsaved work would be replaced"],
  ["show what changed between commit 1 and 2", "chrono diff 1 2", "Understood: compare commit 1 with commit 2", "Cell by cell for .csv files"],
  ["start a branch called forecast", "chrono branch forecast", "Understood: create the branch forecast", "Then chrono switch forecast to work on it"],
  ["merge experiment into this one", "chrono merge experiment", "Understood: merge the branch experiment", "Every formula is checked before it lands"],
  ["take me back to commit 2", "chrono checkout 2", "Understood: put the files from commit 2 back", "Asks before it overwrites anything"],
  ["go back to how things were yesterday evening", "chrono checkout --before …", "Understood: the files as they were yesterday evening", "Times like “last Tuesday” work too"],
];

export default function Speak() {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState(0); // 0 typing, 1 command, 2 details
  const box = useRef<HTMLDivElement>(null);
  const visible = useRef(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; }, { threshold: 0.2 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const q = ASKS[i][0];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let n = reduce ? q.length : 0;
    let t: ReturnType<typeof setTimeout>;
    setPhase(0);
    const tick = () => {
      if (!visible.current && !reduce) { t = setTimeout(tick, 300); return; }
      setTyped(q.slice(0, n));
      if (n < q.length) { n++; t = setTimeout(tick, 34 + Math.random() * 46); return; }
      t = setTimeout(() => {
        setPhase(1);
        t = setTimeout(() => {
          setPhase(2);
          if (!reduce) t = setTimeout(() => setI((v) => (v + 1) % ASKS.length), 3000);
        }, 420);
      }, 380);
    };
    tick();
    return () => clearTimeout(t);
  }, [i]);

  const [, cmd, intent, detail] = ASKS[i];
  return (
    <section id="speak" className="speak" data-bg="dark">
      <div className="wrap speak-grid">
        <div>
          <p className="kicker">Plain English</p>
          <h2 className="reveal"><span className="serif">Just say</span><br /><span className="display">what you mean.</span></h2>
          <p className="body">Type <code>chrono say</code> and a request, the way you’d ask a teammate. Chrono’s own rule-based parser turns it into a command, says what it understood, and asks before anything risky. No AI service, and it works offline.</p>
          <div className="asks">
            {ASKS.map((a, j) => (
              <button key={j} className={j === i ? "on" : ""} onClick={() => setI(j)}>{a[0]}</button>
            ))}
          </div>
          <p className="fine">Near misses get a “did you mean…?” instead of a guess.</p>
        </div>
        <div className="cmdk" ref={box} aria-live="polite">
          <div className="cmdk-in">
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="9.5" cy="9.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M14.5 14.5 19 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            <span><em className="say">chrono say</em> “{typed}<i className="caret" />”</span>
          </div>
          <div className="cmdk-out">
            <div className={`cmdk-row ${phase >= 1 ? "on" : ""}`}><span className="lab">{intent}</span></div>
            <div className={`cmdk-row ${phase >= 1 ? "on" : ""}`}><span className="chip">Running</span><code>{cmd}</code></div>
            <div className={`cmdk-row ${phase >= 2 ? "on" : ""}`}><span>{detail}</span></div>
            <div className={`cmdk-row ${phase >= 2 ? "on" : ""}`}><span className="keys"><kbd>↵</kbd> run</span><span className="keys"><kbd>esc</kbd> cancel</span></div>
          </div>
          <div className="cmdk-glow" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

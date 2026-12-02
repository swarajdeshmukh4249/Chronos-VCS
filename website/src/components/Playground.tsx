"use client";
import { useEffect, useMemo, useState } from "react";
import { COLS, ROWS, PRESETS, evaluate, merge, show, type Sheet } from "@/lib/engine";

type Side = "base" | "x" | "y";
const NAMES: Record<Side, string> = { base: "Base", x: "main", y: "experiment" };

function Grid({ side, sheet, base, onEdit, sel, setSel }: {
  side: Side; sheet: Sheet; base: Sheet; onEdit: (c: string, v: string) => void; sel: string; setSel: (c: string) => void;
}) {
  const vals = useMemo(() => evaluate(sheet), [sheet]);
  return (
    <div className={`pg-grid pg-${side}`}>
      <div className="pg-head"><b>{NAMES[side]}</b><span>{side === "base" ? "where both branches started" : side === "x" ? "branch one" : "branch two"}</span></div>
      <div className="pg-cells" role="grid" aria-label={`${NAMES[side]} sheet`}>
        <div className="pg-h" />
        {COLS.map((c) => <div key={c} className="pg-h">{c}</div>)}
        {ROWS.map((r) => (
          <div key={r} style={{ display: "contents" }} role="row">
            <div className="pg-h">{r}</div>
            {COLS.map((c) => {
              const id = c + r;
              const raw = sheet[id] || "";
              const changed = side !== "base" && raw.trim() !== (base[id] || "").trim();
              const focus = sel === id;
              return (
                <label key={id} className={`pg-c ${changed ? "chg" : ""} ${raw.startsWith("=") ? "fx" : ""} ${typeof vals[id] === "string" ? "txt" : ""}`}>
                  <input
                    id={`${side}-${id}`}
                    value={focus ? raw : show(vals[id])}
                    onFocus={() => setSel(id)}
                    onBlur={() => setSel("")}
                    onChange={(e) => onEdit(id, e.target.value)}
                    aria-label={`${NAMES[side]} ${id}`}
                    spellCheck={false}
                  />
                </label>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Playground() {
  const [pid, setPid] = useState(PRESETS[0].id);
  const preset = PRESETS.find((p) => p.id === pid)!;
  const [s, setS] = useState({ base: preset.base, x: preset.x, y: preset.y });
  const [sel, setSel] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => { setS({ base: preset.base, x: preset.x, y: preset.y }); setTick((t) => t + 1); }, [preset]);

  const edit = (side: Side) => (c: string, v: string) => {
    setS((o) => {
      const next = { ...o, [side]: { ...o[side], [c]: v } };
      if (side === "base") { // a base edit flows into branches that hadn't changed that cell
        (["x", "y"] as const).forEach((b) => { if ((o[b][c] || "") === (o.base[c] || "")) next[b] = { ...next[b], [c]: v }; });
      }
      return next;
    });
  };

  const r = useMemo(() => merge(s.base, s.x, s.y), [s]);
  const vm = useMemo(() => evaluate(r.merged), [r]);
  const bad = new Set(r.paradoxes.map((p) => p.cell));
  const knock = new Set(r.paradoxes.flatMap((p) => p.knocks));
  const clash = new Set(r.clashes.map((c) => c.cell));
  const gitOk = r.gitConflictRows.length === 0;
  const chronoOk = r.paradoxes.length === 0 && r.clashes.length === 0;

  return (
    <div className="pg">
      <div className="pg-presets" role="tablist" aria-label="Examples">
        {PRESETS.map((p) => (
          <button key={p.id} role="tab" aria-selected={p.id === pid} className={p.id === pid ? "on" : ""} onClick={() => setPid(p.id)}>{p.name}</button>
        ))}
        <button className="reset" onClick={() => { setS({ base: preset.base, x: preset.x, y: preset.y }); setTick((t) => t + 1); }}>Reset</button>
      </div>
      <p className="pg-note">{preset.note} Click any cell to edit it; formulas start with =.</p>

      <div className="pg-three">
        {(["base", "x", "y"] as Side[]).map((side) => (
          <Grid key={side} side={side} sheet={s[side]} base={s.base} onEdit={edit(side)} sel={sel} setSel={setSel} />
        ))}
      </div>

      <div className="pg-merge" key={tick}>
        <div className="pg-result">
          <div className="pg-head"><b>Merged</b><span>what you would get</span></div>
          <div className="pg-cells">
            <div className="pg-h" />
            {COLS.map((c) => <div key={c} className="pg-h">{c}</div>)}
            {ROWS.map((row) => (
              <div key={row} style={{ display: "contents" }}>
                <div className="pg-h">{row}</div>
                {COLS.map((c) => {
                  const id = c + row;
                  const cls = bad.has(id) ? "bad" : clash.has(id) ? "clash" : knock.has(id) ? "knock" : r.changedX.includes(id) ? "fromx" : r.changedY.includes(id) ? "fromy" : "";
                  return <div key={id} className={`pg-c ro ${cls} ${typeof vm[id] === "string" && !cls.includes("bad") ? "txt" : ""}`} title={r.merged[id] || ""}>{show(vm[id])}</div>;
                })}
              </div>
            ))}
          </div>
          <div className="pg-legend"><span className="fromx">from main</span><span className="fromy">from experiment</span><span className="bad">paradox</span><span className="knock">knocked on</span><span className="clash">both changed</span></div>
        </div>

        <div className="pg-verdicts">
          <div className={`pv ${gitOk ? "ok" : "stop"}`}>
            <span className="tag">git</span>
            {gitOk
              ? <p><b>Merge made.</b> No two edits touch the same or neighbouring lines, so Git combines them without a word.</p>
              : <p><b>Conflict</b> on line{r.gitConflictRows.length > 1 ? "s" : ""} {r.gitConflictRows.join(", ")}. Both branches edited the same or neighbouring lines.</p>}
          </div>
          <div className={`pv chrono ${chronoOk ? "ok" : "stop"}`}>
            <span className="tag">chrono</span>
            {chronoOk && <p><b>Merged.</b> {r.checked.length ? `Checked ${r.checked.join(", ")}: the merged values match what a branch saw.` : "No formula reads changes from both branches."}</p>}
            {r.clashes.map((c) => (
              <p key={c.cell}><b>{c.cell} was changed on both branches.</b> main has {c.x || "an empty cell"}, experiment has {c.y || "an empty cell"}; before it was {c.base || "empty"}.</p>
            ))}
            {r.paradoxes.map((p) => (
              <div key={p.cell} className="px-report">
                <svg className="mini-shard" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 42 18 35 44 11 42 5 17Z" fill="#ff4a2e" /><ellipse cx="24" cy="24" rx="7" ry="7.5" fill="#fff" /><path d="M20 20l8 8M28 20l-8 8" stroke="#0e1310" strokeWidth="2.4" strokeLinecap="round" /></svg>
                <p>
                  <b>{p.cell}</b> (changed on {p.side === "y" ? "experiment" : "main"}) reads {p.reads.join(", ")} (changed on {p.side === "y" ? "main" : "experiment"}).
                  Merged, it is <b className="r">{p.merged}</b>, a value neither branch saw: main had {p.onX} and experiment {p.onY}.
                  {p.knocks.length > 0 && <> It knocks on {p.knocks.join(", ")}.</>}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="fine">This playground runs a small TypeScript model of Chrono’s spreadsheet layer in your browser. It supports + − × ÷, comparisons, IF, SUM, MIN, MAX and AVERAGE. The real engine is C++.</p>
    </div>
  );
}

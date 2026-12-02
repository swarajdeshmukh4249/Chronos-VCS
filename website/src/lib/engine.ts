/* A small in-browser model of Chrono's spreadsheet layer, for the playground.
   Formulas: numbers, "text", cell refs, + - * /, comparisons, IF, SUM, MIN, MAX, AVERAGE over ranges.
   Merge: three-way per cell, then the dependency check Chrono runs after a merge. */

export type Sheet = Record<string, string>;
export type Value = number | string;

export const COLS = ["A", "B", "C", "D"];
export const ROWS = [1, 2, 3, 4, 5];
export const CELLS = ROWS.flatMap((r) => COLS.map((c) => c + r));

type Node =
  | { k: "num"; v: number }
  | { k: "str"; v: string }
  | { k: "ref"; c: string }
  | { k: "range"; a: string; b: string }
  | { k: "un"; op: string; x: Node }
  | { k: "bin"; op: string; a: Node; b: Node }
  | { k: "fn"; name: string; args: Node[] };

class ParseError extends Error {}

function tokenize(src: string): string[] {
  const out: string[] = [];
  const re = /\s*(\d+(?:\.\d+)?|"[^"]*"|[A-Za-z]+\d*|<>|>=|<=|[-+*/(),:<>=])/y;
  let m: RegExpExecArray | null;
  re.lastIndex = 0;
  while (re.lastIndex < src.length) {
    m = re.exec(src);
    if (!m) {
      if (/^\s*$/.test(src.slice(re.lastIndex))) break;
      throw new ParseError("Unexpected character");
    }
    out.push(m[1]);
  }
  return out;
}

function parse(src: string): Node {
  const t = tokenize(src);
  let i = 0;
  const peek = () => t[i];
  const eat = (s?: string) => {
    const v = t[i];
    if (s !== undefined && v !== s) throw new ParseError(`Expected ${s}`);
    i++;
    return v;
  };
  const isRef = (s: string) => /^[A-Za-z]+\d+$/.test(s);
  const cmp = (): Node => {
    let a = add();
    while (["=", "<>", "<", ">", "<=", ">="].includes(peek())) { const op = eat(); a = { k: "bin", op, a, b: add() }; }
    return a;
  };
  const add = (): Node => {
    let a = mul();
    while (peek() === "+" || peek() === "-") { const op = eat(); a = { k: "bin", op, a, b: mul() }; }
    return a;
  };
  const mul = (): Node => {
    let a = un();
    while (peek() === "*" || peek() === "/") { const op = eat(); a = { k: "bin", op, a, b: un() }; }
    return a;
  };
  const un = (): Node => (peek() === "-" ? (eat(), { k: "un", op: "-", x: un() }) : prim());
  const prim = (): Node => {
    const s = peek();
    if (s === undefined) throw new ParseError("Formula ends too early");
    if (s === "(") { eat(); const x = cmp(); eat(")"); return x; }
    if (/^\d/.test(s)) { eat(); return { k: "num", v: parseFloat(s) }; }
    if (s.startsWith('"')) { eat(); return { k: "str", v: s.slice(1, -1) }; }
    if (isRef(s)) {
      eat();
      if (peek() === ":") { eat(); const b = eat(); if (!isRef(b)) throw new ParseError("Bad range"); return { k: "range", a: s.toUpperCase(), b: b.toUpperCase() }; }
      return { k: "ref", c: s.toUpperCase() };
    }
    if (/^[A-Za-z]+$/.test(s)) {
      const name = eat().toUpperCase();
      eat("(");
      const args: Node[] = [];
      if (peek() !== ")") { args.push(cmp()); while (peek() === ",") { eat(); args.push(cmp()); } }
      eat(")");
      return { k: "fn", name, args };
    }
    throw new ParseError(`Unexpected ${s}`);
  };
  const n = cmp();
  if (i < t.length) throw new ParseError(`Unexpected ${t[i]}`);
  return n;
}

function expand(a: string, b: string): string[] {
  const pa = a.match(/^([A-Z]+)(\d+)$/)!, pb = b.match(/^([A-Z]+)(\d+)$/)!;
  const c1 = Math.min(pa[1].charCodeAt(0), pb[1].charCodeAt(0)), c2 = Math.max(pa[1].charCodeAt(0), pb[1].charCodeAt(0));
  const r1 = Math.min(+pa[2], +pb[2]), r2 = Math.max(+pa[2], +pb[2]);
  const out: string[] = [];
  for (let c = c1; c <= c2; c++) for (let r = r1; r <= r2; r++) out.push(String.fromCharCode(c) + r);
  return out;
}

function refsOf(n: Node, out: Set<string>) {
  switch (n.k) {
    case "ref": out.add(n.c); break;
    case "range": expand(n.a, n.b).forEach((c) => out.add(c)); break;
    case "un": refsOf(n.x, out); break;
    case "bin": refsOf(n.a, out); refsOf(n.b, out); break;
    case "fn": n.args.forEach((a) => refsOf(a, out)); break;
  }
}

const cache = new Map<string, Node | ParseError>();
function ast(raw: string): Node | ParseError {
  let v = cache.get(raw);
  if (!v) {
    try { v = parse(raw.slice(1)); } catch (e) { v = e instanceof ParseError ? e : new ParseError("Bad formula"); }
    cache.set(raw, v);
  }
  return v;
}

/** Cells a cell's formula reads directly. */
export function deps(sheet: Sheet, cell: string): string[] {
  const raw = (sheet[cell] || "").trim();
  if (!raw.startsWith("=")) return [];
  const n = ast(raw);
  if (n instanceof ParseError) return [];
  const s = new Set<string>();
  refsOf(n, s);
  return [...s];
}

/** Every cell a cell depends on, directly or through other formulas. */
export function reach(sheet: Sheet, cell: string): Set<string> {
  const seen = new Set<string>();
  const stack = [...deps(sheet, cell)];
  while (stack.length) {
    const c = stack.pop()!;
    if (seen.has(c)) continue;
    seen.add(c);
    stack.push(...deps(sheet, c));
  }
  return seen;
}

/** Every cell whose value depends on this one. */
export function dependents(sheet: Sheet, cell: string): string[] {
  return CELLS.filter((c) => c !== cell && reach(sheet, c).has(cell));
}

export function evaluate(sheet: Sheet): Record<string, Value> {
  const out: Record<string, Value> = {};
  const busy = new Set<string>();
  const num = (v: Value) => (typeof v === "number" ? v : v === "" ? 0 : NaN);
  const val = (c: string): Value => {
    if (c in out) return out[c];
    if (busy.has(c)) return "#CYCLE";
    busy.add(c);
    const raw = (sheet[c] || "").trim();
    let v: Value;
    if (raw.startsWith("=")) {
      const n = ast(raw);
      v = n instanceof ParseError ? "#ERROR" : ev(n);
    } else if (raw !== "" && !isNaN(Number(raw))) v = Number(raw);
    else v = raw;
    busy.delete(c);
    out[c] = v;
    return v;
  };
  const list = (n: Node): Value[] => (n.k === "range" ? expand(n.a, n.b).map(val) : [ev(n)]);
  const ev = (n: Node): Value => {
    switch (n.k) {
      case "num": return n.v;
      case "str": return n.v;
      case "ref": return val(n.c);
      case "range": return "#ERROR";
      case "un": { const x = num(ev(n.x)); return isNaN(x) ? "#VALUE" : -x; }
      case "bin": {
        const a = ev(n.a), b = ev(n.b);
        if (typeof a === "string" && a.startsWith("#")) return a;
        if (typeof b === "string" && b.startsWith("#")) return b;
        if (["=", "<>", "<", ">", "<=", ">="].includes(n.op)) {
          const x = typeof a === "number" && typeof b === "number" ? [a, b] : [String(a), String(b)];
          const [p, q] = x as [number | string, number | string];
          const r = n.op === "=" ? p === q : n.op === "<>" ? p !== q : n.op === "<" ? p < q : n.op === ">" ? p > q : n.op === "<=" ? p <= q : p >= q;
          return r ? 1 : 0;
        }
        const x = num(a), y = num(b);
        if (isNaN(x) || isNaN(y)) return "#VALUE";
        if (n.op === "/" && y === 0) return "#DIV/0";
        return n.op === "+" ? x + y : n.op === "-" ? x - y : n.op === "*" ? x * y : x / y;
      }
      case "fn": {
        if (n.name === "IF") {
          if (n.args.length < 2) return "#ERROR";
          const c = ev(n.args[0]);
          const t = typeof c === "number" ? c !== 0 : c !== "";
          return t ? ev(n.args[1]) : n.args[2] ? ev(n.args[2]) : 0;
        }
        const vals = n.args.flatMap(list).map(num).filter((x) => !isNaN(x));
        if (n.name === "SUM") return vals.reduce((s, x) => s + x, 0);
        if (n.name === "MIN") return vals.length ? Math.min(...vals) : 0;
        if (n.name === "MAX") return vals.length ? Math.max(...vals) : 0;
        if (n.name === "AVERAGE") return vals.length ? vals.reduce((s, x) => s + x, 0) / vals.length : "#DIV/0";
        return "#NAME";
      }
    }
  };
  CELLS.forEach(val);
  return out;
}

export function show(v: Value | undefined): string {
  if (v === undefined) return "";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return v;
}

export type Paradox = { cell: string; reads: string[]; onX: string; onY: string; merged: string; base: string; knocks: string[]; side: "x" | "y" };
export type Clash = { cell: string; x: string; y: string; base: string };
export type MergeResult = {
  merged: Sheet;
  changedX: string[];
  changedY: string[];
  clashes: Clash[];
  paradoxes: Paradox[];
  checked: string[];
  gitConflictRows: number[];
};

const same = (a?: string, b?: string) => (a || "").trim() === (b || "").trim();

export function merge(base: Sheet, x: Sheet, y: Sheet): MergeResult {
  const merged: Sheet = {};
  const changedX: string[] = [], changedY: string[] = [], clashes: Clash[] = [];
  for (const c of CELLS) {
    const bx = !same(x[c], base[c]), by = !same(y[c], base[c]);
    if (bx) changedX.push(c);
    if (by) changedY.push(c);
    if (bx && by && !same(x[c], y[c])) { clashes.push({ cell: c, x: x[c] || "", y: y[c] || "", base: base[c] || "" }); merged[c] = x[c] || ""; }
    else merged[c] = bx ? x[c] || "" : by ? y[c] || "" : base[c] || "";
  }
  // Git's view: each row is one CSV line. Lines edited on both sides, or edits on neighbouring lines, conflict.
  const line = (s: Sheet, r: number) => COLS.map((c) => (s[c + r] || "").trim()).join(",");
  const rx = ROWS.filter((r) => line(x, r) !== line(base, r));
  const ry = ROWS.filter((r) => line(y, r) !== line(base, r));
  const gitConflictRows = ROWS.filter((r) =>
    (rx.includes(r) && ry.some((q) => Math.abs(q - r) <= 1 && !(q === r && line(x, r) === line(y, r)))) ||
    (ry.includes(r) && rx.some((q) => Math.abs(q - r) <= 1 && !(q === r && line(x, r) === line(y, r)))));
  const vx = evaluate(x), vy = evaluate(y), vm = evaluate(merged), vb = evaluate(base);
  const paradoxes: Paradox[] = [];
  const checked: string[] = [];
  const onlyX = changedX.filter((c) => !changedY.includes(c));
  const onlyY = changedY.filter((c) => !changedX.includes(c));
  // A cell whose formula (changed on one side, or not at all) reads something the other side changed.
  for (const c of CELLS) {
    if (clashes.some((k) => k.cell === c)) continue;
    const r = reach(merged, c);
    if (!r.size) continue;
    const xs = [...r].filter((d) => onlyX.includes(d)), ys = [...r].filter((d) => onlyY.includes(d));
    const touchedX = onlyX.includes(c) || xs.length > 0, touchedY = onlyY.includes(c) || ys.length > 0;
    if (!(touchedX && touchedY)) continue;
    const m = show(vm[c]), a = show(vx[c]), b = show(vy[c]);
    if (m !== a && m !== b) {
      paradoxes.push({
        cell: c, reads: onlyY.includes(c) ? xs : onlyX.includes(c) ? ys : [...xs, ...ys],
        onX: a, onY: b, merged: m, base: show(vb[c]), knocks: dependents(merged, c), side: onlyY.includes(c) ? "y" : "x",
      });
    } else checked.push(c);
  }
  // only report the root cells; cells that just inherit a paradox are listed as knock-ons
  const roots = paradoxes.filter((p) => !paradoxes.some((q) => q.cell !== p.cell && q.knocks.includes(p.cell) && !(onlyX.includes(p.cell) || onlyY.includes(p.cell))));
  return { merged, changedX, changedY, clashes, paradoxes: roots, checked, gitConflictRows };
}

const sheet = (o: Sheet) => o;
export const PRESETS: { id: string; name: string; note: string; base: Sheet; x: Sheet; y: Sheet }[] = [
  {
    id: "paradox", name: "The paradox", note: "main raises the rent; experiment turns the check in B5 into a budget warning. Git merges it cleanly. Chrono doesn’t.",
    base: sheet({ A1: "Item", B1: "Amount", A2: "Rent", B2: "10", A3: "Fuel", B3: "14", A4: "Food", B4: "9", A5: "Check", B5: "=B2*2" }),
    x: sheet({ A1: "Item", B1: "Amount", A2: "Rent", B2: "50", A3: "Fuel", B3: "14", A4: "Food", B4: "9", A5: "Check", B5: "=B2*2" }),
    y: sheet({ A1: "Item", B1: "Amount", A2: "Rent", B2: "10", A3: "Fuel", B3: "14", A4: "Food", B4: "9", A5: "Check", B5: '=IF(B2>20,"OVER BUDGET",B2*2)' }),
  },
  {
    id: "chain", name: "Chain reaction", note: "A total feeds a tax line. One branch changes fuel, the other changes how tax works. The damage ripples down.",
    base: sheet({ A1: "Rent", B1: "1200", A2: "Fuel", B2: "180", A3: "Total", B3: "=SUM(B1:B2)", A4: "Tax", B4: "=B3*0.1", A5: "Due", B5: "=B3+B4" }),
    x: sheet({ A1: "Rent", B1: "1200", A2: "Fuel", B2: "400", A3: "Total", B3: "=SUM(B1:B2)", A4: "Tax", B4: "=B3*0.1", A5: "Due", B5: "=B3+B4" }),
    y: sheet({ A1: "Rent", B1: "1200", A2: "Fuel", B2: "180", A3: "Total", B3: "=SUM(B1:B2)", A4: "Tax", B4: "=IF(B3>1500,B3*0.2,B3*0.1)", A5: "Due", B5: "=B3+B4" }),
  },
  {
    id: "clean", name: "A safe merge", note: "Two people edit unrelated cells. Nothing reads across the change, so Chrono merges quietly too.",
    base: sheet({ A1: "Team", B1: "Hours", A2: "Ana", B2: "30", A3: "Ben", B3: "25", A4: "Total", B4: "=SUM(B2:B3)" }),
    x: sheet({ A1: "Team", B1: "Hours", A2: "Ana", B2: "30", A3: "Ben", B3: "25", A4: "Total", B4: "=SUM(B2:B3)", C1: "Notes" }),
    y: sheet({ A1: "Team", B1: "Hours", A2: "Ana", B2: "30", A3: "Ben", B3: "25", A4: "Total", B4: "=SUM(B2:B3)", D4: "Week 12" }),
  },
  {
    id: "clash", name: "Same cell, both sides", note: "Both branches change the same price. Git and Chrono both stop; Chrono tells you which cell and both values.",
    base: sheet({ A1: "Price", B1: "100", A2: "Qty", B2: "3", A3: "Total", B3: "=B1*B2" }),
    x: sheet({ A1: "Price", B1: "120", A2: "Qty", B2: "3", A3: "Total", B3: "=B1*B2" }),
    y: sheet({ A1: "Price", B1: "90", A2: "Qty", B2: "3", A3: "Total", B3: "=B1*B2" }),
  },
];
